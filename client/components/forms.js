import { h, useState, useEffect, useRef } from '../react.js'
import { LanguageField, SwapLanguages, languageLabel } from './language-field.js'
import { formatBytes, stripExtension } from '../rpc.js'
import { Spinner, Icon, Modal } from './base.js'

// 一次批量导入的软上限：文件数与单文件大小都在这里，服务端还有字符数与段数上限。
const MAX_IMPORT_FILES = 20
const MAX_FILE_BYTES = 28 * 1024 * 1024

/** 按文件数与大小筛一遍，返回可导入的与被跳过的（含文件名，用于提示）。 */
function filterImportFiles(list) {
  const incoming = Array.from(list || []).filter((entry) => entry && entry.name)
  const ok = []
  const skipped = []
  for (const entry of incoming) {
    if (entry.size > MAX_FILE_BYTES) skipped.push(entry.name)
    else if (ok.length >= MAX_IMPORT_FILES) skipped.push(entry.name)
    else ok.push(entry)
  }
  return { ok, skipped }
}

/**
 * 拖放区：欢迎页与「导入文件」对话框共用，保证上限说明、多选与跳过提示完全一致。
 * 文件列表状态留在调用方，这里只负责呈现与收集。
 */
function FileDropField({ t, files, skipped = [], onPick, disabled = false }) {
  const inputRef = useRef(null)
  return h(
    'div',
    { className: 'cait-dropzone' },
    h(
      'label',
      {
        className: `cait-drop${disabled ? ' is-disabled' : ''}`,
        onDragOver: (event) => event.preventDefault(),
        onDrop: (event) => {
          event.preventDefault()
          if (!disabled) onPick(event.dataTransfer?.files)
        },
      },
      h('input', {
        ref: inputRef,
        type: 'file',
        multiple: true,
        accept:
          '.txt,.md,.markdown,.tmx,.docx,.epub,.csv,.srt,.vtt,.po,.pot,.xliff,.xlf,.sdlxliff,.html,.htm,.mhtml,.mht,.json,.rtf,.xlsx,.pptx,.doc,.xls,.ppt,.strings,.stringsdict,.resx,.arb,.yaml,.yml,.properties',
        hidden: true,
        disabled,
        onChange: (event) => {
          onPick(event.target.files)
          event.target.value = ''
        },
      }),
      h(Icon, { name: files.length ? 'file' : 'upload', size: 22 }),
      h(
        'strong',
        null,
        files.length > 1
          ? t('modal.import.pickedMany', { count: files.length })
          : files.length === 1
            ? files[0].name
            : t('empty.drop'),
      ),
      h(
        'span',
        null,
        files.length > 1
          ? files.map((entry) => entry.name).slice(0, 3).join(' · ')
          : files.length === 1
            ? formatBytes(files[0].size)
            : t('modal.new.dropHint'),
      ),
    ),
    h('p', { className: 'cait-modal-hint' }, t('modal.import.limits')),
    skipped.length
      ? h(
          'p',
          { className: 'cait-modal-hint is-warn' },
          t('modal.import.skipped', {
            count: skipped.length,
            names: skipped.slice(0, 3).join(' · '),
          }),
        )
      : null,
  )
}

/** 批量导入进行中的进度条 + 取消；导入完成后由控制器收起。 */
function ImportProgress({ t, progress, onCancel }) {
  const total = Math.max(1, progress.total || 1)
  const percent = Math.max(0, Math.min(100, Math.round((progress.done / total) * 100)))
  return h(
    'div',
    { className: 'cait-import-progress' },
    h('div', { className: 'cait-import-bar' }, h('i', { style: { width: `${percent}%` } })),
    h(
      'div',
      { className: 'cait-import-line' },
      h(
        'span',
        null,
        progress.name
          ? t('modal.import.importing', {
              done: progress.done,
              total: progress.total,
              name: progress.name,
            })
          : t('modal.import.progress', { done: progress.done, total: progress.total }),
      ),
      onCancel
        ? h(
            'button',
            { type: 'button', className: 'cait-linkbtn is-danger', onClick: onCancel },
            t('modal.import.cancel'),
          )
        : null,
    ),
  )
}

function DocumentSourceForm({
  t,
  settings,
  busy,
  submitLabel,
  onSubmit,
  defaultMode = 'text',
  fixedMode = '',
  progress = null,
  onCancelImport = null,
  languageLock = null,
  languages = null,
  onPreviewImport = null,
  initialFiles = null,
}) {
  const [mode, setMode] = useState(fixedMode || defaultMode)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [files, setFiles] = useState([])
  const [skipped, setSkipped] = useState([])
  const [sourceLang, setSourceLang] = useState(
    languageLock?.sourceLang || languages?.sourceLang || settings.sourceLang || 'en',
  )
  const [targetLang, setTargetLang] = useState(
    languageLock?.targetLang || languages?.targetLang || settings.targetLang || 'zh-CN',
  )
  const [csvSourceColumn, setCsvSourceColumn] = useState('')
  const [csvTargetColumn, setCsvTargetColumn] = useState('')
  // 1.2.44：文件模式不再只有「一个名字 + 一堆文件」。每个文件一行：勾选、
  // 就地改后的名字、识别到的源语言，导入前把要发生的事全部摆出来。
  const [entries, setEntries] = useState([])
  // 1.2.55：识别出的语种与用户选的源语言不一致时提醒一句，只提醒不改选。
  const normBase = (code) => String(code || '').toLowerCase().split('-')[0]
  const langGuess = entries.find((entry) => entry.checked && entry.detected && entry.confidence && entry.confidence !== 'low')
  const langHint =
    !languageLock && langGuess && normBase(langGuess.detected) !== normBase(sourceLang) ? langGuess.detected : ''
  const [previewing, setPreviewing] = useState(false)
  // 1.2.58：一键清除本次粘贴/已选文件；清掉的内容先存一份，给「撤销」用。
  const [cleared, setCleared] = useState(null)
  const clearInput = () => {
    if (mode === 'file') {
      if (!files.length) return
      setCleared({ kind: 'file', files, entries, skipped, name })
      setFiles([])
      setEntries([])
      setSkipped([])
      return
    }
    if (!text.trim()) return
    setCleared({ kind: 'text', text })
    setText('')
  }
  const undoClear = () => {
    if (!cleared) return
    if (cleared.kind === 'file') {
      setFiles(cleared.files)
      setEntries(cleared.entries)
      setSkipped(cleared.skipped)
      setName(cleared.name)
    } else {
      setText(cleared.text)
    }
    setCleared(null)
  }

  useEffect(() => {
    // 项目内新建文档：语言对由项目决定，创建后不可改。
    if (languageLock?.sourceLang) {
      setSourceLang(languageLock.sourceLang)
      setTargetLang(languageLock.targetLang)
      return
    }
    if (languages?.sourceLang) setSourceLang(languages.sourceLang)
    else if (settings.sourceLang) setSourceLang(settings.sourceLang)
    if (languages?.targetLang) setTargetLang(languages.targetLang)
    else if (settings.targetLang) setTargetLang(settings.targetLang)
  }, [settings.sourceLang, settings.targetLang, languageLock?.sourceLang, languageLock?.targetLang, languages?.sourceLang, languages?.targetLang])

  // 独立入口（新建 / 导入）没有标签页，模式由调用方固定。
  useEffect(() => {
    if (fixedMode) setMode(fixedMode)
  }, [fixedMode])

  // 1.2.47：从欢迎页拖进来的文件先落到这个弹窗，由弹窗列清单、改名、识别语言。
  useEffect(() => {
    if (!initialFiles?.length) return
    void pickFiles(initialFiles)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickFiles = async (list) => {
    const { ok, skipped: rejected } = filterImportFiles(list)
    if (!ok.length) {
      setSkipped(rejected)
      return
    }
    setFiles(ok)
    setSkipped(rejected)
    setMode('file')
    // 默认名保留扩展名（第 7 条拍板）：用户要的是「原文件名」，不是去掉后缀的标题。
    const next = ok.map((file) => ({ file, name: file.name, checked: true, detected: '', confidence: '' }))
    setEntries(next)
    if (ok.length === 1 && !name.trim()) setName(ok[0].name)
    if (!onPreviewImport) return
    setPreviewing(true)
    try {
      const textOf = (file) =>
        /.(docx?|xlsx?|pptx?|epub|doc|xls|ppt)$/i.test(file.name)
          ? ''
          : new Promise((resolve) => {
              const reader = new FileReader()
              reader.onload = () => resolve(String(reader.result || ''))
              reader.onerror = () => resolve('')
              reader.readAsText(file)
            })
      const payload = await Promise.all(
        ok.map(async (file) => ({ name: file.name, text: await textOf(file) })),
      )
      const preview = await onPreviewImport(payload)
      const byName = new Map((preview || []).map((row) => [row.name, row]))
      setEntries((current) =>
        current.map((entry) => {
          const row = byName.get(entry.file.name)
          return row
            ? { ...entry, detected: row.detectedLang || '', confidence: row.confidence || '' }
            : entry
        }),
      )
      const only = ok.length === 1 ? byName.get(ok[0].name) : null
      if (only?.detectedLang && !languageLock?.sourceLang) setSourceLang(only.detectedLang)
    } catch {
      // 预览失败不影响导入：语言交给用户选。
    } finally {
      setPreviewing(false)
    }
  }

  const updateEntry = (index, patch) =>
    setEntries((current) => current.map((entry, at) => (at === index ? { ...entry, ...patch } : entry)))

  const picked = entries.filter((entry) => entry.checked)
  const submit = (event) => {
    event.preventDefault()
    onSubmit({
      mode,
      name: picked.length === 1 ? picked[0].name : name,
      text,
      files: picked.map((entry) => entry.file),
      names: picked.map((entry) => entry.name.trim() || entry.file.name),
      languages: picked.map((entry) => entry.detected || ''),
      file: picked[0]?.file || null,
      sourceLang,
      targetLang,
      csvSourceColumn,
      csvTargetColumn,
    })
  }

  const canSubmit = mode === 'file' ? picked.length > 0 : Boolean(text.trim())
  const isCsv = mode === 'file' && picked.length === 1 && /\.csv$/i.test(picked[0]?.file?.name || '')
  // 主按钮跟着当前标签走：导入页不该再写「创建文档」。
  const actionLabel =
    mode === 'file'
      ? picked.length > 1
        ? t('modal.import.submitMany', { count: picked.length })
        : t('modal.import.submit')
      : submitLabel

  return h(
    'form',
    { className: 'cait-docform', onSubmit: submit },
    fixedMode
      ? null
      : h(
      'div',
      { className: 'cait-segmented' },
      h(
        'button',
        {
          type: 'button',
          className: mode === 'text' ? 'active' : '',
          onClick: () => setMode('text'),
        },
        t('empty.paste'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: mode === 'file' ? 'active' : '',
          onClick: () => setMode('file'),
        },
        t('empty.file'),
      ),
    ),
    h(
      'div',
      { className: 'cait-name-row' },
      mode === 'file' && entries.length > 1
        ? h('p', { className: 'cait-modal-hint' }, t('modal.import.nameNote', { count: entries.length }))
        : h(
            'label',
            { className: 'cait-field' },
            h('span', null, t('modal.new.name')),
            h('input', {
              className: 'cait-input',
              value: mode === 'file' && entries.length === 1 ? entries[0].name : name,
              onChange: (event) => {
                if (cleared?.kind === 'text') setCleared(null)
                if (mode === 'file' && entries.length === 1) updateEntry(0, { name: event.target.value })
                else setName(event.target.value)
              },
              placeholder: t('modal.new.namePlaceholder'),
            }),
          ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-minibtn cait-clear-btn',
          disabled: Boolean(busy) || (mode === 'file' ? !files.length : !text.trim()),
          onClick: clearInput,
        },
        mode === 'file' ? t('modal.clearFiles') : t('modal.clearPaste'),
      ),
    ),
    cleared
      ? h(
          'div',
          { className: 'cait-import-hint' },
          h(Icon, { name: 'alert', size: 12 }),
          h('span', null, cleared.kind === 'file' ? t('modal.clearedFiles') : t('modal.clearedPaste')),
          h('button', { type: 'button', className: 'cait-minibtn', onClick: undoClear }, t('modal.undoClear')),
        )
      : null,
    h(
      'div',
      { className: 'cait-grid2' },
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.sourceLang')),
        h(LanguageField, {
          t,
          value: sourceLang,
          onChange: setSourceLang,
          disabled: Boolean(busy) || Boolean(languageLock),
        }),
      ),
      h(SwapLanguages, {
        t,
        disabled: Boolean(busy) || Boolean(languageLock),
        onSwap: () => {
          setSourceLang(targetLang)
          setTargetLang(sourceLang)
        },
      }),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.targetLang')),
        h(LanguageField, {
          t,
          value: targetLang,
          onChange: setTargetLang,
          disabled: Boolean(busy) || Boolean(languageLock),
        }),
      ),
    ),
    langHint
      ? h(
          'div',
          { className: 'cait-import-hint' },
          h(Icon, { name: 'alert', size: 12 }),
          h('span', null, t('modal.import.langHint', { detected: languageLabel(langHint, t) })),
          h(
            'button',
            {
              type: 'button',
              className: 'cait-minibtn',
              disabled: Boolean(busy),
              onClick: () => setSourceLang(langHint),
            },
            t('modal.import.langUse', { detected: languageLabel(langHint, t) }),
          ),
        )
      : null,
    isCsv
      ? h(
          'div',
          { className: 'cait-grid2' },
          h(
            'label',
            { className: 'cait-field' },
            h('span', null, t('modal.new.csvSource')),
            h('input', {
              className: 'cait-input',
              value: csvSourceColumn,
              onChange: (event) => setCsvSourceColumn(event.target.value),
              placeholder: t('modal.new.csvColumnPlaceholder'),
            }),
          ),
          h(
            'label',
            { className: 'cait-field' },
            h('span', null, t('modal.new.csvTarget')),
            h('input', {
              className: 'cait-input',
              value: csvTargetColumn,
              onChange: (event) => setCsvTargetColumn(event.target.value),
              placeholder: t('modal.new.csvColumnPlaceholder'),
            }),
          ),
          h('p', { className: 'cait-modal-hint' }, t('modal.new.csvHint')),
        )
      : null,
    mode === 'text'
      ? h('textarea', {
          className: 'cait-formtext',
          value: text,
          onChange: (event) => setText(event.target.value),
          placeholder: t('empty.textPlaceholder'),
          rows: 6,
        })
      : h('div', null,
          h(FileDropField, {
          t,
          files,
          skipped,
            onPick: pickFiles,
            disabled: Boolean(busy),
          }),
          entries.length
            ? h(
                'div',
                { className: 'cait-import-list' },
                h(
                  'p',
                  { className: 'cait-modal-hint' },
                  previewing
                    ? t('modal.import.previewing')
                    : t('modal.import.listHint', { count: entries.length }),
                ),
                entries.map((entry, index) =>
                  h(
                    'div',
                    { className: 'cait-import-row' },
                    h('input', {
                      type: 'checkbox',
                      checked: entry.checked,
                      onChange: (event) => updateEntry(index, { checked: event.target.checked }),
                    }),
                    h('input', {
                      className: 'cait-input cait-import-rename',
                      value: entry.name,
                      onChange: (event) => updateEntry(index, { name: event.target.value }),
                    }),
                    entry.detected
                      ? h(
                          'span',
                          { className: 'cait-import-lang' },
                          t('modal.import.langDetected', { lang: entry.detected }),
                          entry.confidence === 'low'
                            ? h('em', null, t('modal.import.confLow'))
                            : null,
                        )
                      : null,
                    languageLock?.sourceLang && entry.detected && entry.detected !== languageLock.sourceLang
                      ? h(
                          'span',
                          { className: 'cait-import-warn' },
                          t('modal.import.langMismatch', { lang: entry.detected }),
                        )
                      : null,
                  ),
                ),
              )
            : null,
        ),
    busy === 'create' && progress
      ? h(ImportProgress, { t, progress, onCancel: onCancelImport })
      : null,
    h(
      'div',
      { className: 'cait-formfoot' },
      h('span', { className: 'cait-muted' }, t('empty.formats')),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-primary',
          type: 'submit',
          disabled: Boolean(busy) || !canSubmit,
        },
        busy === 'create' ? h(Spinner) : h(Icon, { name: 'plus', size: 13 }),
        busy === 'create'
          ? progress
            ? t('modal.import.progress', { done: progress.done, total: progress.total })
            : t('modal.new.importing')
          : actionLabel,
      ),
    ),
  )
}

function DocModalShell({
  t,
  settings,
  busy,
  title,
  projectName,
  submitLabel,
  fixedMode,
  onClose,
  onCreate,
  hint,
  progress,
  onCancelImport,
  languages = null,
  languageLock = null,
  onPreviewImport = null,
  initialFiles = null,
}) {
  return h(
    Modal,
    { title, onClose },
    projectName
      ? h(
          'p',
          { className: 'cait-modal-hint cait-modal-project' },
          h(Icon, { name: 'folder', size: 12 }),
          h('span', null, t('modal.new.joinProject', { name: projectName })),
        )
      : null,
    hint ? h('p', { className: 'cait-modal-hint' }, hint) : null,
    h(DocumentSourceForm, {
      t,
      settings,
      busy,
      submitLabel,
      onSubmit: onCreate,
      fixedMode,
      progress,
      onCancelImport,
      languages,
      languageLock,
      onPreviewImport,
      initialFiles,
    }),
    fixedMode === 'text'
      ? h(
          'div',
          { className: 'cait-demo-row' },
          h('span', null, t('modal.new.sample')),
          h(
            'button',
            {
              className: 'cait-linkbtn',
              onClick: () => onCreate({ demo: true }),
              disabled: Boolean(busy),
            },
            t('modal.new.demo'),
          ),
        )
      : null,
  )
}

function NewDocModal({
  t,
  settings,
  busy,
  projectName = '',
  languageLock = null,
  languages = null,
  onClose,
  onCreate,
}) {
  return h(DocModalShell, {
    t,
    settings,
    busy,
    title: t('modal.new.title'),
    projectName,
    submitLabel: t('modal.new.create'),
    fixedMode: 'text',
    languageLock,
    languages,
    onClose,
    onCreate,
  })
}

function ImportDocModal({
  t,
  settings,
  busy,
  projectName = '',
  languageLock = null,
  languages = null,
  progress = null,
  onCancelImport,
  onPreviewImport = null,
  initialFiles = null,
  onClose,
  onCreate,
}) {
  return h(DocModalShell, {
    t,
    settings,
    busy,
    title: t('modal.import.title'),
    projectName,
    submitLabel: t('modal.import.submit'),
    fixedMode: 'file',
    languageLock,
    onClose,
    onCreate,
    progress,
    onCancelImport,
    languages,
    onPreviewImport,
    initialFiles,
  })
}

/**
 * The library workspace: browse, search, page through, edit and export the
 * translation memories and glossaries themselves. It deliberately does not
 * need an open document — the rail and the right panel stay document-scoped
 * and this page is the only place that manages whole libraries.
 */

export { DocumentSourceForm, FileDropField, filterImportFiles, NewDocModal, ImportDocModal }
