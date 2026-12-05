import { CatError } from './errors.js'
import { cleanText, now } from './text-utils.js'
import { normalizeSegmentState } from './segment-state.js'
import { contextOf } from './context.js'
import { missingInlineTokens } from './formats.js'
import { similarity } from './similarity.js'
import { looksLikeLanguage } from './lang.js'


/**
 * segments: part of the CatStore API, registered in lib/store-mixins.js.
 */
export const documentSegmentMethods = {
  selectSegment({ documentId, index } = {}) {
    const doc = this.requireDocument(documentId)
    const target = Number(index ?? doc.cursor)
    this.findSegment(doc, target)
    doc.cursor = target
    doc.updatedAt = now()
    this.touch()
    this.schedulePersist()
    return { cursor: doc.cursor, current: this.segmentDetail(doc, doc.cursor) }
  },

  saveDraft({ documentId, index, target } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    const value = cleanText(target, '译文')
    if (segment.locked && value !== segment.target) {
      throw new CatError('SEGMENT_LOCKED', '该句段已锁定，请先解锁再编辑。')
    }
    if (value !== segment.target) {
      // Editing a confirmed segment invalidates the confirmation: the stored
      // TM entry still holds the old wording until the next confirmation.
      // Dropping confirmedAt here is what keeps "confirmed" from lying.
      segment.confirmedAt = null
      segment.target = value
      segment.updatedAt = now()
      doc.updatedAt = segment.updatedAt
      // Typed by a human. A model proposal stays visible next to it for
      // reference until it is adopted or replaced.
      if (value) segment.origin = 'manual'
      // Duplicates of this source follow the human's wording instead of
      // keeping a stale copy. Confirmed siblings are never touched.
      if (value) this.propagateEdit(doc, segmentIndex)
    }
    normalizeSegmentState(segment)
    this.touch()
    this.schedulePersist()
    return {
      segment: this.segmentView(segment, segmentIndex),
      cursor: doc.cursor,
    }
  },

  /**
   * 1.2.47：把指定句段的原文复制成译文并记为已完成，**不写记忆库**。
   * 混排文档里「这段本来就是目标语」时用它：交付时原文不丢、进度正常推进，
   * 但 en→zh 记忆库里不会出现「中文源文 → 中文译文」。
   */
  copySourceToTarget({ documentId, indexes = [] } = {}) {
    const doc = this.requireDocument(documentId)
    const list = Array.isArray(indexes) && indexes.length
      ? indexes
          .map((value) => Number(value))
          .filter((index) => Number.isInteger(index) && index >= 0 && index < doc.segments.length)
      : [doc.cursor]
    const stamp = now()
    let copied = 0
    let skipped = 0
    for (const index of list) {
      const segment = doc.segments[index]
      if (segment.locked || !String(segment.source ?? '').trim()) {
        skipped += 1
        continue
      }
      segment.target = segment.source
      segment.origin = 'copy'
      segment.confirmedAt = stamp
      segment.updatedAt = stamp
      normalizeSegmentState(segment)
      copied += 1
    }
    if (copied) {
      doc.updatedAt = stamp
      this.touch()
      this.persist({ strict: true })
    }
    return { document: this.documentSummary(doc), copied, skipped, tm: null }
  },

  clearUnconfirmedTranslations({ documentId, confirm = false } = {}) {
    const doc = this.requireDocument(documentId)
    const origins = ['tm', 'mt', 'auto']
    const eligible = doc.segments
      .map((segment, index) => ({ segment, index }))
      .filter(
        ({ segment }) =>
          segment.target &&
          !segment.confirmedAt &&
          !segment.locked &&
          origins.includes(segment.origin),
      )
    const counts = { total: eligible.length, mt: 0, tm: 0, auto: 0 }
    for (const { segment } of eligible) counts[segment.origin] += 1
    const preview = {
      documentId: doc.id,
      documentName: doc.name,
      origins,
      counts,
      requiresConfirmation: !confirm,
    }
    if (!confirm) return preview
    if (!eligible.length) {
      return { ...preview, requiresConfirmation: false, cleared: 0, cursor: doc.cursor }
    }

    const snapshot = {
      cursor: doc.cursor,
      updatedAt: doc.updatedAt,
      revision: this.revision,
      segments: eligible.map(({ segment }) => ({
        segment,
        target: segment.target,
        suggestion: segment.suggestion,
        suggestionReason: segment.suggestionReason,
        origin: segment.origin,
        confirmedAt: segment.confirmedAt,
        updatedAt: segment.updatedAt,
      })),
    }
    const stamp = now()
    try {
      for (const { segment } of eligible) {
        segment.target = ''
        segment.suggestion = ''
        segment.suggestionReason = ''
        segment.origin = null
        segment.confirmedAt = null
        segment.updatedAt = stamp
        normalizeSegmentState(segment)
      }
      doc.cursor = eligible[0].index
      doc.updatedAt = stamp
      this.touch()
      this.persist()
    } catch (error) {
      doc.cursor = snapshot.cursor
      doc.updatedAt = snapshot.updatedAt
      this.revision = snapshot.revision
      for (const item of snapshot.segments) {
        item.segment.target = item.target
        item.segment.suggestion = item.suggestion
        item.segment.suggestionReason = item.suggestionReason
        item.segment.origin = item.origin
        item.segment.confirmedAt = item.confirmedAt
        item.segment.updatedAt = item.updatedAt
        normalizeSegmentState(item.segment)
      }
      throw error
    }

    return {
      ...preview,
      requiresConfirmation: false,
      cleared: eligible.length,
      cursor: doc.cursor,
      progress: this.progress(doc),
    }
  },

  adoptSuggestion({ documentId, index } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    if (!segment.suggestion) {
      throw new CatError('NO_SUGGESTION', '当前句段没有可供采纳的建议。')
    }
    if (segment.status === 'confirmed') {
      throw new CatError('ALREADY_CONFIRMED', '已确认的句段不能采纳建议，请先撤销确认。')
    }
    segment.target = segment.suggestion
    segment.updatedAt = now()
    doc.updatedAt = segment.updatedAt
    // Adoption must keep the proposal's provenance (mt/agent/tm), not mark it
    // as human-authored.
    normalizeSegmentState(segment)
    this.touch()
    this.persist()
    return {
      segment: this.segmentView(segment, segmentIndex),
      cursor: doc.cursor,
      progress: this.progress(doc),
    }
  },

  proposeTranslation({ documentId, index, target, reason = '' } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    if (segment.status === 'confirmed') {
      throw new CatError('ALREADY_CONFIRMED', '已确认的句段不能提建议，请先撤销确认。')
    }
    const text = cleanText(target, '建议译文')
    if (!text) throw new CatError('EMPTY_TARGET', '建议译文为空。')
    const before = {
      revision: this.revision,
      updatedAt: doc.updatedAt,
      segment: {
        origin: segment.origin,
        suggestion: segment.suggestion,
        suggestionReason: segment.suggestionReason,
        updatedAt: segment.updatedAt,
      },
    }
    segment.suggestion = text
    segment.suggestionReason = String(reason ?? '').slice(0, 500)
    // A proposal never touches `target`: the human keeps the decision.
    if (!segment.target) segment.origin = 'agent'
    segment.updatedAt = now()
    doc.updatedAt = segment.updatedAt
    normalizeSegmentState(segment)
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      this.revision = before.revision
      doc.updatedAt = before.updatedAt
      Object.assign(segment, before.segment)
      throw error
    }
    return {
      segment: this.segmentView(segment, segmentIndex),
      progress: this.progress(doc),
    }
  },

  /**
   * 1.2.58：改原文。锁定段拒绝；改完把旧的记忆库对删掉，已确认的段落译文
   * 保留但退回「已译待确认」，并把新的原文→译文写进记忆库。
   */
  editSegmentSource({ documentId, index, source } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    if (segment.locked) throw new CatError('SEGMENT_LOCKED', '这段已锁定，先解锁再改原文。', 409)
    const next = String(source ?? '').trim()
    if (!next) throw new CatError('EMPTY_SOURCE', '原文不能为空。', 422)
    if (next === segment.source) return { changed: false, document: this.documentSummary(doc) }
    const previous = {
      source: segment.source,
      target: segment.target || '',
      status: segment.status,
      origin: segment.origin,
      confirmedAt: segment.confirmedAt ?? null,
    }
    const stamp = now()
    if (previous.target) {
      // 旧原文的记忆库对必须消失，否则查库还会命中一条已经不存在的句子。
      const doomed = this.tm.filter(
        (entry) =>
          entry.source === previous.source.trim() &&
          entry.target === previous.target.trim() &&
          entry.sourceLang === doc.sourceLang &&
          entry.targetLang === doc.targetLang,
      )
      for (const entry of doomed) {
        try {
          this.deleteTM({ id: entry.id })
        } catch {
          /* 记忆库删不掉不该挡住改原文 */
        }
      }
    }
    segment.source = next
    segment.updatedAt = stamp
    if (previous.status === 'confirmed' && previous.target) {
      segment.status = 'translated'
      segment.confirmedAt = null
      try {
        this.upsertTM(
          next,
          previous.target,
          doc.sourceLang,
          doc.targetLang,
          this.documentWriteTmId(doc),
        )
      } catch {
        /* 记忆库写失败不挡改原文 */
      }
    }
    normalizeSegmentState(segment)
    doc.updatedAt = stamp
    this.touch()
    this.persist({ strict: true })
    return {
      changed: true,
      previous,
      document: this.documentSummary(doc),
      current: this.segmentDetail(doc, segmentIndex),
    }
  },

  /** 1.2.58：撤销「改原文」，把上一份原文/译文/状态原样放回。 */
  undoEditSegmentSource({ documentId, index, previous } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    if (!previous || typeof previous.source !== 'string') return { changed: false }
    segment.source = previous.source
    if (typeof previous.target === 'string') segment.target = previous.target
    segment.status = previous.status || 'pending'
    segment.confirmedAt = previous.confirmedAt ?? null
    if (previous.origin) segment.origin = previous.origin
    segment.updatedAt = now()
    normalizeSegmentState(segment)
    doc.updatedAt = segment.updatedAt
    this.touch()
    this.persist({ strict: true })
    return { changed: true, document: this.documentSummary(doc) }
  },

  confirmSegment({ documentId, index, target, addToTm = true, targetTmId } = {}) {
    const doc = this.requireDocument(documentId)
    const segmentIndex = Number(index ?? doc.cursor)
    const segment = this.findSegment(doc, segmentIndex)
    if (segment.locked) throw new CatError('SEGMENT_LOCKED', '该句段已锁定，请先解锁再确认。')
    // 「未分类」是暂存区：确认只推进状态，不把译文写进记忆库。
    const inInbox = this.isInboxProject(this.projectForDocument(doc))
    // 1.2.47：混排文档里夹带的「目标语原文」确认后不能进记忆库，否则 en→zh 记忆库
    // 里会多出「中文源文 → 中文译文」。检测为中/高置信度且与目标语同语种才拦。
    const sameLang = looksLikeLanguage(segment.source, doc.targetLang)
    const writeToTm = Boolean(addToTm) && !inInbox && !sameLang
    const writeTmId = writeToTm ? this.documentWriteTmId(doc, targetTmId) : null
    const before = {
      revision: this.revision,
      cursor: doc.cursor,
      updatedAt: doc.updatedAt,
      reviewUpdatedAt: doc.review?.updatedAt,
      segment: {
        target: segment.target,
        status: segment.status,
        origin: segment.origin,
        suggestion: segment.suggestion,
        confirmedAt: segment.confirmedAt,
        updatedAt: segment.updatedAt,
      },
    }

    if (target !== undefined) {
      const value = cleanText(target, '译文')
      // Confirming with the proposal's own text is adoption: keep where it came
      // from. Any other text is authored right here.
      if (value !== segment.target && value !== segment.suggestion) segment.origin = 'manual'
      segment.target = value
    }
    if (!segment.target) {
      throw new CatError('EMPTY_TARGET', '译文为空，无法确认句段。')
    }
    const missingInline = missingInlineTokens(segment.meta?.inline, segment.target)
    if (missingInline.length) {
      throw new CatError(
        'PLACEHOLDER_MISMATCH',
        `译文缺少占位符 ${missingInline.join('、')}，请保留源文中的占位符后再确认。`,
        400,
      )
    }

    segment.confirmedAt = now()
    segment.updatedAt = segment.confirmedAt
    // 译后编辑投入：确认时把「建议保留了多少」记下来，供 P1 的译后编辑统计用。
    if (segment.suggestion && this.settings.postEdit?.enabled !== false && typeof this.recordPostEdit === 'function') {
      this.recordPostEdit(doc, segmentIndex, similarity(segment.suggestion, segment.target))
    }
    normalizeSegmentState(segment)
    doc.updatedAt = segment.confirmedAt
    // Confirming is the strongest signal that a flagged problem was handled, so
    // the stored review row follows along instead of staying open forever.
    const reviewIssue = doc.review?.issues?.find(
      (issue) => issue.index === segmentIndex && issue.status === 'open',
    )
    if (reviewIssue) {
      reviewIssue.status = 'applied'
      doc.review.updatedAt = segment.confirmedAt
    }

    const tmResult = writeToTm
      ? this.upsertTM(
          segment.source,
          segment.target,
          doc.sourceLang,
          doc.targetLang,
          writeTmId,
          contextOf(doc, segmentIndex),
        )
      : null

    const nextIndex = this.findNextUnconfirmed(doc, segmentIndex)
    doc.cursor = nextIndex
    this.propagateFromSegment(doc, segmentIndex)
    this.touch()
    try {
      this.persist({ strict: true })
    } catch (error) {
      // The TM row is the only other thing this call changed, so undo exactly
      // that row instead of restoring a copy of the whole memory.
      this.undoTMWrite(tmResult)
      this.revision = before.revision
      doc.cursor = before.cursor
      doc.updatedAt = before.updatedAt
      if (reviewIssue) {
        reviewIssue.status = 'open'
        doc.review.updatedAt = before.reviewUpdatedAt ?? ''
      }
      Object.assign(segment, before.segment)
      throw error
    }

    const progress = this.progress(doc)
    // Translated-but-unreviewed segments still have to be visited, so the
    // remaining count is driven by confirmed only.
    const remaining = progress.total - progress.confirmed
    return {
      confirmed: this.segmentView(segment, segmentIndex),
      next: remaining ? this.segmentDetail(doc, doc.cursor) : null,
      cursor: doc.cursor,
      progress,
      done: remaining === 0,
      // 前端据此提示「这段与目标语相同，已跳过记忆库」。
      tmSkipped: sameLang && Boolean(addToTm) ? 'same-language' : null,
      tm: tmResult
        ? {
            added: tmResult.created ? 1 : 0,
            updated: tmResult.created ? 0 : 1,
            count: this.mountedTmCount(),
            total: this.tm.length,
            tmId: tmResult.entry.tmId,
          }
        : null,
    }
  },

  findNextUnconfirmed(doc, fromIndex) {
    const total = doc.segments.length
    for (let step = 1; step <= total; step += 1) {
      const index = (fromIndex + step) % total
      if (doc.segments[index].status !== 'confirmed') return index
    }
    return fromIndex
  },

  moveSegment({ documentId, delta = 1 } = {}) {
    const doc = this.requireDocument(documentId)
    const total = doc.segments.length
    const amount = Number.isFinite(Number(delta)) ? Math.trunc(Number(delta)) : 1
    doc.cursor = (((doc.cursor + amount) % total) + total) % total
    doc.updatedAt = now()
    this.touch()
    return { cursor: doc.cursor, current: this.segmentDetail(doc, doc.cursor) }
  },
}
