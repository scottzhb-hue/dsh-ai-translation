import { h, useState, useEffect } from '../react.js'
import { CSS_SCALED } from '../styles.js'
import { Spinner, Icon, Toast } from './base.js'
import { SaveBanner, RecentDocsModal, Topbar, EmptyState } from './shell.js'
import { SegmentRail } from './rail.js'
import { EditorPane } from './editor.js'
import { CatPanel } from './panels.js'
import { ImportDocModal, NewDocModal } from './forms.js'
import { HomePage } from './home.js'
import { AlignPage, LibraryPage } from './pages.js'
import {
  ExportModal,
  SettingsModal,
  ConfirmModal,
  BriefModal,
  PresetModal,
  PresetConflictModal,
  MemoryBackfillModal,
  LibraryIoModal,
  AiChatModal,
  TermModal,
  NoteModal,
  ReplaceModal,
  CommandPalette,
  ResourceModal,
  AnalysisModal,
  RenameDocModal,
  ImportDuplicateModal,
  DuplicateGroupsModal,
  LanguageMismatchModal,
  LanguagePairModal,
  PrefillConfirmModal,
} from './dialogs.js'
import { DeliveryModal, BatchModal, QuoteModal } from './workflow.js'
import { ProjectsPage, ProjectPicker, ProjectUnsaved, QuoteSettingsModal } from './projects.js'
import { AiConsoleModal } from './ai-console.js'
import { useWorkbenchController } from '../workbench/controller.js'
import { UsageModal } from './usage.js'

function Workbench({ i18n, translate }) {
  const {
    data,
    setData,
    loading,
    loadError,
    busy,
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
    startPreTranslate,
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
    setReviewIssueState,
    exportReview,
    clearReview,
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
    openSettings,
    projectsState,
    projectPick,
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
    goBack,
    openMoveGate,
    openRenameDocument,
    openPrefillConfirm,
    confirmPrefill,
    saveRenameDocument,
    openProjectFromHome,
    newDocumentInProject,
    openImportFiles,
    resumeLast,
    projectTab,
    projectDrafts,
  importProgress,
  importBatch,
  undoImport,
  cancelImport,
    projectEpoch,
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
    reorderDocument,
    libraryIoOptions,
    exportLibraryTo,
    importLibraryTo,
    generateMt,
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
  } = useWorkbenchController({ i18n, translate })
  const [aiQuick, setAiQuick] = useState('')
  const inboxDoc = Boolean(doc && doc.projectId === 'project_inbox')
  const [libraryIo, setLibraryIo] = useState(null)
  const ioOptions = libraryIo ? libraryIoOptions(libraryIo.kind) : { libraries: [], libraryId: '' }
  // 从项目详情打开新建/导入时，弹窗要标明“会进入哪个项目”。
  const newDocProjectName = modal?.projectId
    ? ((data?.projects?.projects ?? []).find((item) => item.id === modal.projectId)?.name ?? '')
    : ''
  // 项目一旦有语言对，项目内新建的文档直接继承，界面上锁住不让改。
  const newDocLanguageLock = (() => {
    const project = modal?.projectId
      ? ((data?.projects?.projects ?? []).find((item) => item.id === modal.projectId) ??
        (projectsState?.project?.id === modal.projectId ? projectsState.project : null))
      : null
    if (!project?.sourceLang || !project?.targetLang) return null
    return { sourceLang: project.sourceLang, targetLang: project.targetLang }
  })()

  // A hung bootstrap must not look like a frozen plugin: after 12s offer a
  // reload instead of an endless spinner.
  const [bootStuck, setBootStuck] = useState(false)
  useEffect(() => {
    if (!loading) {
      setBootStuck(false)
      return undefined
    }
    const timer = setTimeout(() => setBootStuck(true), 12000)
    return () => clearTimeout(timer)
  }, [loading])

  // CAT 助手整列收起是界面偏好：存 localStorage，下次打开沿用（1.2.57）。
  const [catRail, setCatRail] = useState(() => {
    try {
      return window.localStorage.getItem('cait.catRail') === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      window.localStorage.setItem('cait.catRail', catRail ? '1' : '0')
    } catch {
      // 存不了就只在本次会话生效
    }
  }, [catRail])

  if (loading) {
    return h(
      'div',
      { className: 'cait-root', ref: rootRef },
      h('style', null, CSS_SCALED),
      bootStuck
        ? h(
            'div',
            { className: 'cait-center' },
            h(
              'div',
              { className: 'cait-errorcard' },
              h('p', null, t('load.failed')),
              h('p', { className: 'cait-hint' }, t('load.slow')),
              h(
                'button',
                { className: 'cait-btn cait-btn-primary', onClick: () => window.location.reload() },
                h(Icon, { name: 'refresh', size: 13 }),
                t('common.retry'),
              ),
            ),
          )
        : h('div', { className: 'cait-center' }, h(Spinner), t('common.loading')),
    )
  }

  if (loadError) {
    return h(
      'div',
      { className: 'cait-root', ref: rootRef },
      h('style', null, CSS_SCALED),
      h(
        'div',
        { className: 'cait-center' },
        h(
          'div',
          { className: 'cait-errorcard' },
          h('p', null, `${t('load.failed')}: ${loadError}`),
          h(
            'button',
            { className: 'cait-btn cait-btn-primary', onClick: () => window.location.reload() },
            h(Icon, { name: 'refresh', size: 13 }),
            t('common.retry'),
          ),
        ),
      ),
    )
  }

  const commands = [
    {
      id: 'new',
      title: t('cmd.new'),
      hint: t('cmd.newHint'),
      run: () => setModal({ type: 'new' }),
    },
    {
      id: 'import',
      title: t('cmd.import'),
      hint: '',
      run: () => setModal({ type: 'import' }),
    },
    {
      id: 'export',
      title: t('cmd.export'),
      hint: '',
      docOnly: true,
      run: () => setModal({ type: 'export' }),
    },
    {
      id: 'pretranslate',
      title: t('cmd.pretranslate'),
      hint: '',
      docOnly: true,
      run: () => startPreTranslate(),
    },
    {
      id: 'replace',
      title: t('cmd.replace'),
      hint: 'Ctrl+F',
      docOnly: true,
      run: () => openReplace(),
    },
    {
      id: 'brief',
      title: t('cmd.brief'),
      hint: '',
      docOnly: true,
      run: () => setModal({ type: 'brief' }),
    },
    {
      id: 'resources',
      title: t('cmd.resources'),
      hint: '',
      docOnly: true,
      run: () => setModal({ type: 'resources' }),
    },
    {
      id: 'analysis',
      title: t('cmd.analysis'),
      hint: '',
      docOnly: true,
      run: () => openAnalysis(),
    },
    { id: 'notes', title: t('cmd.notes'), hint: '', docOnly: true, run: () => openNotes() },
    {
      id: 'review',
      title: t('cmd.review'),
      hint: t('cmd.reviewHint'),
      docOnly: true,
      run: () => {
        setTab('qa')
        runReview('page')
      },
    },
    {
      id: 'review-risk',
      title: t('cmd.reviewRisk'),
      hint: t('cmd.reviewRiskHint'),
      docOnly: true,
      run: () => {
        setTab('qa')
        runReview('risk')
      },
    },
    {
      id: 'clear-pretranslated',
      title: t('cmd.clearPretranslated'),
      hint: '',
      docOnly: true,
      run: () => clearPretranslated(),
    },
    {
      id: 'deliver',
      title: t('deliver.open'),
      hint: '',
      docOnly: true,
      run: () => openDelivery(),
    },
    { id: 'batch', title: t('batch.open'), hint: '', docOnly: true, run: () => openBatch() },
    { id: 'quote', title: t('quote.open'), hint: '', docOnly: true, run: () => openQuote() },
    { id: 'projects', title: t('projects.title'), hint: '', run: () => requestView('projects') },
    { id: 'documents', title: t('cmd.documents'), hint: '', run: () => requestView('documents') },
    { id: 'libraries', title: t('cmd.libraries'), hint: '', run: () => requestView('libraries') },
    { id: 'align', title: t('cmd.align'), hint: '', run: () => requestView('align') },
    {
      id: 'settings',
      title: t('cmd.settings'),
      hint: '',
      run: () => setModal({ type: 'settings' }),
    },
  ].filter((item) => !item.docOnly || doc)

  const runCommand = (item) => {
    setModal(null)
    setTimeout(() => item.run(), 0)
  }

  return h(
    'div',
    { className: 'cait-root', ref: rootRef },
    h('style', null, CSS_SCALED),
    h(Topbar, {
      t,
      doc,
      data,
      usage,
      onUsage: () => setModal({ type: 'usage' }),
      busy,
      onNew: () => setModal({ type: 'new' }),
      onImport: () => setModal({ type: 'import' }),
      onExport: () => setModal({ type: 'export' }),
      onSettings: openSettings,
      onOpenAiConsole: () => openAiConsole(),
      onOpenDoc: requestOpenDocument,
      onCloseDoc: closeDocumentTab,
      pre,
      onOpenDelivery: openDelivery,
      onOpenBatch: openBatch,
      onOpenQuote: openQuote,
      onReplace: openReplace,
      view,
      onView: requestView,
      onHome: openHome,
      onBack: goBack,
      canGoBack: view !== 'home',
      projectOpen: Boolean(projectsState?.project?.id),
      inboxDoc: doc?.projectId === 'project_inbox',
    }),
    h(SaveBanner, { t, storage: data?.storage, stale, onRefresh: refreshState }),
    view === 'home'
      ? h(HomePage, {
          t,
          busy,
          data,
          onPasteCreate: createFromForm,
          onImportFiles: openImportFiles,
          // 1.2.55：导入后文档还没定归属时，这里可以直接撤销整批导入。
          canUndoImport: Boolean(importBatch?.ids?.length),
          onUndoImport: undoImport,
          onDemo: () => createFromForm({ demo: true }),
          onOpenProject: openProjectFromHome,
          onOpenDoc: requestOpenDocument,
          onOpenProjects: () => requestView('projects'),
          onResume: resumeLast,
        })
      : null,
    view === 'projects'
      ? h(ProjectsPage, {
          t,
          busy,
          saving: busy === 'project-save',
          dirty: Boolean(projectsState?.dirty),
          state: projectsState,
          settings,
          documents: data?.documents ?? [],
          libraries: data?.libraries,
          projects: data?.projects?.projects ?? [],
          includePrefs,
          draft: projectsState?.project?.id ? projectDrafts?.[projectsState.project.id] : null,
          epoch: projectEpoch,
          docId: doc?.id,
          tab: projectTab,
          onTab: requestProjectTab,
          onSelect: requestProject,
          onCreate: createProjectAction,
          onDraft: updateProjectDraft,
          onInclude: rememberInclude,
          onSave: saveProjectSettings,
          onToggleDoc: toggleProjectDoc,
          onDelete: deleteProjectAction,
          onStart: startProjectTimerAction,
          onStop: stopProjectTimerAction,
          onAddTime: addProjectTime,
          onDeleteTime: deleteProjectTime,
          onExport: exportProjectDeliveryAction,
          onOpenDoc: requestOpenDocument,
          onRenameDoc: openRenameDocument,
          onNewDoc: (projectId) => newDocumentInProject(projectId, 'text'),
          onImportDoc: (projectId) => newDocumentInProject(projectId, 'file'),
          onReport: downloadProjectReport,
          onDocReport: downloadDocumentReport,
          onExportDoc: exportDocumentAs,
          onFinalizeDoc: finalizeDocument,
          onDeleteDocument: deleteDocumentAction,
          // 1.2.55：表格的批量操作条。
          onBatchDelete: deleteDocumentsAction,
          onBatchExport: exportDocumentsBundleAction,
          onBatchReport: reportDocumentsAction,
          onBatchMove: openProjectPicker,
          onQuoteDocuments: quoteDocumentsAction,
          onCheckDuplicates: openDuplicateCheck,
          onDownloadQuote: downloadQuoteText,
          onOpenQuoteSettings: openQuoteSettings,
          onMoveDoc: assignDocToProject,
          onReorderDoc: reorderDocument,
          onRefreshAnalysis: refreshProjectAnalysis,
        onEditPreset: openProjectPresetFor,
      onOpenAiConsole: (projectId) => openAiConsole(projectId),
        })
      : null,
    view === 'libraries'
      ? h(LibraryPage, {
          t,
          data,
          settings,
          busy,
          notify,
          report,
          seed: libSeed,
          onApplyState: (state) => setData(state),
          onConfirm: openConfirm,
          onCreateLibrary: createLibrary,
          onRenameLibrary: renameLibrary,
          onDeleteLibrary: deleteLibrary,
          onSetMounts: setMounts,
          onOpenIo: (mode, kind) => setLibraryIo({ mode, kind }),
        })
      : null,
    view === 'align'
      ? h(AlignPage, {
          t,
          data,
          busy,
          notify,
          report,
          onApplyState: (state) => setData(state),
          onConfirm: openConfirm,
        })
      : null,
    view === 'documents'
      ? h(
          'div',
          { className: `cait-body${doc ? '' : ' cait-no-doc'}` },
          doc
            ? h(SegmentRail, {
                t,
                doc,
                selected: index,
                query: railQuery,
                setQuery: setRailQuery,
                filter: railFilter,
                setFilter: setRailFilter,
                onSelect: chooseSegment,
                onConfirmAll: confirmAllTranslated,
                onPropagate: propagateRepeats,
                onClearPretranslated: clearPretranslated,
                busy,
                qa,
              })
            : null,
          h(
            'div',
            {
              className: `cait-main${doc ? '' : ' cait-main-empty'}${catRail ? ' is-cat-rail' : ''}`,
              style: doc ? { gridTemplateRows: 'auto minmax(0, 1fr)' } : undefined,
            },
            doc
              ? h(
                  'div',
                  {
                    style: {
                      gridColumn: '1 / -1',
                      display: 'flex',
                      gap: 8,
                      alignItems: 'center',
                      padding: '5px 14px',
                      borderBottom: '1px solid var(--dsw-alias-border-l1)',
                    },
                  },
                  h('span', { className: 'cait-ai-bar-chip' }, t('ai.barLabel')),
                  h('input', {
                    className: 'cait-input',
                    style: { flex: 1, minWidth: 0 },
                    value: aiQuick,
                    placeholder: t('ai.barPlaceholder'),
                    onChange: (event) => setAiQuick(event.target.value),
                    onKeyDown: (event) => {
                      if (event.key !== 'Enter') return
                      event.preventDefault()
                      const value = aiQuick.trim()
                      setAiQuick('')
                      openAiChat('chat')
                      if (value) sendAi(value, 'chat')
                    },
                  }),
                  h(
                    'button',
                    {
                      className: 'cait-btn cait-btn-ghost cait-ai-bar-open',
                      onClick: () => openAiChat('chat'),
                      title: inboxDoc ? t('ai.inboxLocked') : undefined,
                    },
                    t('ai.barOpen'),
                  ),
                )
              : null,
            doc
              ? h(EditorPane, {
                  t,
                  doc,
                  index,
                  segment,
                  detail,
                  draft,
                  setDraft: changeDraft,
                  dirty,
                  busy,
                  canUndo: draftHistoryRef.current.cursor > 0,
                  canRedo:
                    draftHistoryRef.current.cursor < draftHistoryRef.current.stack.length - 1,
                  onUndo: undoDraft,
                  onRedo: redoDraft,
                  onConfirm: confirmSegment,
                  onCopySource: copySourceToTarget,
                onEditSource: editSource,
                  onLanguagePair: openLanguagePair,
                  onUnconfirm: unconfirmCurrent,
                  onToggleLock: toggleLock,
                  onMerge: mergeCurrent,
                  onSplit: splitCurrent,
                  onMergeCue: mergeCue,
                  onSplitCue: splitCueAt,
                  onShiftSubtitles: shiftSubtitles,
                  onNext: () => moveSegment(1),
                  onPrev: () => moveSegment(-1),
                  onSave: () => saveDraft(false),
                  onAdopt: adoptSuggestion,
                  onApplyTerm: applyTerm,
                  onDefineTerm: openTermDialog,
                  onOpenBrief: openDocPreset,
      onOpenProjectPreset: openProjectPreset,
      onOpenProjectDetail: () => {
        if (!doc?.projectId) return
        requestProject(doc.projectId)
      },
                  onOpenResources: () => setModal({ type: 'resources' }),
                  onOpenAnalysis: openAnalysis,
                  onExport: exportDocumentAs,
            onMoveDoc: openMoveGate,
                  onOpenNotes: openNotes,
                  noteCount: segment?.notes?.length || 0,
                  qaRisk,
                  textareaRef,
                  onCaret: trackCaret,
                  features,
                  reviseBusy,
                  reviseError,
                  onRevise: runRevise,
                  onAdoptRevise: adoptRevise,
                  onCopy: copy,
                  segmentReview,
                  onRunReviewSegment: runSegmentReview,
                  onApplyReviewSegment: applySegmentReview,
                  onCloseReviewSegment: closeSegmentReview,
                })
              : h(EmptyState, {
                  t,
                  settings,
                  busy,
                  onCreate: createFromForm,
                  onDemo: loadDemo,
                  onBackToProject: () => requestView('projects'),
                  onOpenDocs: () => setModal({ type: 'recent' }),
                }),
            doc
              ? h(CatPanel, {
                  t,
                  inboxDoc,
                  rail: catRail,
                  onToggleRail: () => setCatRail((on) => !on),
                  doc,
                  data,
                  settings,
                  mtRoutes,
                  tab,
                  setTab,
                  onOpenAiChat: () => openAiChat('chat'),
                  pre,
                  onStartPreTranslate: startPreTranslate,
                  onCancelPreTranslate: cancelPreTranslate,
                  onOpenReplace: openReplace,
                  onOpenBatch: openBatch,
                  tmQuery,
                  setTmQuery,
                  tmResults,
                  tmError,
                  onApplyTm: applyTm,
                  onEditTm: editTm,
                  onDeleteTm: deleteTm,
                  onImportTmx: importTmxFile,
                  onClearTm: clearTm,
                  onAddTerm: addTerm,
                  onDeleteTerm: deleteTerm,
                  onApplyTerm: applyTerm,
                  onDefineTerm: openTermDialog,
                  onImportGlossary: importGlossaryFile,
                  onOpenIo: (mode) => setLibraryIo({ mode, kind: 'glossary' }),
                  onClearGlossary: clearGlossary,
                  mt,
                  mtError,
                  mtBusy,
                  onGenerateMt: generateMt,
                  segmentReview,
                  onReviewSegment: runSegmentReview,
                  onApplySegmentReview: applySegmentReview,
                  onCloseSegmentReview: closeSegmentReview,
                  features,
                  reviewContext,
                  onPreviewAiSettings: previewAiSettings,
                  onSaveAiSettings: saveAiSettings,
                  onCancelAiSettings: cancelAiSettings,
                  onResetAiSettings: resetAiSettings,
                  onMtMode: setMtMode,
                  onApplyMt: () => {
                    if (mt?.text) {
                      setDraft(mt.text)
                      setDirty(true)
                      setTimeout(() => textareaRef.current?.focus(), 0)
                    }
                  },
                  onCopy: copy,
                  onOpenSettings: openSettings,
                  onSearchLibrary: openLibrary,
                  qa,
                  onRefreshQa: refreshQa,
                  onJumpQa: jumpQa,
                  onFixQa: applyQaFix,
                  review,
                  reviewBusy,
                  reviewIssues,
                  reviewCounts,
                  visibleReviewIssues,
                  reviewFilter,
                  onSetReviewFilter: setReviewFilter,
                  onReview: runReview,
                  onCancelReview: cancelReview,
                  onApplyReview: applyReview,
                  onReviewState: setReviewIssueState,
                  onExportReview: exportReview,
                  onClearReview: clearReview,
                  concordance,
                  concordanceQuery,
                  setConcordanceQuery,
                  onConcordance: runConcordance,
                  onApplyConcordance: applyConcordance,
                  busy: busy || (concordanceBusy ? 'concordance' : ''),
                })
              : null,
          ),
        )
      : null,
    modal?.type === 'new'
      ? h(NewDocModal, {
          t,
          settings,
          busy,
          projectName: newDocProjectName,
          languageLock: newDocLanguageLock,
          onPreviewImport: previewImportFiles,
          onClose: () => setModal(null),
          onCreate: createFromForm,
        })
      : modal?.type === 'import'
        ? h(ImportDocModal, {
            t,
            settings,
            busy,
            projectName: newDocProjectName,
            languageLock: newDocLanguageLock,
            onPreviewImport: previewImportFiles,
            initialFiles: modal?.initialFiles ?? null,
          languages: modal?.languages ?? null,
            progress: importProgress,
            onCancelImport: cancelImport,
            onClose: () => setModal(null),
            onCreate: createFromForm,
          })
        : null,
    modal?.type === 'export'
      ? h(ExportModal, {
          t,
          busy,
          qa,
          onClose: () => setModal(null),
          onExport: exportAs,
          onImportReview: importReview,
        })
      : null,
    modal?.type === 'brief'
      ? h(BriefModal, { t, doc, busy, onClose: () => setModal(null), onSave: saveBrief })
      : null,
    modal?.type === 'ai'
      ? h(AiChatModal, {
          t,
          doc,
          ai,
          busy,
          mode: modal.mode === 'brief' ? 'brief' : 'chat',
          segment: doc.segments?.[index] || null,
          index,
          total: doc.segments?.length || 0,
          onClose: () => setModal(null),
          onSend: sendAi,
        onSaveDocPreset: () => saveAiPreset("doc"),
        onSaveProjectPreset: () => saveAiPreset("project"),
          onClear: clearAi,
        })
      : null,
    modal?.type === 'term'
      ? h(TermModal, {
          t,
          doc,
          state: termCapture,
          busy: Boolean(busy),
          initial: termPick,
          onClose: () => setModal(null),
          onSave: saveTerm,
        })
      : null,
    modal?.type === 'resources'
      ? h(ResourceModal, {
          t,
          doc,
          libraries: data?.libraries,
          mounts: data?.mounts,
          busy,
          onClose: () => setModal(null),
          onSave: saveResources,
        })
      : null,
    libraryIo
      ? h(LibraryIoModal, {
          t,
          busy: Boolean(busy),
          mode: libraryIo.mode,
          kind: libraryIo.kind,
          libraries: ioOptions.libraries,
          initialLibraryId: ioOptions.libraryId,
          initialFormat: libraryIo.kind === 'tm' ? 'tmx' : 'tbx',
          formats: libraryIo.kind === 'tm' ? ['tmx'] : ['tbx', 'csv', 'json'],
          onCancel: () => setLibraryIo(null),
          onConfirm: async (payload) => {
            setLibraryIo(null)
            if (libraryIo.mode === 'import') {
              await importLibraryTo({ kind: libraryIo.kind, libraryId: payload.libraryId, file: payload.file })
            } else {
              await exportLibraryTo({ kind: libraryIo.kind, libraryId: payload.libraryId, format: payload.format })
            }
          },
        })
      : null,
    modal?.type === 'deliver'
          ? h(DeliveryModal, {
              t,
              busy: Boolean(busy),
              checks: deliverChecks,
              labels: { client: doc?.client || '', batch: doc?.batch || '' },
              projectName: doc?.projectName || '',
              onRun: runDelivery,
              onJump: (index) => chooseSegment(index),
              onClose: () => setModal(null),
            })
          : null,
        modal?.type === 'batch'
          ? h(BatchModal, {
              t,
              busy: Boolean(busy),
              documentId: doc?.id,
              selection: batchState,
              advice: batchState?.advice,
              onSelect: loadBatch,
              onRun: runBatchOp,
              onClose: () => setModal(null),
            })
          : null,
        modal?.type === 'quote'
          ? h(QuoteModal, {
              t,
              busy: Boolean(busy),
              state: quoteConfig,
              quote: quoteData,
              postEdit,
              onSave: saveQuote,
              onRefresh: openQuote,
              onExport: exportQuoteFile,
              onLabels: saveDocLabels,
              onClose: () => setModal(null),
            })
          : null,
        modal?.type === 'quoteSettings'
          ? h(QuoteSettingsModal, {
              t,
              busy: Boolean(busy),
              state: quoteConfig,
              onSave: saveQuoteSettings,
              onClose: () => setModal(null),
            })
          : null,
        modal?.type === 'analysis'
          ? h(AnalysisModal, {
              t,
              doc,
              analysis,
              busy: analysisBusy,
              onClose: () => setModal(null),
            })
          : null,
    modal?.type === 'replace'
      ? h(ReplaceModal, {
          t,
          doc,
          busy: replaceBusy,
          preview: replacePreview,
          undoCount: replaceUndo ? replaceUndo.length : 0,
          onPreview: previewReplace,
          onApply: applyReplace,
          onUndo: undoReplace,
          onClose: () => setModal(null),
        })
      : null,
    modal?.type === 'notes'
      ? h(NoteModal, {
          t,
          doc,
          index,
          segment,
          notes,
          busy: notesBusy,
          onAdd: addNote,
          onUpdate: updateNote,
          onDelete: deleteNote,
          onClose: () => setModal(null),
        })
      : null,
    modal?.type === 'palette'
      ? h(CommandPalette, { t, items: commands, onClose: () => setModal(null), onRun: runCommand })
      : null,
    modal?.type === 'usage'
      ? h(UsageModal, { t, onClose: () => setModal(null) })
      : null,
    modal?.type === 'settings'
      ? h(SettingsModal, {
          t,
          settings,
          mtRoutes,
          mtLocal: mtLocalConfig,
          busy,
          onClose: () => setModal(null),
          onSave: saveSettings,
          onTestMtLocal: testLocalMt,
          onOpenAiConsole: () => openAiConsole(),
        })
      : null,
    modal?.type === 'recent'
      ? h(RecentDocsModal, {
          t,
          documents: closedDocuments,
          busy,
          onClose: () => setModal(null),
          onDelete: deleteClosedDocument,
          onClear: clearClosedDocuments,
        })
      : null,
        modal?.type === 'languageMismatch'
          ? h(LanguageMismatchModal, { t, vars: modal.vars || null, onClose: () => setModal(null) })
          : null,
    modal?.type === 'duplicates'
      ? h(DuplicateGroupsModal, {
          t,
          groups: modal.groups || [],
          onClose: () => setModal(null),
        })
      : null,
    modal?.type === 'importDuplicate'
      ? h(ImportDuplicateModal, {
          t,
          name: modal.name,
          projectName: modal.projectName || '',
          // 1.2.51：这里必须可点，否则导入 busy 会把确认框锁死。
          busy: false,
          onClose: () => {
            const resolve = modal.resolve
            setModal(null)
            resolve?.(false)
          },
          onConfirm: () => {
            const resolve = modal.resolve
            setModal(null)
            resolve?.(true)
          },
        })
      : null,
    modal?.type === 'languagePair'
      ? h(LanguagePairModal, {
          t,
          doc: modal.doc,
          busy: Boolean(busy),
          onClose: () => setModal(null),
          onSave: (payload) =>
            saveDocumentLanguages({ ...payload, documentId: modal.documentId }),
        })
      : null,
    modal?.type === 'confirm'
      ? h(ConfirmModal, {
          t,
          state: modal,
          busy,
          onClose: () => setModal(null),
          onConfirm: runConfirm,
          onRemember: rememberConfirmChoice,
        })
      : null,
    h(ProjectPicker, {
      t,
      busy,
      pick: projectPick,
      onPick: pickProject,
      onClose: closeProjectPicker,
      onDeleteCreated: discardCreatedImport,
    }),
    presetModal
      ? h(PresetModal, {
          t,
          key: presetModal.loading ? 'preset-loading' : 'preset-ready',
          busy: busy === 'preset',
          scope: presetModal.scope,
          brief: presetModal.brief,
          loading: Boolean(presetModal.loading),
          meta: presetModal.brief,
          learn: presetModal.learn,
          onLearn: learnPreset,
          onImportPreset: importPresetFile,
          onExportPreset: (brief) => exportPresetFile(presetModal.scope, brief),
          onClose: closePreset,
          onSave: (brief) => savePreset(presetModal.scope, brief),
        })
      : null,
    modal?.type === 'presetConflict'
      ? h(PresetConflictModal, {
          t,
          conflicts: modal.conflicts,
          busy: ai.busy,
          onClose: () => setModal(null),
          onChoose: resolvePresetConflict,
        })
      : null,
    modal?.type === 'memoryBackfill'
      ? h(MemoryBackfillModal, {
          key: 'memory-backfill',
          t,
          busy: Boolean(modal.busy),
          onClose: () => setModal(null),
          onConfirm: confirmMemoryBackfill,
          allowGlobal: Boolean(modal.allowGlobal),
          globalTmName: modal.globalTmName || '',
        })
      : null,
    modal?.type === 'aiConsole'
      ? h(AiConsoleModal, {
          t,
          key: `${modal.scope || 'project'}-${aiConsole.data ? 'ready' : 'loading'}`,
          busy: busy === 'ai-console',
          scope: modal.scope || 'project',
          data: aiConsole.data,
          settings,
          mtRoutes,
          preview: aiConsole.preview,
          onClose: () => setModal(null),
          onScope: switchAiConsoleScope,
          onSave: saveAiConsole,
          onPreview: previewAiConsole,
        })
      : null,
    modal?.type === 'prefillConfirm'
      ? h(PrefillConfirmModal, {
          t,
          doc:
            (data.documents || []).find((item) => item.id === modal.documentId) ||
            data.activeDocument || { id: modal.documentId },
          pending: modal.pending,
          route: modal.route,
          busy: pre.running,
          onClose: () => setModal(null),
          onConfirm: confirmPrefill,
        })
      : null,
    modal?.type === 'renameDoc'
      ? h(RenameDocModal, {
          t,
          doc: { id: modal.docId, name: modal.name },
          busy: modal.busy,
          onClose: () => setModal(null),
          onSave: saveRenameDocument,
        })
      : null,
    pendingNav
      ? h(ProjectUnsaved, { t, onChoose: resolvePendingNav })
      : null,
    toast ? h(Toast, { toast }) : null,
  )
}

export { Workbench }
