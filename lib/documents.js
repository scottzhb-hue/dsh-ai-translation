import { CatError } from './errors.js'
import { splitIntoSegments } from './segmenter.js'
import { cleanFormatMeta, cleanSegmentMeta } from './restore.js'
import { assertLanguagePair, cleanLang, normalizeLanguage, sameLanguageFamily } from './lang.js'
import { cleanName, cleanText, documentFingerprint, documentSourceKey, now, makeId } from './text-utils.js'
import { MAX_IMPORT_CHARS, MAX_SEGMENTS } from './limits.js'
import { normalizeSegmentState } from './segment-state.js'
import { normalizeBrief } from './brief.js'
import { preprocessSegments } from './preprocess.js'

/**
 * documents: part of the CatStore API, registered in lib/store-mixins.js.
 */
export const documentMethods = {
  createDocument(input = {}) {
    const requestedSource = cleanLang(
      input.sourceLang || this.settings.sourceLang,
      this.settings.sourceLang,
    )
    const requestedTarget = cleanLang(
      input.targetLang || this.settings.targetLang,
      this.settings.targetLang,
    )
    // A document that already belongs to a project inherits the project's
    // language pair: the pair is fixed when the project is created, so a
    // translation memory from another pair can never silently mix in.
    const project = input.projectId ? this.requireProject(input.projectId) : null
    const projectPair =
      project && project.sourceLang && project.targetLang
        ? { sourceLang: project.sourceLang, targetLang: project.targetLang }
        : null
    const pair = projectPair
      ? assertLanguagePair(projectPair.sourceLang, projectPair.targetLang)
      : assertLanguagePair(requestedSource, requestedTarget)
    const sourceLang = pair.sourceLang
    const targetLang = pair.targetLang
    let rawSegments

    if (Array.isArray(input.segments) && input.segments.length) {
      rawSegments = input.segments.map((segment) =>
        typeof segment === 'string' ? { source: segment } : segment,
      )
    } else {
      const text = String(input.text ?? '')
      if (!text.trim()) throw new CatError('EMPTY_SOURCE', '源文本为空，无法创建文档。')
      if (text.length > MAX_IMPORT_CHARS) {
        throw new CatError('SOURCE_TOO_LARGE', `源文本超过 ${MAX_IMPORT_CHARS} 字符上限`)
      }
      rawSegments = splitIntoSegments(text)
    }

    if (!rawSegments.length) throw new CatError('EMPTY_SOURCE', '没有可翻译的句段。')
    rawSegments = preprocessSegments(rawSegments, this.settings.preprocess)
    if (rawSegments.length > MAX_SEGMENTS) {
      throw new CatError('TOO_MANY_SEGMENTS', `句段数量超过 ${MAX_SEGMENTS} 上限`)
    }

    const createdAt = now()
    const paragraphMap = Array.isArray(input.paragraphMap) ? input.paragraphMap : null
    const paragraphMetaMap =
      input.paragraphMeta && typeof input.paragraphMeta === 'object' ? input.paragraphMeta : null
    const segments = rawSegments.map((raw, index) => {
      const source = cleanText(raw.source, '原文')
      const target = cleanText(raw.target, '译文')
      if (!source) throw new CatError('EMPTY_SEGMENT', `第 ${index + 1} 句原文为空`)
      const paragraph =
        paragraphMap && Number.isInteger(paragraphMap[raw.paragraph])
          ? paragraphMap[raw.paragraph]
          : Number.isInteger(raw.paragraph)
            ? raw.paragraph
            : index
      const inheritedMeta = paragraphMetaMap?.[paragraph]
      const meta = cleanSegmentMeta({
        ...(raw.meta && typeof raw.meta === 'object' ? raw.meta : {}),
        ...(inheritedMeta && typeof inheritedMeta === 'object' ? inheritedMeta : {}),
      })
      const segment = {
        id: `s${index + 1}`,
        uid: makeId('u'),
        source,
        target,
        status: target ? 'confirmed' : 'pending',
        origin: target ? 'manual' : null,
        suggestion: '',
        paragraph,
        notes: [],
        locked: false,
        ...(meta ? { meta } : {}),
        confirmedAt: target ? createdAt : null,
        updatedAt: createdAt,
      }
      return normalizeSegmentState(segment)
    })

    const format = typeof input.format === 'string' ? input.format.slice(0, 24) : ''
    const formatMeta = cleanFormatMeta(input.formatMeta)
    const fingerprint = documentFingerprint(sourceLang, targetLang, segments, format)
    const docName = cleanName(input.name, String(input.name || '').trim() || '未命名文档')
    // 1.2.44 拍板：判重只按内容指纹。名字是用户可改的标签，不能参与「是否重复」
    // 的判断，否则同一份原文改个名就能重复导入，反而得到两份不一致的译文。
    // 1.2.54 拍板：判重覆盖全库，比较「原文文本 + 源语言族 + 目标语言精确值」。
    // 源语言看族（en / en-GB / en-US 视为同一来源），目标语言看精确值：
    // 同一篇原文翻成英式与美式英语是两份交付物，必须能各存一篇。
    const sourceKey = documentSourceKey(segments)
const existing = input.force
      ? null
      : [...this.docs.values()].find(
          (item) =>
            item.fingerprint === fingerprint ||
            (documentSourceKey(item.segments) === sourceKey &&
              sameLanguageFamily(String(item.sourceLang || ''), String(sourceLang || '')) &&
              normalizeLanguage(String(item.targetLang || '')) === normalizeLanguage(String(targetLang || ''))),
        )
    if (existing) {
      if (input.docxSource) this.attachDocxSource(existing, input.docxSource, input.docxName)
      if (input.pptxSource) this.attachPptxSource(existing, input.pptxSource, input.pptxName)
      if (input.xlsxSource) this.attachXlsxSource(existing, input.xlsxSource, input.xlsxName)
      if (input.epubSource) this.attachEpubSource(existing, input.epubSource, input.epubName)
      if (input.format) existing.format = String(input.format).slice(0, 24)
      // 复用已有文档时，如果它不在目标项目里就搬过去（同名同内容导入到项目，期望它出现在该项目）。
      if (input.projectId && existing.projectId !== input.projectId) {
        try {
          this.assignDocumentProject({ documentId: existing.id, projectId: input.projectId })
        } catch {
          // 语言对等项目侧规则不满足时保持原归属，导入本身仍然算成功。
        }
      }
      if (formatMeta)
        existing.formatMeta = cleanFormatMeta({ ...(existing.formatMeta || {}), ...formatMeta })
      if (input.projectId) existing.projectId = this.resolveProjectId(input.projectId)
      this.activeDocId = existing.id
      if (!this.openDocIds.includes(existing.id)) this.openDocIds.push(existing.id)
      this.settings.sourceLang = sourceLang
      this.settings.targetLang = targetLang
      this.touch()
      this.persist()
      return { document: this.documentSummary(existing), reused: true }
    }

    const doc = {
      id: makeId('doc'),
      name: docName,
      sourceLang,
      targetLang,
      segments,
      cursor: segments.findIndex((segment) => segment.status === 'pending'),
      createdAt,
      updatedAt: createdAt,
      fingerprint,
      format,
      projectId: this.resolveProjectId(input.projectId),
      ...(formatMeta ? { formatMeta } : {}),
      ...(normalizeBrief(input.brief) ? { brief: normalizeBrief(input.brief) } : {}),
      tmIds: Object.prototype.hasOwnProperty.call(input, 'tmIds')
        ? this.normalizeResourceIds('tm', input.tmIds)
        : null,
      glossaryIds: Object.prototype.hasOwnProperty.call(input, 'glossaryIds')
        ? this.normalizeResourceIds('glossary', input.glossaryIds)
        : null,
      defaultWriteTmId: null,
    }
    if (Object.prototype.hasOwnProperty.call(input, 'defaultWriteTmId') && input.defaultWriteTmId) {
      const requested = this.requireTmLibrary(input.defaultWriteTmId)
      if (!this.effectiveTmIds(doc).includes(requested)) {
        throw new CatError(
          'TM_NOT_BOUND',
          `翻译记忆库未绑定到当前文档: ${requested}，不能设为默认写入库。`,
          409,
        )
      }
      doc.defaultWriteTmId = requested
    }
    if (doc.cursor < 0) doc.cursor = 0
    if (input.docxSource) this.attachDocxSource(doc, input.docxSource, input.docxName)
    if (input.pptxSource) this.attachPptxSource(doc, input.pptxSource, input.pptxName)
    if (input.xlsxSource) this.attachXlsxSource(doc, input.xlsxSource, input.xlsxName)
    if (input.epubSource) this.attachEpubSource(doc, input.epubSource, input.epubName)

    this.docs.set(doc.id, doc)
    if (project && !project.sourceLang) this.adoptProjectLanguages(project, doc)
    this.activeDocId = doc.id
    if (!this.openDocIds.includes(doc.id)) this.openDocIds.push(doc.id)
    this.settings.sourceLang = sourceLang
    this.settings.targetLang = targetLang

    const seedTmId = this.effectiveTmIds(doc).length ? this.documentWriteTmId(doc) : null
    for (const segment of segments) {
      if (segment.target && seedTmId) {
        this.upsertTM(segment.source, segment.target, sourceLang, targetLang, seedTmId)
      }
    }
    this.touch()
    this.persist()

    return { document: this.documentSummary(doc) }
  },

  deleteDocument({ documentId } = {}) {
    const doc = this.requireDocument(documentId)
    const tabIndex = this.openDocIds.indexOf(doc.id)
    this.removeDocxSource(doc)
    this.removePptxSource(doc)
    this.removeXlsxSource(doc)
    this.removeEpubSource(doc)
    this.docs.delete(doc.id)
    this.openDocIds = this.openDocIds.filter((id) => id !== doc.id)
    if (this.activeDocId === doc.id) {
      const nextId = this.openDocIds[Math.min(tabIndex, this.openDocIds.length - 1)]
      this.activeDocId = nextId && this.docs.has(nextId) ? nextId : null
    }
    this.touch()
    this.persist()
    return { deleted: doc.id }
  },

  /**
   * 1.2.55：批量删除。一次校验、一次落盘，返回每篇的结果，
   * 让界面能说清「删掉了几篇、哪几篇已经不存在」。
   */
  deleteDocuments({ documentIds = [], skipTranslated = false } = {}) {
    const ids = [...new Set((Array.isArray(documentIds) ? documentIds : []).filter(Boolean))]
    if (!ids.length) {
      throw new CatError('DOCUMENT_IDS_REQUIRED', '请先选择要删除的文档。', 422)
    }
    const deleted = []
    const missing = []
    const skipped = []
    for (const id of ids) {
      // 1.2.56：撤销本次导入时不删已经动过译文的文档。
      if (skipTranslated) {
        const candidate = this.docs.get(id)
        const status = candidate ? this.documentStatus(candidate) : null
        if (candidate && (status.translated > 0 || status.confirmed > 0)) {
          skipped.push(id)
          continue
        }
      }
      const doc = this.docs.get(id)
      if (!doc) {
        missing.push(id)
        continue
      }
      const tabIndex = this.openDocIds.indexOf(doc.id)
      this.removeDocxSource(doc)
      this.removePptxSource(doc)
      this.removeXlsxSource(doc)
      this.removeEpubSource(doc)
      this.docs.delete(doc.id)
      this.openDocIds = this.openDocIds.filter((openId) => openId !== doc.id)
      if (this.activeDocId === doc.id) {
        const nextId = this.openDocIds[Math.min(tabIndex, this.openDocIds.length - 1)]
        this.activeDocId = nextId && this.docs.has(nextId) ? nextId : null
      }
      deleted.push(doc.id)
    }
    if (deleted.length) {
      this.touch()
      this.persist()
    }
    return { deleted, missing, skipped, count: deleted.length }
  },

  /**
   * 1.2.51：未分类文档允许改语言对（项目内的语言对由项目决定，这里直接拒绝）。
   * 改完之后不迁移已有译文，也不动记忆库里旧语言对的条目——只有句段与文档头跟着变。
   */
  /**
   * 1.2.54：只读查重。同一原文文本 + 同一目标语言的文档分到一组，
   * 只用于让用户自己决定删哪篇，不做任何自动合并。
   */
  duplicateGroups() {
    const groups = new Map()
    for (const doc of this.docs.values()) {
      const key = documentSourceKey(doc.segments) + '|' + normalizeLanguage(String(doc.targetLang || ''))
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(this.documentSummary(doc))
    }
    return [...groups.values()]
      .filter((items) => items.length > 1)
      .map((items) => ({
        name: items[0]?.name || '',
        targetLang: items[0]?.targetLang || '',
        documents: items,
      }))
  },

  setDocumentLanguages({ documentId, sourceLang, targetLang } = {}) {
    const doc = this.requireDocument(documentId)
    const owner =
      doc.projectId && doc.projectId !== 'project_inbox' ? this.projects?.get(doc.projectId) : null
    if (owner) {
      throw new CatError(
        'DOCUMENT_LANGUAGE_LOCKED',
        '项目内的文档语言对由项目决定，不能单独修改。',
        409,
      )
    }
    const pair = assertLanguagePair(sourceLang, targetLang)
    doc.sourceLang = pair.sourceLang
    doc.targetLang = pair.targetLang
    doc.updatedAt = now()
    this.touch()
    this.persist({ strict: true })
    return { document: this.documentSummary(doc) }
  },

  openDocument({ documentId } = {}) {
    const doc = this.requireDocument(documentId)
    this.activeDocId = doc.id
    if (!this.openDocIds.includes(doc.id)) this.openDocIds.push(doc.id)
    this.settings.sourceLang = doc.sourceLang
    this.settings.targetLang = doc.targetLang
    this.touch()
    this.persist()
    return { document: this.documentSummary(doc) }
  },

  renameDocument({ documentId, name } = {}) {
    const doc = this.requireDocument(documentId)
    const wanted = String(name ?? '').replace(/[\r\n\t]/g, ' ').trim()
    if (!wanted) throw new CatError('DOCUMENT_NAME_REQUIRED', '文档名称不能为空。', 422)
    doc.name = cleanName(wanted, '未命名文档')
    doc.updatedAt = now()
    this.touch()
    this.persist()
    return { document: this.documentSummary(doc) }
  },

  closeDocument({ documentId } = {}) {
    const doc = this.requireDocument(documentId)
    const tabIndex = this.openDocIds.indexOf(doc.id)
    this.openDocIds = this.openDocIds.filter((id) => id !== doc.id)
    if (this.activeDocId === doc.id) {
      const nextId = this.openDocIds[Math.min(tabIndex, this.openDocIds.length - 1)]
      this.activeDocId = nextId && this.docs.has(nextId) ? nextId : null
    }
    this.touch()
    this.persist()
    return { closed: doc.id }
  },
}
