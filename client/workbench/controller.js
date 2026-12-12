import { useState, useEffect, useMemo, useRef } from '../react.js'
import {
  SYNC_POLL_MS,
  PRETRANSLATE_BLOCK_SIZE,
  shouldAdoptRemote,
  CAIT_UNIT_VAR,
  computeCaitUnit,
  CAIT_THEME_ATTR,
  detectThemeKind,
  DEFAULT_FUZZY_THRESHOLD,
  readPageSize,
} from '../helpers.js'
import { rpc, filePayload, downloadFile, decodeBase64, copyText } from '../rpc.js'
import { describeError } from '../errors.js'
import { termInsertion } from './insertion.js'
import { sparseFromDraft } from '../components/ai-console.js'
import { UI_LANG_CODES } from '../locales.js'

// The server reviews at most 20 segments per call, so a longer run is split
// into batches and merged server-side.
const REVIEW_BATCH_SIZE = 20

// 1.2.11: where the translator left off. Kept in the browser (per panel) so a
// plugin switch does not dump them back on the welcome page.
const SESSION_KEY = 'cait.session.view'

// Languages written without spaces between words: a glossary chip is pasted as
// is. Elsewhere the insertion keeps word boundaries (see insertion.js).
const BRIEF_FIELDS = ['domain', 'audience', 'tone', 'notes', 'doNotTranslate', 'styleSample']

function briefConflicts(current, proposed) {
  const rows = []
  for (const field of BRIEF_FIELDS) {
    const before = String(current?.[field] ?? '').trim()
    const after = String(proposed?.[field] ?? '').trim()
    if (before && after && before !== after) rows.push({ field, current: before, proposed: after })
  }
  return rows
}

// `all` takes the proposal (and keeps fields it left blank), `fill` only fills
// blanks the human left. Both never clear a field that already had text.
function mergeBriefPatch(current, proposed, mode) {
  const next = {}
  for (const field of BRIEF_FIELDS) {
    const before = String(current?.[field] ?? '').trim()
    const after = String(proposed?.[field] ?? '').trim()
    if (mode === 'fill' && before) next[field] = before
    else next[field] = after || before
  }
  return next
}

// Workbench 的状态与动作。渲染层只从这里取数据，不直接调用 rpc。
export function useWorkbenchController({ i18n, translate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState('')
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState('')
  const [dirty, setDirty] = useState(false)
  const [tab, setTab] = useState('tm')
  const [railQuery, setRailQuery] = useState('')
  const [railFilter, setRailFilter] = useState('all')
  // Two top-level workspaces: the translator's document and the library
  // manager. The latter needs no document, so it must not be a modal.
  // The welcome page is the landing view: it lets a first-time user paste text
  // or import a file without knowing about the project/library tabs.
  const [view, setView] = useState('home')
  // A seed carries the panel's search text into the library workspace.
  const [libSeed, setLibSeed] = useState(null)

  const openLibrary = (kind, query) => {
    setLibSeed({
      kind: kind === 'glossary' ? 'glossary' : 'tm',
      query: query || '',
      nonce: Date.now(),
    })
    setView('libraries')
  }
  const [pre, setPre] = useState({ running: false, cancelled: false, done: 0, total: 0, filled: 0, failed: 0 })
  const [qa, setQa] = useState(null)
  const [review, setReview] = useState(null)
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewFilter, setReviewFilter] = useState('open')
  const [analysis, setAnalysis] = useState(null)
  const [analysisBusy, setAnalysisBusy] = useState(false)
  const [replacePreview, setReplacePreview] = useState(null)
  const [replaceUndo, setReplaceUndo] = useState(null)
  const [replaceBusy, setReplaceBusy] = useState(false)
  const [notes, setNotes] = useState(null)
  const [notesBusy, setNotesBusy] = useState(false)
  const [concordance, setConcordance] = useState(null)
  const [concordanceQuery, setConcordanceQuery] = useState('')
  const [concordanceBusy, setConcordanceBusy] = useState(false)
  const [tmQuery, setTmQuery] = useState('')
  const [tmResults, setTmResults] = useState(null)
  const [tmRefresh, setTmRefresh] = useState(0)
  const [tmError, setTmError] = useState('')
  const [mt, setMt] = useState(null)
  const [mtError, setMtError] = useState('')
  const [mtBusy, setMtBusy] = useState(false)
  // One-segment AI review: transient, never merged into doc.review.
  const [segmentReview, setSegmentReview] = useState(null)
  const [reviseBusy, setReviseBusy] = useState(false)
  const [reviseError, setReviseError] = useState('')
  // Client-only preview of the AI 译审 panel toggles: the editor cards follow
  // it immediately, and only 保存设置 writes it to the store.
  const [aiPreview, setAiPreview] = useState(null)
  const [mtRoutes, setMtRoutes] = useState({ providers: [], fallback: true, message: '' })
  const [stale, setStale] = useState(false)
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)
  // AI console: one dialog, two scopes. `data` holds the server's project/global/
  // effective triple so the dialog never has to guess which layer a value came from.
  const [aiConsole, setAiConsole] = useState({
    loading: false,
    error: '',
    data: null,
    preview: { busy: false, error: '', result: null },
  })
  // An AI action started from a 未分类 document: remembered, not dropped, so it can
  // be resumed right after the document is moved into a real project.
  const [pendingAi, setPendingAi] = useState(null)
  const [usage, setUsage] = useState(null)
  const textareaRef = useRef(null)
  // Caret position in the 译文 box, tracked per segment. Glossary chips insert
  // where the translator last placed the cursor; a fresh segment starts over.
  const caretRef = useRef(null)
  const caretOwnerRef = useRef('')
  const dirtyRef = useRef(false)
  const busyRef = useRef(false)
  const rootRef = useRef(null)
  const unitRef = useRef(0)
  const draftHistoryRef = useRef({ index: -1, stack: [], cursor: 0, lastAt: 0 })

  const doc = data?.activeDocument || null
  const segments = doc?.segments || []
  const index = doc ? Math.min(selected, Math.max(0, segments.length - 1)) : 0
  const segment = segments[index] || null
  const detail = doc?.current?.index === index ? doc.current : null
  // The review report lives on the document, so it survives a reload; only the
  // run progress below is transient.
  const reviewIssues = useMemo(() => doc?.review?.issues || [], [doc])
  const reviewCounts = useMemo(() => {
    const counts = { all: reviewIssues.length, open: 0, applied: 0, ignored: 0 }
    for (const issue of reviewIssues) counts[issue.status] = (counts[issue.status] || 0) + 1
    return counts
  }, [reviewIssues])
  const visibleReviewIssues = useMemo(
    () =>
      reviewFilter === 'all'
        ? reviewIssues
        : reviewIssues.filter((issue) => issue.status === reviewFilter),
    [reviewIssues, reviewFilter],
  )
  useEffect(() => {
    draftHistoryRef.current = { index, stack: [draft], cursor: 0, lastAt: 0 }
  }, [doc?.id, index])
  const settings = data?.settings || {
    sourceLang: 'en',
    targetLang: 'zh-CN',
    fuzzyThreshold: DEFAULT_FUZZY_THRESHOLD,
    tmLimit: 5,
    uiLang: 'auto',
    mt: { provider: 'mock', model: 'cait-mock', temperature: 0.2 },
  }

  // The UI language is a plugin setting; 'auto' follows the DSH locale.
  const uiLang = UI_LANG_CODES.includes(settings.uiLang) ? settings.uiLang : 'auto'
  // A DSH language switch must re-render the workbench while 'auto' is
  // selected, so subscribe to the locale service through the entry seam.
  const [localeRevision, setLocaleRevision] = useState(0)
  useEffect(
    () =>
      i18n.subscribe
        ? i18n.subscribe(() => setLocaleRevision((revision) => revision + 1))
        : undefined,
    [i18n],
  )
  const t = useMemo(
    () => (key, vars) => translate(uiLang, key, vars),
    [translate, uiLang, localeRevision],
  )
  useEffect(() => {
    // Keep the sidebar label in sync with the in-app switch.
    i18n.set(uiLang)
  }, [i18n, uiLang])

  // 译文字段只在导航或确认时才写入项目，所以"刚敲、还没提交"的那段文字
  // 会先暂存到按项目拆分的 drafts 文件里；重新进入该句段时取回。
  const restoreDraftSnapshot = (documentId, segment) => {
    const uid = segment?.uid
    if (!documentId || !uid) return
    const savedTarget = String(segment?.target || '')
    void rpc('draftRecovery', { documentId, uid })
      .then((saved) => {
        const text = String(saved?.target || '')
        if (!text || text === savedTarget || dirtyRef.current) return
        setDraft(text)
        setDirty(true)
        notify(t('toast.draftRestored'))
      })
      .catch(() => {})
  }

  const adoptState = (next, forcedIndex) => {
    setData(next)
    setStale(false)
    const nextDoc = next?.activeDocument
    if (!nextDoc) {
      setSelected(0)
      setDraft('')
      setDirty(false)
      setMt(null)
      setMtError('')
      return
    }
    const nextIndex = Number.isInteger(forcedIndex)
      ? Math.min(Math.max(forcedIndex, 0), nextDoc.segments.length - 1)
      : Math.min(nextDoc.cursor, nextDoc.segments.length - 1)
    setSelected(nextIndex)
    const owner = `${nextDoc.id}:${nextIndex}`
    if (caretOwnerRef.current !== owner) {
      caretOwnerRef.current = owner
      caretRef.current = null
    }
    const restoredSegment = nextDoc.segments[nextIndex]
    setDraft(restoredSegment?.target || '')
    setDirty(false)
    restoreDraftSnapshot(nextDoc.id, restoredSegment)
    setMt(null)
    setMtError('')
  }

  // TM／术语库／设置这类操作不会改动当前句段，所以刻意不重置草稿；
  // 但活动文档可能被另一个窗口删短，选中越界时必须退回完整采纳。
  const replaceRemoteState = (next) => {
    const nextDoc = next?.activeDocument
    if (!nextDoc || selected >= (nextDoc.segments?.length || 0)) adoptState(next)
    else setData(next)
  }

  const notify = (message, kind = 'success', action = null, duration = 0) =>
    setToast({ message, kind, id: Date.now(), action, duration })
  const report = (error) => notify(describeError(error, t), 'error')
  // 1.2.51：语言对不一致必须原位弹窗，其它错误仍走 toast。
  const reportOrPrompt = (error) => {
    if (error?.code === 'PROJECT_LANGUAGE_MISMATCH') {
      setModal({ type: 'languageMismatch', vars: error.vars || null })
      return
    }
    report(error)
  }
  const importNotice = (result, fallback) => {
    const warning = result?.warnings?.[0]
    if (warning) {
      const message =
        warning.code === 'TMX_INLINE_MARKUP_LOST'
          ? t('toast.tmxMarkupLost', { count: warning.count })
          : warning.message || t('toast.tmxMarkupLost', { count: warning.count })
      notify(message, 'info')
    } else {
      notify(fallback)
    }
  }

  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])

  useEffect(() => {
    busyRef.current = Boolean(busy)
  }, [busy])

  const refreshStorage = async () => {
    try {
      const next = await rpc('bootstrap')
      setData((current) => (current ? { ...current, storage: next.storage } : next))
    } catch {
      // The banner already reports the persistence error; a failed refresh
      // must not replace the editor state or the user's draft.
    }
  }

  const refreshState = async () => {
    try {
      // 必须读 ref：预翻译是「每块刷新一次」的长循环，闭包里的 dirty 是循环开始
      // 那一帧的值，用户中途输入会被判成「没改动」而被 adoptState 覆盖掉。
      if (dirtyRef.current) {
        const saved = await saveDraft(true)
        if (!saved) return
      }
      const next = await rpc('bootstrap')
      adoptState(next)
      setStale(false)
    } catch (error) {
      report(error)
    }
  }

  const preCancelRef = useRef(false)
  // 1.2.59：停止发生在一次 RPC 途中时 running 仍为 true，此时点「继续」
  // 要排队等这一轮收尾后再开，否则会被直接 return 吞掉。
  const preRestartRef = useRef(false)
  // 未分类文档只需确认一次上下文，之后「继续」不再重复弹窗
  const preConfirmedRef = useRef('')
  const reviewCancelRef = useRef(false)
  const reviewRunRef = useRef(0)

  // Token accounting for the requests CAIT itself sends; the Host owns the
  // ledger, this only mirrors the aggregate snapshot for the topbar badge.
  const refreshUsage = async () => {
    try {
      setUsage(await rpc('usage'))
    } catch {
      // A missing/failed usage snapshot must never break the workbench.
    }
  }

  useEffect(() => {
    if (!busy) refreshUsage()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy])

  const inboxDocument = (target) => Boolean(target && target.projectId === 'project_inbox')

  /**
   * Inbox documents may be pre-translated, but only after an explicit
   * confirmation: the run uses the global AI settings and spends real tokens.
   */
  const openPrefillConfirm = async () => {
    const active = data?.activeDocument
    if (!active) return
    const progress = active.progress || { confirmed: 0, translated: 0, total: 0 }
    const pending = Math.max(
      0,
      (progress.total || 0) - (progress.confirmed || 0) - (progress.translated || 0),
    )
    let route = null
    try {
      const preview = await rpc('previewAiContext', { documentId: active.id, index: 0, task: 'revise' })
      route = preview?.route ?? null
    } catch {
      route = null
    }
    setModal({ type: 'prefillConfirm', documentId: active.id, pending, route })
  }

  const confirmPrefill = async () => {
    preConfirmedRef.current = data?.activeDocument?.id || ''
    setModal(null)
    await runPreTranslate(true)
  }

  /**
   * 预翻译是独立功能：先判断有没有待译句段，未分类再弹确认，其余直接开跑。
   * 与 AI 助理完全分开，任何入口（顶栏、命令面板）都走这里。
   */
  const startPreTranslate = async () => {
    const active = data?.activeDocument
    if (!active) return
    if (pre.running) {
      if (preCancelRef.current) preRestartRef.current = true
      return
    }
    const progress = active.progress || { confirmed: 0, translated: 0, total: 0 }
    const pending = Math.max(
      0,
      (progress.total || 0) - (progress.confirmed || 0) - (progress.translated || 0),
    )
    if (pending <= 0) {
      notify(t('toast.preNothing'))
      return
    }
    if (inboxDocument(active)) {
      await openPrefillConfirm()
      return
    }
    await runPreTranslate()
  }

  // The client drives pre-translation block by block instead of asking the
  // host for a background job: a block is one RPC, cancellation is simply
  // "stop looping", and every finished block is already persisted.
  const runPreTranslate = async (force = false) => {
    const active = data?.activeDocument
    if (!active || pre.running) return
    if (!force && inboxDocument(active) && preConfirmedRef.current !== active.id) {
      await openPrefillConfirm()
      return
    }
    preCancelRef.current = false
    preRestartRef.current = false
    const initial = active.progress || { confirmed: 0, translated: 0, total: 0 }
    setPre({
      running: true,
      cancelled: false,
      done: initial.confirmed + initial.translated,
      total: initial.total,
      filled: 0,
      failed: 0,
    })
    let from = 0
    let filled = 0
    let failed = 0
    try {
      while (from !== null) {
        if (preCancelRef.current) break
        const result = await rpc('preTranslate', {
          documentId: active.id,
          from,
          count: PRETRANSLATE_BLOCK_SIZE,
        })
        filled += result.filled
        failed += result.failed.length
        from = result.next
        const progress = result.progress
        setPre((current) => ({
          ...current,
          done: progress.confirmed + progress.translated,
          total: progress.total,
          filled,
          failed,
        }))
        await refreshState()
      }
      if (preCancelRef.current) notify(t('toast.preCancelled'))
      else if (failed) notify(t('toast.preFailed', { count: failed }))
      else notify(t('toast.preDone', { count: filled }))
    } catch (error) {
      report(error)
    } finally {
      // 取消后保留已翻的数量，面板据此显示「本次已翻 X 段，剩余 Y 段」
      setPre((current) => ({ ...current, running: false, cancelled: preCancelRef.current }))
      if (preRestartRef.current) {
        preRestartRef.current = false
        void runPreTranslate(true)
      }
    }
  }

  const cancelPreTranslate = () => {
    preCancelRef.current = true
  }

  useEffect(() => {
    let alive = true
    setLoading(true)
    rpc('bootstrap')
      .then((state) => {
        if (!alive) return
        adoptState(state)
        setLoadError('')
      })
      .catch((error) => {
        if (!alive) return
        setLoadError(describeError(error, t, t('workbench.loadFailed')))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    let inFlight = false
    const tick = async () => {
      if (!alive || inFlight || busyRef.current) return
      inFlight = true
      try {
        // Two round trips only when something actually changed: the revision
        // probe is a few dozen bytes, a bootstrap carries every segment of the
        // active document.
        const head = await rpc('currentRevision')
        if (!alive) return
        if (Number(head?.revision) === Number(data?.revision)) return
        const next = await rpc('bootstrap')
        if (!alive) return
        if (Number(next.revision) !== Number(data?.revision)) {
          if (
            shouldAdoptRemote({
              currentRevision: data?.revision,
              nextRevision: next.revision,
              dirty: dirtyRef.current,
            })
          ) {
            adoptState(next)
          } else if (dirtyRef.current) {
            setStale(true)
          }
        }
      } catch {
        // A transient poll failure should not replace the workbench state.
      } finally {
        inFlight = false
      }
    }
    const timer = setInterval(tick, SYNC_POLL_MS)
    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [data?.revision])

  useEffect(() => {
    const id = data?.activeDocument?.id
    if (!id) {
      setQa(null)
      return
    }
    let alive = true
    rpc('getQaReport', { documentId: id })
      .then((report) => {
        if (alive) setQa(report)
      })
      .catch(() => {
        // QA is advisory: a failure must never disturb the workbench.
        if (alive) setQa(null)
      })
    return () => {
      alive = false
    }
  }, [data?.activeDocument?.id, data?.revision])

  useEffect(() => {
    reviewRunRef.current += 1
    reviewCancelRef.current = true
    setReview(null)
  }, [data?.activeDocument?.id])

  useEffect(() => {
    let alive = true
    rpc('listMtRoutes')
      .then((routes) => {
        if (alive) setMtRoutes(routes || { providers: [], fallback: true, message: '' })
      })
      .catch(() => {
        if (alive) setMtRoutes({ providers: [], fallback: true, message: '' })
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), toast.duration || 3200)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    setRailQuery('')
    setTmQuery('')
    setTmResults(null)
    setTmError('')
    setConcordance(null)
    setConcordanceQuery('')
    setReplacePreview(null)
    setReplaceUndo(null)
    setNotes(null)
  }, [doc?.id])

  useEffect(() => {
    const query = tmQuery.trim()
    if (!query) {
      setTmResults(null)
      setTmError('')
      return undefined
    }
    let cancelled = false
    const timer = setTimeout(() => {
      rpc('lookupTM', {
        query,
        sourceLang: doc?.sourceLang,
        targetLang: doc?.targetLang,
        threshold: settings.fuzzyThreshold,
        limit: settings.tmLimit,
      })
        .then((result) => {
          if (!cancelled) {
            setTmResults(result)
            setTmError('')
          }
        })
        .catch((error) => {
          if (!cancelled) setTmError(describeError(error, t))
        })
    }, 260)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [
    tmQuery,
    tmRefresh,
    doc?.id,
    doc?.sourceLang,
    doc?.targetLang,
    settings.fuzzyThreshold,
    settings.tmLimit,
  ])

  const saveDraft = async (silent = true) => {
    if (!doc || !dirtyRef.current) return true
    try {
      const recoveredUid = doc.segments?.[selected]?.uid
      const result = await rpc('saveDraft', { documentId: doc.id, index: selected, target: draft })
      if (recoveredUid) void rpc('clearDraftRecovery', { documentId: doc.id, uid: recoveredUid }).catch(() => {})
      if (result.state) adoptState(result.state)
      setDirty(false)
      if (!silent) notify(t('toast.draftSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    }
  }

  // 未确认的译文最多每 1.2 秒写一次草稿文件：只在 dirty 时才写，
  // 内容与已存 target 相同时服务端会自行丢弃该条，因此不会残留脏数据。
  useEffect(() => {
    if (!doc?.id || !dirty) return undefined
    const documentId = doc.id
    const uid = doc.segments?.[selected]?.uid
    if (!uid) return undefined
    const timer = setTimeout(() => {
      void rpc('saveDraftRecovery', { documentId, index: selected, uid, target: draft }).catch(() => {})
    }, 1200)
    return () => clearTimeout(timer)
  }, [doc, selected, draft, dirty])

  const chooseSegment = async (nextIndex) => {
    if (!doc || busy || nextIndex === selected) return
    setBusy('select')
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid
        await rpc('saveDraft', { documentId: doc.id, index: selected, target: draft })
        if (recoveredUid) void rpc('clearDraftRecovery', { documentId: doc.id, uid: recoveredUid }).catch(() => {})
        setDirty(false)
      }
      const result = await rpc('selectSegment', { documentId: doc.id, index: nextIndex })
      adoptState(result.state)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const changeDraft = (value) => {
    const history = draftHistoryRef.current
    if (history.index !== index) {
      history.index = index
      history.stack = [draft]
      history.cursor = 0
    }
    if (history.stack[history.cursor] !== value) {
      const now = Date.now()
      if (now - history.lastAt < 650 && history.cursor > 0) {
        history.stack[history.cursor] = value
      } else {
        history.stack = history.stack.slice(0, history.cursor + 1)
        history.stack.push(value)
        if (history.stack.length > 200) history.stack.shift()
        history.cursor = history.stack.length - 1
      }
      history.lastAt = now
    }
    setDraft(value)
    setDirty(true)
  }

  const undoDraft = () => {
    const history = draftHistoryRef.current
    if (history.cursor <= 0) return
    history.cursor -= 1
    history.lastAt = 0
    const value = history.stack[history.cursor]
    setDraft(value)
    setDirty(value !== (segment?.target || ''))
  }

  const redoDraft = () => {
    const history = draftHistoryRef.current
    if (history.cursor >= history.stack.length - 1) return
    history.cursor += 1
    history.lastAt = 0
    const value = history.stack[history.cursor]
    setDraft(value)
    setDirty(value !== (segment?.target || ''))
  }

  const doConfirmSegment = async () => {
    if (!doc || busy) return
    if (!draft.trim()) {
      notify(t('editor.emptyTarget'), 'error')
      textareaRef.current?.focus()
      return
    }
    setBusy('confirm')
    try {
      const recoveredUid = doc.segments?.[selected]?.uid
      const result = await rpc('confirmSegment', {
        documentId: doc.id,
        index: selected,
        target: draft,
        // 暂存区文档只推进状态，服务端也会再兜一层。
        addToTm: !aiInInbox(),
        targetTmId: data?.mounts?.defaultTmId,
      })
      if (recoveredUid) void rpc('clearDraftRecovery', { documentId: doc.id, uid: recoveredUid }).catch(() => {})
      adoptState(result.state)
      notify(result.done ? t('editor.done') : t('toast.confirmed'))
    } catch (error) {
      report(error)
      if (error?.code === 'PERSISTENCE_FAILED') await refreshStorage()
    } finally {
      setBusy('')
    }
  }

  // 「确认」在暂存区不写记忆库：第一次点击前给出说明，允许勾选「不再提醒」。
  const confirmSegment = async () => {
    if (!doc || busy) return
    if (!draft.trim()) {
      notify(t('editor.emptyTarget'), 'error')
      textareaRef.current?.focus()
      return
    }
    if (aiInInbox() && !inboxConfirmSilenced()) {
      openConfirm({
        title: t('editor.inboxNoTmTitle'),
        message: t('editor.inboxNoTmBody'),
        confirmLabel: t('editor.confirmDraft'),
        checkbox: t('editor.inboxNoTmDontAsk'),
        remember: false,
        danger: false,
        action: doConfirmSegment,
      })
      return
    }
    await doConfirmSegment()
  }

  /**
   * 1.2.47：把当前句段的原文复制成译文并标记完成，不写记忆库。
   * 混排文档里「这段本来就是目标语」时用它，交付时原文不会丢。
   */
  const copySourceToTarget = async (targetIndex) => {
    if (!doc?.id || busy) return false
    setBusy('copySource')
    try {
      const result = await rpc('copySourceToTarget', {
        documentId: doc.id,
        indexes: [Number(targetIndex ?? index ?? doc.cursor)],
      })
      if (result?.document) await refreshState()
      notify(t('editor.copySourceDone'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  // 1.2.58：改原文（锁定段由界面拦住，服务端再挡一次）。撤销走同一个
  // 入口，5 秒内可以点 toast 上的「撤销」把原文/译文/状态一起放回去。
  const editSource = async (targetIndex, source) => {
    if (!doc?.id || busy) return false
    const indexToEdit = Number(targetIndex ?? index ?? doc.cursor)
    const next = String(source ?? '').trim()
    if (!next) return false
    setBusy('editSource')
    try {
      const result = await rpc('editSegmentSource', { documentId: doc.id, index: indexToEdit, source: next })
      if (result?.document) await refreshState()
      if (result?.changed && result.previous) {
        notify(
          t('editor.sourceEdited'),
          'success',
          {
            label: t('editor.undo'),
            onClick: () => {
              void rpc('undoEditSegmentSource', {
                documentId: doc.id,
                index: indexToEdit,
                previous: result.previous,
              })
                .then(() => refreshState())
                .then(() => notify(t('editor.sourceRestored')))
                .catch(report)
            },
          },
          6000,
        )
      }
      if (result?.changed && railFilter && railFilter !== 'all') {
        const nextStatus = result?.current?.status || segment?.status || ''
        const stillShown =
          railFilter === nextStatus ||
          railFilter === 'translated' ||
          railFilter === 'confirmed' ||
          railFilter === 'pending'
        if (!stillShown) notify(t('editor.sourceFilterMoved'), 'info')
      }
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const adoptSuggestion = async () => {
    if (!doc || busy || !segment?.suggestion) return
    if (dirtyRef.current) {
      const saved = await saveDraft(true)
      if (!saved) return
    }
    setBusy('adopt')
    try {
      const result = await rpc('adoptSuggestion', { documentId: doc.id, index: selected })
      adoptState(result.state)
      notify(t('toast.suggestionAdopted'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const moveSegment = async (delta) => {
    if (!doc || busy) return
    setBusy('move')
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid
        await rpc('saveDraft', { documentId: doc.id, index: selected, target: draft })
        if (recoveredUid) void rpc('clearDraftRecovery', { documentId: doc.id, uid: recoveredUid }).catch(() => {})
        setDirty(false)
      }
      const result = await rpc('moveSegment', { documentId: doc.id, delta })
      adoptState(result.state)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const openDocument = async (documentId, { force = false } = {}) => {
    if (!documentId) return false
    // 列表里的 id 可能已经失效（另一个窗口删了它、或导入失败留下的空壳）：
    // 先刷新再给一句人话，别把服务端的「尚未打开任何文档」抛给用户（1.2.46）。
    const known =
      (data?.documents || []).some((item) => item.id === documentId) ||
      data?.activeDocument?.id === documentId
    if (!known) {
      // 客户端缓存可能是旧的（刚导入/刚被另一个窗口改动）：先自己拉一次再判断，
      // 真的不存在才提示，别把还能打开的文档挡在门外（1.2.46）。
      const next = await rpc('bootstrap')
      adoptState(next)
      const stillKnown =
        (next.documents || []).some((item) => item.id === documentId) ||
        next.activeDocument?.id === documentId
      if (!stillKnown) {
        notify(t('toast.documentMissing'), 'error')
        return false
      }
    }
    // Already active: the caller only needs to switch views.
    if (documentId === doc?.id) return true
    // A background refresh may still be in flight; an explicit click waits for
    // it instead of silently doing nothing.
    if (busy && !force) return false
    setBusy('open')
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid
        await rpc('saveDraft', { documentId: doc.id, index: selected, target: draft })
        if (recoveredUid) void rpc('clearDraftRecovery', { documentId: doc.id, uid: recoveredUid }).catch(() => {})
        setDirty(false)
      }
      const result = await rpc('openDocument', { documentId })
      adoptState(result.state)
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const closeDocumentTab = async (documentId) => {
    if (!documentId || busy) return
    // 被关的可能是非活动标签，这时 activeDocument 不是它；先按文档列表取它自己的项目。
    const closing =
      (data?.documents || []).find((item) => item.id === documentId) ||
      (data?.activeDocument?.id === documentId ? data.activeDocument : null)
    const projectId = closing?.projectId || ''
    setBusy('close')
    let remaining = -1
    try {
      if (dirtyRef.current) {
        const saved = await saveDraft(true)
        if (!saved) return
      }
      const result = await rpc('closeDocument', { documentId })
      adoptState(result.state)
      // bootstrap 暴露的是 openDocuments（没有 openDocIds），按它判断还剩几篇。
      remaining = Array.isArray(result.state?.openDocuments) ? result.state.openDocuments.length : -1
      notify(t('toast.docClosed'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
    if (remaining === 0) {
      // 最后一篇关掉后回到「这篇文档所属的项目」，而不是停在空编辑器。
      setView('projects')
      void openProjects(projectId || undefined)
    } else if (remaining < 0) {
      void refreshState()
    }
  }

  // 1.2.40：同名同内容才算重复；命中时问一次，选「仍然导入」就带 force 再导一遍。
  const askImportDuplicate = (name, projectName = '') =>
    new Promise((resolve) => setModal({ type: 'importDuplicate', name, projectName, resolve }))

  const importWithDuplicateConfirm = async (payload, fallbackName) => {
    const first = await rpc('importFile', payload)
    if (!first?.reused) return first
    const again = await askImportDuplicate(
      first.document?.name || fallbackName,
      first.document?.projectName || '',
    )
    if (!again) return first
    return await rpc('importFile', { ...payload, force: true })
  }

  const previewImportFiles = (files) => rpc('previewImportFiles', { files })

  const createFromForm = async (form) => {
    if (form.demo) {
      await loadDemo()
      return
    }
    // Opened from a project header: the document is filed into that project and
    // the归属对话框 is skipped, so the user lands in the editor immediately.
    const targetProject = modal?.projectId || ''
    setBusy('create')
    try {
      const batch = form.mode === 'file' ? form.files || (form.file ? [form.file] : []) : []
      if (batch.length > 1) {
        const createdIds = []
        const createdPairs = []
        const done = []
        const failed = []
        let cancelled = false
        importCancelRef.current = false
        try {
          for (let index = 0; index < batch.length; index += 1) {
            if (importCancelRef.current) {
              cancelled = true
              break
            }
            const entry = batch[index]
            const entryName = String(form.names?.[index] || entry.name)
            const entryLang = String(form.languages?.[index] || '') || form.sourceLang
            setImportProgress({ done: index, total: batch.length, name: entryName })
            try {
              const payload = await filePayload(entry)
              const imported = await importWithDuplicateConfirm(
                {
                  ...payload,
                  name: entryName,
                  fileName: entryName,
                  sourceLang: entryLang,
                  targetLang: form.targetLang,
                  projectId: targetProject || undefined,
                },
                entryName,
              )
              if (imported.state) adoptState(imported.state)
              // 1.2.56：判重命中时复用的是库里已有文档，撤销导入不能把它当成本次新建的。
              if (imported.document?.id && !imported.reused) createdIds.push(imported.document.id)
              if (imported.document?.sourceLang && imported.document?.targetLang && !createdPairs.includes(`${imported.document.sourceLang}>${imported.document.targetLang}`)) {
                createdPairs.push(`${imported.document.sourceLang}>${imported.document.targetLang}`)
              }
              done.push(imported.document?.name || entry.name)
            } catch (error) {
              failed.push({ name: entry.name, reason: describeError(error, t) })
            }
          }
        } finally {
          setImportProgress(null)
        }
        // 批量导入后只留第一篇的标签：其余文档仍在库里，但不占「已打开」位置（1.2.46）。
        if (createdIds.length > 1) {
          for (const extraId of createdIds.slice(1)) {
            try {
              await rpc('closeDocument', { documentId: extraId })
            } catch {
              // 关标签失败不影响导入结果，后面打开第一篇时仍会经过 openDocument。
            }
          }
        }
        setModal(null)
        if (targetProject) {
          void loadProjectDetail(targetProject, { stale: true }).catch(report)
          // 左栏篇数是实时算的，但列表数据要重新拉一次才会更新（1.2.46）。
          void refreshProjectList().catch(report)
        }
        if (cancelled) {
          notify(
            t('toast.importCancelled', { done: done.length, rest: batch.length - done.length }),
            'error',
          )
        } else if (done.length) {
          notify(
            failed.length
              ? t('toast.importedManyPartial', { done: done.length, failed: failed.length })
              : t('toast.importedMany', { count: done.length }),
            failed.length ? 'error' : 'success',
          )
        }
        if (failed.length) {
          const summary = failed.map((item) => `${item.name}：${item.reason}`).join('；')
          notify(t('toast.importedManyFailed', { names: summary }), 'error')
        }
        if (targetProject) {
          if (done.length) setView('projects')
          return
        }
        // 欢迎页批量导入：整批只问一次归属，选完打开第一篇，其余留在项目里。
        if (createdIds.length) {
          // 1.2.55：这批文档还没定归属，记下来，用户随时可以撤销整批导入。
          setImportBatch({ ids: [...createdIds], at: Date.now() })
          await openProjectPicker({
            documentIds: createdIds,
            languages: createdPairs,
            name: createdIds.length > 1 ? '' : done[0],
            afterBrief: createdIds.length === 1,
            created: [...createdIds],
          })
        }
        return
      }
      let result
      if (form.mode === 'file' && form.file) {
        const payload = await filePayload(form.file)
        result = await importWithDuplicateConfirm(
          {
            ...payload,
            name: String(form.names?.[0] || form.name).trim() || form.file.name,
            fileName: String(form.names?.[0] || form.file.name),
            sourceLang: form.sourceLang,
            targetLang: form.targetLang,
            csvSourceColumn: form.csvSourceColumn,
            csvTargetColumn: form.csvTargetColumn,
            projectId: targetProject || undefined,
          },
          String(form.names?.[0] || form.name).trim() || form.file.name,
        )
      } else {
        result = await rpc('createDocument', {
          name: form.name,
          text: form.text,
          sourceLang: form.sourceLang,
          targetLang: form.targetLang,
          projectId: targetProject || undefined,
        })
      }
      adoptState(result.state)
      if (result.reused) {
        setModal(null)
        notify(t('toast.docAlreadyOpen'))
        return
      }
      importNotice(result, t('toast.imported'))
      if (targetProject) {
        // 1.2.53 拍板：导入完停在项目页，只刷新详情与列表，不要直接把用户带进编辑器。
        setModal(null)
        await loadProjectDetail(targetProject, { stale: true }).catch(report)
        await refreshProjectList().catch(report)
        return
      }
      // Every new document is filed into a project before translation starts,
      // so the picker opens right here instead of leaving it to the user.
      if (result.document?.id) {
        setModal(null)
        setImportBatch({ ids: [result.document.id], at: Date.now() })
        await openProjectPicker({
          documentId: result.document.id,
          languages:
            result.document.sourceLang && result.document.targetLang
              ? [result.document.sourceLang + '>' + result.document.targetLang]
              : null,
          name: result.document.name ?? '',
          afterBrief: true,
          created: [result.document.id],
        })
      } else {
        setModal({ type: 'ai', mode: 'brief' })
      }
    } catch (error) {
      report(error)
    } finally {
      setImportProgress(null)
      setBusy('')
    }
  }

  const loadDemo = async () => {
    setBusy('demo')
    try {
      const result = await rpc('loadDemo')
      adoptState(result.state)
      setModal(null)
      notify(result.reused ? t('toast.docAlreadyOpen') : t('toast.created'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const applyTm = (match) => {
    setDraft(match.target)
    setDirty(true)
    setMt(null)
    caretRef.current = String(match.target || '').length
    setTimeout(() => {
      const element = textareaRef.current
      if (!element) return
      element.focus()
      try {
        element.setSelectionRange(caretRef.current, caretRef.current)
      } catch {
        // Very old WebViews refuse setSelectionRange on some node types.
      }
    }, 0)
  }

  const trackCaret = (position) => {
    caretRef.current = Number.isInteger(position) ? Math.max(0, position) : null
  }

  const applyTerm = (term) => {
    if (term?.forbidden) {
      notify(t('toast.termForbidden'), 'error')
      return
    }
    const value = String(term?.target ?? '')
    if (!value) return
    const current = String(draft ?? '')
    const at = Number.isInteger(caretRef.current)
      ? Math.min(Math.max(caretRef.current, 0), current.length)
      : current.length
    const { text, cursor } = termInsertion(current, at, value, doc?.targetLang)
    setDraft(text)
    setDirty(true)
    caretRef.current = cursor
    setTimeout(() => {
      const element = textareaRef.current
      if (!element) return
      element.focus()
      try {
        element.setSelectionRange(cursor, cursor)
      } catch {
        // Ignore: the draft itself is already correct.
      }
    }, 0)
  }

  const unconfirmCurrent = async () => {
    if (!doc || busy) return
    setBusy('unconfirm')
    try {
      if (dirtyRef.current) {
        const saved = await saveDraft(true)
        if (!saved) return
      }
      const result = await rpc('unconfirmSegment', { documentId: doc.id, index: selected })
      adoptState(result.state)
      notify(t('toast.unconfirmed'))
    } catch (error) {
      // Saving a dirty confirmed segment already revokes the confirmation.
      // Treat the second call as idempotent instead of showing an error.
      if (error?.code === 'NOT_CONFIRMED') notify(t('toast.unconfirmed'))
      else report(error)
    } finally {
      setBusy('')
    }
  }

  const toggleLock = async () => {
    if (!doc || busy || !segment) return
    setBusy('lock')
    try {
      await rpc('setSegmentLocked', {
        documentId: doc.id,
        index: selected,
        locked: !segment.locked,
      })
      const next = await rpc('bootstrap')
      adoptState(next, selected)
      notify(t(segment.locked ? 'toast.unlocked' : 'toast.locked'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const mergeCurrent = (event) => {
    if (!doc || !segment || busy) return
    openConfirm({
      title: t('modal.confirm.mergeTitle'),
      message: t('modal.confirm.merge'),
      confirmLabel: t('editor.merge'),
      action: async () => {
        const result = await rpc('mergeSegments', {
          documentId: doc.id,
          index: selected,
          count: 2,
          force: Boolean(event?.shiftKey),
        })
        adoptState(result.state, result.index)
        notify(t('toast.merged'))
      },
    })
  }

  const splitCurrent = (at) => {
    if (!doc || !segment || busy) return
    openConfirm({
      title: t('modal.confirm.splitTitle'),
      message: t('modal.confirm.split'),
      confirmLabel: t('editor.split'),
      action: async () => {
        const result = await rpc('splitSegment', { documentId: doc.id, index: selected, at })
        adoptState(result.state, result.index)
        notify(t('toast.split'))
      },
    })
  }

  const mergeCue = () => {
    if (!doc || !segment || busy) return
    openConfirm({
      title: t('modal.confirm.mergeTitle'),
      message: t('modal.confirm.mergeCue'),
      confirmLabel: t('editor.mergeCue'),
      action: async () => {
        const result = await rpc('mergeCues', { documentId: doc.id, index: selected, count: 2 })
        adoptState(result.state, result.index)
        notify(t('toast.cuesMerged'))
      },
    })
  }

  const splitCueAt = (at) => {
    if (!doc || !segment || busy) return
    openConfirm({
      title: t('modal.confirm.splitTitle'),
      message: t('modal.confirm.splitCue'),
      confirmLabel: t('editor.splitCue'),
      action: async () => {
        const result = await rpc('splitCue', { documentId: doc.id, index: selected, at })
        adoptState(result.state, result.index)
        notify(t('toast.cueSplit'))
      },
    })
  }

  const shiftSubtitles = (offsetMs) => {
    if (!doc || !offsetMs || busy) return
    openConfirm({
      title: t('modal.confirm.shiftTitle'),
      message: t('modal.confirm.shiftCue'),
      confirmLabel: t('editor.shift'),
      action: async () => {
        const result = await rpc('shiftSubtitles', { documentId: doc.id, offsetMs })
        adoptState(result.state)
        notify(t('toast.subtitlesShifted'))
      },
    })
  }

  const [ai, setAi] = useState({ messages: [], busy: false, error: "", brief: null, mode: "chat" })
  const aiDocRef = useRef("")

  useEffect(() => {
    if (modal?.type !== "ai" || !doc?.id) return undefined
    let alive = true
    // 1.2.26: each document owns its own chat thread. The previous version kept
    // whichever message list was longer, so opening the assistant on another
    // document (or in another project) showed the previous conversation.
    if (aiDocRef.current !== doc.id) {
      aiDocRef.current = doc.id
      setAi((current) => ({ messages: [], busy: true, error: "", brief: null, mode: current.mode }))
    } else {
      setAi((current) => ({ ...current, busy: true, error: "" }))
    }
    rpc("aiChatState", { documentId: doc.id })
      .then((state) => {
        if (!alive) return
        setAi((current) => ({
          ...current,
          busy: false,
          messages: state.messages || [],
          brief: state.brief || null,
        }))
      })
      .catch((error) => {
        if (!alive) return
        setAi((current) => ({
          ...current,
          busy: false,
          error: describeError(error, t, t("ai.loadFailed")),
        }))
      })
    return () => {
      alive = false
    }
  }, [modal?.type, doc?.id])

  const openAiChat = (mode) => {
    if (!doc) {
      notify(t("ai.noDocument"), "error")
      return
    }
    const nextMode = mode || "chat"
    setAi((current) => ({ ...current, mode: nextMode, error: "", brief: null }))
    setModal({ type: "ai", mode: nextMode })
  }

  // ── 未分类：先移出，再继续原来的动作 ──────────────────────────────────────
  const INBOX_PROJECT_ID = 'project_inbox'
  const INBOX_CONFIRM_SILENCE_KEY = 'cait.inboxConfirmSilenced'
  const inboxConfirmSilenced = () => {
    try {
      return window.localStorage.getItem(INBOX_CONFIRM_SILENCE_KEY) === '1'
    } catch {
      return false
    }
  }
  const inboxConfirmSilence = () => {
    try {
      window.localStorage.setItem(INBOX_CONFIRM_SILENCE_KEY, '1')
    } catch {
      // 浏览器禁用存储时保持每次提醒，不影响主流程。
    }
  }
  const rememberConfirmChoice = (value) =>
    setModal((current) => (current ? { ...current, remember: Boolean(value) } : current))
  const aiInInbox = () => Boolean(doc && (!doc.projectId || doc.projectId === INBOX_PROJECT_ID))

  const emptyConsolePreview = () => ({ busy: false, error: '', result: null })

  const loadAiConsole = async (target = {}) => {
    setAiConsole({ loading: true, error: '', data: null, preview: emptyConsolePreview() })
    try {
      const next = await rpc('projectAiState', target)
      setAiConsole({ loading: false, error: '', data: next, preview: emptyConsolePreview() })
      return next
    } catch (error) {
      setAiConsole({
        loading: false,
        error: describeError(error, t),
        data: null,
        preview: emptyConsolePreview(),
      })
      return null
    }
  }

  /** 1.2.30: 未分类文档的「移至」按钮——只移动，不重放任何 AI 动作。 */
  const openMoveGate = async () => {
    await refreshProjectList()
    if (!doc) return
    setPendingAi({ kind: 'move' })
    void openProjectRequired('move')
  }

  const openAiConsole = async (projectIdInput, force = false) => {
    const projectId = String(projectIdInput || doc?.projectId || '')
    if (!force && (!projectId || projectId === INBOX_PROJECT_ID)) {
      setPendingAi({ kind: 'console', args: { projectId } })
      void openProjectRequired('console')
      return
    }
    setModal({ type: 'aiConsole', scope: 'project' })
    await loadAiConsole(projectId ? { projectId } : { documentId: doc?.id })
  }

  const switchAiConsoleScope = (scope) =>
    setModal((current) =>
      current && current.type === 'aiConsole' ? { ...current, scope } : current,
    )

  const saveAiConsole = async (scope, draft) => {
    if (!aiConsole.data) return
    setBusy('ai-console')
    try {
      if (scope === 'global') {
        const patch = {
          mt: { ...settings.mt, ...draft.routes.translate },
          review: { ...settings.review, ...draft.routes.review },
          chat: draft.routes.chat,
          features: draft.features,
          ai: { contexts: draft.contexts, injection: draft.injection },
        }
        const result = await rpc('saveSettings', patch)
        replaceRemoteState(result.state)
        notify(t('ai.globalSaved'))
        await loadAiConsole(
          aiConsole.data.projectId
            ? { projectId: aiConsole.data.projectId }
            : { documentId: doc?.id },
        )
      } else {
        const sparse = sparseFromDraft(draft, aiConsole.data.global)
        const next = await rpc('setProjectAi', {
          projectId: aiConsole.data.projectId,
          ai: sparse,
        })
        setAiConsole((current) => ({ ...current, data: next }))
        notify(t('ai.consoleSaved'))
      }
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const previewAiConsole = async (task) => {
    if (!doc) {
      setAiConsole((current) => ({
        ...current,
        preview: { busy: false, error: t('ai.noDocument'), result: null },
      }))
      return
    }
    setAiConsole((current) => ({
      ...current,
      preview: { busy: true, error: '', result: current.preview?.result || null },
    }))
    try {
      const result = await rpc('previewAiContext', { documentId: doc.id, index, task })
      setAiConsole((current) => ({ ...current, preview: { busy: false, error: '', result } }))
    } catch (error) {
      setAiConsole((current) => ({
        ...current,
        preview: { busy: false, error: describeError(error, t), result: null },
      }))
    }
  }

  const runPendingAi = async (pending, projectId) => {
    if (!pending) return
    if (pending.kind === 'revise') await runRevise(true)
    else if (pending.kind === 'segmentReview') {
      await runSegmentReview(pending.args?.pasted || '', true)
    } else if (pending.kind === 'review') await runReview(pending.args?.target || 'page', true)
    else if (pending.kind === 'chat') openAiChat(pending.args?.mode || 'chat')
    else if (pending.kind === 'console') await openAiConsole(projectId, true)
    else if (pending.kind === 'preTranslate') await runPreTranslate(true)
    else if (pending.kind === 'move') return
  }

  const confirmMemoryBackfill = async () => {
    const open = modal && modal.type === 'memoryBackfill' ? modal : null
    if (!open) return
    setModal({ ...open, busy: true })
    try {
      const back = await rpc('backfillProjectMemory', {
        projectId: open.projectId,
        documentId: open.documentId,
        allowGlobal: Boolean(open.allowGlobal),
      })
      if (back && back.needsGlobal && !open.allowGlobal) {
        setModal({ ...open, busy: false, allowGlobal: true, globalTmName: back.globalTmName })
        return
      }
      setModal(null)
      if (back && back.written > 0) {
        const results = back.results || []
        notify(t('projects.backfillDone').replace('{count}', String(back.written)), 'success', {
          label: t('projects.backfillUndo'),
          onClick: async () => {
            try {
              await rpc('undoProjectMemory', { results })
              notify(t('projects.backfillUndone'), 'info')
            } catch (error) {
              report(error)
            }
          },
        })
      }
    } catch (error) {
      setModal({ ...open, busy: false })
      report(error)
    }
  }

  const resolveAiGate = async ({ projectId, newName } = {}) => {
    const pending = pendingAi
    if (!doc || !pending) {
      setModal(null)
      return
    }
    setBusy('ai-gate')
    let targetId = String(projectId || '')
    try {
      if (!targetId && String(newName || '').trim()) {
        // 新建的项目直接沿用当前文档的语言对，避免之后因不一致被拒绝。
        const created = await rpc('createProject', {
          name: String(newName).trim(),
          sourceLang: doc.sourceLang,
          targetLang: doc.targetLang,
        })
        targetId = created.project.id
      }
      if (!targetId) return
      const result = await rpc('assignDocumentProject', {
        documentId: doc.id,
        projectId: targetId,
      })
      applyDocumentSummary(result.document)
      setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
      setPendingAi(null)
      setModal(null)
      await runPendingAi(pending, targetId)
      if (pending.kind === 'move') {
        // 移入后先问一次，再决定要不要把已确认译文写进共享记忆库。
        setModal({ type: 'memoryBackfill', projectId: targetId, documentId: doc.id, busy: false })
        return
      }
    } catch (error) {
      reportOrPrompt(error)
    } finally {
      setBusy('')
    }
  }

  // 退出：先请求宿主关窗；浏览器只在脚本打开的窗口里允许 window.close()，
  // 被拒时明确告诉用户用窗口按钮，而不是静默失败。
  /** 1.2.26: 文档改名（项目内文档表、「所有文档」都能打开）。 */
  // 1.2.51：未分类文档改语言对。入口在编辑器头部的语言标签上。
  const openLanguagePair = (target) => {
    const current = target || doc
    if (!current?.id) return
    if (current.projectId && current.projectId !== 'project_inbox') {
      notify(t('projects.languageLocked'), 'error')
      return
    }
    setModal({ type: 'languagePair', documentId: current.id, doc: current })
  }

  const saveDocumentLanguages = async ({ documentId, sourceLang, targetLang }) => {
    setBusy('language-pair')
    try {
      const result = await rpc('setDocumentLanguages', { documentId, sourceLang, targetLang })
      if (result?.document) applyDocumentSummary(result.document)
      setModal(null)
      await refreshState()
      notify(t('projects.languageChanged'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const openRenameDocument = (target) => {
    const id = target?.id || target?.documentId || doc?.id
    if (!id) return
    const name = target?.name || doc?.name || ''
    setModal({ type: 'renameDoc', docId: id, name, busy: false, error: '' })
  }

  const saveRenameDocument = async (nextName) => {
    if (!modal || modal.type !== 'renameDoc') return
    const target = modal
    setModal({ ...target, busy: true, error: '' })
    try {
      const result = await rpc('renameDocument', { documentId: target.docId, name: nextName })
      setModal(null)
      notify(t('projects.renameDocDone'))
      if (result?.document) applyDocumentSummary(result.document)
      await refreshState()
      // 项目详情页的表格行来自 projectDetail 快照，改名后要重新拉一次才会回显。
      const renamedProject = result?.document?.projectId
      if (renamedProject && renamedProject !== 'project_inbox') {
        await loadProjectDetail(renamedProject, { stale: true })
      }
    } catch (error) {
      setModal({ ...target, busy: false, error: describeError(error, t) })
      report(error)
    }
  }


  const cancelAiGate = () => {
    setPendingAi(null)
    setModal(null)
  }

  const sendAi = async (message, modeOverride) => {
    if (!doc || ai.busy) return
    const text = String(message || "").trim()
    if (!text) return
    setAi((current) => ({ ...current, busy: true, error: "" }))
    try {
      const result = await rpc("aiChat", {
        documentId: doc.id,
        // The assistant must see the segment the user is actually on; without
        // this the server falls back to index 0 and answers about segment one.
        index,
        message: text,
        mode: (modeOverride || ai.mode) === "brief" ? "brief" : "chat",
      })
      setAi((current) => ({
        ...current,
        busy: false,
        messages: result.messages || current.messages,
        brief: result.brief || null,
      }))
      if (result.state) adoptState(result.state)
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed")),
      }))
    }
  }

  const saveAiPreset = async (target = "doc") => {
    if (!doc || ai.busy) return
    setAi((current) => ({ ...current, busy: true, error: "" }))
    try {
      const result = await rpc("aiChat", { documentId: doc.id, mode: "brief" })
      const brief = result.brief || null
      const messages = result.messages || ai.messages
      if (!brief) {
        setAi((current) => ({ ...current, busy: false, messages }))
        return
      }
      if (target === "project") {
        const projectId = doc.projectId || "project_inbox"
        const existing = (await rpc("getProjectBrief", { projectId }))?.brief || null
        const conflicts = briefConflicts(existing, brief)
        if (conflicts.length) {
          setAi((current) => ({ ...current, busy: false, messages, brief }))
          setModal({ type: "presetConflict", target: "project", projectId, existing, proposed: brief, conflicts, messages })
          return
        }
        const merged = mergeBriefPatch(existing, brief, "all")
        const saved = await rpc("setProjectBrief", { projectId, brief: merged, source: "ai" })
        if (saved.state) adoptState(saved.state)
        const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length
        notify(t("ai.mergedProject", { name: doc.projectName || t("projects.inboxTag"), count }))
      } else {
        const existing = (await rpc("getBrief", { documentId: doc.id }))?.brief || null
        const conflicts = briefConflicts(existing, brief)
        if (conflicts.length) {
          setAi((current) => ({ ...current, busy: false, messages, brief }))
          setModal({ type: "presetConflict", target: "doc", documentId: doc.id, existing, proposed: brief, conflicts, messages })
          return
        }
        const merged = mergeBriefPatch(existing, brief, "all")
        const saved = await rpc("setBrief", { documentId: doc.id, brief: merged, source: "ai" })
        if (saved.state) adoptState(saved.state)
        const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length
        notify(t("ai.mergedDoc", { count }))
      }
      setAi((current) => ({ ...current, busy: false, messages, brief }))
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed")),
      }))
    }
  }

  const resolvePresetConflict = async (mode) => {
    if (modal?.type !== "presetConflict") return
    const { target, projectId, documentId, existing, proposed, messages } = modal
    setModal(null)
    if (mode === "cancel") return
    setAi((current) => ({ ...current, busy: true, error: "" }))
    try {
      const merged = mergeBriefPatch(existing, proposed, mode === "fill" ? "fill" : "all")
      const saved =
        target === "project"
          ? await rpc("setProjectBrief", { projectId, brief: merged, source: "ai" })
          : await rpc("setBrief", { documentId, brief: merged, source: "ai" })
      if (saved.state) adoptState(saved.state)
      const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length
      notify(t(target === "project" ? "ai.mergedProject" : "ai.mergedDoc", { name: doc?.projectName || t("projects.inboxTag"), count }))
      setAi((current) => ({ ...current, busy: false, messages, brief: proposed }))
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed")),
      }))
    }
  }

  const clearAi = async () => {
    if (!doc || ai.busy) return
    setAi((current) => ({ ...current, busy: true, error: "" }))
    try {
      const result = await rpc("clearAiChat", { documentId: doc.id })
      if (result.state) adoptState(result.state)
      setAi((current) => ({ ...current, busy: false, messages: [], brief: null }))
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed")),
      }))
    }
  }

  const [termCapture, setTermCapture] = useState({
    mounted: [],
    defaultGlossaryId: "",
    hintSeen: true,
  })
  const [termPick, setTermPick] = useState(null)

  const openTermDialog = async (pick) => {
    if (!doc) {
      notify(t("term.noDocument"), "error")
      return
    }
    setTermPick({ source: pick?.source || "", target: pick?.target || "" })
    setModal({ type: "term" })
    try {
      const state = await rpc("termCaptureState", { documentId: doc.id })
      setTermCapture(state)
    } catch (error) {
      report(error)
    }
  }

  const saveTerm = async ({ source, target, note, glossaryId, remember }) => {
    if (!doc) return
    setBusy("term")
    try {
      const result = await rpc("addSelectedTerm", {
        documentId: doc.id,
        source,
        target,
        note,
        glossaryId: glossaryId || undefined,
        remember: Boolean(remember),
      })
      if (result.state) adoptState(result.state)
      if (result.termCapture) setTermCapture(result.termCapture)
      setModal(null)
      setTermPick(null)
      notify(t("term.saved"))
    } catch (error) {
      report(error)
    } finally {
      setBusy("")
    }
  }

  const setTermDefault = async (glossaryId) => {
    if (!doc || !glossaryId) return
    try {
      const state = await rpc("setTermCaptureDefault", { documentId: doc.id, glossaryId })
      setTermCapture(state)
      notify(t("term.defaultSaved"))
    } catch (error) {
      report(error)
    }
  }

  // —— P0/P1：交付、批量、报价、本地 MT ——
  const [deliverChecks, setDeliverChecks] = useState(null)
  const [batchState, setBatchState] = useState({ filter: 'pending', indexes: [], total: 0, advice: null })
  const [quoteConfig, setQuoteConfig] = useState(null)
  const [quoteData, setQuoteData] = useState(null)
  const [postEdit, setPostEdit] = useState(null)
  const [mtLocalConfig, setMtLocalConfig] = useState(null)

  const openDelivery = async () => {
    if (!doc?.id) {
      notify(t('deliver.noDocument'), 'error')
      return
    }
    setModal({ type: 'deliver' })
    try {
      setDeliverChecks(await rpc('deliveryChecks', { documentId: doc.id }))
    } catch (error) {
      report(error)
    }
  }

  const runDelivery = async ({ include, client, batch }) => {
    if (!doc?.id) return
    setBusy('delivery')
    try {
      await rpc('setDocumentBatch', { documentId: doc.id, client, batch })
      const result = await rpc('exportDelivery', { documentId: doc.id, include })
      downloadFile(result.filename, decodeBase64(result.content), result.mime)
      notify(t('deliver.done', { entries: (result.entries || []).length, skipped: (result.skipped || []).length }))
      setModal(null)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const loadBatch = async (filter) => {
    if (!doc?.id) return
    try {
      const [selection, advice] = await Promise.all([
        rpc('batchSelection', { documentId: doc.id, filter }),
        rpc('batchAdvice', { documentId: doc.id }),
      ])
      setBatchState({ filter, indexes: selection.indexes || [], total: selection.total || 0, advice })
    } catch (error) {
      report(error)
    }
  }

  const openBatch = async () => {
    if (!doc?.id) {
      notify(t('batch.noDocument'), 'error')
      return
    }
    setModal({ type: 'batch' })
    await loadBatch('pending')
  }

  const runBatchOp = async ({ action, documentId, indexes }) => {
    if (!documentId || !indexes?.length) return
    setBusy('batch')
    try {
      let result
      if (action === 'confirm') result = await rpc('batchConfirmSegments', { documentId, indexes, addToTm: true })
      else if (action === 'copy') result = await rpc('batchCopySourceToTarget', { documentId, indexes })
      else if (action === 'clear') result = await rpc('batchClearTargets', { documentId, indexes })
      else result = await rpc('batchSetLocked', { documentId, indexes, locked: action === 'lock' })
      if (result?.state) replaceRemoteState(result.state)
      notify(t('batch.done', { count: indexes.length }))
      await loadBatch(batchState.filter)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const openQuote = async () => {
    if (!doc?.id) {
      notify(t('quote.noDocument'), 'error')
      return
    }
    setModal({ type: 'quote' })
    try {
      const [config, quote, stats] = await Promise.all([
        rpc('quoteState'),
        rpc('quoteDocument', { documentId: doc.id }),
        rpc('postEditStats', { documentId: doc.id }),
      ])
      setQuoteConfig(config)
      setQuoteData({ ...quote, client: doc.client || '', batch: doc.batch || '' })
      setPostEdit(stats)
    } catch (error) {
      report(error)
    }
  }

  const saveQuote = async (patch) => {
    if (!doc?.id) return
    setBusy('quote')
    try {
      const config = await rpc('setQuote', patch)
      setQuoteConfig(config)
      const quote = await rpc('quoteDocument', { documentId: doc.id })
      setQuoteData({ ...quote, client: doc.client || '', batch: doc.batch || '' })
      notify(t('quote.saved'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  // 报价参数（币种/单位/单价/最低收费/档位系数）在项目视图也要能改：
  // 1.2.38 删掉「更多 → 报价」之后这个入口就没有了，这里补一个项目级入口。
  // 1.2.54：只读查重，列出「同原文 + 同目标语言」的文档组，不做自动合并。
  const openDuplicateCheck = async () => {
    try {
      const result = await rpc('duplicateGroups')
      setModal({ type: 'duplicates', groups: result?.groups || [] })
    } catch (error) {
      report(error)
    }
  }

  const openQuoteSettings = async () => {
    setModal({ type: 'quoteSettings' })
    try {
      setQuoteConfig(await rpc('quoteState'))
    } catch (error) {
      report(error)
    }
  }

  const saveQuoteSettings = async (patch) => {
    setBusy('quote')
    try {
      setQuoteConfig(await rpc('setQuote', patch))
      notify(t('quote.saved'))
      const projectId = projectsState?.project?.id
      if (projectId) await loadProjectDetail(projectId, { stale: true })
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const exportQuoteFile = async (format) => {
    if (!doc?.id) return
    setBusy('quote')
    try {
      const result = await rpc('exportQuote', { documentId: doc.id, format })
      downloadFile(result.filename, result.content, result.mime)
      notify(t('quote.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const saveDocLabels = async ({ client, batch }) => {
    if (!doc?.id) return
    setBusy('labels')
    try {
      await rpc('setDocumentBatch', { documentId: doc.id, client, batch })
      notify(t('quote.labelsSaved'))
      setQuoteData((current) => (current ? { ...current, client, batch } : current))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const testLocalMt = async (patch) => {
    setBusy('mtlocal')
    try {
      await rpc('setMtLocal', patch)
      const result = await rpc('mtLocalTest')
      setMtLocalConfig(await rpc('mtLocalState'))
      return { ok: true, latencyMs: result.latencyMs, model: result.model }
    } catch (error) {
      return { ok: false, message: error?.message || String(error) }
    } finally {
      setBusy('')
    }
  }

  // —— 翻译预设（doc / project）与「从参考文档归纳」 ——
  const [presetModal, setPresetModal] = useState(null)
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || '').split(',').pop() || '')
      reader.onerror = () => reject(reader.error || new Error('read failed'))
      reader.readAsDataURL(file)
    })
  const openDocPreset = () => setPresetModal({ scope: 'doc', brief: doc?.brief || null, learn: null })
  const openProjectPresetFor = async (projectIdInput) => {
    const projectId = projectIdInput || doc?.projectId || 'project_inbox'
    setPresetModal({ scope: 'project', projectId, brief: null, learn: null, loading: true })
    try {
      const result = await rpc('getProjectBrief', { projectId })
      setPresetModal({ scope: 'project', projectId, brief: result.brief || null, learn: null })
    } catch (error) {
      setPresetModal(null)
      report(error)
    }
  }
  const openProjectPreset = () => openProjectPresetFor(doc?.projectId)
  const closePreset = () => setPresetModal(null)
  const savePreset = async (scope, brief) => {
    if (!presetModal) return
    setBusy('preset')
    try {
      const result =
        scope === 'project'
          ? await rpc('setProjectBrief', { projectId: presetModal.projectId, brief, source: 'manual' })
          : await rpc('setBrief', { documentId: doc?.id, brief, source: 'manual' })
      if (result.state) adoptState(result.state)
      setPresetModal(null)
      notify(t(scope === 'project' ? 'preset.savedProject' : 'preset.savedDoc'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }
  const learnPreset = async (entries, mode = 'bilingual') => {
    if (!presetModal) return
    setPresetModal((prev) => (prev ? { ...prev, learn: { ...(prev.learn || {}), busy: true, error: '' } } : prev))
    try {
      const payload = []
      for (const entry of entries.slice(0, 6)) {
        payload.push({
          name: entry.file.name,
          base64: await fileToBase64(entry.file),
          role: entry.role === 'target' ? 'target' : entry.role === 'source' ? 'source' : 'single',
        })
      }
      const result = await rpc('learnPreset', {
        files: payload,
        mode,
        target: presetModal.scope === 'project' ? 'project' : 'doc',
        documentId: doc?.id,
        projectId: presetModal.projectId || doc?.projectId || 'project_inbox',
        learnSources: presetModal.brief?.learnSources || [],
      })
      setPresetModal((prev) =>
        prev
          ? {
              ...prev,
              learn: {
                busy: false,
                error: '',
                fields: result.fields,
                sources: result.sources,
                entry: result.entry,
                quota: result.quota,
              },
            }
          : prev,
      )
    } catch (error) {
      const message = describeError(error, t)
      setPresetModal((prev) => (prev ? { ...prev, learn: { busy: false, error: message } } : prev))
    }
  }

  // 预设文件：导入只解析、回填表单；导出把当前表单写成本地 DOCX。两者都不改库，
  // 保存仍走 savePreset，因此「文档预设覆盖项目预设」的顺序不受影响。
  const importPresetFile = async (file) => {
    if (!file) return null
    try {
      const content = await fileToBase64(file)
      const parsed = await rpc('readPresetFile', { fileName: file.name, content })
      return { ...parsed, fileName: file.name }
    } catch (error) {
      report(error)
      return null
    }
  }
  const exportPresetFile = async (scope, brief) => {
    try {
      const name =
        scope === 'project' ? projectsState?.project?.name || '' : doc?.name || ''
      const result = await rpc('exportPreset', { scope, brief, name })
      if (!result?.content) return
      downloadFile(result.filename, decodeBase64(result.content), result.mime)
      notify(t('preset.exported'))
    } catch (error) {
      report(error)
    }
  }

  // —— 项目（project）层：多文件共享 brief 与库，按项目汇总、交付、出报告 ——
  const [projectsState, setProjectsState] = useState(null)
  const [projectPick, setProjectPick] = useState(null)
  const [projectTab, setProjectTab] = useState('projects')
  const [projectDrafts, setProjectDrafts] = useState({})
  // 批量导入的进度：`{ done, total }`，只在文件页显示。
  const [importProgress, setImportProgress] = useState(null)
  // 批量导入的取消标记：循环每轮开头读一次，取消后已导入的文档保留。
  const importCancelRef = useRef(false)
  // 1.2.55：本次导入的文档 id（还没定项目归属时），供「撤销本次导入」使用。
  // 只在前端存，刷新页面即清空；撤销只删这些 id 里仍待归属的文档。
  const [importBatch, setImportBatch] = useState(null)
  const [projectEpoch, setProjectEpoch] = useState(0)
  const [pendingNav, setPendingNav] = useState(null)
  // 恢复上次界面只做一次；restoringRef 防止「自动打开项目」的 effect 抢先加载。
  const restoredRef = useRef(false)
  const restoringRef = useRef(false)
  const [includePrefs, setIncludePrefs] = useState(() => {
    try {
      const raw = window.localStorage.getItem('cait.project.include')
      const parsed = raw ? JSON.parse(raw) : null
      return parsed && typeof parsed === 'object' ? parsed : null
    } catch {
      return null
    }
  })

  /** 交付勾选是界面偏好，不进 store；存 localStorage，下次打开沿用。 */
  const rememberInclude = (include) => {
    setIncludePrefs(include)
    try {
      window.localStorage.setItem('cait.project.include', JSON.stringify(include))
    } catch {
      /* 偏好存不下不影响功能 */
    }
  }

  const currentProjectId = () => projectsState?.project?.id ?? ''
  const projectDirty = Boolean(projectsState?.dirty)

  const clearProjectDraft = (projectId) => {
    if (!projectId) return
    setProjectDrafts((current) => {
      if (!current[projectId]) return current
      const next = { ...current }
      delete next[projectId]
      return next
    })
    setProjectsState((current) =>
      current?.project?.id === projectId ? { ...current, dirty: false } : current,
    )
  }

  /** 项目详情的编辑立刻进草稿，离开 / 切换项目时才有东西可恢复或提醒。 */
  const updateProjectDraft = (draft, dirty = true) => {
    const projectId = currentProjectId()
    if (!projectId) return
    setProjectDrafts((current) => ({ ...current, [projectId]: draft }))
    if (dirty) {
      setProjectsState((current) =>
        current?.project?.id === projectId ? { ...current, dirty: true } : current,
      )
    }
  }

  const guardProjectNav = (nav) => {
    if (!projectDirty) return false
    setPendingNav(nav)
    return true
  }

  const requestView = (next) => {
    if (next === view && next !== 'projects') return
    if (next === 'projects') {
      if (view === 'projects') void refreshProjectList().catch(report)
      else void openProjects()
      return
    }
    if (guardProjectNav({ kind: 'view', view: next })) return
    setView(next)
  }

  /** 1.2.26: 返回上一级——文档回到项目、项目/库/对齐回到欢迎页。 */
  const goBack = () => {
    if (view === 'documents') {
      setView('projects')
      return
    }
    if (view === 'home') return
    if (guardProjectNav({ kind: 'home' })) return
    setView('home')
  }

  /** 回到欢迎页（顶栏品牌区），带未保存设置时同样先拦一下。 */
  const openHome = () => {
    if (view === 'home') return
    if (guardProjectNav({ kind: 'home' })) return
    setView('home')
  }

  /** 欢迎页里点最近项目：直接进项目视图并载入该项目的详情。 */
  const openProjectFromHome = (projectId) => {
    if (guardProjectNav({ kind: 'project', projectId })) return
    setView('projects')
    void openProjects(projectId)
  }

  /** 项目详情里的「新建文档 / 导入文件」：预置当前项目，不再弹归属对话框。 */
  /** 1.2.47：欢迎页选好的文件先进导入弹窗（列清单、改名、识别语言），不再直接建文档。 */
  // 首屏选的只是预填：弹窗里的选择优先（1.2.51）。
  const openImportFiles = (files, languages = null) => {
    const list = Array.isArray(files) ? files.filter(Boolean) : []
    if (!list.length) return
    setModal({ type: 'import', projectId: '', initialFiles: list, languages })
  }

  const newDocumentInProject = (projectId, mode = 'text') => {
    if (guardProjectNav({ kind: 'new', mode, projectId: projectId || '' })) return
    setModal({ type: mode === 'file' ? 'import' : 'new', projectId: projectId || '' })
  }

  /** 项目详情/所有文档里的文档行：点开即进编辑器，有未保存设置时先拦一下。 */
  const requestOpenDocument = async (documentId) => {
    if (!documentId) return
    if (view === 'projects' && guardProjectNav({ kind: 'doc', documentId })) return
    // Only leave the project view once the document is really open, otherwise
    // the editor shows its empty state and looks like a "new document" screen.
    const opened = await openDocument(documentId, { force: true })
    if (opened) setView('documents')
  }

  const flattenProjectDetail = (detail) => ({
    ...detail.project,
    brief: detail.brief,
    note: detail.note ?? detail.project?.note ?? '',
    resources: detail.resources,
    time: detail.time,
    documentRows: Array.isArray(detail.documents) ? detail.documents : [],
  })

  const applyDocumentSummary = (summary) => {
    if (!summary?.id) return
    setData((current) => {
      if (!current?.documents) return current
      const documents = current.documents.map((item) => (item.id === summary.id ? summary : item))
      return { ...current, documents }
    })
  }

  const refreshProjectList = async () => {
    const list = await rpc('projectsList')
    setProjectsState((current) => ({ ...(current ?? {}), list }))
    return list
  }

  /**
   * 1.2.55：打开「先选项目」弹窗之前先把项目列表拉一遍。
   * 从「已打开文档」直接进中转站编辑器时，projectsState.list 是空的，
   * 弹窗就会一直说「还没有其它项目」。
   */
  const openProjectRequired = async (reason) => {
    const target = doc
    try {
      await refreshProjectList()
    } catch (error) {
      report(error)
    }
    // 1.2.56：闸门（移动 / 控制台 / 审校 / 重译）也走同一个项目选择器，
    // 语言对不符的项目在里面直接置灰，不再用另一个只有下拉框的旧弹窗（验收第 10 条 B）。
    void reason
    void openProjectPicker({
      documentId: target?.id,
      name: target?.name ?? '',
      languages: target ? [target.sourceLang + '>' + target.targetLang] : null,
      inbox: false,
      pending: pendingAi,
    })
  }

  const loadProjectDetail = async (projectId, { stale = false } = {}) => {
    // Detail first, analysis never on the critical path: a slow/failed analysis
    // must not leave the right-hand panel blank.
    const detail = await rpc('projectDetail', { projectId })
    setProjectsState((current) => {
      const same = current?.project?.id === projectId
      return {
        ...(current ?? {}),
        project: flattenProjectDetail(detail),
        analysis: same ? current.analysis : null,
        analysisStale: same ? Boolean(current.analysisStale) || stale : Boolean(stale),
      }
    })
    setProjectEpoch((value) => value + 1)
    return detail
  }

  const openProjects = async (projectId) => {
    setBusy('projects')
    try {
      const list = await rpc('projectsList')
      setProjectsState((current) => ({ ...(current ?? {}), list }))
      const dirtyId = projectDirty ? currentProjectId() : ''
      const target = projectId || dirtyId || currentProjectId() || doc?.projectId
      if (view !== 'projects') setView('projects')
      // 带着未保存的草稿回到项目视图：只刷新列表，详情与草稿原样保留。
      if (dirtyId && (!projectId || projectId === dirtyId)) return
      const fallback = list.projects.find((item) => !item.inbox) ?? list.projects[0]
      const pick = target || fallback?.id
      if (pick) await loadProjectDetail(pick)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * The project view must never render as an empty page: as soon as the first
   * snapshot arrives while that view is showing, load a detail (the last open
   * project, else the first non-inbox one). requestView keeps it fresh later.
   */
  useEffect(() => {
    if (!data || view !== 'projects') return
    if (restoringRef.current) return
    if (projectsState?.project || projectsState?.list) return
    void openProjects()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.revision, view])

  /**
   * 1.2.11: 回到离开前的界面。位置存浏览器（每个面板一份），设置里可用
   * 「总是从欢迎页开始」关掉。文档/项目已不存在时退回项目或欢迎页。
   */
  useEffect(() => {
    if (!data || restoredRef.current) return
    restoredRef.current = true
    if (settings.startAtHome) return
    let saved = null
    try {
      saved = JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null')
    } catch {
      saved = null
    }
    if (!saved || !saved.view) return
    restoringRef.current = true
    const restore = async () => {
      try {
        if (saved.view === 'libraries' || saved.view === 'align') {
          setView(saved.view)
          return
        }
        if (saved.view === 'documents' && saved.documentId) {
          const opened = await openDocument(saved.documentId, { force: true })
          if (opened) {
            setView('documents')
            return
          }
        }
        if (saved.view === 'projects' || saved.view === 'documents') {
          setView('projects')
          await openProjects(saved.projectId || undefined)
          if (saved.tab === 'docs') setProjectTab('docs')
        }
      } finally {
        restoringRef.current = false
      }
    }
    void restore()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.revision])

  // 记住当前位置；写失败（隐私模式/没有 localStorage）不影响使用。
  useEffect(() => {
    if (!data || settings.startAtHome) return
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          view,
          projectId: projectsState?.project?.id ?? '',
          tab: projectTab,
          documentId: doc?.id ?? '',
        }),
      )
    } catch {
      // 存不下就算了，下次照常从欢迎页开始。
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, projectTab, projectsState?.project?.id, doc?.id, data?.revision])

  /** 欢迎页的「继续上次」：优先回到最近打开的文档，否则回最近的项目。 */
  const resumeLast = () => {
    const openDoc = data?.openDocuments?.[0]
    if (openDoc?.id) {
      setView('documents')
      if (openDoc.id !== doc?.id) void openDocument(openDoc.id)
      return
    }
    const first =
      data?.projects?.projects?.find((item) => !item.inbox) ?? data?.projects?.projects?.[0]
    if (first?.id) {
      setView('projects')
      void openProjects(first.id)
    }
  }

  const selectProject = async (projectId) => {    if (!projectId) return
    setBusy('projects')
    try {
      await loadProjectDetail(projectId)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const requestProject = (projectId) => {
    if (!projectId) return
    // Opening a project always lands on the project tab and the project view:
    // from the editor the detail used to load behind the document, so the
    // "项目详情" entry in the document header looked dead.
    if (guardProjectNav({ kind: 'project', projectId })) return
    setProjectTab('projects')
    if (view !== 'projects') setView('projects')
    void selectProject(projectId)
  }

  const requestProjectTab = (next) => {
    if (next === projectTab) return
    if (guardProjectNav({ kind: 'tab', tab: next })) return
    setProjectTab(next)
  }

  const createProjectAction = async (name, pair = null) => {
    const payload = name && typeof name === 'object' ? name : { name, ...(pair || {}) }
    setBusy('projects')
    try {
      const result = await rpc('createProject', {
        name: payload.name,
        ...(payload.sourceLang && payload.targetLang
          ? { sourceLang: payload.sourceLang, targetLang: payload.targetLang }
          : {}),
      })
      clearProjectDraft(result.project.id)
      await refreshProjectList()
      await loadProjectDetail(result.project.id)
      notify(t('projects.created'))
      return result.project
    } catch (error) {
      report(error)
      return null
    } finally {
      setBusy('')
    }
  }

  /**
   * One explicit save for the whole settings pane: name/client/due/note, brief,
   * shared libraries and the default write library. Include checkboxes are a UI
   * preference (localStorage) and hour inputs are operations, not settings.
   */
  const saveProjectSettings = async () => {
    const projectId = currentProjectId()
    if (!projectId) return false
    const draft = projectDrafts[projectId]
    setBusy('project-save')
    try {
      const result = await rpc('updateProject', {
        projectId,
        ...(draft?.settings ?? {}),
      })
      if (draft?.brief) await rpc('setProjectBrief', { projectId, brief: draft.brief })
      setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
      clearProjectDraft(projectId)
      await loadProjectDetail(projectId, { stale: true })
      notify(t('projects.settingsSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  /** 项目内上移 / 下移：只重排本地行，避免再拉一次详情与分析。 */
  const reorderDocument = async (documentId, direction) => {
    const projectId = currentProjectId()
    if (!projectId || !documentId) return
    setBusy('project-save')
    try {
      const result = await rpc('moveProjectDocument', { projectId, documentId, direction })
      if (result?.order) {
        setProjectsState((current) => {
          if (!current?.project) return current
          const byId = new Map((current.project.documentRows ?? []).map((row) => [row.id, row]))
          const rows = result.order.map((id) => byId.get(id)).filter(Boolean)
          return { ...current, project: { ...current.project, documentRows: rows } }
        })
      }
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const refreshProjectAnalysis = async () => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('project-analysis')
    try {
      const analysis = await rpc('projectAnalysis', { projectId })
      setProjectsState((current) => ({ ...(current ?? {}), analysis, analysisStale: false }))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /** 离开项目设置前的三选一：保存并离开 / 放弃修改 / 取消。 */
  const resolvePendingNav = async (choice) => {
    const nav = pendingNav
    if (!nav) return
    setPendingNav(null)
    if (choice === 'cancel') return
    if (choice === 'save') {
      const ok = await saveProjectSettings()
      if (!ok) return
    } else {
      const projectId = currentProjectId()
      clearProjectDraft(projectId)
      if (projectId) await loadProjectDetail(projectId)
    }
    if (nav.kind === 'view') setView(nav.view)
    else if (nav.kind === 'home') setView('home')
    else if (nav.kind === 'new')
      setModal({ type: nav.mode === 'file' ? 'import' : 'new', projectId: nav.projectId })
    else if (nav.kind === 'tab') setProjectTab(nav.tab)
    else if (nav.kind === 'project') {
      setProjectTab('projects')
      setView('projects')
      await selectProject(nav.projectId)
    }
    else if (nav.kind === 'doc') {
      await openDocument(nav.documentId)
      setView('documents')
    }
  }

  /** Move one document in or out of the selected project (unchecked → 未分类). */
  const toggleProjectDoc = async (documentId, checked) => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('projects')
    try {
      const result = await rpc('assignDocumentProject', {
        documentId,
        projectId: checked ? projectId : '',
      })
      applyDocumentSummary(result.document)
      setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
      await loadProjectDetail(projectId, { stale: true })
    } catch (error) {
      reportOrPrompt(error)
    } finally {
      setBusy('')
    }
  }

  const assignDocToProject = async (documentId, projectId) => {
    setBusy('projects')
    try {
      const result = await rpc('assignDocumentProject', { documentId, projectId })
      applyDocumentSummary(result.document)
      setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
      notify(t('projects.moved'))
      if (currentProjectId()) await loadProjectDetail(currentProjectId(), { stale: true })
      return true
    } catch (error) {
      reportOrPrompt(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const startProjectTimerAction = async () => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('projects')
    try {
      const result = await rpc('startProjectTimer', { projectId })
      setProjectsState((current) => ({
        ...(current ?? {}),
        list: result.projects,
        project: { ...current.project, running: true, time: result.time },
      }))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const stopProjectTimerAction = async () => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('projects')
    try {
      const result = await rpc('stopProjectTimer', { projectId })
      setProjectsState((current) => ({
        ...(current ?? {}),
        list: result.projects,
        project: { ...current.project, running: false, time: result.time },
        analysisStale: true,
      }))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const addProjectTime = async (minutes, note) => {
    const projectId = currentProjectId()
    if (!projectId) return false
    setBusy('projects')
    try {
      const result = await rpc('addTimeEntry', { projectId, minutes, note })
      setProjectsState((current) => ({
        ...(current ?? {}),
        list: result.projects,
        project: { ...current.project, time: result.time },
        analysisStale: true,
      }))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const deleteProjectTime = async (entryId) => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('projects')
    try {
      const result = await rpc('deleteTimeEntry', { projectId, entryId })
      setProjectsState((current) => ({
        ...(current ?? {}),
        list: result.projects,
        project: { ...current.project, time: result.time },
        analysisStale: true,
      }))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const exportProjectDeliveryAction = async (include) => {
    const projectId = currentProjectId()
    if (!projectId) return
    rememberInclude(include)
    setBusy('project-export')
    try {
      const result = await rpc('exportProjectDelivery', { projectId, include })
      downloadFile(result.filename, decodeBase64(result.content), result.mime)
      notify(
        t('projects.exported', {
          entries: (result.entries || []).length,
          skipped: (result.skipped || []).length,
        }),
      )
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const downloadProjectReport = async (projectId, format = 'html') => {
    const target = projectId || currentProjectId()
    if (!target) return
    setBusy('project-report')
    try {
      const result = await rpc('projectReport', { projectId: target, format })
      downloadFile(result.filename, result.content, result.mime)
      notify(t('projects.reportReady'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const downloadDocumentReport = async (documentId, format = 'html') => {
    setBusy('report')
    try {
      const result = await rpc('documentReport', { documentId, format })
      downloadFile(result.filename, result.content, result.mime)
      notify(t('projects.reportReady'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * 1.2.11「所有文档」里的导出：选好格式就直接下载，不再经过导出对话框
   * （那个对话框还负责「导入评审意见」等文档内操作）。
   */
  const exportDocumentAs = async (documentId, format) => {
    if (!documentId || !format) return
    setBusy('export')
    try {
      const result = await rpc('exportDocument', { documentId, format })
      const content =
        result.encoding === 'base64' ? decodeBase64(result.content) : result.content
      downloadFile(result.filename, content, result.mime)
      notify(t('toast.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * 定稿（单篇）：先把客户/批次写回文档（留空即清空，报价回退到项目默认），
   * 再按格式导出一份目标译文文件。只有「生成目标译文」这一件事，
   * 不涉及双语对照包、评审意见等交付包内容。
   */
  /** 按文档子集报价：整项目报价之外的单篇/多篇口径。 */
  const quoteDocumentsAction = async (documentIds) => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean)
    if (!ids.length) return null
    return rpc('quoteDocuments', { documentIds: ids })
  }

  /** 把报价结果交给浏览器下载（内容已由前端拼好）。 */
  const downloadQuoteText = (filename, content, mime) => {
    downloadFile(filename, content, mime)
  }

  const finalizeDocument = async ({ documentId, format, bilingualFormat, client, batch }) => {
    if (!documentId || !format) return
    setBusy('finalize')
    try {
      await rpc('setDocumentBatch', {
        documentId,
        client: String(client ?? '').trim(),
        batch: String(batch ?? '').trim(),
      })
      // 勾了「同时导出双语对照」就一次导两份、打成一个 zip，只弹一次保存框。
      const formats = bilingualFormat ? [format, bilingualFormat] : [format]
      const result = await rpc('exportBundle', { documentId, formats })
      const content = result.encoding === 'base64' ? decodeBase64(result.content) : result.content
      downloadFile(result.filename, content, result.mime)
      notify(t('toast.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /** 删除文档：彻底删除，或先从项目里移到未分类（后者可在项目详情页选）。 */
  const deleteDocumentAction = async (document, mode = 'permanent', projectIdHint = '') => {
    const documentId = document?.id || document?.documentId || document
    if (!documentId) return
    setBusy('doc-delete')
    try {
      if (mode === 'inbox') {
        await rpc('assignDocumentProject', { documentId, projectId: 'project_inbox' })
      } else {
        await rpc('deleteDocument', { documentId })
      }
      // 动作之后自己核对一遍：没生效就明确告诉用户，而不是继续装作成功（1.2.46）。
      // 但「移到未分类」核对的是归属，不是「文档还在不在」——它当然还在（1.2.52）。
      const next = await rpc('bootstrap')
      adoptState(next)
      if (mode === 'inbox') {
        const moved = (next.documents || []).find((item) => item.id === documentId)
        const landed = (moved?.projectId || 'project_inbox') === 'project_inbox'
        if (!landed) {
          notify(t('projects.moveToInboxFailed'), 'error')
          return
        }
        notify(t('projects.movedToInbox'))
      } else {
        const stillThere =
          (next.documents || []).some((item) => item.id === documentId) ||
          next.activeDocument?.id === documentId
        if (stillThere) {
          notify(t('projects.docDeleteFailed'), 'error')
          return
        }
        notify(t('projects.docDeleted'))
      }
      // 列表与详情各自刷新：篇数是 projectsList 算的，详情是 projectDetail 拉的（1.2.52）。
      await refreshProjectList().catch(report)
      // 详情页的行对象没有 projectId，由调用方把当前项目 id 传进来（1.2.51）；
      // 未分类也算一种「项目」，要一起刷新（1.2.52）。
      const projectId = document?.projectId || projectIdHint
      if (projectId) await loadProjectDetail(projectId, { stale: true })
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * 1.2.55：批量删除。一次请求、一次落盘，返回每篇的成败。
   * 项目页的「移到中转站」仍然走单篇归属接口（它要逐篇过语言对门禁）。
   */
  const deleteDocumentsAction = async (documentIds, projectIdHint = '') => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean)
    if (!ids.length) return
    setBusy('doc-batch')
    try {
      const result = await rpc('deleteDocuments', { documentIds: ids })
      const next = await rpc('bootstrap')
      adoptState(next)
      const gone = new Set(result?.deleted ?? [])
      const stillThere = ids.filter((id) => !gone.has(id))
      if (stillThere.length) {
        notify(t('projects.batchDeletePartial', { done: gone.size, rest: stillThere.length }), 'error')
      } else {
        notify(t('projects.batchDeleted', { count: gone.size }))
      }
      await refreshProjectList().catch(report)
      if (projectIdHint) await loadProjectDetail(projectIdHint, { stale: true }).catch(report)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * 1.2.58：归属弹窗里点「取消 → 删除这篇」，只删「本次刚建、还没归属、没有译文」的；
   * 已经翻过、已经进项目的都不动，避免误删。
   */
  const discardCreatedImport = async (documentIds) => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean)
    if (!ids.length) return
    const current = await rpc('bootstrap').catch(() => null)
    const fresh = new Map((current?.documents || []).map((item) => [item.id, item]))
    const removable = ids.filter((id) => {
      const item = fresh.get(id)
      return item && (!item.projectId || item.projectId === 'project_inbox') && !item.translated
    })
    if (!removable.length) return
    setBusy('doc-batch')
    try {
      const result = await rpc('deleteDocuments', { documentIds: removable })
      const next = await rpc('bootstrap')
      adoptState(next)
      notify(t('toast.importUndone', { count: result?.count ?? removable.length }))
      await refreshProjectList().catch(report)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
      setImportBatch(null)
    }
  }

  /** 1.2.55：撤销本次导入——只删「本次导入且仍待归属」的文档，别的都不碰。 */
  const undoImport = async () => {
    const ids = importBatch?.ids ?? []
    if (!ids.length) return
    setBusy('import-undo')
    try {
      const current = await rpc('bootstrap')
      const pending = ids.filter((id) => {
        const item = (current.documents || []).find((entry) => entry.id === id)
        return item && (!item.projectId || item.projectId === 'project_inbox')
      })
      let removed = 0
      let kept = 0
      if (pending.length) {
        // 1.2.56：已经开始翻译/确认的文档不自动删，只提示用户保留了几篇。
        const result = await rpc('deleteDocuments', { documentIds: pending, skipTranslated: true })
        removed = (result?.deleted || []).length
        kept = (result?.skipped || []).length
      }
      const next = await rpc('bootstrap')
      adoptState(next)
      setImportBatch(null)
      if (removed) notify(t('toast.importUndone', { count: removed }))
      else if (!kept) notify(t('toast.importUndoNothing'), 'error')
      if (kept) notify(t('toast.importUndoKept', { count: kept }), 'error')
      await refreshProjectList().catch(report)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /** 1.2.55：批量导出/批量定稿——多篇打成同一个 zip 下载。 */
  const exportDocumentsBundleAction = async (request) => {
    const payload = request && typeof request === 'object' ? request : { documentIds: request }
    setBusy('export')
    try {
      const result = await rpc('exportDocumentsBundle', payload)
      const content = result.encoding === 'base64' ? decodeBase64(result.content) : result.content
      downloadFile(result.filename, content, result.mime)
      notify(t('toast.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /** 1.2.55：批量报告——多篇合成一份 CSV 或 HTML。 */
  const reportDocumentsAction = async (documentIds, format = 'html') => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean)
    if (!ids.length) return
    setBusy('export')
    try {
      const result = await rpc('reportDocuments', { documentIds: ids, format })
      const content = result.encoding === 'base64' ? decodeBase64(result.content) : result.content
      downloadFile(result.filename, content, result.mime)
      notify(t('toast.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const deleteProjectAction = async () => {
    const projectId = currentProjectId()
    if (!projectId) return
    setBusy('project-delete')
    try {
      const result = await rpc('deleteProject', { projectId, confirm: true })
      clearProjectDraft(projectId)
      notify(t('projects.deleted', { released: (result.released || []).length }))
      const list = result.projects ?? (await rpc('projectsList'))
      setProjectsState({ list, project: null, analysis: null, analysisStale: false })
      const fallback = list.projects[0]
      if (fallback) await loadProjectDetail(fallback.id)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  /**
   * The project picker every new document goes through: pick an existing
   * project, type a new name, or fall back to「未分类」and sort it out later.
   */
  const cancelImport = () => {
    importCancelRef.current = true
    setImportProgress((current) => (current ? { ...current, cancelling: true } : current))
  }

  const openProjectPicker = async ({
    documentId,
    documentIds,
    name,
    afterBrief = false,
    languages = null,
    inbox = true,
    pending = null,
    created = null,
  }) => {
    try {
      const list = await rpc('projectsList')
      const languageIds = [...(documentIds || []), ...(documentId ? [documentId] : [])]
      const docById = new Map((data?.documents || []).map((item) => [item.id, item]))
      // 1.2.47：刚导入的文档可能还不在闭包里的 data.documents 中，所以允许调用方直接传语言对，
      // 否则归属弹窗拿不到语言对、没法把不符的项目置灰（验收第 13 条）。
      const pairs = languages?.length
        ? languages
        : [
            ...new Set(
              languageIds
                .map((id) => docById.get(id))
                .filter(Boolean)
                .map((item) => item.sourceLang + '>' + item.targetLang),
            ),
          ]
      setProjectPick({
        documentId,
        documentIds: documentIds || [],
        languages: pairs,
        name,
        afterBrief,
        inbox,
        pending,
        created: Array.isArray(created) ? created.filter(Boolean) : [],
        projects: list.projects,
        newName: '',
      })
    } catch (error) {
      report(error)
    }
  }

  const closeProjectPicker = () => {
    // 关掉选择器等于放弃这次闸门，别让待办动作悬在内存里。
    setPendingAi(null)
    setProjectPick(null)
  }

  const pickProject = async ({ projectId, newName }) => {
    if (!projectPick) return
    const pending = { ...projectPick }
    let targetId = ''
    let assigned = false
    setBusy('projects')
    try {
      targetId = String(projectId ?? '')
      if (!targetId && String(newName ?? '').trim()) {
        const ownerId = pending.documentId ?? (pending.documentIds || [])[0]
        const owner = (data.documents || []).find((item) => item.id === ownerId)
        const created = await rpc('createProject', {
          name: String(newName).trim(),
          ...(owner
            ? { sourceLang: owner.sourceLang, targetLang: owner.targetLang }
            : {}),
        })
        targetId = created.project.id
      }
      const batch = pending.documentIds || []
      if (batch.length > 1) {
        const result = await rpc('assignProjectDocuments', {
          projectId: targetId,
          documentIds: batch,
        })
        for (const summary of result.documents || []) applyDocumentSummary(summary)
        setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
        setProjectPick(null)
        notify(t('projects.assignedMany', { count: batch.length }))
      } else {
        const result = await rpc('assignDocumentProject', {
          documentId: pending.documentId || batch[0],
          projectId: targetId,
        })
        applyDocumentSummary(result.document)
        setProjectsState((current) => ({ ...(current ?? {}), list: result.projects }))
        setProjectPick(null)
        notify(t('projects.assigned'))
      }
      assigned = true
      // 归属已定，这批文档就不再属于「可撤销的导入」（1.2.55）。
      setImportBatch(null)
      // 1.2.56：如果这次归属是闸门触发的，归属成功后接着做原来的动作。
      if (pending.pending && pending.pending.kind) {
        const gate = pending.pending
        setPendingAi(null)
        setModal(null)
        await runPendingAi(gate, targetId)
        if (gate.kind === 'move' && doc) {
          setModal({ type: 'memoryBackfill', projectId: targetId, documentId: doc.id, busy: false })
        }
        return
      }
    } catch (error) {
      reportOrPrompt(error)
    } finally {
      setBusy('')
    }
    // 只有真正归属成功才切换界面：失败时留在原地，别把用户带进编辑器（1.2.46）。
    if (!assigned) return
    try {
      await refreshProjectList()
    } catch (error) {
      report(error)
    }
    const openId = pending.documentId || (pending.documentIds || [])[0]
    if (!openId) return
    if (view === 'projects' && targetId) await loadProjectDetail(targetId, { stale: true })
    const opened = await openDocument(openId)
    if (!opened) {
      // 归属成功但打开失败（文档被删/状态过期）：回到项目页，别停在空编辑器。
      setView('projects')
      void openProjects(targetId || undefined).catch(report)
      return
    }
    setView('documents')
    if (pending.afterBrief) setModal({ type: 'ai', mode: 'brief' })
  }

  const saveBrief = async (brief) => {
    if (!doc || busy) return false
    setBusy('brief')
    try {
      const result = await rpc('setBrief', { documentId: doc.id, brief })
      adoptState(result.state)
      setModal(null)
      notify(t('toast.briefSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const saveResources = async (resources) => {
    if (!doc || busy) return false
    setBusy('resources')
    try {
      const result = await rpc('setDocumentResources', { documentId: doc.id, ...resources })
      adoptState(result.state)
      setModal(null)
      notify(t('toast.resourcesSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const openAnalysis = async () => {
    if (!doc) return
    setAnalysis(null)
    setModal({ type: 'analysis' })
    setAnalysisBusy(true)
    try {
      setAnalysis(await rpc('analyzeDocument', { documentId: doc.id }))
    } catch (error) {
      report(error)
    } finally {
      setAnalysisBusy(false)
    }
  }

  const openReplace = () => {
    if (!doc) return
    setReplacePreview(null)
    setModal({ type: 'replace' })
  }

  const previewReplace = async (form) => {
    if (!doc || replaceBusy) return
    setReplaceBusy(true)
    try {
      setReplacePreview(await rpc('replaceInDocument', { documentId: doc.id, ...form }))
    } catch (error) {
      report(error)
    } finally {
      setReplaceBusy(false)
    }
  }

  const applyReplace = async (form) => {
    if (!doc || replaceBusy) return
    setReplaceBusy(true)
    try {
      const result = await rpc('replaceInDocument', { documentId: doc.id, ...form, apply: true })
      setReplaceUndo(Array.isArray(result.undo) && result.undo.length ? result.undo : null)
      setReplacePreview(null)
      adoptState(result.state, result.undo?.[0]?.index)
      notify(t('toast.replaced', { count: result.applied ?? 0 }))
    } catch (error) {
      report(error)
    } finally {
      setReplaceBusy(false)
    }
  }

  const undoReplace = async () => {
    if (!doc || !replaceUndo || replaceBusy) return
    setReplaceBusy(true)
    try {
      const result = await rpc('undoReplace', { documentId: doc.id, undo: replaceUndo })
      adoptState(result.state, replaceUndo[0]?.index)
      setReplaceUndo(null)
      setReplacePreview(null)
      notify(t('toast.replaceUndone'))
    } catch (error) {
      report(error)
    } finally {
      setReplaceBusy(false)
    }
  }

  const openNotes = async () => {
    if (!doc) return
    setNotes(null)
    setNotesBusy(true)
    setModal({ type: 'notes' })
    try {
      const result = await rpc('notesForSegment', { documentId: doc.id, index })
      setNotes(result.notes)
    } catch (error) {
      report(error)
    } finally {
      setNotesBusy(false)
    }
  }

  const addNote = async (text) => {
    if (!doc || notesBusy) return
    setNotesBusy(true)
    try {
      const result = await rpc('addSegmentNote', { documentId: doc.id, index, text })
      setNotes(result.notes)
      adoptState(result.state, index)
      notify(t('toast.noteSaved'))
    } catch (error) {
      report(error)
    } finally {
      setNotesBusy(false)
    }
  }

  const updateNote = async (noteId, text) => {
    if (!doc || notesBusy) return
    setNotesBusy(true)
    try {
      const result = await rpc('updateSegmentNote', { documentId: doc.id, index, noteId, text })
      setNotes(result.notes)
      adoptState(result.state, index)
      notify(t('toast.noteSaved'))
    } catch (error) {
      report(error)
    } finally {
      setNotesBusy(false)
    }
  }

  const deleteNote = async (noteId) => {
    if (!doc || notesBusy) return
    setNotesBusy(true)
    try {
      const result = await rpc('deleteSegmentNote', { documentId: doc.id, index, noteId })
      setNotes(result.notes)
      adoptState(result.state, index)
      notify(t('toast.noteDeleted'))
    } catch (error) {
      report(error)
    } finally {
      setNotesBusy(false)
    }
  }

  const refreshQa = async () => {
    if (!doc) return
    setQa(null)
    try {
      setQa(await rpc('getQaReport', { documentId: doc.id }))
    } catch {
      // QA is advisory; a failure must not disturb the editor.
    }
  }

  const jumpQa = (nextIndex) => {
    if (Number.isInteger(nextIndex)) chooseSegment(nextIndex)
  }

  // Which segments a review run covers. "This page" follows the segment the
  // user is editing (the rail jumps to it), "high risk" reuses the rule-based
  // check instead of letting the model pick, and both are capped per request
  // by the server, so a run is split into batches below.
  const reviewIndexes = (target) => {
    if (!doc) return []
    const total = doc.segments.length
    if (target === 'risk') {
      return (qa?.risks || [])
        .filter((item) => item.risk === 'high' && Number.isInteger(item.index))
        .map((item) => item.index)
    }
    const storage = typeof localStorage === 'undefined' ? null : localStorage
    const size = readPageSize(storage)
    const start = Math.floor(Math.min(Math.max(0, selected), Math.max(0, total - 1)) / size) * size
    const end = Math.min(total, start + size)
    return Array.from({ length: Math.max(0, end - start) }, (_, offset) => start + offset)
  }

  const runReview = async (target = 'page', force = false) => {
    if (!doc || reviewBusy) return
    if (!force && aiInInbox()) {
      setPendingAi({ kind: 'review', args: { target } })
      void openProjectRequired('review')
      return
    }
    const indexes = reviewIndexes(target)
    if (!indexes.length) {
      notify(t(target === 'risk' ? 'qa.reviewRiskEmpty' : 'qa.reviewEmptyRange'), 'info')
      return
    }
    const token = ++reviewRunRef.current
    reviewCancelRef.current = false
    setReviewBusy(true)
    setReview({
      target,
      running: true,
      cancelled: false,
      done: 0,
      total: indexes.length,
    })
    try {
      for (let offset = 0; offset < indexes.length; offset += REVIEW_BATCH_SIZE) {
        if (reviewCancelRef.current || reviewRunRef.current !== token) break
        const batch = indexes.slice(offset, offset + REVIEW_BATCH_SIZE)
        const result = await rpc('reviewDocument', { documentId: doc.id, indexes: batch })
        if (reviewRunRef.current !== token) break
        // Each batch is persisted server side and comes back with the whole
        // state, so the report in the panel is always what the store holds.
        replaceRemoteState(result.state)
        setReview((prev) =>
          prev ? { ...prev, done: Math.min(prev.total, offset + batch.length) } : prev,
        )
      }
    } catch (error) {
      if (reviewRunRef.current === token) report(error)
    } finally {
      if (reviewRunRef.current === token) {
        setReviewBusy(false)
        setReview((prev) =>
          prev ? { ...prev, running: false, cancelled: reviewCancelRef.current } : prev,
        )
      }
    }
  }

  const cancelReview = () => {
    reviewCancelRef.current = true
  }

  const applyReview = (issue) => {
    if (!doc || !issue || !Number.isInteger(issue.index)) return
    chooseSegment(issue.index)
    if (issue.suggestion) {
      setDraft(issue.suggestion)
      setDirty(true)
    }
  }

  const setReviewIssueState = async (issue, status) => {
    if (!doc || !issue || issue.status === status) return
    try {
      const result = await rpc('setReviewIssueState', {
        documentId: doc.id,
        index: issue.index,
        status,
      })
      replaceRemoteState(result.state)
    } catch (error) {
      report(error)
    }
  }

  const exportReview = async (format) => {
    if (!doc) return
    try {
      const file = await rpc('exportReview', { documentId: doc.id, format })
      downloadFile(file.filename, file.content, file.mime)
      notify(t('qa.reviewExported', { count: file.count }))
    } catch (error) {
      report(error)
    }
  }

  const clearReview = () => {
    if (!doc || !reviewIssues.length) return
    openConfirm({
      title: t('qa.reviewClearTitle'),
      message: t('qa.reviewClearMessage', { count: reviewIssues.length }),
      confirmLabel: t('qa.reviewClear'),
      action: async () => {
        try {
          const result = await rpc('clearReview', { documentId: doc.id })
          replaceRemoteState(result.state)
          notify(t('qa.reviewCleared', { count: result.cleared }))
        } catch (error) {
          report(error)
        }
      },
    })
  }

  const applyQaFix = async (item, action) => {
    if (!doc || busy || !item) return
    const segment = doc.segments[item.index]
    if (!segment) return
    let target = segment.target || ''
    if (action === 'copy-source') {
      target = segment.source
    } else if (action === 'clear') {
      target = ''
    } else if (action === 'term') {
      const term = String(item.termTarget || '')
      if (!term || target.includes(term)) return
      const separator = /[A-Za-z0-9]$/.test(target) && /^[A-Za-z0-9]/.test(term) ? ' ' : ''
      target = `${target}${separator}${term}`
    } else {
      return
    }
    setBusy('qa-fix')
    try {
      const result = await rpc('saveDraft', {
        documentId: doc.id,
        index: item.index,
        target,
      })
      if (result.state) adoptState(result.state, item.index)
      setQa(await rpc('getQaReport', { documentId: doc.id }))
      notify(t('toast.qaFixed'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const runConcordance = async () => {
    const query = concordanceQuery.trim()
    if (!doc || !query) {
      setConcordance(null)
      return
    }
    setConcordanceBusy(true)
    try {
      setConcordance(await rpc('concordance', { documentId: doc.id, query, limit: 50 }))
    } catch (error) {
      report(error)
    } finally {
      setConcordanceBusy(false)
    }
  }

  const applyConcordance = (entry) => {
    if (!entry?.target) return
    setDraft(entry.target)
    setDirty(true)
    setMt(null)
    setTimeout(() => textareaRef.current?.focus(), 0)
  }

  const editTm = async ({ id, target }) => {
    setBusy('tm-edit')
    try {
      const result = await rpc('updateTM', { id, target })
      replaceRemoteState(result.state)
      setTmRefresh((value) => value + 1)
      notify(t('toast.tmUpdated'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const deleteTm = (match) => {
    setModal({
      type: 'confirm',
      title: t('modal.confirm.title'),
      message: `${t('modal.confirm.deleteTm')} “${match.source} → ${match.target}”？`,
      confirmLabel: t('panel.delete'),
      action: async () => {
        const result = await rpc('deleteTM', { id: match.id })
        replaceRemoteState(result.state)
        setTmRefresh((value) => value + 1)
        notify(t('toast.tmDeleted'))
      },
    })
  }

  const confirmAllTranslated = () => {
    const active = data?.activeDocument
    const awaiting = active?.progress?.translated || 0
    if (!active || !awaiting) return
    setModal({
      type: 'confirm',
      title: t('rail.confirmAll'),
      message: t('rail.confirmAllMessage', { count: awaiting }),
      confirmLabel: t('rail.confirmAll'),
      action: async () => {
        const result = await rpc('confirmSegments', { documentId: active.id, status: 'translated' })
        await refreshState()
        setTmRefresh((value) => value + 1)
        notify(t('toast.confirmedMany', { count: result.confirmed.length }))
      },
    })
  }

  const propagateRepeats = () => {
    const active = data?.activeDocument
    if (!active) return
    setModal({
      type: 'confirm',
      title: t('rail.propagate'),
      message: t('rail.propagateMessage'),
      confirmLabel: t('rail.propagate'),
      action: async () => {
        const result = await rpc('propagateDocument', { documentId: active.id })
        await refreshState()
        notify(t('toast.propagated', { count: result.filled }))
      },
    })
  }

  const clearPretranslated = async () => {
    const active = data?.activeDocument
    if (!active) return
    try {
      const preview = await rpc('getClearUnconfirmedPreview', { documentId: active.id })
      const counts = preview?.counts || {}
      const total = counts.total || 0
      if (!total) {
        notify(t('toast.nothingToClear'), 'info')
        return
      }
      setModal({
        type: 'confirm',
        title: t('modal.confirm.clearPretranslatedTitle'),
        message: t('modal.confirm.clearPretranslatedMessage', {
          count: total,
          mt: counts.mt || 0,
          tm: counts.tm || 0,
          auto: counts.auto || 0,
        }),
        confirmLabel: t('modal.confirm.clearPretranslatedConfirm', { count: total }),
        action: async () => {
          const result = await rpc('clearUnconfirmedTranslations', {
            documentId: active.id,
            confirm: true,
          })
          adoptState(result.state, result.cursor)
          notify(t('toast.pretranslatedCleared', { count: result.cleared }))
        },
      })
    } catch (error) {
      report(error)
    }
  }

  const addTerm = async (form) => {
    setBusy('term')
    try {
      const result = await rpc('addGlossary', {
        ...form,
        sourceLang: doc?.sourceLang || settings.sourceLang,
        glossaryId: data?.mounts?.defaultGlossaryId,
      })
      replaceRemoteState(result.state)
      notify(t('toast.termSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const deleteTerm = (term) => {
    setModal({
      type: 'confirm',
      title: t('modal.confirm.title'),
      message: `${t('modal.confirm.deleteTerm')} “${term.source} → ${term.target}”？`,
      confirmLabel: t('panel.delete'),
      action: async () => {
        const result = await rpc('deleteGlossary', { id: term.id })
        replaceRemoteState(result.state)
        notify(t('toast.termDeleted'))
      },
    })
  }

  const importTmxFile = (file) =>
    openConfirm({
      title: t('modal.confirm.importTitle'),
      message: t('modal.confirm.importTm'),
      confirmLabel: t('library.import'),
      action: () => runImportTmx(file),
    })

  const runImportTmx = async (file) => {
    setBusy('tm-import')
    try {
      const text = await file.text()
      const result = await rpc('importTmx', {
        text,
        importAs: 'tm',
        sourceLang: doc?.sourceLang || settings.sourceLang,
        targetLang: doc?.targetLang || settings.targetLang,
        tmId: data?.mounts?.defaultTmId,
      })
      replaceRemoteState(result.state)
      importNotice(result, `${t('toast.tmImported')} · +${result.added} / ~${result.updated}`)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const importGlossaryFile = (file) =>
    openConfirm({
      title: t('modal.confirm.importTitle'),
      message: t('modal.confirm.importGlossary'),
      confirmLabel: t('library.import'),
      action: () => runImportGlossary(file),
    })

  const runImportGlossary = async (file) => {
    setBusy('glossary-import')
    try {
      const text = await file.text()
      const result = await rpc('importGlossary', {
        text,
        glossaryId: data?.mounts?.defaultGlossaryId,
      })
      replaceRemoteState(result.state)
      notify(`${t('toast.glossaryImported')} · +${result.added} / ~${result.updated}`)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const exportGlossaryFile = async (format = 'tbx') => {
    setBusy('glossary-export')
    try {
      const result = await rpc('exportGlossary', {
        documentId: doc?.id,
        format,
      })
      downloadFile(result.filename, result.content, result.mime)
      notify(t('library.exported'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const libraryIoOptions = (kind) => {
    const mountedGlossary = Array.isArray(doc?.glossaryIds) && doc.glossaryIds.length
      ? doc.glossaryIds
      : (data?.mounts?.glossaryIds || [])
    const mountedTm = Array.isArray(doc?.tmIds) && doc.tmIds.length
      ? doc.tmIds
      : (data?.mounts?.tmIds || [])
    const isTm = kind === 'tm'
    const source = isTm ? (data?.libraries?.tm || []) : (data?.libraries?.glossary || [])
    const libraries = source
      .filter((item) => (isTm ? mountedTm.includes(item.tmId) : mountedGlossary.includes(item.glossaryId)))
      .map((item) => ({ id: isTm ? item.tmId : item.glossaryId, name: item.name }))
    const preferred = isTm ? data?.mounts?.defaultTmId : data?.mounts?.defaultGlossaryId
    const mountedIds = isTm ? mountedTm : mountedGlossary
    const libraryId = preferred && mountedIds.includes(preferred) ? preferred : mountedIds[0] || libraries[0]?.id || ''
    return { libraries, libraryId }
  }

  const exportLibraryTo = async ({ kind, libraryId, format }) => {
    setBusy('library-export')
    try {
      const result = kind === 'tm'
        ? await rpc('exportTM', { tmId: libraryId, format: 'tmx' })
        : await rpc('exportGlossary', { glossaryId: libraryId, format })
      downloadFile(result.filename, result.content, result.mime)
      notify(t('library.exported'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const importLibraryTo = (args) =>
    openConfirm({
      title: t('modal.confirm.importTitle'),
      message: args?.kind === 'glossary' ? t('modal.confirm.importGlossary') : t('modal.confirm.importTm'),
      confirmLabel: t('library.import'),
      action: () => runImportLibraryTo(args),
    })

  const runImportLibraryTo = async ({ kind, libraryId, file }) => {
    if (!file || !libraryId) return false
    setBusy('library-import')
    try {
      const text = await file.text()
      if (kind === 'tm') {
        const result = await rpc('importTmx', {
          text,
          importAs: 'tm',
          tmId: libraryId,
          sourceLang: settings.sourceLang,
          targetLang: settings.targetLang,
        })
        replaceRemoteState(result.state)
        notify(`${t('toast.tmImported')} · +${result.added} / ~${result.updated}`)
      } else {
        const result = await rpc('importGlossary', { text, glossaryId: libraryId })
        replaceRemoteState(result.state)
        notify(`${t('toast.glossaryImported')} · +${result.added} / ~${result.updated}`)
      }
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const generateMt = async () => {
    if (!doc || !segment || mtBusy) return
    setMtBusy(true)
    setMtError('')
    try {
      const result = await rpc('mtSuggest', {
        text: segment.source,
        documentId: doc.id,
        index: selected,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
      })
      setMt(result)
      notify(t('toast.mtReady'), 'info')
    } catch (error) {
      setMtError(describeError(error, t))
    } finally {
      setMtBusy(false)
    }
  }

  const runSegmentReview = async (pasted = '', force = false) => {
    if (!doc || !segment || segmentReview?.busy) return
    if (!force && aiInInbox()) {
      setPendingAi({ kind: 'segmentReview', args: { pasted } })
      void openProjectRequired('review')
      return
    }
    const text = String(pasted ?? '').trim() || String(draft ?? '').trim()
    const target = text || String(segment.target ?? '')
    setSegmentReview({ index: selected, busy: true, error: '', verdict: null })
    try {
      const verdict = await rpc('reviewSegment', {
        documentId: doc.id,
        index: selected,
        target: target || undefined,
      })
      setSegmentReview({ index: selected, busy: false, error: '', verdict })
    } catch (error) {
      setSegmentReview({ index: selected, busy: false, error: describeError(error, t), verdict: null })
    }
  }

  const applySegmentReview = (text) => {
    const verdict = segmentReview?.verdict
    if (!doc || !verdict) return
    const next = String(text ?? verdict.suggestion ?? '').trim()
    if (!next) return
    if (verdict.index !== selected) void chooseSegment(verdict.index)
    setDraft(next)
    setDirty(true)
    notify(t('panel.reviewApplied'))
  }

  const closeSegmentReview = () => setSegmentReview(null)

  const features = aiPreview?.features ?? settings.features ?? {
    suggestion: true,
    revise: true,
    review: true,
  }
  const reviewContext = aiPreview?.reviewContext ?? settings.reviewContext ?? 3

  const previewAiSettings = (next) => {
    setAiPreview({
      features: { ...features, ...(next?.features ?? {}) },
      reviewContext: Number.isFinite(next?.reviewContext) ? next.reviewContext : reviewContext,
    })
  }

  const cancelAiSettings = () => setAiPreview(null)

  const resetAiSettings = () => {
    setAiPreview({
      features: { suggestion: true, revise: true, review: true },
      reviewContext: 3,
    })
  }

  const saveAiSettings = async (next) => {
    setBusy('ai-settings')
    try {
      const patch = {
        features: next?.features ?? features,
        reviewContext: next?.reviewContext ?? reviewContext,
      }
      const result = await rpc('saveSettings', patch)
      replaceRemoteState(result.state)
      setAiPreview(null)
      notify(t('toast.settingsSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const setMtMode = async (mode) => {
    setBusy('mt-mode')
    try {
      const next = await rpc('setMtLocal', { enabled: mode === 'local' })
      setMtLocalConfig(next)
      notify(t('toast.settingsSaved'))
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const runRevise = async (force = false) => {
    if (!doc || !segment || reviseBusy) return
    if (!force && aiInInbox()) {
      setPendingAi({ kind: 'revise', args: {} })
      void openProjectRequired('revise')
      return
    }
    setReviseBusy(true)
    setReviseError('')
    try {
      const result = await rpc('reviseSegment', {
        documentId: doc.id,
        index,
      })
      if (result?.state) replaceRemoteState(result.state)
      notify(t('panel.reviseReady'), 'info')
    } catch (error) {
      setReviseError(describeError(error, t))
    } finally {
      setReviseBusy(false)
    }
  }

  const clearRevise = async () => {
    if (!doc || !segment) return
    try {
      const result = await rpc('clearRevise', { documentId: doc.id, index })
      if (result?.state) replaceRemoteState(result.state)
    } catch (error) {
      report(error)
    }
  }

  const adoptRevise = () => {
    const text = segment?.revise?.text
    if (!text) return
    setDraft(text)
    setDirty(true)
    notify(t('panel.reviseApplied'))
    setTimeout(() => textareaRef.current?.focus(), 0)
  }

  const openSettings = async () => {
    setModal({ type: 'settings' })
    try {
      setMtLocalConfig(await rpc('mtLocalState'))
    } catch (error) {
      report(error)
    }
  }

  const saveSettings = async (patch) => {
    setBusy('settings')
    try {
      const { mtLocal, ...settingsPatch } = patch ?? {}
      const result = await rpc('saveSettings', settingsPatch)
      replaceRemoteState(result.state)
      if (mtLocal) {
        const next = await rpc('setMtLocal', mtLocal)
        setMtLocalConfig(next)
      }
      setModal(null)
      notify(t('toast.settingsSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const setMounts = async (patch) => {
    setBusy('mounts')
    try {
      const result = await rpc('setMounts', patch)
      replaceRemoteState(result.state)
      setTmResults(null)
      notify(t('libraries.mountSaved'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const createLibrary = async ({ kind, name }) => {
    setBusy('library')
    try {
      const result = await rpc('createLibrary', { kind, name })
      replaceRemoteState(result.state)
      notify(t('libraries.created'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  const renameLibrary = async ({ kind, id, name }) => {
    setBusy('library')
    try {
      const result = await rpc('renameLibrary', { kind, id, name })
      replaceRemoteState(result.state)
      notify(t('libraries.renamed'))
      return true
    } catch (error) {
      report(error)
      return false
    } finally {
      setBusy('')
    }
  }

  // The library page already asks for confirmation, so this only runs the
  // deletion: opening a second confirm here swallowed the answer and left the
  // library in place.
  const deleteLibrary = async ({ kind, id } = {}) => {
    try {
      const result = await rpc('deleteLibrary', { kind, id })
      replaceRemoteState(result.state)
      setTmResults(null)
      notify(t('libraries.deleted'))
      return true
    } catch (error) {
      report(error)
      return false
    }
  }

  const exportAs = async (format) => {
    if (!doc) return
    setBusy('export')
    try {
      const result = await rpc('exportDocument', { format, documentId: doc.id })
      const content = result.encoding === 'base64' ? decodeBase64(result.content) : result.content
      downloadFile(result.filename, content, result.mime)
      notify(t('toast.exported'))
      setModal(null)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const importReview = (file) => {
    if (!doc || !file) return
    const reader = new FileReader()
    reader.onload = async () => {
      setBusy('review')
      try {
        const result = await rpc('applyXliffReview', {
          documentId: doc.id,
          text: String(reader.result || ''),
        })
        adoptState(result.state)
        notify(
          t('toast.reviewApplied', {
            applied: result.applied,
            unmatched: result.unmatched + result.sourceMismatch,
          }),
        )
        setModal(null)
      } catch (error) {
        report(error)
      } finally {
        setBusy('')
      }
    }
    reader.readAsText(file, 'utf-8')
  }

  const openConfirm = (state) => setModal({ type: 'confirm', ...state })

  const clearTm = () =>
    openConfirm({
      title: t('modal.confirm.title'),
      message: t('modal.confirm.clearTm'),
      confirmLabel: t('panel.clearTm'),
      action: async () => {
        const result = await rpc('clearTM', { tmIds: data?.mounts?.tmIds || [], confirm: true })
        replaceRemoteState(result.state)
        setTmResults(null)
        notify(t('toast.tmCleared'))
      },
    })

  const clearGlossary = () =>
    openConfirm({
      title: t('modal.confirm.title'),
      message: t('modal.confirm.clearGlossary'),
      confirmLabel: t('panel.clearGlossary'),
      action: async () => {
        const result = await rpc('clearGlossary', {
          glossaryIds: data?.mounts?.glossaryIds || [],
          confirm: true,
        })
        replaceRemoteState(result.state)
        notify(t('toast.glossaryCleared'))
      },
    })

  const runConfirm = async () => {
    if (!modal?.action) return
    if (modal.checkbox && modal.remember) inboxConfirmSilence()
    setBusy('confirm-action')
    try {
      await modal.action()
      setModal(null)
    } catch (error) {
      report(error)
    } finally {
      setBusy('')
    }
  }

  const copy = async (value) => {
    try {
      await copyText(value)
      notify(t('toast.copied'))
    } catch (error) {
      report(error)
    }
  }

  const openIds = new Set((data?.openDocuments || []).map((item) => item.id))
  const closedDocuments = (data?.documents || []).filter((item) => !openIds.has(item.id))
  const qaRisk = (qa?.risks || []).find((item) => item.index === index) || null

  const deleteClosedDocument = (document) =>
    openConfirm({
      title: t('doc.deleteTitle'),
      message: t('doc.deleteMessage', { name: document.name }),
      confirmLabel: t('doc.delete'),
      action: async () => {
        const result = await rpc('deleteDocument', { documentId: document.id })
        adoptState(result.state)
        notify(t('toast.docDeleted'))
      },
    })

  const clearClosedDocuments = () =>
    openConfirm({
      title: t('doc.cleanTitle'),
      message: t('doc.cleanAllMessage', { count: closedDocuments.length }),
      confirmLabel: t('doc.cleanAll'),
      action: async () => {
        let lastState = null
        for (const document of closedDocuments) {
          const result = await rpc('deleteDocument', { documentId: document.id })
          lastState = result.state
        }
        if (lastState) adoptState(lastState)
        notify(t('toast.docsCleared', { count: closedDocuments.length }))
      },
    })

  // Track the size DSH gives the panel and publish it as a CSS unit. The
  // observer watches the stable root element and writes the property
  // directly, so resizing never triggers a React render.
  useEffect(() => {
    const element = rootRef.current
    if (!element) return undefined
    const measure = () => {
      const rect = element.getBoundingClientRect()
      const unit = computeCaitUnit({ width: rect.width, height: rect.height })
      if (Math.abs(unit - unitRef.current) < 0.002) return
      unitRef.current = unit
      element.style.setProperty(CAIT_UNIT_VAR, String(unit))
    }
    measure()

    // Mirror the host theme so native widgets follow `color-scheme`. DSH
    // toggles the marker on <body>, so observe that instead of guessing
    // from colours.
    const syncTheme = () => {
      const kind = detectThemeKind(document)
      if (element.getAttribute(CAIT_THEME_ATTR) !== kind)
        element.setAttribute(CAIT_THEME_ATTR, kind)
    }
    syncTheme()
    let themeObserver = null
    if (typeof MutationObserver !== 'undefined' && document.body) {
      themeObserver = new MutationObserver(syncTheme)
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-theme', 'class'],
      })
    }
    const stopTheme = () => {
      if (themeObserver) themeObserver.disconnect()
    }

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => {
        window.removeEventListener('resize', measure)
        stopTheme()
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
      stopTheme()
    }
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      const mod = event.metaKey || event.ctrlKey
      if (!mod) return
      const key = event.key.toLowerCase()
      if (key === 'k') {
        event.preventDefault()
        setModal((current) => (current?.type === 'palette' ? null : { type: 'palette' }))
      } else if (key === 'f' && doc && !modal) {
        event.preventDefault()
        openReplace()
      } else if (key === 'a' && event.shiftKey && !event.altKey && doc && !modal) {
        event.preventDefault()
        void openAiConsole()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [doc?.id, modal])

  // 1.2.26: Alt+← 返回上一级（文档 → 项目 → 欢迎页）。
  useEffect(() => {
    const onBackKey = (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft') return
      if (modal) return
      event.preventDefault()
      goBack()
    }
    window.addEventListener('keydown', onBackKey)
    return () => window.removeEventListener('keydown', onBackKey)
  }, [view, modal])

  return {
    data,
    setData,
    loading,
    loadError,
    busy,
    selected,
    draft,
    setDraft,
    dirty,
    setDirty,
    tab,
    setTab,
    railQuery,
    setRailQuery,
    railFilter,
    setRailFilter,
    view,
    setView,
    libSeed,
    openLibrary,
    pre,
    qa,
    review,
    reviewBusy,
    reviewIssues,
    reviewCounts,
    visibleReviewIssues,
    reviewFilter,
    setReviewFilter,
    setReviewIssueState,
    exportReview,
    clearReview,
    analysis,
    analysisBusy,
    replacePreview,
    replaceUndo,
    replaceBusy,
    notes,
    notesBusy,
    concordance,
    concordanceQuery,
    setConcordanceQuery,
    concordanceBusy,
    tmQuery,
    setTmQuery,
    tmResults,
    tmError,
    mt,
    mtError,
    mtBusy,
    segmentReview,
    runSegmentReview,
    applySegmentReview,
    closeSegmentReview,
    reviseBusy,
    reviseError,
    aiPreview,
    features,
    reviewContext,
    previewAiSettings,
    saveAiSettings,
    cancelAiSettings,
    resetAiSettings,
    setMtMode,
    runRevise,
    clearRevise,
    adoptRevise,
    mtRoutes,
    stale,
    toast,
    modal,
    setModal,
    textareaRef,
    rootRef,
    draftHistoryRef,
    doc,
    index,
    segment,
    detail,
    settings,
    t,
    notify,
    report,
    refreshState,
    runPreTranslate,
    cancelPreTranslate,
    saveDraft,
    chooseSegment,
    changeDraft,
    undoDraft,
    redoDraft,
    confirmSegment,
    copySourceToTarget,
    editSource,
    openLanguagePair,
    saveDocumentLanguages,
    rememberConfirmChoice,
    adoptSuggestion,
    moveSegment,
    openDocument,
    closeDocumentTab,
    createFromForm,
    previewImportFiles,
    importProgress,
    importBatch,
    undoImport,
    cancelImport,
    loadDemo,
    applyTm,
    applyTerm,
    trackCaret,
    unconfirmCurrent,
    toggleLock,
    mergeCurrent,
    splitCurrent,
    mergeCue,
    splitCueAt,
    shiftSubtitles,
    saveBrief,
    ai,
    openAiChat,
    aiConsole,
    openAiConsole,
    switchAiConsoleScope,
    saveAiConsole,
    previewAiConsole,
    pendingAi,
    resolveAiGate,
    confirmMemoryBackfill,
    cancelAiGate,
    sendAi,
  saveAiPreset,
    resolvePresetConflict,
    clearAi,
    saveResources,
    openAnalysis,
    openReplace,
    previewReplace,
    applyReplace,
    undoReplace,
    openNotes,
    addNote,
    updateNote,
    deleteNote,
    refreshQa,
    jumpQa,
    runReview,
    cancelReview,
    applyReview,
    applyQaFix,
    runConcordance,
    applyConcordance,
    editTm,
    deleteTm,
    confirmAllTranslated,
    propagateRepeats,
    clearPretranslated,
    addTerm,
    deleteTerm,
    importTmxFile,
    importGlossaryFile,
    exportGlossaryFile,
    libraryIoOptions,
    deliverChecks,
    batchState,
    quoteConfig,
    quoteData,
    postEdit,
    mtLocalConfig,
    openDelivery,
    runDelivery,
    openBatch,
    loadBatch,
    runBatchOp,
    openQuote,
    saveQuote,
    openDuplicateCheck,
    openQuoteSettings,
    saveQuoteSettings,
    exportQuoteFile,
    saveDocLabels,
    testLocalMt,
    presetModal,
    openDocPreset,
    openProjectPreset,
    openProjectPresetFor,
    closePreset,
    savePreset,
    learnPreset,
    importPresetFile,
    exportPresetFile,
    projectsState,
    projectPick,
    projectDrafts,
    projectEpoch,
    openProjects,
    selectProject,
    createProjectAction,
    saveProjectSettings,
    refreshProjectAnalysis,
    requestView,
    requestProject,
    requestProjectTab,
    requestOpenDocument,
    openHome,
    openRenameDocument,
    saveRenameDocument,
    goBack,
    openMoveGate,
    openPrefillConfirm,
    confirmPrefill,
    startPreTranslate,
    openProjectFromHome,
    newDocumentInProject,
    openImportFiles,
    reorderDocument,
    resumeLast,
    projectTab,
    includePrefs,
    rememberInclude,
    updateProjectDraft,
    pendingNav,
    resolvePendingNav,
    toggleProjectDoc,
    assignDocToProject,
    refreshProjectList,
    startProjectTimerAction,
    stopProjectTimerAction,
    addProjectTime,
    deleteProjectTime,
    exportProjectDeliveryAction,
    deleteProjectAction,
    downloadProjectReport,
    downloadDocumentReport,
    exportDocumentAs,
    finalizeDocument,
    deleteDocumentAction,
    deleteDocumentsAction,
    discardCreatedImport,
    exportDocumentsBundleAction,
    reportDocumentsAction,
    quoteDocumentsAction,
    downloadQuoteText,
    openProjectPicker,
    closeProjectPicker,
    pickProject,
    exportLibraryTo,
    importLibraryTo,
    generateMt,
    openSettings,
    saveSettings,
    setMounts,
    createLibrary,
    renameLibrary,
    deleteLibrary,
    exportAs,
    importReview,
    openConfirm,
    clearTm,
    clearGlossary,
    runConfirm,
    copy,
    closedDocuments,
    qaRisk,
    deleteClosedDocument,
    clearClosedDocuments,
    termCapture,
    usage,
    termPick,
    openTermDialog,
    saveTerm,
    setTermDefault,
  }
}
