/**
 * 项目（project）：一个客户、一批文件、一份 brief、一套术语库。
 *
 * 1.1.0 只给文档打了 client/batch 两个自由文本标签，批次汇总靠字符串匹配；
 * 结果同一批文件之间无法共享 brief 和术语库，交付与分析也只能一篇一篇来。
 * 项目层把「多文件归一个项目」变成真正的数据模型：
 *
 *   mounts（全局挂载） → project（客户/批次共享资源） → doc（单篇显式绑定）
 *
 * 文档的 tmIds / glossaryIds 仍然可以是 null（继承）或显式列表，继承时先看
 * 项目、再回退到全局挂载，因此旧数据不需要迁移就能工作。
 *
 * 每篇文档一定属于一个项目：没有归属的散稿统一落在「未分类」项目里，用户
 * 可以重命名它，也可以把文档移到别的项目（未分类项目本身不能删除）。
 *
 * 时间记录服务于「这个客户到底花了多久」：项目级秒表 + 手填工时，都落在
 * project.time 下并随 store.json 持久化（重启后仍在走的秒表会继续计时）。
 */

import { CatError } from './errors.js'
import { reportBaseName, sanitizeName } from './report-name.js'
import { assertLanguagePair, normalizeLanguage, sameLanguageFamily } from './lang.js'
import { normalizeBrief } from './brief.js'
import { countAiOverrides, normalizeProjectAi } from './ai-config.js'
import { CAIT_VERSION } from './limits.js'
import { exportFormat } from './export-document.js'
import { glossaryToCsv } from './library-export.js'
import { clampInt } from './similarity.js'
import { countWords, csvCell, makeId, now, safeBaseName, withBom } from './text-utils.js'
import { createZip } from './zip.js'

export const INBOX_PROJECT_ID = 'project_inbox'
export const INBOX_PROJECT_NAME = '中转站'
/** 上一个默认名。仍是这个名字的旧数据在加载时自动改成新默认名；用户改过的名字不动（1.2.53）。 */
export const INBOX_LEGACY_NAMES = ['未分类']

const MAX_PROJECT_NAME = 120
const MAX_CLIENT = 80
const MAX_NOTE = 2000
const MAX_TIME_ENTRIES = 500
const MAX_ENTRY_MINUTES = 24 * 60
const MAX_REPORT_ITEMS = 200

/** The four document states the project views and reports share. */
export const DOCUMENT_STATUS_LABEL = {
  untranslated: '未翻译',
  incomplete: '未完成',
  translated: '已译待确认',
  done: '已完成',
}

function cleanText(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

/** Date-only field: `YYYY-MM-DD`, or '' when the value is not a date. */
export function normalizeDueAt(value) {
  const text = String(value ?? '').trim()
  if (!text) return ''
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return ''
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return ''
  return `${match[1]}-${match[2]}-${match[3]}`
}

function isoOrNow(value) {
  const text = String(value ?? '').trim()
  if (!text) return now()
  const stamp = Date.parse(text)
  return Number.isFinite(stamp) ? new Date(stamp).toISOString() : now()
}

function isoOrEmpty(value) {
  const text = String(value ?? '').trim()
  if (!text) return ''
  const stamp = Date.parse(text)
  return Number.isFinite(stamp) ? new Date(stamp).toISOString() : ''
}

function uniqueIds(value) {
  if (!Array.isArray(value)) return null
  const ids = []
  for (const raw of value) {
    const id = String(raw ?? '').trim()
    if (id && !ids.includes(id)) ids.push(id)
  }
  return ids
}

function restoreTimeEntries(value) {
  if (!Array.isArray(value)) return []
  const entries = []
  for (const raw of value.slice(-MAX_TIME_ENTRIES)) {
    const minutes = Number(raw?.minutes)
    if (!Number.isFinite(minutes) || minutes <= 0) continue
    entries.push({
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('t'),
      at: isoOrNow(raw.at),
      minutes: clampInt(Math.round(minutes), 1, MAX_ENTRY_MINUTES, 1),
      note: cleanText(raw.note, 200),
    })
  }
  return entries
}

/** The「未分类」project: always exists, can be renamed, cannot be deleted. */
export function blankInboxProject(stamp = now()) {
  return {
    id: INBOX_PROJECT_ID,
    name: INBOX_PROJECT_NAME,
    inbox: true,
    client: '',
    dueAt: '',
    note: '',
    createdAt: stamp,
    updatedAt: stamp,
    archivedAt: null,
    tmIds: null,
    glossaryIds: null,
    defaultWriteTmId: null,
    time: { entries: [], since: '' },
  }
}

/** Restore one project from store.json. Returns null for unusable records. */
function restoreLanguagePair(source, target) {
  const from = typeof source === 'string' ? source.trim() : ''
  const to = typeof target === 'string' ? target.trim() : ''
  if (!from || !to) return null
  try {
    const pair = assertLanguagePair(from, to)
    return pair.sourceLang && pair.targetLang ? pair : null
  } catch {
    return null
  }
}

export function restoreProject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null
  const project = {
    id: raw.id.trim(),
    name: cleanText(raw.name, MAX_PROJECT_NAME) || '未命名项目',
    client: cleanText(raw.client, MAX_CLIENT),
    batch: cleanText(raw.batch, MAX_CLIENT),
    dueAt: normalizeDueAt(raw.dueAt),
    note: cleanText(raw.note, MAX_NOTE),
    createdAt: isoOrNow(raw.createdAt),
    updatedAt: isoOrNow(raw.updatedAt),
    archivedAt: isoOrEmpty(raw.archivedAt) || null,
    brief: normalizeBrief(raw.brief),
    ai: normalizeProjectAi(raw.ai),
    tmIds: uniqueIds(raw.tmIds),
    glossaryIds: uniqueIds(raw.glossaryIds),
    defaultWriteTmId:
      typeof raw.defaultWriteTmId === 'string' && raw.defaultWriteTmId.trim()
        ? raw.defaultWriteTmId.trim()
        : null,
    time: {
      entries: restoreTimeEntries(raw.time?.entries),
      since: isoOrEmpty(raw.time?.since),
    },
    docOrder: Array.isArray(raw.docOrder)
      ? raw.docOrder.filter((id) => typeof id === 'string' && id.trim()).map((id) => id.trim())
      : [],
  }
  // 语言对是 1.2.27 才加到项目上的，早先的 store 记录里没有这两个字段；
  // 缺了它项目重启后就会显示「— → —」、语言对锁失效（1.2.48 修复）。
  const pair = restoreLanguagePair(raw.sourceLang, raw.targetLang)
  if (pair) {
    project.sourceLang = pair.sourceLang
    project.targetLang = pair.targetLang
  }
  if (raw.inbox === true || project.id === INBOX_PROJECT_ID) project.inbox = true
  return project
}

function documentWords(doc) {
  return doc.segments.reduce((sum, segment) => sum + countWords(String(segment.source ?? '')), 0)
}

function projectMinutes(project) {
  const recorded = project.time.entries.reduce((sum, entry) => sum + entry.minutes, 0)
  if (!project.time.since) return { recorded, running: 0, total: recorded }
  const started = Date.parse(project.time.since)
  const running = Number.isFinite(started)
    ? Math.max(0, Math.floor((Date.now() - started) / 60000))
    : 0
  return { recorded, running, total: recorded + running }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function reportItems(items) {
  return items.slice(0, MAX_REPORT_ITEMS)
}

/** Small printable HTML shell shared by both report kinds. */
function reportHtml({ title, subtitle, sections }) {
  const body = sections.join('\n')
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; padding: 32px 40px 56px; font: 14px/1.6 -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: #1f2328; background: #fff; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid #d8dee4; }
  .subtitle { color: #57606a; margin: 0 0 18px; }
  .kpis { display: flex; flex-wrap: wrap; gap: 10px; margin: 0 0 8px; }
  .kpi { border: 1px solid #d8dee4; border-radius: 8px; padding: 10px 14px; min-width: 108px; }
  .kpi b { display: block; font-size: 18px; }
  .kpi span { color: #57606a; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border-bottom: 1px solid #e6eaef; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #f6f8fa; font-weight: 600; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; border: 1px solid #d8dee4; }
  .badge.done { background: #dafbe1; border-color: #aceebb; }
  .badge.translated { background: #ddf4ff; border-color: #b6e3ff; }
  .badge.incomplete { background: #fff8c5; border-color: #f5e48c; }
  .badge.untranslated { background: #ffebe9; border-color: #ffcecb; }
  .muted { color: #57606a; }
  footer { margin-top: 28px; color: #57606a; font-size: 12px; }
  @media print { body { padding: 0; } h2 { break-after: avoid; } }
</style>
</head>
<body>
${body}
<footer>由 AI辅助翻译 ${escapeHtml(CAIT_VERSION)} 生成于 ${escapeHtml(now())}</footer>
</body>
</html>
`
}

export const projectMethods = {
  /** Make sure the「未分类」project exists in memory (call after reset/restore). */
  ensureInboxProject() {
    if (!(this.projects instanceof Map)) this.projects = new Map()
    const existing = this.projects.get(INBOX_PROJECT_ID)
    if (existing) {
      existing.inbox = true
      // 1.2.53：旧默认名「未分类」升级成「中转站」；用户自己改过的名字保持不动。
      if (INBOX_LEGACY_NAMES.includes(String(existing.name || '').trim())) {
        existing.name = INBOX_PROJECT_NAME
      }
      if (!existing.time || typeof existing.time !== 'object') {
        existing.time = { entries: [], since: '' }
      }
      return existing
    }
    const inbox = blankInboxProject()
    this.projects.set(inbox.id, inbox)
    return inbox
  },

  /**
   * Four-state document status used by every project view and report:
   * untranslated (no target text), incomplete (some segments still empty),
   * translated (every segment has text, review pending), done (all confirmed).
   */
  documentStatus(doc) {
    const total = doc.segments.length
    let confirmed = 0
    let withTarget = 0
    for (const segment of doc.segments) {
      if (segment.status === 'confirmed') confirmed += 1
      if (String(segment.target ?? '').trim()) withTarget += 1
    }
    const percent = total ? Math.round((confirmed / total) * 100) : 0
    let code = 'untranslated'
    if (total && confirmed === total) code = 'done'
    else if (withTarget > 0) code = withTarget === total ? 'translated' : 'incomplete'
    return {
      code,
      label: DOCUMENT_STATUS_LABEL[code],
      total,
      confirmed,
      translated: withTarget,
      pending: total - withTarget,
      percent,
    }
  },

  projectForDocument(doc) {
    const id = doc?.projectId
    const project = id ? this.projects.get(id) : null
    if (project) return project
    return this.projects.get(INBOX_PROJECT_ID) ?? this.ensureInboxProject()
  },

  /** Documents parked in the inbox are drafts: they can be edited, exported and
   * reported on, but not pre-translated, rewritten or reviewed by AI. */
  /** 未分类（暂存区）项目：不能绑定资源、不能写项目预设，确认也不写记忆库。 */
  isInboxProject(project) {
    return Boolean(project && (project.inbox === true || project.id === INBOX_PROJECT_ID))
  },

  /**
   * 未分类文档能做什么，由 capability 决定：
   * - 'translate'：预翻译（只产出建议，不写字段、不写库）
   * - 'chat'：AI 助理对话（只读上下文，回答不入库）
   * - 其它（默认 'write'）：重译、审校等会产出可采纳内容的操作仍然要求项目，
   *   因为它们依赖项目的翻译预设与术语边界。
   */
  requireWritableDocumentProject(documentId, capability = 'write') {
    const doc = this.requireDocument(documentId)
    const project = this.projectForDocument(doc)
    const inbox = project && (project.inbox === true || project.id === INBOX_PROJECT_ID)
    if (!inbox) return { doc, project: project || null }
    if (capability === 'translate') return { doc, project, inbox: true }
    if (capability === 'chat') return { doc, project, inbox: true }
    throw new CatError(
      'PROJECT_REQUIRED',
      `这篇文档还在「${this.inboxName()}」里，移入项目后才能重译或审校。`,
      409,
    )
  },

  requireProject(projectId) {
    const id = String(projectId ?? '').trim()
    if (!id) throw new CatError('PROJECT_REQUIRED', '请选择一个项目。')
    const project = this.projects.get(id)
    if (!project) throw new CatError('PROJECT_NOT_FOUND', `项目不存在: ${id}`, 404)
    return project
  },

  /** Used by import/create flows: unknown or empty ids fall back to「未分类」. */
  resolveProjectId(value) {
    const id = String(value ?? '').trim()
    if (!id || id === INBOX_PROJECT_ID) return INBOX_PROJECT_ID
    return this.projects.has(id) ? id : INBOX_PROJECT_ID
  },

  projectDocuments(project) {
    const docs = [...this.docs.values()]
    if (!project) return []
    const members =
      project.id === INBOX_PROJECT_ID
        ? docs.filter((doc) => !doc.projectId || doc.projectId === INBOX_PROJECT_ID)
        : docs.filter((doc) => doc.projectId === project.id)
    const order = Array.isArray(project.docOrder) ? project.docOrder : []
    if (!order.length) return members
    const rank = new Map(order.map((id, index) => [id, index]))
    return members
      .slice()
      .sort((left, right) => (rank.get(left.id) ?? order.length) - (rank.get(right.id) ?? order.length))
  },

  /** The project's document ids in display order (explicit order first). */
  projectDocumentOrder(project) {
    return this.projectDocuments(project).map((doc) => doc.id)
  },

  /** A project overview cheap enough to embed in every bootstrap. */
  projectSummary(project) {
    const docs = this.projectDocuments(project)
    let words = 0
    let segments = 0
    let translated = 0
    let confirmed = 0
    const statusCounts = { untranslated: 0, incomplete: 0, translated: 0, done: 0 }
    for (const doc of docs) {
      words += documentWords(doc)
      segments += doc.segments.length
      const status = this.documentStatus(doc)
      statusCounts[status.code] += 1
      for (const segment of doc.segments) {
        if (String(segment.target ?? '').trim()) translated += 1
        if (segment.status === 'confirmed') confirmed += 1
      }
    }
    const time = projectMinutes(project)
    const today = new Date().toISOString().slice(0, 10)
    return {
      id: project.id,
      name: project.name,
      inbox: Boolean(project.inbox),
      client: project.client,
      batch: project.batch ?? '',
      dueAt: project.dueAt,
      overdue: Boolean(project.dueAt && project.dueAt < today && confirmed < segments),
      note: project.note,
      archivedAt: project.archivedAt,
      documents: docs.length,
      words,
      segments,
      translated,
      confirmed,
      percent: segments ? Math.round((confirmed / segments) * 1000) / 10 : 0,
      statusCounts,
      minutes: time.total,
      running: Boolean(project.time.since),
      runningSince: project.time.since || '',
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      tmIds: project.tmIds,
      glossaryIds: project.glossaryIds,
      sourceLang: project.sourceLang || '',
      targetLang: project.targetLang || '',
      defaultWriteTmId: project.defaultWriteTmId,
    }
  },

  listProjects() {
    const rows = [...this.projects.values()].map((project) => this.projectSummary(project))
    const inbox = rows.filter((row) => row.inbox)
    const rest = rows
      .filter((row) => !row.inbox)
      .sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)))
    const projects = [...rest, ...inbox]
    const running = projects.find((project) => project.running)
    return { projects, runningProjectId: running ? running.id : '', projectCount: rest.length }
  },

  projectDetail({ projectId } = {}) {
    const project = this.requireProject(projectId)
    const docs = this.projectDocuments(project).map((doc) => {
      const status = this.documentStatus(doc)
      return {
        id: doc.id,
        name: doc.name,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        segments: doc.segments.length,
        words: documentWords(doc),
        translated: status.translated,
        confirmed: status.confirmed,
        percent: status.percent,
        status: status.code,
        statusLabel: status.label,
        pending: status.pending,
        client: doc.client ?? '',
        batch: doc.batch ?? '',
        // 1.2.56：列表要显示格式小标签、行内「报告」要知道归属，所以行对象
        // 直接带上这三个字段，别让页面再去猜。
        format: doc.format || '',
        projectId: project.id,
        projectName: project.name,
        updatedAt: doc.updatedAt,
      }
    })
    return {
      project: this.projectSummary(project),
      documents: docs,
      sourceLang: project.sourceLang || '',
      targetLang: project.targetLang || '',
      languageLocked: Boolean(project.sourceLang && project.targetLang),
      brief: project.brief ? { ...project.brief } : null,
      ai: { ...(project.ai || {}) },
      aiOverrides: countAiOverrides(project.ai),
      note: project.note,
      resources: {
        tmIds: project.tmIds,
        glossaryIds: project.glossaryIds,
        defaultWriteTmId: project.defaultWriteTmId,
        effectiveTmIds: this.projectEffectiveTmIds(project),
        effectiveGlossaryIds: this.projectEffectiveGlossaryIds(project),
        inheritsTm: project.tmIds === null || project.tmIds === undefined,
        inheritsGlossary: project.glossaryIds === null || project.glossaryIds === undefined,
      },
      time: this.projectTimeStats(project),
      activeTimerProjectId: this.runningProjectId(),
    }
  },

  projectEffectiveTmIds(project) {
    const ids = project?.tmIds
    if (ids === null || ids === undefined) return [...this.mounts.tmIds]
    const known = new Set(this.tmLibraries.map((library) => library.tmId))
    return ids.filter((id) => known.has(id))
  },

  projectEffectiveGlossaryIds(project) {
    const ids = project?.glossaryIds
    if (ids === null || ids === undefined) return [...this.mounts.glossaryIds]
    const known = new Set(this.glossaryLibraries.map((library) => library.glossaryId))
    return ids.filter((id) => known.has(id))
  },

  runningProjectId() {
    for (const project of this.projects.values()) {
      if (project.time?.since) return project.id
    }
    return ''
  },

  /** 暂存区（伪项目）的当前名称，用于错误文案；用户可能已经改过名（1.2.53）。 */
  inboxName() {
    const inbox = this.projects?.get?.(INBOX_PROJECT_ID)
    return String(inbox?.name || INBOX_PROJECT_NAME)
  },

  /** 暂存区名与所有旧默认名都是系统保留名，新建或改名都不允许占用。 */
  assertProjectNameAvailable(name) {
    const inbox = this.projects.get(INBOX_PROJECT_ID)
    const reserved = new Set([INBOX_PROJECT_NAME, ...INBOX_LEGACY_NAMES])
    if (inbox?.name) reserved.add(inbox.name)
    const wanted = String(name).trim().toLowerCase()
    if ([...reserved].some((item) => item.trim().toLowerCase() === wanted)) {
      throw new CatError(
        'PROJECT_NAME_RESERVED',
        `「${this.inboxName()}」是系统保留的项目名，请换一个名字。`,
        422,
      )
    }
  },

  createProject({ name, client, batch, dueAt, note, brief, tmIds, glossaryIds, defaultWriteTmId, sourceLang, targetLang } = {}) {
    const stamp = now()
    const projectName = cleanText(name, MAX_PROJECT_NAME)
    if (!projectName) throw new CatError('PROJECT_NAME_REQUIRED', '项目名称不能为空。', 422)
    this.assertProjectNameAvailable(projectName)
    const pair = assertLanguagePair(
      sourceLang || this.settings.sourceLang,
      targetLang || this.settings.targetLang,
    )
    const project = {
      id: makeId('project'),
      name: projectName,
      client: cleanText(client, MAX_CLIENT),
      batch: cleanText(batch, MAX_CLIENT),
      dueAt: normalizeDueAt(dueAt),
      note: cleanText(note, MAX_NOTE),
      createdAt: stamp,
      updatedAt: stamp,
      archivedAt: null,
      sourceLang: pair.sourceLang,
      targetLang: pair.targetLang,
      brief: normalizeBrief(brief),
      tmIds: tmIds === undefined ? null : this.normalizeResourceIds('tm', tmIds),
      glossaryIds: glossaryIds === undefined ? null : this.normalizeResourceIds('glossary', glossaryIds),
      defaultWriteTmId:
        typeof defaultWriteTmId === 'string' && defaultWriteTmId.trim()
          ? this.requireTmLibrary(defaultWriteTmId.trim())
          : null,
      time: { entries: [], since: '' },
      docOrder: [],
    }
    this.projects.set(project.id, project)
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      this.projects.delete(project.id)
      throw error
    }
    return { project: this.projectSummary(project), projects: this.listProjects() }
  },

  /**
   * Patch a project. Only the fields present in the input change; `tmIds: null`
   * restores inheritance from the global mounts, and an explicit [] means this
   * project reads no TM / glossary at all. Renaming is just `name`.
   */
  updateProject(input = {}) {
    const project = this.requireProject(input.projectId)
    const has = (key) => Object.prototype.hasOwnProperty.call(input, key)
    if (project.inbox === true || project.id === INBOX_PROJECT_ID) {
      const locked = ['name', 'brief', 'tmIds', 'glossaryIds', 'defaultWriteTmId'].filter((key) => has(key))
      if (locked.length) {
        throw new CatError(
          'INBOX_PROJECT_LOCKED',
          `「${this.inboxName()}」是暂存区，不能设置项目名称、翻译预设或绑定的资源库；请先把文档移入项目。`,
          409,
        )
      }
    }
    const before = structuredClone(project)
    if (has('sourceLang') || has('targetLang')) {
      const next = assertLanguagePair(
        has('sourceLang') ? input.sourceLang : project.sourceLang,
        has('targetLang') ? input.targetLang : project.targetLang,
      )
      if (project.sourceLang && project.targetLang) {
        const changed =
          normalizeLanguage(next.sourceLang, '') !== normalizeLanguage(project.sourceLang, '') ||
          normalizeLanguage(next.targetLang, '') !== normalizeLanguage(project.targetLang, '')
        if (changed) {
          throw new CatError(
            'PROJECT_LANGUAGE_LOCKED',
            '项目的语言对在创建时确定，之后不能修改；如需更换语言对，请新建项目。',
            409,
            { project: project.name },
          )
        }
      }
      project.sourceLang = next.sourceLang
      project.targetLang = next.targetLang
    }
    if (has('name')) {
      const name = cleanText(input.name, MAX_PROJECT_NAME)
      if (!name) throw new CatError('PROJECT_NAME_REQUIRED', '项目名称不能为空。', 422)
      // The inbox itself may be renamed; every other project may not borrow its
      // name, or "move it out of 未分类" loses its one unambiguous destination.
      if (project.id !== INBOX_PROJECT_ID) this.assertProjectNameAvailable(name)
      project.name = name
    }
    if (has('client')) project.client = cleanText(input.client, MAX_CLIENT)
    if (has('batch')) project.batch = cleanText(input.batch, MAX_CLIENT)
    if (has('dueAt')) project.dueAt = normalizeDueAt(input.dueAt)
    if (has('note')) project.note = cleanText(input.note, MAX_NOTE)
    if (has('archivedAt') || has('archived')) {
      const archived = input.archived === true || input.archivedAt === true
      project.archivedAt = archived ? now() : null
    }
    if (has('brief')) {
      if (input.brief === null) delete project.brief
      else project.brief = normalizeBrief(input.brief)
    }
    if (has('tmIds')) project.tmIds = this.normalizeResourceIds('tm', input.tmIds)
    if (has('glossaryIds')) project.glossaryIds = this.normalizeResourceIds('glossary', input.glossaryIds)
    if (has('defaultWriteTmId')) {
      const id = String(input.defaultWriteTmId ?? '').trim()
      project.defaultWriteTmId = id ? this.requireTmLibrary(id) : null
    }
    const effectiveTm = this.projectEffectiveTmIds(project)
    if (project.defaultWriteTmId && !effectiveTm.includes(project.defaultWriteTmId)) {
      if (has('defaultWriteTmId')) {
        throw new CatError('TM_NOT_BOUND', '默认写入库必须在该项目绑定的翻译记忆库里。', 409)
      }
      project.defaultWriteTmId = null
    }
    project.updatedAt = now()
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      this.projects.set(project.id, before)
      throw error
    }
    return { project: this.projectSummary(project), projects: this.listProjects() }
  },

  /**
   * Deleting a project never deletes documents: they move to「未分类」.
   * The inbox itself cannot be deleted (rename it instead).
   */
  deleteProject({ projectId, confirm } = {}) {
    const project = this.requireProject(projectId)
    if (project.inbox || project.id === INBOX_PROJECT_ID) {
      throw new CatError('INBOX_PROJECT', `「${this.inboxName()}」项目不能删除；可以重命名它，或把文档移到别的项目。`, 409)
    }
    if (confirm !== true) {
      throw new CatError('CONFIRMATION_REQUIRED', '删除项目需要二次确认。', 409)
    }
    const released = []
    for (const doc of this.docs.values()) {
      if (doc.projectId === project.id) {
        doc.projectId = INBOX_PROJECT_ID
        doc.updatedAt = now()
        released.push(doc.id)
      }
    }
    this.projects.delete(project.id)
    this.touch()
    this.persist({ strict: true })
    return { deleted: project.id, released, projects: this.listProjects() }
  },

  assignDocumentProject({ documentId, projectId } = {}) {
    const doc = this.requireDocument(documentId)
    const target = String(projectId ?? '').trim() || INBOX_PROJECT_ID
    const project = this.requireProject(target)
    // 单篇移入也要过语言对门禁：批量接口一直有校验，单篇漏了会让汉译英的
    // 文档直接落进英译汉项目（1.2.46 修复）。移回未分类不校验。
    if (target !== INBOX_PROJECT_ID) this.assertProjectLanguageMatch(project, doc)
    const previous = doc.projectId || ''
    doc.projectId = target
    if (previous !== target) {
      const before = this.projects.get(previous)
      if (before && Array.isArray(before.docOrder)) {
        before.docOrder = before.docOrder.filter((id) => id !== doc.id)
      }
      const next = this.projects.get(target)
      if (next) {
        const order = this.projectDocumentOrder(next).filter((id) => id !== doc.id)
        next.docOrder = [...order, doc.id]
      }
    }
    doc.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return {
      documentId: doc.id,
      projectId: doc.projectId,
      document: this.documentSummary(doc),
      projects: this.listProjects(),
    }
  },

  /**
   * Reorder one document inside its project. `direction` is 'up' | 'down';
   * moving past either end is a no-op so the UI can disable those buttons.
   */
  moveProjectDocument({ projectId, documentId, direction, move } = {}) {
    const project = this.requireProject(projectId)
    const doc = this.requireDocument(documentId)
    if (doc.projectId !== project.id && !(project.inbox && !doc.projectId)) {
      throw new CatError('DOCUMENT_NOT_IN_PROJECT', '这篇文档不在该项目中。', 409)
    }
    const order = this.projectDocumentOrder(project)
    const index = order.indexOf(doc.id)
    if (index === -1) throw new CatError('DOCUMENT_NOT_IN_PROJECT', '这篇文档不在该项目中。', 409)
    // 1.2.56：除了上移/下移，还支持置顶/置底（move 参数优先）。
    const action = move || direction
    let next = index
    if (action === 'up') next = index - 1
    else if (action === 'down') next = index + 1
    else if (action === 'top') next = 0
    else if (action === 'bottom') next = order.length - 1
    else throw new CatError('INVALID_DIRECTION', '移动方向只能是 up、down、top 或 bottom。', 422)
    if (next < 0 || next >= order.length || next === index) {
      return { projectId: project.id, documentId: doc.id, order, changed: false }
    }
    const [item] = order.splice(index, 1)
    order.splice(next, 0, item)
    project.docOrder = order
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return { projectId: project.id, documentId: doc.id, order, changed: true }
  },

  /** 1.2.56：文档行「排序」菜单用，只需要 documentId 与 move。 */
  setDocumentMove({ documentId, move } = {}) {
    const doc = this.requireDocument(documentId)
    const projectId = doc.projectId || this.projectForDocument(doc)?.id
    if (!projectId) throw new CatError('DOCUMENT_NOT_IN_PROJECT', '这篇文档不在任何项目里。', 409)
    return this.moveProjectDocument({ projectId, documentId: doc.id, move })
  },

  /**
   * A project fixes its language pair when it is created. A project created
   * before 1.2.27 has no pair yet: the first document that joins defines it,
   * and every later document must match.
   */
  adoptProjectLanguages(project, doc) {
    if (project.sourceLang && project.targetLang) return false
    const source = normalizeLanguage(doc.sourceLang, '')
    const target = normalizeLanguage(doc.targetLang, '')
    if (!source || !target) return false
    project.sourceLang = source
    project.targetLang = target
    project.updatedAt = now()
    return true
  },

  assertProjectLanguageMatch(project, doc) {
    if (!project.sourceLang || !project.targetLang) return
    const source = normalizeLanguage(doc.sourceLang, '')
    const target = normalizeLanguage(doc.targetLang, '')
    // 1.2.51：按语言族比较。en / en-GB / en-US 视为同一种语言，只是地区习惯不同；
    // zh-CN 与 zh-TW 仍算不同族（简/繁），方向（源→目标）分别比较。
    if (
      sameLanguageFamily(source, project.sourceLang) &&
      sameLanguageFamily(target, project.targetLang)
    ) {
      return
    }
    throw new CatError(
      'PROJECT_LANGUAGE_MISMATCH',
      `《${doc.name}》的语言对是 ${source} → ${target}，与项目「${project.name}」的 ${project.sourceLang} → ${project.targetLang} 不一致。请把文档放到对应语言对的项目里，或新建一个项目。`,
      409,
      { document: doc.name, source, target, project: project.name, projectSource: project.sourceLang, projectTarget: project.targetLang },
    )
  },

  /** Bulk assignment used by the project editor; `replace` also moves others out. */
  undoProjectMemory({ results } = {}) {
    const list = Array.isArray(results) ? results : []
    for (const result of list) this.undoTMWrite(result)
    this.persist()
    return { undone: list.filter((result) => result?.created).length }
  },

  backfillProjectMemory({ projectId, documentId, allowGlobal = false, preview = false } = {}) {
    const project = this.requireProject(projectId)
    const doc = this.requireDocument(documentId)
    if (doc.projectId !== project.id) {
      throw new CatError(
        'DOCUMENT_NOT_IN_PROJECT',
        'This document does not belong to the project.',
        422,
        '这篇文档不在该项目中。',
      )
    }
    if (!project.defaultWriteTmId) {
      const candidate = (this.tm || [])[0] || null
      if (!candidate) {
        return { tmId: null, written: 0, skipped: 0, ids: [], needsGlobal: false }
      }
      if (!allowGlobal) {
        return {
          tmId: null,
          written: 0,
          skipped: 0,
          ids: [],
          needsGlobal: true,
          globalTmId: candidate.id,
          globalTmName: candidate.name,
        }
      }
      if (preview) {
        return { tmId: candidate.id, written: 0, skipped: 0, ids: [], needsGlobal: true, globalTmName: candidate.name }
      }
      return {
        ...this.writeConfirmedSegments({ doc, tmId: candidate.id, project }),
        needsGlobal: true,
        globalTmId: candidate.id,
        globalTmName: candidate.name,
      }
    }
    const tmId = project.defaultWriteTmId
    if (project.tmIds && project.tmIds.length && !project.tmIds.includes(tmId)) {
      throw new CatError(
        'TM_NOT_MOUNTED',
        'The default write memory is not mounted by this project.',
        422,
        '项目默认写库没有挂载在这个项目上。',
      )
    }
    return this.writeConfirmedSegments({ doc, tmId, project })
  },

  writeConfirmedSegments({ doc, tmId, project = null } = {}) {
    const ids = []
    const results = []
    let written = 0
    let skipped = 0
    const segments = Array.isArray(doc.segments) ? doc.segments : []
    for (const segment of segments) {
      if (segment.status !== 'confirmed') continue
      const target = String(segment.target || '').trim()
      const source = String(segment.source || '').trim()
      if (!target || !source) continue
      const result = this.writeTMEntry({
        source,
        target,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        tmId,
        context: project ? project.name : doc.name,
      })
      if (result?.created) {
        ids.push(result.entry.id)
        results.push(result)
        written += 1
      } else {
        skipped += 1
      }
    }
    return { tmId, written, skipped, ids, results, needsGlobal: false }
  },

  assignProjectDocuments({ projectId, documentIds, replace = false } = {}) {
    // 「未分类」在界面上的 id 是空串：这里要和单篇接口一样回落，否则
    // 批量「放入未分类」会被 requireProject 直接拒绝（1.2.46 修复）。
    const targetId = String(projectId ?? '').trim() || INBOX_PROJECT_ID
    const project = this.requireProject(targetId)
    const wanted = new Set(
      (Array.isArray(documentIds) ? documentIds : [])
        .map((id) => String(id ?? '').trim())
        .filter(Boolean),
    )
    const joining = [...this.docs.values()].filter(
      (doc) => wanted.has(doc.id) && doc.projectId !== project.id,
    )
    // Validate the whole batch before touching anything: a rejected document
    // must not leave half the batch assigned.
    if (project.id !== INBOX_PROJECT_ID) {
      for (const doc of joining) this.assertProjectLanguageMatch(project, doc)
    }
    const assigned = []
    const released = []
    for (const doc of this.docs.values()) {
      if (wanted.has(doc.id)) {
        if (doc.projectId !== project.id) {
          doc.projectId = project.id
          doc.updatedAt = now()
          this.adoptProjectLanguages(project, doc)
          assigned.push(doc.id)
        }
      } else if (replace && doc.projectId === project.id) {
        doc.projectId = INBOX_PROJECT_ID
        doc.updatedAt = now()
        released.push(doc.id)
      }
    }
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return {
      project: this.projectSummary(project),
      assigned,
      released,
      projects: this.listProjects(),
      documents: [...this.docs.values()].map((doc) => this.documentSummary(doc)),
    }
  },

  /** Aggregated analysis: same buckets as one document, summed across the project. */
  projectAnalysis({ projectId } = {}) {
    const project = this.requireProject(projectId)
    const docs = this.projectDocuments(project)
    const totals = {
      segments: 0,
      words: 0,
      characters: 0,
      translated: 0,
      confirmed: 0,
      duplicates: 0,
      buckets: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
      bucketWords: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
      bucketCharacters: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
      weighted: 0,
    }
    const rows = []
    const failed = []
    for (const doc of docs) {
      try {
        const report = this.analyzeDocument({ documentId: doc.id })
        const row = {
          id: doc.id,
          name: doc.name,
          sourceLang: doc.sourceLang,
          targetLang: doc.targetLang,
          segments: report.segments ?? doc.segments.length,
          words: report.words ?? 0,
          characters: report.characters ?? 0,
          translated: report.translated ?? 0,
          confirmed: report.confirmed ?? 0,
          duplicates: report.duplicates?.groups ?? 0,
          buckets: { ...totals.buckets, ...(report.buckets ?? {}) },
          bucketWords: { ...totals.bucketWords, ...(report.bucketWords ?? {}) },
          bucketCharacters: { ...totals.bucketCharacters, ...(report.bucketCharacters ?? {}) },
          weighted: report.leverage?.weighted ?? 0,
          status: this.documentStatus(doc).code,
        }
        rows.push(row)
        totals.segments += row.segments
        totals.words += row.words
        totals.characters += row.characters
        totals.translated += row.translated
        totals.confirmed += row.confirmed
        totals.duplicates += row.duplicates
        totals.weighted += row.weighted
        for (const key of Object.keys(totals.buckets)) {
          totals.buckets[key] += row.buckets[key] ?? 0
          totals.bucketWords[key] += row.bucketWords[key] ?? 0
          totals.bucketCharacters[key] += row.bucketCharacters[key] ?? 0
        }
      } catch (error) {
        failed.push(`${doc.name}: ${error?.message ?? error}`)
      }
    }
    const reused = totals.segments - totals.buckets.new
    // 报价只依赖上面的汇总数字，顺手算出来，避免再走一遍逐句段 TM 查询。
    const quote = this.quoteSummary({
      title: project.name,
      client: project.client,
      sourceLang: docs[0]?.sourceLang ?? '',
      targetLang: docs[0]?.targetLang ?? '',
      segments: totals.segments,
      totalWords: totals.words,
      totalCharacters: totals.characters,
      buckets: totals.buckets,
      wordBuckets: totals.bucketWords,
      charBuckets: totals.bucketCharacters,
    })
    return {
      projectId: project.id,
      documents: rows,
      totals: {
        ...totals,
        matched: reused,
        matchedPercent: totals.segments
          ? Math.round((reused / totals.segments) * 1000) / 10
          : 0,
      },
      quote,
      failed,
    }
  },

  /** Project-level quote: bucket totals from projectAnalysis, no second TM walk. */
  projectQuote({ projectId } = {}) {
    const project = this.requireProject(projectId)
    const analysis = this.projectAnalysis({ projectId: project.id })
    return {
      projectId: project.id,
      ...analysis.quote,
      analysis: { documents: analysis.documents, totals: analysis.totals },
      failed: analysis.failed,
    }
  },

  ensureProjectTime(project) {
    if (!project.time || typeof project.time !== 'object') project.time = { entries: [], since: '' }
    if (!Array.isArray(project.time.entries)) project.time.entries = []
    if (typeof project.time.since !== 'string') project.time.since = ''
    return project.time
  },

  projectTimeStats(project) {
    const time = this.ensureProjectTime(project)
    const { recorded, running, total } = projectMinutes(project)
    return {
      projectId: project.id,
      entries: [...time.entries]
        .sort((left, right) => String(right.at).localeCompare(String(left.at)))
        .map((entry) => ({ ...entry })),
      recordedMinutes: recorded,
      runningMinutes: running,
      totalMinutes: total,
      running: Boolean(time.since),
      since: time.since || '',
    }
  },

  projectTime({ projectId } = {}) {
    const project = this.requireProject(projectId)
    return this.projectTimeStats(project)
  },

  startProjectTimer({ projectId } = {}) {
    const project = this.requireProject(projectId)
    const running = this.runningProjectId()
    if (running === project.id)
      return {
        project: this.projectSummary(project),
        time: this.projectTimeStats(project),
        stopped: null,
        projects: this.listProjects(),
      }
    let stopped = null
    if (running) {
      const other = this.projects.get(running)
      if (other) {
        const entry = this.closeProjectTimer(other)
        stopped = { projectId: other.id, entry }
      }
    }
    const time = this.ensureProjectTime(project)
    time.since = now()
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return {
      project: this.projectSummary(project),
      time: this.projectTimeStats(project),
      stopped,
      projects: this.listProjects(),
    }
  },

  closeProjectTimer(project) {
    const time = this.ensureProjectTime(project)
    if (!time.since) return null
    const started = Date.parse(time.since)
    const minutes = Number.isFinite(started)
      ? Math.max(1, Math.round((Date.now() - started) / 60000))
      : 1
    const entry = {
      id: makeId('t'),
      at: time.since,
      minutes: clampInt(minutes, 1, MAX_ENTRY_MINUTES, 1),
      note: '',
    }
    time.entries.push(entry)
    if (time.entries.length > MAX_TIME_ENTRIES) {
      time.entries = time.entries.slice(-MAX_TIME_ENTRIES)
    }
    time.since = ''
    return entry
  },

  stopProjectTimer({ projectId } = {}) {
    const project = this.requireProject(projectId)
    const entry = this.closeProjectTimer(project)
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return {
      project: this.projectSummary(project),
      time: this.projectTimeStats(project),
      entry,
      projects: this.listProjects(),
    }
  },

  addTimeEntry({ projectId, minutes, note, at } = {}) {
    const project = this.requireProject(projectId)
    const value = Number(minutes)
    if (!Number.isFinite(value) || value <= 0) {
      throw new CatError('INVALID_MINUTES', '工时必须是大于 0 的分钟数。', 422)
    }
    const time = this.ensureProjectTime(project)
    const entry = {
      id: makeId('t'),
      at: isoOrEmpty(at) || now(),
      minutes: clampInt(Math.round(value), 1, MAX_ENTRY_MINUTES, 1),
      note: cleanText(note, 200),
    }
    time.entries.push(entry)
    if (time.entries.length > MAX_TIME_ENTRIES) {
      time.entries = time.entries.slice(-MAX_TIME_ENTRIES)
    }
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return {
      project: this.projectSummary(project),
      time: this.projectTimeStats(project),
      entry,
      projects: this.listProjects(),
    }
  },

  deleteTimeEntry({ projectId, entryId } = {}) {
    const project = this.requireProject(projectId)
    const time = this.ensureProjectTime(project)
    const id = String(entryId ?? '').trim()
    const before = time.entries.length
    time.entries = time.entries.filter((entry) => entry.id !== id)
    if (time.entries.length === before) {
      throw new CatError('TIME_ENTRY_NOT_FOUND', '找不到这条工时记录。', 404)
    }
    project.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return { project: this.projectSummary(project), time: this.projectTimeStats(project), projects: this.listProjects() }
  },

  /**
   * One ZIP for the whole project: every document's deliverables plus combined
   * analysis, QA and glossary sheets, a time log and a single readme.
   */
  exportProjectDelivery({ projectId, include = {} } = {}) {
    const project = this.requireProject(projectId)
    const docs = this.projectDocuments(project)
    if (!docs.length) {
      throw new CatError('PROJECT_EMPTY', '这个项目还没有文档，先添加文档再导出。', 422)
    }
    const want = {
      target: include.target !== false,
      bilingual: include.bilingual !== false,
      glossary: include.glossary !== false,
      qa: include.qa !== false,
      analysis: include.analysis !== false,
      notes: include.notes !== false,
      time: include.time !== false,
      readme: include.readme !== false,
    }
    const entries = []
    const skipped = []
    const perDoc = []
    const qaRows = []
    const noteSections = []
    const time = this.projectTimeStats(project)
    let high = 0
    let medium = 0
    let low = 0
    let totalSegments = 0
    let totalWords = 0
    let totalTranslated = 0
    let totalConfirmed = 0
    const used = new Set()

    const add = (name, data) => {
      if (!data) return
      let candidate = name
      let counter = 2
      while (used.has(candidate)) {
        const dot = name.lastIndexOf('.')
        candidate = dot > 0 ? `${name.slice(0, dot)}-${counter}${name.slice(dot)}` : `${name}-${counter}`
        counter += 1
      }
      used.add(candidate)
      entries.push({ name: candidate, data })
    }

    docs.forEach((doc, position) => {
      const checks = this.deliveryChecks({ documentId: doc.id })
      high += checks.counts.high
      medium += checks.counts.medium
      low += checks.counts.low
      totalSegments += checks.total
      totalTranslated += checks.translated
      totalConfirmed += checks.confirmed
      const words = documentWords(doc)
      totalWords += words
      const prefix = `${String(position + 1).padStart(2, '0')}_${safeBaseName(doc.name) || 'document'}`
      const targetTag = String(doc.targetLang || '').replace(/[^\w-]+/g, '')
      perDoc.push({
        name: doc.name,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        segments: checks.total,
        words,
        translated: checks.translated,
        confirmed: checks.confirmed,
        high: checks.counts.high,
        medium: checks.counts.medium,
        low: checks.counts.low,
      })
      if (want.target) {
        try {
          const file = exportFormat(this, doc, 'docx')
          if (file?.content) add(`${prefix}${targetTag ? `.${targetTag}` : ''}.docx`, file.content)
        } catch (error) {
          skipped.push(`${doc.name} target: ${error?.message ?? error}`)
        }
      }
      if (want.bilingual) {
        try {
          const file = exportFormat(this, doc, 'bilingual-docx')
          if (file?.content) add(`${prefix}.bilingual.docx`, file.content)
        } catch (error) {
          skipped.push(`${doc.name} bilingual: ${error?.message ?? error}`)
        }
      }
      if (want.qa) {
        for (const item of checks.items) {
          qaRows.push([doc.name, item.index + 1, item.code, item.severity, item.message])
        }
      }
      if (want.notes) {
        const lines = []
        for (let index = 0; index < doc.segments.length; index += 1) {
          const notes = Array.isArray(doc.segments[index].notes) ? doc.segments[index].notes : []
          for (const note of notes) {
            if (note.deletedAt) continue
            lines.push(`### 句段 ${index + 1}`, '', `- ${note.body ?? note.text ?? ''}`, '')
          }
        }
        if (lines.length) {
          noteSections.push(`## ${doc.name}`, '', ...lines)
        }
      }
    })

    const base = safeBaseName(project.name) || 'project'

    if (want.analysis) {
      const analysis = this.projectAnalysis({ projectId: project.id })
      const header = [
        'document',
        'segments',
        'words',
        'characters',
        'translated',
        'confirmed',
        'duplicates',
        'ice',
        'exact',
        'fuzzy85',
        'fuzzy70',
        'new',
        'weighted',
      ]
      const lines = [header.join(',')]
      for (const row of analysis.documents) {
        lines.push(
          [
            csvCell(row.name),
            row.segments,
            row.words,
            row.characters,
            row.translated,
            row.confirmed,
            row.duplicates,
            row.buckets.ice,
            row.buckets.exact,
            row.buckets.fuzzy85,
            row.buckets.fuzzy70,
            row.buckets.new,
            row.weighted,
          ].join(','),
        )
      }
      const totals = analysis.totals
      lines.push(
        [
          csvCell('TOTAL'),
          totals.segments,
          totals.words,
          totals.characters,
          totals.translated,
          totals.confirmed,
          totals.duplicates,
          totals.buckets.ice,
          totals.buckets.exact,
          totals.buckets.fuzzy85,
          totals.buckets.fuzzy70,
          totals.buckets.new,
          totals.weighted,
        ].join(','),
      )
      add(`${base}.analysis.csv`, withBom(`${lines.join('\n')}\n`))
      for (const failure of analysis.failed) skipped.push(`analysis: ${failure}`)
    }

    if (want.glossary) {
      const ids = new Set(this.projectEffectiveGlossaryIds(project))
      const rows = this.glossary.filter((entry) => ids.has(entry.glossaryId || 'default'))
      if (rows.length) {
        add(`${base}.glossary.csv`, withBom(glossaryToCsv(rows)))
      }
    }

    if (want.qa && qaRows.length) {
      const lines = ['document,index,code,severity,message']
      for (const row of qaRows) {
        lines.push([csvCell(row[0]), row[1], csvCell(row[2]), csvCell(row[3]), csvCell(row[4])].join(','))
      }
      add(`${base}.qa.csv`, withBom(`${lines.join('\n')}\n`))
    }

    if (want.notes && noteSections.length) {
      add(`${base}.notes.md`, `# 批注汇总\n\n${noteSections.join('\n')}`)
    }

    if (want.time) {
      const lines = ['date,minutes,note']
      for (const entry of time.entries) {
        lines.push([csvCell(entry.at), entry.minutes, csvCell(entry.note)].join(','))
      }
      if (time.runningMinutes > 0) {
        lines.push([csvCell(time.since), time.runningMinutes, csvCell('running timer')].join(','))
      }
      lines.push(['', time.totalMinutes, csvCell('TOTAL')].join(','))
      add(`${base}.time.csv`, withBom(`${lines.join('\n')}\n`))
    }

    if (want.readme) {
      const lines = [
        `项目交付说明 · ${project.name}`,
        '',
        `客户：${project.client || '（未填写）'}`,
        `截止日期：${project.dueAt || '（未填写）'}`,
        `文档数：${docs.length}`,
        `句段：${totalSegments}（已译 ${totalTranslated}，已确认 ${totalConfirmed}）`,
        `字数：${totalWords}`,
        `工时：${Math.floor(time.totalMinutes / 60)} 小时 ${time.totalMinutes % 60} 分`,
        '',
        `交付前检查：高危 ${high}　复核 ${medium}　提示 ${low}`,
        '',
        '文档清单：',
        ...perDoc.map(
          (row) =>
            `- ${row.name}（${row.sourceLang} → ${row.targetLang}）：${row.segments} 段 / ${row.words} 字，已确认 ${row.confirmed}${row.high ? `，高危 ${row.high}` : ''}`,
        ),
      ]
      if (project.note) lines.push('', '项目备注：', project.note)
      if (skipped.length) lines.push('', '未能打包的附件：', ...skipped.map((item) => `- ${item}`))
      lines.push('', `生成时间：${now()}`, `工具：AI辅助翻译 ${CAIT_VERSION}`)
      add(`${base}.交付说明.txt`, `${lines.join('\n')}\n`)
    }

    if (!entries.length) {
      throw new CatError('DELIVERY_EMPTY', '交付包里没有任何文件：请先确认译文，或检查导出选项。', 422)
    }

    return {
      projectId: project.id,
      filename: `${base}.delivery.zip`,
      mime: 'application/zip',
      content: createZip(entries),
      entries: entries.map((entry) => entry.name),
      skipped,
      counts: { high, medium, low },
    }
  },

  /**
   * 项目翻译报告：文档清单与各自状态、匹配分析、质检汇总、工时与报价，
   * 一次导出 CSV（给表格）或 HTML（可直接打印成 PDF）。
   */
  projectReport({ projectId, format = 'html' } = {}) {
    const project = this.requireProject(projectId)
    const docs = this.projectDocuments(project)
    if (!docs.length) {
      throw new CatError('PROJECT_EMPTY', '这个项目还没有文档，先添加文档再生成报告。', 422)
    }
    const analysis = this.projectAnalysis({ projectId: project.id })
    const quote = this.quoteSummary({
      title: project.name,
      client: project.client,
      segments: analysis.totals.segments,
      totalWords: analysis.totals.words,
      totalCharacters: analysis.totals.characters,
      buckets: analysis.totals.buckets,
      wordBuckets: analysis.totals.bucketWords,
      charBuckets: analysis.totals.bucketCharacters,
    })
    const time = this.projectTimeStats(project)
    const docsRows = docs.map((doc) => {
      const status = this.documentStatus(doc)
      const row = analysis.documents.find((entry) => entry.id === doc.id) ?? {}
      const checks = this.deliveryChecks({ documentId: doc.id })
      return {
        id: doc.id,
        name: doc.name,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        segments: doc.segments.length,
        words: documentWords(doc),
        status: status.code,
        statusLabel: status.label,
        percent: status.percent,
        confirmed: status.confirmed,
        translated: status.translated,
        duplicates: row.duplicates ?? 0,
        buckets: row.buckets ?? { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
        weighted: row.weighted ?? 0,
        high: checks.counts.high,
        medium: checks.counts.medium,
        low: checks.counts.low,
        items: checks.items,
      }
    })
    // 1.2.59：项目级报告也用统一命名（项目名-首篇名等N篇-报告-日期），
    // 不再用「项目名.report」这种带两个点、Excel 打开也不好看的写法。
    const base = reportBaseName({
      projectNames: [project.name],
      documents: docsRows,
      verb: '报告',
    })
    if (String(format).toLowerCase() === 'csv') {
      return {
        projectId: project.id,
        filename: `${base}.csv`,
        mime: 'text/csv; charset=utf-8',
        content: withBom(projectReportCsv(project, docsRows, analysis, quote, time)),
        documents: docsRows.length,
      }
    }
    return {
      projectId: project.id,
      filename: `${base}.html`,
      mime: 'text/html; charset=utf-8',
      content: projectReportHtml(project, docsRows, analysis, quote, time),
      documents: docsRows.length,
    }
  },

  /**
   * 1.2.55：多篇合并报告。批量报告只出一份文件——CSV 是一张表（每篇一行），
   * HTML 是一页（每篇一节），避免一次下载一堆文件。
   */
  reportDocuments({ documentIds = [], format = 'html' } = {}) {
    const ids = [...new Set((Array.isArray(documentIds) ? documentIds : []).filter(Boolean))]
    if (!ids.length) {
      throw new CatError('DOCUMENT_IDS_REQUIRED', '请先选择要生成报告的文档。', 422)
    }
    const rows = []
    for (const id of ids) {
      const doc = this.docs.get(id)
      if (!doc) continue
      const status = this.documentStatus(doc)
      const analysis = this.analyzeDocument({ documentId: doc.id })
      const checks = this.deliveryChecks({ documentId: doc.id })
      rows.push({
        id: doc.id,
        name: doc.name,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        segments: doc.segments.length,
        words: analysis.words ?? documentWords(doc),
        statusLabel: status.label,
        percent: status.percent,
        confirmed: status.confirmed,
        translated: status.translated,
        buckets: analysis.buckets ?? {},
        high: checks.counts.high,
        medium: checks.counts.medium,
        low: checks.counts.low,
      })
    }
    if (!rows.length) {
      throw new CatError('DOCUMENT_NOT_FOUND', '选中的文档都不存在了，请刷新列表。', 404)
    }
    // 1.2.56：文件名按「项目域-首篇名等N篇-报告-日期」生成。
    const projectNames = []
    for (const row of rows) {
      const doc = this.docs.get(row.id)
      const project = doc ? this.projectForDocument(doc) : null
      projectNames.push(project ? project.name : '')
    }
    const base = reportBaseName({ projectNames, documents: rows, verb: '报告' })
    if (String(format).toLowerCase() === 'csv') {
      return {
        filename: `${base}.csv`,
        mime: 'text/csv; charset=utf-8',
        content: withBom(reportDocumentsCsv(rows)),
        documents: rows.length,
      }
    }
    return {
      filename: `${base}.html`,
      mime: 'text/html; charset=utf-8',
      content: reportDocumentsHtml(rows),
      documents: rows.length,
    }
  },

  /** 单篇文档的翻译报告：状态、匹配分析、质检、报价，CSV 或 HTML。 */
  documentReport({ documentId, format = 'html' } = {}) {    const doc = this.requireDocument(documentId)
    const status = this.documentStatus(doc)
    const analysis = this.analyzeDocument({ documentId: doc.id })
    const quote = this.quoteDocument({ documentId: doc.id })
    const checks = this.deliveryChecks({ documentId: doc.id })
    const base = `${safeBaseName(doc.name) || 'document'}.report`
    if (String(format).toLowerCase() === 'csv') {
      return {
        documentId: doc.id,
        filename: `${base}.csv`,
        mime: 'text/csv; charset=utf-8',
        content: withBom(documentReportCsv(doc, status, analysis, quote, checks)),
      }
    }
    return {
      documentId: doc.id,
      filename: `${base}.html`,
      mime: 'text/html; charset=utf-8',
      content: documentReportHtml(doc, status, analysis, quote, checks),
    }
  },
}

/** 1.2.55：多篇合并报告——CSV 一张表，每篇一行。 */
function reportDocumentsCsv(rows) {
  const header = [
    '文档',
    '状态',
    '句段',
    '字数',
    '已确认',
    '进度',
    'ICE',
    '精确',
    '模糊85',
    '模糊70',
    '新',
    '高风险',
    '中风险',
    '低风险',
  ]
  const lines = [header.join(',')]
  for (const row of rows) {
    const buckets = row.buckets ?? {}
    lines.push(
      [
        csvCell(row.name),
        csvCell(row.statusLabel),
        row.segments,
        row.words,
        row.confirmed,
        `${row.percent}%`,
        buckets.ice ?? 0,
        buckets.exact ?? 0,
        buckets.fuzzy85 ?? 0,
        buckets.fuzzy70 ?? 0,
        buckets.new ?? 0,
        row.high,
        row.medium,
        row.low,
      ].join(','),
    )
  }
  return `${lines.join('\r\n')}\r\n`
}

/** 1.2.55：多篇合并报告——HTML 一页，先汇总再逐篇一节。 */
function reportDocumentsHtml(rows) {
  const summary = rows
    .map(
      (row) =>
        `<tr><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.statusLabel)}</td>` +
        `<td class="num">${row.segments}</td><td class="num">${row.words}</td>` +
        `<td class="num">${row.percent}%</td><td class="num">${row.high}</td></tr>`,
    )
    .join('\n')
  const sections = [
    `<h2>一、文档汇总</h2><table><thead><tr><th>文档</th><th>状态</th>` +
      `<th class="num">句段</th><th class="num">字数</th><th class="num">进度</th>` +
      `<th class="num">高风险</th></tr></thead><tbody>${summary}</tbody></table>`,
  ]
  rows.forEach((row, index) => {
    const buckets = row.buckets ?? {}
    sections.push(
      `<h2>${index + 2}、${escapeHtml(row.name)}</h2>` +
        `<table><tbody>` +
        `<tr><th>语言对</th><td>${escapeHtml(row.sourceLang)} → ${escapeHtml(row.targetLang)}</td>` +
        `<th>状态</th><td>${escapeHtml(row.statusLabel)}</td></tr>` +
        `<tr><th>句段 / 字数</th><td>${row.segments} / ${row.words}</td>` +
        `<th>进度</th><td>${row.percent}%（已确认 ${row.confirmed}）</td></tr>` +
        `<tr><th>匹配分布</th><td colspan="3">ICE ${buckets.ice ?? 0} · 精确 ${buckets.exact ?? 0} · ` +
        `模糊85 ${buckets.fuzzy85 ?? 0} · 模糊70 ${buckets.fuzzy70 ?? 0} · 新 ${buckets.new ?? 0}</td></tr>` +
        `<tr><th>质检</th><td colspan="3">高风险 ${row.high} · 中 ${row.medium} · 低 ${row.low}</td></tr>` +
        `</tbody></table>`,
    )
  })
  return reportHtml({ title: '文档翻译报告', subtitle: `${rows.length} 篇文档`, sections })
}

function projectReportCsv(project, docsRows, analysis, quote, time) {
  const header = [
    'document',
    'language',
    'segments',
    'words',
    'status',
    'percent',
    'confirmed',
    'duplicates',
    'ice',
    'exact',
    'fuzzy85',
    'fuzzy70',
    'new',
    'weighted',
    'blocking',
    'review',
    'notice',
  ]
  const lines = [header.join(',')]
  for (const row of docsRows) {
    lines.push(
      [
        csvCell(row.name),
        csvCell(`${row.sourceLang}->${row.targetLang}`),
        row.segments,
        row.words,
        csvCell(row.statusLabel),
        row.percent,
        row.confirmed,
        row.duplicates,
        row.buckets.ice,
        row.buckets.exact,
        row.buckets.fuzzy85,
        row.buckets.fuzzy70,
        row.buckets.new,
        row.weighted,
        row.high,
        row.medium,
        row.low,
      ].join(','),
    )
  }
  const totals = analysis.totals
  const sum = (key) => docsRows.reduce((value, row) => value + (row[key] ?? 0), 0)
  lines.push(
    [
      csvCell('TOTAL'),
      '',
      totals.segments,
      totals.words,
      csvCell(`${docsRows.filter((row) => row.status === 'done').length} done`),
      totals.segments ? Math.round((totals.confirmed / totals.segments) * 100) : 0,
      totals.confirmed,
      totals.duplicates,
      totals.buckets.ice,
      totals.buckets.exact,
      totals.buckets.fuzzy85,
      totals.buckets.fuzzy70,
      totals.buckets.new,
      totals.weighted,
      sum('high'),
      sum('medium'),
      sum('low'),
    ].join(','),
  )
  lines.push('')
  lines.push('metric,value')
  for (const [key, value] of [
    ['project', project.name],
    ['client', project.client],
    ['due_at', project.dueAt],
    ['documents', docsRows.length],
    ['segments', totals.segments],
    ['words', totals.words],
    ['characters', totals.characters],
    ['confirmed', totals.confirmed],
    ['minutes', time.totalMinutes],
    ['currency', quote.currency],
    ['rate', quote.rate],
    ['unit', quote.unit],
    ['quote_subtotal', quote.subtotal],
    ['quote_total', quote.total],
    ['generated_at', quote.generatedAt],
  ]) {
    lines.push([csvCell(key), csvCell(value)].join(','))
  }
  return `${lines.join('\n')}\n`
}

function documentReportCsv(doc, status, analysis, quote, checks) {
  const lines = ['metric,value']
  const rows = [
    ['document', doc.name],
    ['languages', `${doc.sourceLang}->${doc.targetLang}`],
    ['segments', analysis.segments],
    ['words', analysis.words],
    ['characters', analysis.characters],
    ['status', status.label],
    ['percent', status.percent],
    ['confirmed', status.confirmed],
    ['translated', status.translated],
    ['duplicates', analysis.duplicates.groups],
    ['weighted', analysis.leverage.weighted],
    ['blocking', checks.counts.high],
    ['review', checks.counts.medium],
    ['notice', checks.counts.low],
    ['currency', quote.currency],
    ['rate', quote.rate],
    ['unit', quote.unit],
    ['quote_subtotal', quote.subtotal],
    ['quote_total', quote.total],
    ['generated_at', quote.generatedAt],
  ]
  for (const key of Object.keys(analysis.buckets)) {
    rows.push([`bucket_${key}_segments`, analysis.buckets[key]])
    rows.push([`bucket_${key}_words`, analysis.bucketWords?.[key] ?? 0])
  }
  for (const [key, value] of rows) lines.push([csvCell(key), csvCell(value)].join(','))
  return `${lines.join('\n')}\n`
}

function statusBadge(code, label) {
  return `<span class="badge ${escapeHtml(code)}">${escapeHtml(label)}</span>`
}

function kpi(label, value) {
  return `<div class="kpi"><b>${escapeHtml(value)}</b><span>${escapeHtml(label)}</span></div>`
}

function projectReportHtml(project, docsRows, analysis, quote, time) {
  const totals = analysis.totals
  const done = docsRows.filter((row) => row.status === 'done').length
  const sum = (key) => docsRows.reduce((value, row) => value + (row[key] ?? 0), 0)
  const percent = totals.segments ? Math.round((totals.confirmed / totals.segments) * 100) : 0
  const sections = []

  sections.push(`<h1>项目翻译报告 · ${escapeHtml(project.name)}</h1>`)
  sections.push(
    `<p class="subtitle">客户：${escapeHtml(project.client || '（未填写）')} · 截止日期：${escapeHtml(project.dueAt || '（未填写）')} · 生成时间：${escapeHtml(quote.generatedAt)}</p>`,
  )
  sections.push(
    `<div class="kpis">
      ${kpi('文档', String(docsRows.length))}
      ${kpi('已完成', `${done}/${docsRows.length}`)}
      ${kpi('句段', String(totals.segments))}
      ${kpi('字数', String(totals.words))}
      ${kpi('确认进度', `${percent}%`)}
      ${kpi('工时', `${Math.floor(time.totalMinutes / 60)}h ${time.totalMinutes % 60}m`)}
      ${kpi('报价', `${quote.total} ${quote.currency}`)}
    </div>`,
  )

  sections.push('<h2>文档状态</h2>')
  sections.push(`<table><thead><tr>
    <th>文档</th><th>语言对</th><th class="num">句段</th><th class="num">字数</th>
    <th>状态</th><th class="num">进度</th><th class="num">重复</th>
    <th class="num">高危</th><th class="num">复核</th><th class="num">提示</th>
  </tr></thead><tbody>`)
  for (const row of docsRows) {
    sections.push(`<tr>
      <td>${escapeHtml(row.name)}</td>
      <td class="muted">${escapeHtml(row.sourceLang)} → ${escapeHtml(row.targetLang)}</td>
      <td class="num">${row.segments}</td>
      <td class="num">${row.words}</td>
      <td>${statusBadge(row.status, row.statusLabel)}</td>
      <td class="num">${row.percent}%</td>
      <td class="num">${row.duplicates}</td>
      <td class="num">${row.high}</td>
      <td class="num">${row.medium}</td>
      <td class="num">${row.low}</td>
    </tr>`)
  }
  sections.push('</tbody></table>')

  sections.push('<h2>匹配分析</h2>')
  sections.push(
    `<p class="muted">匹配率 ${escapeHtml(String(totals.matchedPercent))}%（${totals.matched}/${totals.segments} 句段），加权字数 ${escapeHtml(String(totals.weighted))}。</p>`,
  )
  sections.push(`<table><thead><tr>
    <th>档位</th><th class="num">句段</th><th class="num">字数</th><th class="num">系数</th><th class="num">金额</th>
  </tr></thead><tbody>`)
  for (const line of quote.lines) {
    sections.push(`<tr><td>${escapeHtml(line.label)}</td><td class="num">${line.segments}</td><td class="num">${line.words}</td><td class="num">${line.discount}</td><td class="num">${line.amount}</td></tr>`)
  }
  sections.push(`<tr><td><b>合计</b></td><td class="num">${totals.segments}</td><td class="num">${totals.words}</td><td></td><td class="num"><b>${quote.total} ${escapeHtml(quote.currency)}</b></td></tr>`)
  sections.push('</tbody></table>')
  sections.push(
    `<p class="muted">单价 ${escapeHtml(String(quote.rate))} ${escapeHtml(quote.currency)} / ${escapeHtml(quote.unitLabel)} · 小计 ${escapeHtml(String(quote.subtotal))} · 最低收费 ${escapeHtml(String(quote.minimum))} · 合计 ${escapeHtml(String(quote.total))} ${escapeHtml(quote.currency)}</p>`,
  )

  const issueRows = []
  for (const row of docsRows) {
    for (const item of reportItems(row.items)) {
      issueRows.push(`<tr><td>${escapeHtml(row.name)}</td><td class="num">${item.index + 1}</td><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.severity)}</td><td>${escapeHtml(item.message)}</td></tr>`)
    }
  }
  sections.push('<h2>交付前检查</h2>')
  sections.push(`<p class="muted">高危 ${sum('high')} · 复核 ${sum('medium')} · 提示 ${sum('low')}</p>`)
  if (issueRows.length) {
    sections.push('<table><thead><tr><th>文档</th><th class="num">句段</th><th>代码</th><th>级别</th><th>说明</th></tr></thead><tbody>')
    sections.push(...issueRows)
    sections.push('</tbody></table>')
  }

  sections.push('<h2>工时</h2>')
  sections.push(
    `<p class="muted">已记录 ${time.recordedMinutes} 分${time.running ? ` · 计时中 ${time.runningMinutes} 分` : ''} · 合计 ${time.totalMinutes} 分</p>`,
  )
  if (time.entries.length) {
    sections.push('<table><thead><tr><th>时间</th><th class="num">分钟</th><th>备注</th></tr></thead><tbody>')
    for (const entry of reportItems(time.entries)) {
      sections.push(`<tr><td>${escapeHtml(entry.at)}</td><td class="num">${entry.minutes}</td><td>${escapeHtml(entry.note)}</td></tr>`)
    }
    sections.push('</tbody></table>')
  }

  if (project.note) {
    sections.push('<h2>项目备注</h2>')
    sections.push(`<p>${escapeHtml(project.note)}</p>`)
  }
  if (analysis.failed.length) {
    sections.push('<h2>未能分析的文档</h2>')
    sections.push(`<ul>${analysis.failed.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`)
  }

  return reportHtml({
    title: `项目翻译报告 · ${project.name}`,
    subtitle: project.client,
    sections,
  })
}

function documentReportHtml(doc, status, analysis, quote, checks) {
  const sections = []
  sections.push(`<h1>文档翻译报告 · ${escapeHtml(doc.name)}</h1>`)
  sections.push(
    `<p class="subtitle">${escapeHtml(doc.sourceLang)} → ${escapeHtml(doc.targetLang)} · 生成时间：${escapeHtml(quote.generatedAt)}</p>`,
  )
  sections.push(
    `<div class="kpis">
      ${kpi('状态', status.label)}
      ${kpi('进度', `${status.percent}%`)}
      ${kpi('句段', String(analysis.segments))}
      ${kpi('字数', String(analysis.words))}
      ${kpi('字符', String(analysis.characters))}
      ${kpi('匹配率', `${analysis.matched.percent}%`)}
      ${kpi('报价', `${quote.total} ${quote.currency}`)}
    </div>`,
  )

  sections.push('<h2>匹配分析</h2>')
  sections.push('<table><thead><tr><th>档位</th><th class="num">句段</th><th class="num">字数</th><th class="num">系数</th><th class="num">金额</th></tr></thead><tbody>')
  for (const line of quote.lines) {
    sections.push(`<tr><td>${escapeHtml(line.label)}</td><td class="num">${line.segments}</td><td class="num">${line.words}</td><td class="num">${line.discount}</td><td class="num">${line.amount}</td></tr>`)
  }
  sections.push(`<tr><td><b>合计</b></td><td class="num">${analysis.segments}</td><td class="num">${analysis.words}</td><td></td><td class="num"><b>${quote.total} ${escapeHtml(quote.currency)}</b></td></tr>`)
  sections.push('</tbody></table>')
  sections.push(
    `<p class="muted">单价 ${escapeHtml(String(quote.rate))} ${escapeHtml(quote.currency)} / ${escapeHtml(quote.unitLabel)} · 小计 ${escapeHtml(String(quote.subtotal))} · 最低收费 ${escapeHtml(String(quote.minimum))}</p>`,
  )

  sections.push('<h2>交付前检查</h2>')
  sections.push(`<p class="muted">高危 ${checks.counts.high} · 复核 ${checks.counts.medium} · 提示 ${checks.counts.low}</p>`)
  if (checks.items.length) {
    sections.push('<table><thead><tr><th class="num">句段</th><th>代码</th><th>级别</th><th>说明</th></tr></thead><tbody>')
    for (const item of reportItems(checks.items)) {
      sections.push(`<tr><td class="num">${item.index + 1}</td><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.severity)}</td><td>${escapeHtml(item.message)}</td></tr>`)
    }
    sections.push('</tbody></table>')
  }

  return reportHtml({
    title: `文档翻译报告 · ${doc.name}`,
    subtitle: `${doc.sourceLang} → ${doc.targetLang}`,
    sections,
  })
}
