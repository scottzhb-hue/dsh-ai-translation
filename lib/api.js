import { CatError } from './store.js'
import { previewImportFiles } from './import-file.js'
import { CAIT_VERSION } from './limits.js'

const API_PREFIX = '/cait/api'
const MAX_BODY = 32 * 1024 * 1024

// 写操作登记表：命中后统一附带最新 state。新增写接口时必须同步登记，
// 否则前端拿不到新状态（scripts/check-api.mjs 会拦住漏登记）。
export const MUTATIONS = new Set([
  'createDocument',
  'deleteDocument',
  'deleteDocuments',
  'openDocument',
  'closeDocument',
  'importFile',
  'applyXliffReview',
  'importTmx',
  'loadDemo',
  'selectSegment',
  'saveDraft',
  'saveDraftRecovery',
  'clearDraftRecovery',
  'replaceInDocument',
  'undoReplace',
  'addSegmentNote',
  'updateSegmentNote',
  'deleteSegmentNote',
  'setSegmentLocked',
  'mergeSegments',
  'splitSegment',
  'mergeCues',
  'splitCue',
  'shiftSubtitles',
  'clearUnconfirmedTranslations',
  'adoptSuggestion',
  'proposeTranslation',
  'writeAlignment',
  'propagateDocument',
  'addGlossaryEntries',
  'preTranslate',
  'setBrief',
  'aiChat',
  'clearAiChat',
  'addSelectedTerm',
  'setTermCaptureDefault',
  'setDocumentResources',
  'mergeTmLibraries',
  'dedupeTmLibrary',
  'pruneTmLibrary',
  'unconfirmSegment',
  'confirmSegments',
  'confirmSegment',
  'moveSegment',
  'addTM',
  'updateTM',
  'deleteTM',
  'importTM',
  'clearTM',
  'addGlossary',
  'updateGlossary',
  'deleteGlossary',
  'importGlossary',
  'clearGlossary',
  'createLibrary',
  'renameLibrary',
  'deleteLibrary',
  'setMounts',
  'saveSettings',
  'reviewDocument',
  'reviseSegment',
  'clearRevise',
  'setReviewIssueState',
  'clearReview',
  'batchConfirmSegments',
  'batchSetLocked',
  'batchClearTargets',
  'batchCopySourceToTarget',
  'copySourceToTarget',
  'editSegmentSource',
  'undoEditSegmentSource',
  'setMtLocal',
  'quoteDocuments',
  'setQuote',
  'setDocumentBatch',
  'setDocumentLanguages',
  'createProject',
  'renameDocument',
  'backfillProjectMemory',
  'undoProjectMemory',
  'updateProject',
  'deleteProject',
  'assignDocumentProject',
  'moveProjectDocument',
  'setDocumentMove',
  'assignProjectDocuments',
  'setProjectBrief',
  'setProjectAi',
  'startProjectTimer',
  'stopProjectTimer',
  'addTimeEntry',
  'deleteTimeEntry',
])

function sendJson(res, status, payload) {
  if (res.headersSent) return
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let settled = false

    const fail = (error) => {
      if (settled) return
      settled = true
      req.removeListener('data', onData)
      req.removeListener('end', onEnd)
      req.removeListener('error', onError)
      req.resume()
      reject(error)
    }

    const onData = (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        fail(new CatError('BODY_TOO_LARGE', '请求体过大。', 413))
        return
      }
      chunks.push(chunk)
    }
    const onEnd = () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks).toString('utf8'))
    }
    const onError = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }

    req.on('data', onData)
    req.on('end', onEnd)
    req.on('error', onError)
  })
}

function confirmDangerous(fn) {
  return (params) => {
    if (params?.confirm !== true) {
      throw new CatError('CONFIRMATION_REQUIRED', '该操作需要二次确认。', 409)
    }
    return fn(params)
  }
}

export function createHandlers(store, usage = null) {
  return {
    bootstrap: () => store.bootstrap(),
    usage: () => (usage ? usage.snapshot() : null),
    currentRevision: () => store.currentRevision(),
    listMtRoutes: (params) => store.listMtRoutes(params),
    createDocument: (params) => store.createDocument(params),
    deleteDocument: (params) => store.deleteDocument(params),
    deleteDocuments: (params) => store.deleteDocuments(params),
    openDocument: (params) => store.openDocument(params),
    closeDocument: (params) => store.closeDocument(params),
    importFile: (params) => store.importFile(params),
    previewImportFiles: (params) => previewImportFiles(params),
    applyXliffReview: (params) => store.applyXliffReview(params),
    importTmx: (params) => store.importTmx(params),
    loadDemo: () => store.loadDemo(),
    selectSegment: (params) => store.selectSegment(params),
    saveDraft: (params) => store.saveDraft(params),
    draftRecovery: (params) => store.draftRecovery(params),
    saveDraftRecovery: (params) => store.saveDraftRecovery(params),
    clearDraftRecovery: (params) => store.clearDraftRecovery(params),
    replaceInDocument: (params) => store.replaceInDocument(params),
    undoReplace: (params) => store.undoReplace(params),
    notesForSegment: (params) => store.notesForSegment(params),
    addSegmentNote: (params) => store.addSegmentNote(params),
    updateSegmentNote: (params) => store.updateSegmentNote(params),
    deleteSegmentNote: (params) => store.deleteSegmentNote(params),
    setSegmentLocked: (params) => store.setSegmentLocked(params),
    mergeSegments: (params) => store.mergeSegments(params),
    splitSegment: (params) => store.splitSegment(params),
    mergeCues: (params) => store.mergeCues(params),
    splitCue: (params) => store.splitCue(params),
    shiftSubtitles: (params) => store.shiftSubtitles(params),
    getClearUnconfirmedPreview: (params) =>
      store.clearUnconfirmedTranslations({ ...params, confirm: false }),
    clearUnconfirmedTranslations: confirmDangerous((params) =>
      store.clearUnconfirmedTranslations({ ...params, confirm: true }),
    ),
    adoptSuggestion: (params) => store.adoptSuggestion(params),
    proposeTranslation: (params) => store.proposeTranslation(params),
    writeAlignment: (params) => store.writeAlignment(params),
    readUploadText: (params) => store.readUploadText(params),
    alignUploads: (params) => store.alignUploads(params),
    consistencyReport: (params) => store.consistencyReport(params),
    termCandidates: (params) => store.termCandidates(params),
    addGlossaryEntries: (params) => store.addGlossaryEntries(params),
    propagateDocument: (params) => store.propagateDocument(params),
    preTranslate: (params) => store.preTranslate(params),
    confirmSegments: (params) => store.confirmSegmentsForTool(params),
    getQaReport: (params) => store.getQaReport(params),
    reviewDocument: (params) => store.reviewDocument(params),
    reviewSegment: (params) => store.reviewSegment(params),
  learnPreset: (params) => store.learnPreset(params),
  reviseSegment: (params) => store.reviseSegment(params),
  clearRevise: (params) => store.clearRevise(params),
    setReviewIssueState: (params) => store.setReviewIssueState(params),
    clearReview: (params) => store.clearReview(params),
    exportReview: (params) => store.exportReview(params),
    analyzeDocument: (params) => store.analyzeDocument(params),
    tmMaintenancePreview: (params) => store.tmMaintenancePreview(params),
    mergeTmLibraries: confirmDangerous((params) =>
      store.mergeTmLibraries({ ...params, confirm: true }),
    ),
    dedupeTmLibrary: confirmDangerous((params) =>
      store.dedupeTmLibrary({ ...params, confirm: true }),
    ),
    pruneTmLibrary: confirmDangerous((params) =>
      store.pruneTmLibrary({ ...params, confirm: true }),
    ),
    getBrief: (params) => store.getBrief(params),
    setBrief: (params) => store.setBrief(params),
    exportPreset: (params) => {
      const result = store.exportPreset(params)
      return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
    },
    readPresetFile: (params) => store.readPresetFile(params),
    aiChatState: (params) => store.aiChatState(params),
    aiChat: (params) => store.aiChat(params),
    clearAiChat: (params) => store.clearAiChat(params),
    termCaptureState: (params) => store.termCaptureState(params),
    addSelectedTerm: (params) => store.addSelectedTerm(params),
    setTermCaptureDefault: (params) => store.setTermCaptureDefault(params),
    setDocumentResources: (params) => store.setDocumentResources(params),
    contextForTool: (params) => store.contextForTool(params),
    concordance: (params) => store.concordance(params),
    unconfirmSegment: (params) => store.unconfirmSegment(params),
    confirmSegment: (params) => store.confirmSegment(params),
    moveSegment: (params) => store.moveSegment(params),

    lookupTM: (params) => {
      const result = store.lookupTM(params)
      return { ...result, count: result.matches.length }
    },
    listTmEntries: (params) => store.listTmEntries(params),
    listGlossaryEntries: (params) => store.listGlossaryEntries(params),
    exportTM: (params) => store.exportTM(params),
    exportGlossary: (params) => store.exportGlossary(params),
    addTM: (params) => store.addTM(params),
    updateTM: (params) => store.updateTM(params),
    deleteTM: (params) => store.deleteTM(params),
    importTM: (params) => store.importTM(params),
    clearTM: confirmDangerous((params) => store.clearTM(params)),

    addGlossary: (params) => store.addGlossary(params),
    updateGlossary: (params) => store.updateGlossary(params),
    deleteGlossary: (params) => store.deleteGlossary(params),
    importGlossary: (params) => store.importGlossary(params),
    clearGlossary: confirmDangerous((params) => store.clearGlossary(params)),

    createLibrary: (params) => store.createLibrary(params),
    renameLibrary: (params) => store.renameLibrary(params),
    deleteLibrary: (params) => store.deleteLibrary(params),
    setMounts: (params) => store.setMounts(params),
    saveSettings: (params) => store.saveSettings(params),
    mtSuggest: (params) => store.mtSuggest(params),
    exportDocument: (params) => {
      const result = store.exportDocument(params)
      if (result && Buffer.isBuffer(result.content)) {
        return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
      }
      return result
    },
    exportBundle: (params) => {
      const result = store.exportBundle(params)
      if (result && Buffer.isBuffer(result.content)) {
        return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
      }
      return result
    },
    deliveryChecks: (params) => store.deliveryChecks(params),
    // 1.2.55：多篇批量导出与合并报告，zip 内容同样是二进制，统一走 base64。
    exportDocumentsBundle: (params) => {
      const result = store.exportDocumentsBundle(params)
      if (result && Buffer.isBuffer(result.content)) {
        return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
      }
      return result
    },
    reportDocuments: (params) => store.reportDocuments(params),
    exportDelivery: (params) => {
      const result = store.exportDelivery(params)
      if (result && Buffer.isBuffer(result.content)) {
        return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
      }
      return result
    },
    batchSelection: (params) => store.batchSelection(params),
    batchConfirmSegments: (params) => store.batchConfirmSegments(params),
    batchSetLocked: (params) => store.batchSetLocked(params),
    batchClearTargets: (params) => store.batchClearTargets(params),
    batchCopySourceToTarget: (params) => store.batchCopySourceToTarget(params),
    copySourceToTarget: (params) => store.copySourceToTarget(params),
    editSegmentSource: (params) => store.editSegmentSource(params),
    undoEditSegmentSource: (params) => store.undoEditSegmentSource(params),
    batchAdvice: (params) => store.batchAdvice(params),
    mtLocalState: () => store.mtLocalState(),
    setMtLocal: (params) => store.setMtLocal(params),
    mtLocalTest: (params) => store.mtLocalTest(params),
    quoteState: () => store.quoteState(),
    setQuote: (params) => store.setQuote(params),
    quoteDocument: (params) => store.quoteDocument(params),
  quoteDocuments: (params) => store.quoteDocuments(params),
    quotePreview: (params) => store.quotePreview(params),
    exportQuote: (params) => store.exportQuote(params),
    workloadSnapshot: (params) => store.workloadSnapshot(params),
    setDocumentBatch: (params) => store.setDocumentBatch(params),
  setDocumentLanguages: (params) => store.setDocumentLanguages(params),
    duplicateGroups: () => store.duplicateGroups(),
    batchSummary: (params) => store.batchSummary(params),
    postEditStats: (params) => store.postEditStats(params),

    projectsList: () => store.listProjects(),
    projectDetail: (params) => store.projectDetail(params),
    projectAnalysis: (params) => store.projectAnalysis(params),
    projectQuote: (params) => store.projectQuote(params),
    projectReport: (params) => store.projectReport(params),
    documentReport: (params) => store.documentReport(params),
    projectTime: (params) => store.projectTime(params),
    getProjectBrief: (params) => store.getProjectBrief(params),
    setProjectBrief: (params) => store.setProjectBrief(params),
    projectAiState: (params) => store.projectAiState(params),
    setProjectAi: (params) => store.setProjectAi(params),
    previewAiContext: (params) => store.previewAiContext(params),
    createProject: (params) => store.createProject(params),
    renameDocument: (params) => store.renameDocument(params),
    backfillProjectMemory: (params) => store.backfillProjectMemory(params),
    undoProjectMemory: (params) => store.undoProjectMemory(params),
    updateProject: (params) => store.updateProject(params),
    deleteProject: confirmDangerous((params) => store.deleteProject({ ...params, confirm: true })),
    assignDocumentProject: (params) => store.assignDocumentProject(params),
    moveProjectDocument: (params) => store.moveProjectDocument(params),
  setDocumentMove: (params) => store.setDocumentMove(params),
    assignProjectDocuments: (params) => store.assignProjectDocuments(params),
    startProjectTimer: (params) => store.startProjectTimer(params),
    stopProjectTimer: (params) => store.stopProjectTimer(params),
    addTimeEntry: (params) => store.addTimeEntry(params),
    deleteTimeEntry: (params) => store.deleteTimeEntry(params),
    exportProjectDelivery: (params) => {
      const result = store.exportProjectDelivery(params)
      if (result && Buffer.isBuffer(result.content)) {
        return { ...result, content: result.content.toString('base64'), encoding: 'base64' }
      }
      return result
    },
  }
}

export function registerCatApi(ctx, store, usage = null) {
  let webServer
  let connection
  try {
    webServer = ctx.webServer
    connection = ctx.connection
  } catch {
    return () => {}
  }
  if (!webServer || !connection) return () => {}

  const handlers = createHandlers(store, usage)

  // DSH 0.3.0 removed `connection.requestRejection`; the web server now authenticates every
  // route itself (`auth` defaults to `'required'`, so a peer with the local session is
  // required and cross-site callers are rejected before this handler runs). Keep the old
  // same-origin guard only where the API still exists, so 0.2.x keeps working unchanged.
  const legacyRejection = typeof connection.requestRejection === 'function'

  const handler = async (req, res) => {
    try {
      if (legacyRejection) {
        const rejection = connection.requestRejection(req)
        if (rejection) {
          sendJson(res, rejection, {
            ok: false,
            error: { code: 'UNAUTHORIZED', message: 'AI辅助翻译 API 仅接受本机同源请求。' },
          })
          return
        }
      }

      const url = new URL(req.url || '/', 'http://cait.local')
      if (url.pathname === `${API_PREFIX}/health`) {
        if (req.method !== 'GET') {
          sendJson(res, 405, {
            ok: false,
            error: { code: 'METHOD_NOT_ALLOWED', message: '只支持 GET。' },
          })
          return
        }
        sendJson(res, 200, { ok: true, data: { name: 'cait', version: CAIT_VERSION } })
        return
      }

      if (url.pathname !== `${API_PREFIX}/rpc`) {
        sendJson(res, 404, { ok: false, error: { code: 'NOT_FOUND', message: '接口不存在。' } })
        return
      }

      if (req.method !== 'POST') {
        sendJson(res, 405, {
          ok: false,
          error: { code: 'METHOD_NOT_ALLOWED', message: '只支持 POST。' },
        })
        return
      }
      if (
        !String(req.headers['content-type'] || '')
          .toLowerCase()
          .includes('application/json')
      ) {
        sendJson(res, 415, {
          ok: false,
          error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: '请求必须为 JSON。' },
        })
        return
      }

      const raw = await readBody(req)
      let payload
      try {
        payload = JSON.parse(raw || '{}')
      } catch {
        throw new CatError('INVALID_JSON', '请求 JSON 解析失败。')
      }

      const method = String(payload?.method ?? '')
      if (!Object.hasOwn(handlers, method)) {
        throw new CatError('UNKNOWN_METHOD', `未知的 AI辅助翻译方法: ${method || '(empty)'}`, 404)
      }

      const params = payload.params && typeof payload.params === 'object' ? payload.params : {}
      const result = await handlers[method](params)
      const data = MUTATIONS.has(method) ? { ...(result ?? {}), state: store.bootstrap() } : result
      sendJson(res, 200, { ok: true, data })
    } catch (error) {
      const status = error instanceof CatError ? error.status : 500
      const code = error instanceof CatError ? error.code : 'INTERNAL_ERROR'
      const message = error instanceof CatError ? error.message : 'AI辅助翻译服务发生内部错误。'
      if (!(error instanceof CatError)) {
        try {
          ctx.logger?.('cait')?.error?.(error)
        } catch {
          // logging must never mask the response
        }
      }
      sendJson(res, status, {
        ok: false,
        error: error instanceof CatError && error.vars ? { code, message, vars: error.vars } : { code, message },
      })
    }
  }

  const route = { kind: 'prefix', path: API_PREFIX, handler }
  if (!legacyRejection) route.auth = 'required'
  return webServer.register(route)
}
