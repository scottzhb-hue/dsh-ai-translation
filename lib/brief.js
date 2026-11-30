import { CatError } from './errors.js'
import { canonicalLanguage } from './lang.js'
import { clampInt } from './similarity.js'
import { normalizeSegmentState } from './segment-state.js'
import { now } from './text-utils.js'

/**
 * A document brief is deliberately small: the facts a translator would ask
 * before starting. Client, deadline and billing live on the project (项目) layer;
 * the rest of the project-wide brief is edited once per project and inherited by
 * every document in it, so a batch of files shares one voice.
 */
export const BRIEF_FIELDS = ['domain', 'audience', 'tone', 'notes', 'doNotTranslate', 'styleSample']

export const BRIEF_LIMITS = {
  domain: 120,
  audience: 200,
  tone: 200,
  notes: 2000,
  doNotTranslate: 2000,
  styleSample: 4000,
}

const BRIEF_LABELS = {
  domain: 'Domain',
  audience: 'Audience',
  tone: 'Tone',
  notes: 'Notes',
  doNotTranslate: 'Do not translate',
  styleSample: 'Style sample',
}

export function cleanBriefValue(field, value) {
  const limit = BRIEF_LIMITS[field]
  if (!limit) return ''
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, limit)
}

/** True when the brief carries at least one real field (meta keys don't count). */
export function briefHasFields(brief) {
  if (!brief || typeof brief !== 'object') return false
  return BRIEF_FIELDS.some((field) => Boolean(String(brief[field] ?? '').trim()))
}

/** Keep at most 12 learning rounds, with the files each round saw. */
export function normalizeLearnSources(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const at = String(item.at || '').trim().slice(0, 40)
    if (!at) continue
    const sources = (Array.isArray(item.sources) ? item.sources : [])
      .slice(0, 3)
      .map((source) => ({
        name: String(source?.name || '').slice(0, 200),
        role: source?.role === 'target' ? 'target' : source?.role === 'source' ? 'source' : 'single',
        chars: Math.max(0, Math.min(200000, Number(source?.chars) || 0)),
        truncated: Boolean(source?.truncated),
      }))
      .filter((source) => source.name)
    if (!sources.length) continue
    out.push({
      mode: 'round',
      shape: item.shape === 'pair' || item.shape === 'target' ? item.shape : 'bilingual',
      round: Math.max(1, Math.min(99, Number(item.round) || 1)),
      at,
      chars: Math.max(0, Math.min(200000, Number(item.chars) || 0)),
      sources,
      provider: String(item.provider || '').slice(0, 80),
      model: String(item.model || '').slice(0, 120),
    })
  }
  return out.slice(-12)
}

/** Keep only known, non-empty fields. Used for new and restored documents. */
export function normalizeBrief(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const brief = {}
  for (const field of BRIEF_FIELDS) {
    const text = cleanBriefValue(field, value[field])
    if (text) brief[field] = text
  }
  if (!Object.keys(brief).length) return null
  if (typeof value.updatedAt === 'string' && value.updatedAt) brief.updatedAt = value.updatedAt
  if (value.source === 'ai' || value.source === 'manual') brief.source = value.source
  const sources = normalizeLearnSources(value.learnSources)
  if (sources.length) brief.learnSources = sources
  return brief
}

/** Fields whose incoming value disagrees with a non-empty existing value. */
export function briefConflicts(current, incoming) {
  const conflicts = []
  for (const field of BRIEF_FIELDS) {
    const next = cleanBriefValue(field, incoming?.[field])
    const before = cleanBriefValue(field, current?.[field])
    if (!next || !before || next === before) continue
    conflicts.push({ field, current: before, proposed: next })
  }
  return conflicts
}

function clip(text, max) {
  const value = String(text ?? '')
  return value.length > max ? `${value.slice(0, max)}…` : value
}

/** The prompt block shared by single-segment MT and batch MT. */
export function briefPromptBlock(brief) {
  if (!brief) return ''
  const rows = []
  for (const field of BRIEF_FIELDS) {
    if (!brief[field]) continue
    rows.push(
      `- ${BRIEF_LABELS[field]}: ${clip(brief[field], field === 'styleSample' ? 800 : 400)}`,
    )
  }
  return rows.length ? `Document brief:\n${rows.join('\n')}\n` : ''
}

/**
 * Project brief under document brief: the project sets the shared voice, and a
 * document's own field wins where the translator overrode it.
 */
export function mergeBriefs(projectBrief, docBrief) {
  if (!projectBrief && !docBrief) return null
  const merged = { ...(projectBrief || {}) }
  for (const [key, value] of Object.entries(docBrief || {})) {
    if (key === 'updatedAt' || key === 'source' || key === 'learnSources') continue
    if (value) merged[key] = value
  }
  delete merged.updatedAt
  delete merged.learnSources
  if (!briefHasFields(merged)) return null
  merged.updatedAt = docBrief?.updatedAt || projectBrief?.updatedAt || ''
  if (docBrief?.source) merged.source = docBrief.source
  return merged
}

/** Bounded neighbours for prompts and the context tool. */
export function neighborContext(doc, index, { before = 2, after = 2 } = {}) {
  const total = doc.segments.length
  const safeIndex = clampInt(index, 0, total - 1, 0)
  const beforeCount = clampInt(before, 0, 5, 2)
  const afterCount = clampInt(after, 0, 5, 2)
  const start = Math.max(0, safeIndex - beforeCount)
  const end = Math.min(total, safeIndex + afterCount + 1)
  const view = (segment, at) => ({
    index: at,
    source: segment.source,
    target: segment.target || '',
    status: segment.status,
  })
  return {
    before: doc.segments
      .slice(start, safeIndex)
      .map((segment, offset) => view(segment, start + offset)),
    after: doc.segments
      .slice(safeIndex + 1, end)
      .map((segment, offset) => view(segment, safeIndex + 1 + offset)),
  }
}

export function contextPromptBlock(doc, index) {
  const { before, after } = neighborContext(doc, index)
  if (!before.length && !after.length) return ''
  const lines = ['Surrounding segments (for context only, do not translate them):']
  for (const item of before) lines.push(`[previous] ${clip(item.source, 500)}`)
  for (const item of after) lines.push(`[next] ${clip(item.source, 500)}`)
  return `${lines.join('\n')}\n`
}

export const briefMethods = {
  /** Project brief merged under the document brief; null when neither exists. */
  briefForDocument(doc) {
    const project = doc ? this.projectForDocument(doc) : null
    return mergeBriefs(project?.brief, doc?.brief)
  },

  getBrief({ documentId } = {}) {
    const doc = this.requireDocument(documentId)
    const project = this.projectForDocument(doc)
    return {
      documentId: doc.id,
      brief: doc.brief ? { ...doc.brief } : null,
      projectId: project?.id ?? '',
      projectName: project?.name ?? '',
      projectBrief: project?.brief ? { ...project.brief } : null,
      effective: this.briefForDocument(doc),
    }
  },

  getProjectBrief({ projectId } = {}) {
    const project = this.requireProject(projectId)
    return { projectId: project.id, name: project.name, brief: project.brief ? { ...project.brief } : null }
  },

  /**
   * Merge a patch into the project brief. Same patch semantics as setBrief: empty
   * strings clear a field, null or `clear: true` removes the whole brief.
   *
   * `source` records who wrote it ('manual' by default, 'ai' for the assistant).
   * An AI patch is advisory: its empty fields are ignored instead of clearing
   * what a person already wrote, so a partial model answer can never wipe the
   * project's voice.
   */
  setProjectBrief({ projectId, brief, clear = false, source = 'manual' } = {}) {
    const project = this.requireProject(projectId)
    const previous = project.brief
    const previousUpdatedAt = project.updatedAt
    const origin = source === 'ai' ? 'ai' : 'manual'
    if (clear === true || brief === null) {
      delete project.brief
    } else {
      if (!brief || typeof brief !== 'object' || Array.isArray(brief)) {
        throw new CatError('INVALID_BRIEF', 'brief 必须是对象。')
      }
      const next = { ...(project.brief || {}) }
      delete next.source
      delete next.updatedAt
      for (const field of BRIEF_FIELDS) {
        if (!Object.prototype.hasOwnProperty.call(brief, field)) continue
        const text = cleanBriefValue(field, brief[field])
        if (text) next[field] = text
        else if (origin !== 'ai') delete next[field]
      }
      if (Array.isArray(brief.learnSources)) {
        const merged = normalizeLearnSources([...(next.learnSources || []), ...brief.learnSources])
        if (merged.length) next.learnSources = merged
      }
      if (briefHasFields(next)) {
        next.updatedAt = now()
        next.source = origin
        project.brief = next
      } else {
        delete project.brief
      }
    }
    project.updatedAt = now()
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      if (previous === undefined) delete project.brief
      else project.brief = previous
      project.updatedAt = previousUpdatedAt
      throw error
    }
    return {
      project: this.projectSummary(project),
      brief: project.brief ? { ...project.brief } : null,
      projects: this.listProjects(),
    }
  },

  /**
   * Merge a patch into the document brief. Empty strings clear a field; an
   * explicit null or `clear: true` removes the whole brief. A failed strict
   * persist rolls the previous brief back. AI patches only fill fields.
   */
  setBrief({ documentId, brief, clear = false, source = 'manual' } = {}) {
    const doc = this.requireDocument(documentId)
    const previous = doc.brief
    const previousUpdatedAt = doc.updatedAt
    const origin = source === 'ai' ? 'ai' : 'manual'
    if (clear === true || brief === null) {
      delete doc.brief
    } else {
      if (!brief || typeof brief !== 'object' || Array.isArray(brief)) {
        throw new CatError('INVALID_BRIEF', 'brief 必须是对象。')
      }
      const next = { ...(doc.brief || {}) }
      delete next.source
      delete next.updatedAt
      for (const field of BRIEF_FIELDS) {
        if (!Object.prototype.hasOwnProperty.call(brief, field)) continue
        const text = cleanBriefValue(field, brief[field])
        if (text) next[field] = text
        else if (origin !== 'ai') delete next[field]
      }
      if (Array.isArray(brief.learnSources)) {
        const merged = normalizeLearnSources([...(next.learnSources || []), ...brief.learnSources])
        if (merged.length) next.learnSources = merged
      }
      if (briefHasFields(next)) {
        next.updatedAt = now()
        next.source = origin
        doc.brief = next
      } else {
        delete doc.brief
      }
    }
    doc.updatedAt = now()
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      if (previous === undefined) delete doc.brief
      else doc.brief = previous
      doc.updatedAt = previousUpdatedAt
      throw error
    }
    return {
      documentId: doc.id,
      brief: doc.brief ? { ...doc.brief } : null,
      effective: this.briefForDocument(doc),
    }
  },

  /**
   * Everything an agent needs before translating or reviewing one segment:
   * the brief, the segment, and a bounded window of its neighbours.
   */
  contextForTool({ documentId, index, before = 2, after = 2 } = {}) {
    const doc = this.requireDocument(documentId)
    const at = index === undefined || index === null ? doc.cursor : index
    if (!Number.isInteger(at)) throw new CatError('SEGMENT_OUT_OF_RANGE', `句段索引不是整数: ${at}`)
    const segment = this.findSegment(doc, at)
    const window = neighborContext(doc, at, { before, after })
    const paragraphCount =
      doc.segments.reduce(
        (max, item) => Math.max(max, Number.isInteger(item.paragraph) ? item.paragraph : 0),
        0,
      ) + 1
    return {
      document: {
        id: doc.id,
        name: doc.name,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        total: doc.segments.length,
        cursor: doc.cursor,
      },
      paragraph: {
        index: Number.isInteger(segment.paragraph) ? segment.paragraph : 0,
        count: paragraphCount,
        // Paragraph headings are ordinary segments in CAIT; showing the
        // document name is the one stable title every format provides.
        title: doc.name,
      },
      brief: this.briefForDocument(doc),
      segment: {
        index: at,
        uid: segment.uid,
        id: segment.id,
        source: segment.source,
        target: segment.target || '',
        status: segment.status,
        origin: segment.origin,
        paragraph: segment.paragraph,
      },
      before: window.before,
      after: window.after,
    }
  },

  /** Substring search over every mounted TM entry, not just the active pair. */
  concordance({ query, sourceLang, targetLang, limit = 20, documentId } = {}) {
    const text = String(query ?? '').trim()
    if (!text) throw new CatError('EMPTY_QUERY', '请输入要检索的词或短语。')
    if (text.length > 200) throw new CatError('QUERY_TOO_LONG', '检索词最多 200 个字符。')
    const doc = documentId ? this.requireDocument(documentId) : null
    const src = sourceLang ? canonicalLanguage(sourceLang) : doc?.sourceLang || ''
    const tgt = targetLang ? canonicalLanguage(targetLang) : doc?.targetLang || ''
    const mounted = new Set(this.mounts.tmIds)
    const needle = text.toLowerCase()
    const max = clampInt(limit, 1, 50, 20)
    const matches = []
    for (const entry of this.tm) {
      if (!mounted.has(entry.tmId)) continue
      if (src && entry.sourceLang !== src) continue
      if (tgt && entry.targetLang !== tgt) continue
      if (
        !entry.source.toLowerCase().includes(needle) &&
        !entry.target.toLowerCase().includes(needle)
      ) {
        continue
      }
      matches.push(entry)
    }
    matches.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    const libraries = new Map(this.tmLibraries.map((library) => [library.tmId, library.name]))
    return {
      query: text,
      total: matches.length,
      entries: matches.slice(0, max).map((entry) => ({
        source: entry.source,
        target: entry.target,
        sourceLang: entry.sourceLang,
        targetLang: entry.targetLang,
        context: entry.context || null,
        tmId: entry.tmId,
        library: libraries.get(entry.tmId) || entry.tmId,
        updatedAt: entry.updatedAt,
      })),
    }
  },

  /**
   * Revoke a confirmation without touching TM. TM is a reusable asset, and
   * mainstream CAT tools also keep it when a segment is unconfirmed; a later
   * confirmation updates the same entry.
   */
  unconfirmSegment({ documentId, index } = {}) {
    const doc = this.requireDocument(documentId)
    const at = index === undefined || index === null ? doc.cursor : index
    if (!Number.isInteger(at)) throw new CatError('SEGMENT_OUT_OF_RANGE', `句段索引不是整数: ${at}`)
    const segment = this.findSegment(doc, at)
    if (segment.locked) throw new CatError('SEGMENT_LOCKED', '该句段已锁定，请先解锁再撤销确认。')
    // Older stores may carry status=confirmed without a confirmedAt stamp.
    if (segment.status !== 'confirmed' && !segment.confirmedAt) {
      throw new CatError('NOT_CONFIRMED', '该句段还没有确认，不能撤销确认。', 409)
    }
    const previous = {
      confirmedAt: segment.confirmedAt,
      origin: segment.origin,
      status: segment.status,
      updatedAt: segment.updatedAt,
    }
    segment.confirmedAt = null
    if (!segment.origin) segment.origin = 'manual'
    segment.updatedAt = now()
    normalizeSegmentState(segment)
    doc.cursor = at
    doc.updatedAt = now()
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      Object.assign(segment, previous)
      throw error
    }
    return {
      segment: this.segmentView(segment, at),
      progress: this.progress(doc),
      documentId: doc.id,
      index: at,
    }
  },
}
