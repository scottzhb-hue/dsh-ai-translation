import { countWords } from './text-utils.js'
import { detectTextLanguage, looksLikeLanguage } from './lang.js'
import { DEFAULT_GLOSSARY_ID, DEFAULT_TM_ID } from './limits.js'

/**
 * documentView: part of the CatStore API, registered in lib/store-mixins.js.
 */
export const documentViewMethods = {
  // The poll asks for this every couple of seconds; a full bootstrap would
  // serialise every segment of the active document on each tick.
  currentRevision() {
    return { revision: this.revision }
  },

  progress(doc) {
    const total = doc.segments.length
    const confirmed = doc.segments.filter((segment) => segment.status === 'confirmed').length
    const translated = doc.segments.filter((segment) => segment.status === 'translated').length
    return {
      total,
      confirmed,
      // "translated" means a draft or a proposal exists and only review is left;
      // "pending" is everything with no text at all.
      translated,
      pending: total - confirmed - translated,
      percent: total ? Math.round((confirmed / total) * 100) : 0,
    }
  },

  documentSummary(doc) {
    return {
      id: doc.id,
      name: doc.name,
      // 1.2.55：列表要显示格式小标签，摘要里一直没有这个字段，标签恒为空。
      format: doc.format || '',
      sourceLang: doc.sourceLang,
      targetLang: doc.targetLang,
      cursor: doc.cursor,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      progress: this.progress(doc),
      // 1.2.48：列表要显示字数；摘要里一直没这个字段，页面只能显示 0。
      words: doc.segments.reduce((sum, segment) => sum + countWords(String(segment.source ?? '')), 0),
      client: doc.client || '',
      batch: doc.batch || '',
      projectId: doc.projectId || '',
      projectName: this.projectForDocument(doc)?.name ?? '',
      projectInbox: Boolean(this.projectForDocument(doc)?.inbox),
      status: this.documentStatus(doc),
      tmIds: this.effectiveTmIds(doc),
      glossaryIds: this.effectiveGlossaryIds(doc),
      brief: doc.brief ? { ...doc.brief } : null,
      effectiveBrief: this.briefForDocument(doc),
      resources: this.documentResourcesView(doc),
    }
  },

  segmentView(segment, index) {
    return {
      id: segment.id,
      uid: segment.uid,
      index,
      source: segment.source,
      target: segment.target,
      status: segment.status,
      origin: segment.origin ?? null,
      suggestion: segment.suggestion ?? '',
      suggestionReason: segment.suggestionReason ?? '',
      revise: segment.revise ? { ...segment.revise } : null,
      paragraph: segment.paragraph,
      notes: (segment.notes || []).map((note) => ({ ...note })),
      locked: Boolean(segment.locked),
      meta: segment.meta ? { ...segment.meta } : null,
      confirmedAt: segment.confirmedAt,
    }
  },

  segmentDetail(doc, index) {
    const segment = this.findSegment(doc, index)
    return {
      ...this.segmentView(segment, index),
      chars: Array.from(segment.source).length,
      words: countWords(segment.source),
      tmMatches: this.lookupTM({
        query: segment.source,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        documentId: doc.id,
        index,
      }).matches,
      glossaryHits: this.findGlossaryHits(segment.source, doc.sourceLang, doc.id),
      // 1.2.47：按需识别当前句段的语言，客户端据此提示「这段本来就是目标语」。
      // 只在打开某个句段时算一次，不扫描全文、不落库。
      detectedLang: detectTextLanguage(segment.source),
      sameAsTarget: looksLikeLanguage(segment.source, doc.targetLang),
    }
  },

  documentView(doc) {
    return {
      ...this.documentSummary(doc),
      segments: doc.segments.map((segment, index) => this.segmentView(segment, index)),
      current: this.segmentDetail(doc, doc.cursor),
      review: doc.review || { updatedAt: '', issues: [] },
    }
  },

  bootstrap() {
    const doc = this.activeDocument()
    const mountedTm = new Set(doc ? this.effectiveTmIds(doc) : this.mounts.tmIds)
    const mountedGlossary = new Set(doc ? this.effectiveGlossaryIds(doc) : this.mounts.glossaryIds)
    const mountedTmEntries = this.tm
      .filter((entry) => mountedTm.has(entry.tmId || DEFAULT_TM_ID))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    const tmEntries = mountedTmEntries.slice(0, 40).map((entry) => ({
      id: entry.id,
      tmId: entry.tmId || DEFAULT_TM_ID,
      source: entry.source,
      target: entry.target,
      sourceLang: entry.sourceLang,
      targetLang: entry.targetLang,
      updatedAt: entry.updatedAt,
    }))
    const glossary = this.glossary.filter((entry) =>
      mountedGlossary.has(entry.glossaryId || DEFAULT_GLOSSARY_ID),
    )

    return {
      revision: this.revision,
      settings: this.publicSettings(),
      storage: {
        enabled: this.persistence.enabled,
        file: this.persistence.file,
        loaded: this.persistence.loaded,
        lastSavedAt: this.persistence.lastSavedAt,
        error: this.persistence.error,
      },
      stats: {
        documents: this.docs.size,
        segments: [...this.docs.values()].reduce((sum, item) => sum + item.segments.length, 0),
        confirmed: [...this.docs.values()].reduce(
          (sum, item) =>
            sum + item.segments.filter((segment) => segment.status === 'confirmed').length,
          0,
        ),
        translated: [...this.docs.values()].reduce(
          (sum, item) =>
            sum + item.segments.filter((segment) => segment.status === 'translated').length,
          0,
        ),
        tm: this.tm.length,
        glossary: this.glossary.length,
      },
      documents: [...this.docs.values()].map((item) => this.documentSummary(item)),
      openDocuments: this.openDocIds
        .map((id) => this.docs.get(id))
        .filter(Boolean)
        .map((item) => this.documentSummary(item)),
      activeDocument: doc ? this.documentView(doc) : null,
      projects: this.listProjects(),
      libraries: this.librariesView(),
      mounts: this.mountsView(),
      documentResources: doc ? this.documentResourcesView(doc) : null,
      tm: {
        count: mountedTmEntries.length,
        total: this.tm.length,
        entries: tmEntries,
      },
      glossary: glossary.map((entry) => ({ ...entry })),
    }
  },
}
