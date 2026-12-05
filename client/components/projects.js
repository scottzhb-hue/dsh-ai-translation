/**
 * 项目（project）页：这里是插件打开后的第一个视图。
 *
 * 左边是项目列表（「未分类」固定排最后），右边是选中项目的详情：统计、
 * 共享 brief、共享 TM/术语库、文档清单（带状态与报告入口）、工时、交付。
 * 顶部次级标签切到「所有文档」，跨项目按状态筛文档。
 */

import { h, Fragment, useState, useEffect, useRef } from '../react.js'
import { Spinner, Icon, Modal } from './base.js'
import { LanguageField, SwapLanguages } from './language-field.js'
import { normalizeLanguage, sameLanguageFamily } from '../lang.js'

// 「所有文档」草稿导出：客户/评审最常用的六种，完整格式仍在文档视图的导出对话框里。
/**
 * 定稿格式：导出器跟随原文，避免给字幕套 docx 模板。
 * 双语对照只有 docx 与 xlsx 有导出器，其余格式的勾选项需要置灰。
 */
const FINALIZE_BY_FORMAT = {
  docx: { target: 'docx', bilingual: 'bilingual-docx' },
  xlsx: { target: 'xlsx', bilingual: 'bilingual-xlsx' },
  pptx: { target: 'pptx' },
  csv: { target: 'csv' },
  srt: { target: 'srt' },
  vtt: { target: 'vtt' },
  po: { target: 'po' },
  html: { target: 'html' },
  md: { target: 'md' },
  txt: { target: 'txt' },
  json: { target: 'json-tree' },
  xliff: { target: 'xliff' },
  rtf: { target: 'docx' },
}

function finalizeFormats(format) {
  const entry = FINALIZE_BY_FORMAT[String(format || '').toLowerCase()] ?? FINALIZE_BY_FORMAT.docx
  return entry
}
const REPORT_FORMATS = [
  ['html', 'projects.reportHtml'],
  ['csv', 'projects.reportCsv'],
]
const DOC_EXPORT_FORMATS = [
  ['docx', 'modal.export.docx'],
  ['bilingual-docx', 'modal.export.bilingualDocx'],
  ['bilingual-xlsx', 'modal.export.bilingualXlsx'],
  ['tmx', 'modal.export.tmx'],
  ['xliff', 'modal.export.xliff'],
  ['bilingual-csv', 'modal.export.bilingualCsv'],
]

function reportItems(t, onPickReport, target) {
  return [
    {
      key: 'html',
      label: t('projects.reportHtml'),
      icon: 'file',
      onClick: () => onPickReport({ ...target, format: 'html' }),
    },
    {
      key: 'csv',
      label: t('projects.reportCsv'),
      icon: 'download',
      onClick: () => onPickReport({ ...target, format: 'csv' }),
    },
  ]
}

const BRIEF_FIELDS = [
  ['domain', 'projects.domain'],
  ['audience', 'projects.audience'],
  ['tone', 'projects.tone'],
  ['notes', 'projects.notes'],
  ['doNotTranslate', 'projects.doNotTranslate'],
  ['styleSample', 'projects.styleSample'],
]

const INCLUDE_KEYS = [
  ['target', 'deliver.includeTarget'],
  ['bilingual', 'deliver.includeBilingual'],
  ['glossary', 'deliver.includeGlossary'],
  ['qa', 'deliver.includeQa'],
  ['analysis', 'deliver.includeAnalysis'],
  ['notes', 'deliver.includeNotes'],
  ['readme', 'deliver.includeReadme'],
]

const STATUS_FILTERS = ['', 'untranslated', 'incomplete', 'translated', 'done']

const STATUS_LABEL = {
  done: 'projects.statusDone',
  translated: 'projects.statusTranslated',
  incomplete: 'projects.statusIncomplete',
  untranslated: 'projects.statusUntranslated',
}

/** TM/术语库下拉：空字符串继承全局挂载，'__none__' 表示明确不读任何库。 */
function librarySelectValue(ids) {
  if (ids === null || ids === undefined) return ''
  if (!ids.length) return '__none__'
  return ids[0]
}

function librarySelectIds(value) {
  if (value === '') return null
  if (value === '__none__') return []
  return [value]
}

/** 文档/项目的更新时间：本地时区 `YYYY-MM-DD HH:mm`，空值显示破折号。 */
/** 移动菜单项：列出「其他项目 + 未分类」，排除文档当前所在项目（空字符串与 project_inbox 视为同一项）。 */
function moveMenuItems(t, projects, doc, onMove) {
  const list = (projects ?? []).slice()
  if (!list.some((project) => project.inbox)) {
    list.unshift({ id: '', name: t('projects.inboxTag'), inbox: true })
  }
  const currentId = doc.projectId === 'project_inbox' ? '' : doc.projectId || ''
  return list
    .filter((project) => (project.inbox ? '' : project.id) !== currentId)
    .map((project) => ({
      key: project.id || 'inbox',
      label: project.name,
      icon: 'folder',
      onClick: () => onMove(doc.id, project.id),
    }))
}

function rowMoreItems(t, projects, doc, options) {
  const moves = moveMenuItems(t, projects, doc, options.onMove)
  const exports = DOC_EXPORT_FORMATS.map(([format, key]) => ({
    key: 'export-' + format,
    label: t(key),
    icon: 'download',
    disabled: Boolean(options.busy),
    onClick: () => options.onExportDoc(doc.id, format),
  }))
  return [
    moves.length
      ? {
          key: 'move',
          label: t('projects.moveToProject'),
          icon: 'folder',
          disabled: Boolean(options.busy),
          children: moves,
        }
      : null,
    {
      key: 'report',
      label: t('projects.docReport'),
      icon: 'file',
      disabled: Boolean(options.busy),
      onClick: () => options.onPickReport({ kind: 'doc', documentId: doc.id, name: doc.name }),
    },
    exports.length
      ? {
          key: 'export',
          label: t('projects.colExport'),
          icon: 'download',
          disabled: Boolean(options.busy),
          children: exports,
        }
      : null,
    { key: 'sep-main', kind: 'sep' },
    {
      key: 'delete',
      label: t('projects.deleteDoc'),
      icon: 'trash',
      danger: true,
      disabled: Boolean(options.busy),
      onClick: () => options.onDeleteDoc(doc),
    },
  ].filter(Boolean)
}

function formatStamp(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (part) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function statusChip(t, doc) {  const code = doc.status?.code ?? doc.status ?? ''
  const label = doc.status?.label ?? doc.statusLabel ?? t(STATUS_LABEL[code] ?? 'projects.statusUntranslated')
  return h('span', { className: `cait-proj-status is-${code}` }, label)
}

/** 新建项目：名称 + 语言对（语言对创建后不可改）。 */
function ProjectCreateModal({ t, busy, settings, onClose, onCreate }) {
  const [name, setName] = useState('')
  const [sourceLang, setSourceLang] = useState(settings?.sourceLang || 'en')
  const [targetLang, setTargetLang] = useState(settings?.targetLang || 'zh-CN')
  const same = sourceLang === targetLang
  return h(
    Modal,
    { title: t('projects.createTitle'), onClose },
    h(
      'label',
      { className: 'cait-field' },
      h('span', null, t('projects.nameLabel')),
      h('input', {
        className: 'cait-input',
        placeholder: t('projects.newPlaceholder'),
        value: name,
        autoFocus: true,
        onChange: (event) => setName(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter' && name.trim() && !same) {
            onCreate({ name: name.trim(), sourceLang, targetLang })
          }
        },
      }),
    ),
    h(
      'div',
      { className: 'cait-formrow cait-langrow' },
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.sourceLang')),
        h(LanguageField, { t, value: sourceLang, onChange: setSourceLang, disabled: busy }),
      ),
      h(SwapLanguages, {
        t,
        disabled: busy,
        onSwap: () => {
          setSourceLang(targetLang)
          setTargetLang(sourceLang)
        },
      }),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.targetLang')),
        h(LanguageField, { t, value: targetLang, onChange: setTargetLang, disabled: busy }),
      ),
    ),
    same ? h('p', { className: 'cait-hint is-warn' }, t('lang.samePair')) : null,
    h('p', { className: 'cait-hint' }, t('projects.langLockedHint')),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: busy || !name.trim() || same,
          onClick: () => onCreate({ name: name.trim(), sourceLang, targetLang }),
        },
        busy ? h(Spinner, { size: 13 }) : h(Icon, { name: 'plus', size: 13 }),
        h('span', null, t('projects.create')),
      ),
    ),
  )
}

function ProjectList({ t, busy, state, settings, projects: projectsProp, onSelect, onCreate }) {
  const projects = projectsProp ?? state?.list?.projects ?? []
  const active = state?.project?.id ?? ''
  const [creating, setCreating] = useState(false)

  return h(
    'div',
    { className: 'cait-proj-list' },
    h(
      'div',
      { className: 'cait-proj-new' },
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-proj-newbtn',
          disabled: Boolean(busy),
          onClick: () => setCreating(true),
        },
        h(Icon, { name: 'plus', size: 13 }),
        h('span', null, t('projects.create')),
      ),
    ),
    creating
      ? h(ProjectCreateModal, {
          t,
          busy: Boolean(busy),
          settings: settings ?? {},
          onClose: () => setCreating(false),
          onCreate: async (payload) => {
            const created = await onCreate(payload)
            if (created) setCreating(false)
          },
        })
      : null,
    projects.length
      ? h(
          'ul',
          { className: 'cait-proj-items' },
          projects.map((project) =>
            h(
              'li',
              { key: project.id },
              h(
                'button',
                {
                  type: 'button',
                  className: `cait-proj-item${project.id === active ? ' is-active' : ''}${project.overdue ? ' is-overdue' : ''}`,
                  onClick: () => onSelect(project.id),
                },
                h(
                  'span',
                  { className: 'cait-proj-item-title' },
                  h('span', { className: 'cait-proj-item-name' }, project.name),
                  project.inbox && project.name !== t('projects.inboxTag')
                    ? h('span', { className: 'cait-proj-tag' }, t('projects.inboxTag'))
                    : null,
                ),
                h(
                  'span',
                  { className: 'cait-proj-item-meta' },
                  `${project.documents} ${t('projects.docsUnit')} · ${project.percent ?? 0}%` +
                    (project.running ? ` · ${t('projects.running')}` : '') +
                    (project.overdue ? ` · ${t('projects.overdueShort')}` : ''),
                ),
              ),
            ),
          ),
        )
      : h('p', { className: 'cait-hint' }, t('projects.empty')),
  )
}

const SECTIONS_KEY = 'cait.project.sections'

function readSections() {
  try {
    const raw = window.localStorage.getItem(SECTIONS_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

/** 小菜单：点外部或按 Esc 关闭；item.keep 为真时点击后不收起。 */
function Menu({ t, label, icon, items, disabled, align = 'right', compact = false }) {
  const [open, setOpen] = useState(false)
  // 浮层用 fixed 定位：表格容器是 overflow:auto，绝对定位会被裁掉。
  const [pos, setPos] = useState(null)
  const [sub, setSub] = useState(null)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onDoc = (event) => {
      if (!box.current || box.current.contains(event.target)) return
      setOpen(false)
      setSub(null)
    }
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      if (sub) {
        setSub(null)
        return
      }
      setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, sub])
  const closeAll = () => {
    setOpen(false)
    setSub(null)
  }
  const openSub = (item, anchor) => {
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const width = 196
    const estimate = item.children.reduce(
      (total, child) => total + (child.kind === 'sep' ? 9 : 30),
      16,
    )
    const height = Math.min(estimate, Math.max(120, window.innerHeight - 16))
    const left =
      rect.right + width + 8 > window.innerWidth
        ? Math.max(8, rect.left - width - 4)
        : rect.right + 4
    const top = Math.min(Math.max(8, rect.top + 2), Math.max(8, window.innerHeight - height - 8))
    setSub({ key: item.key, items: item.children, left, top, height })
  }
  const renderItem = (item, inSub) => {
    if (item.kind === 'group') {
      return h('div', { key: item.key, className: 'cait-menu-group' }, item.label)
    }
    if (item.kind === 'sep') {
      return h('div', { key: item.key, className: 'cait-menu-sep', role: 'separator' })
    }
    if (!inSub && Array.isArray(item.children) && item.children.length) {
      const active = sub?.key === item.key
      return h(
        'button',
        {
          key: item.key,
          type: 'button',
          role: 'menuitem',
          'aria-haspopup': 'menu',
          className: `cait-menu-item has-sub${active ? ' is-open' : ''}`,
          disabled: Boolean(item.disabled),
          onMouseEnter: (event) => openSub(item, event.currentTarget),
          onFocus: (event) => openSub(item, event.currentTarget),
          onClick: (event) => {
            event.preventDefault()
            if (active) setSub(null)
            else openSub(item, event.currentTarget)
          },
        },
        item.icon ? h(Icon, { name: item.icon, size: 12 }) : null,
        h('span', null, item.label),
        h(Icon, { name: 'chevronRight', size: 11 }),
      )
    }
    return h(
      'button',
      {
        key: item.key,
        type: 'button',
        role: 'menuitem',
        className: `cait-menu-item${item.danger ? ' is-danger' : ''}`,
        disabled: Boolean(item.disabled),
        // 1.2.56：鼠标移到普通条目上要收起上一项的子菜单，否则两个浮层会同时开着。
        onMouseEnter: inSub ? undefined : () => setSub(null),
        onClick: () => {
          if (!item.keep) closeAll()
          item.onClick()
        },
      },
      item.icon ? h(Icon, { name: item.icon, size: 12 }) : null,
      h('span', null, item.label),
    )
  }
  return h(
    'span',
    { className: `cait-menu is-${align}${compact ? ' is-compact' : ''}`, ref: box },
    h(
      'button',
      {
        type: 'button',
        className: compact ? 'cait-btn is-mini cait-menu-trigger' : 'cait-btn cait-menu-trigger',
        disabled: Boolean(disabled),
        'aria-haspopup': 'menu',
        'aria-expanded': open ? 'true' : 'false',
        'aria-label': compact ? label || t('projects.rowMore') : undefined,
        title: compact ? label || t('projects.rowMore') : undefined,
        onClick: () => {
          if (!open && box.current) {
            const rect = box.current.getBoundingClientRect()
            const width = 184
            const left =
              align === 'right'
                ? Math.max(8, rect.right - width)
                : Math.min(Math.max(8, rect.left), window.innerWidth - width - 8)
            const estimate = items.reduce(
              (total, item) =>
                total + (item.kind === 'group' ? 24 : item.kind === 'sep' ? 9 : 30),
              16,
            )
            const belowSpace = window.innerHeight - rect.bottom - 12
            const aboveSpace = rect.top - 12
            const flip = estimate > belowSpace && aboveSpace > belowSpace
            const top = flip
              ? Math.max(8, rect.top - Math.min(estimate, aboveSpace) - 4)
              : rect.bottom + 4
            const maxHeight = Math.max(120, flip ? aboveSpace : belowSpace)
            setPos({ top, left, maxHeight })
          }
          setOpen((value) => !value)
          setSub(null)
        },
      },
      compact
        ? h('span', { className: 'cait-menu-dots' }, '⋯')
        : [
            icon ? h(Icon, { name: icon, size: 13, key: 'icon' }) : null,
            h('span', { key: 'label' }, label),
            h('span', { className: 'cait-menu-caret', key: 'caret' }, '▾'),
          ],
    ),
    open
      ? h(
          'div',
          {
            className: 'cait-menu-pop',
            role: 'menu',
            onMouseLeave: () => setSub(null),
            style: pos
              ? {
                  position: 'fixed',
                  top: `${pos.top}px`,
                  left: `${pos.left}px`,
                  right: 'auto',
                  maxHeight: `${pos.maxHeight}px`,
                  overflowY: 'auto',
                }
              : undefined,
          },
          items.map((item) => renderItem(item, false)),
          sub
            ? h(
                'div',
                {
                  className: 'cait-menu-pop cait-menu-sub',
                  role: 'menu',
                  style: {
                    position: 'fixed',
                    top: `${sub.top}px`,
                    left: `${sub.left}px`,
                    width: '196px',
                    maxHeight: `${sub.height}px`,
                    overflowY: 'auto',
                    zIndex: 81,
                  },
                },
                sub.items.map((item) => renderItem(item, true)),
              )
            : null,
        )
      : null,
  )
}

function Panel({ title, count, actions, open = true, onToggle, hint, children }) {
  const collapsible = typeof onToggle === 'function'
  const head = [
    collapsible ? h('span', { className: 'cait-panel-caret', key: 'caret' }, open ? '▾' : '▸') : null,
    h('span', { className: 'cait-panel-title', key: 'title' }, title),
    count !== undefined && count !== null
      ? h('span', { className: 'cait-panel-count', key: 'count' }, String(count))
      : null,
  ]
  return h(
    'section',
    { className: `cait-panel${open ? ' is-open' : ''}` },
    h(
      'div',
      { className: 'cait-panel-head' },
      collapsible
        ? h(
            'button',
            {
              type: 'button',
              className: 'cait-panel-toggle',
              'aria-expanded': open ? 'true' : 'false',
              onClick: onToggle,
            },
            head,
          )
        : h('div', { className: 'cait-panel-toggle is-static' }, head),
      actions ? h('div', { className: 'cait-panel-actions' }, actions) : null,
    ),
    open
      ? h(
          'div',
          { className: 'cait-panel-body' },
          hint ? h('p', { className: 'cait-hint' }, hint) : null,
          children,
        )
      : null,
  )
}

function briefText(t, brief) {
  if (!brief) return ''
  return ['domain', 'audience', 'tone', 'notes', 'doNotTranslate', 'styleSample']
    .filter((field) => String(brief[field] || '').trim())
    .map((field) => `${t(`brief.${field}`)}：${String(brief[field]).trim().slice(0, 60)}`)
    .join(' · ')
}

function ProjectDetail({
  t,
  busy,
  saving,
  dirty,
  state,
  documents,
  libraries,
  includePrefs,
  draft,
  epoch,
  docId,
  onDraft,
  onInclude,
  onSave,
  onToggleDoc,
  onDelete,
  onStart,
  onStop,
  onAddTime,
  onDeleteTime,
  onExport,
  onExportDoc,
  onOpenDoc,
  onNewDoc,
  onImportDoc,
  onReorderDoc,
  projects,
  onMoveDoc,
  onDocReport,
  onPickReport,
  onFinalizeDoc,
  onOpenQuote,
  onOpenQuoteSettings,
  onRefreshAnalysis,
  onEditPreset,
  onOpenAiConsole,
  onRenameDoc,
  onDeleteDoc,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete,
}) {
  const project = state?.project ?? null
  const analysis = state?.analysis ?? null
  const stale = Boolean(state?.analysisStale)
  const projectId = project?.id ?? ''
  const [fields, setFields] = useState({ name: '', client: '', batch: '', dueAt: '', note: '' })
  const [brief, setBrief] = useState({})
  const [tmValue, setTmValue] = useState('')
  const [glossaryValue, setGlossaryValue] = useState('')
  const [defaultTm, setDefaultTm] = useState('')
  const [include, setInclude] = useState({
    target: true,
    bilingual: true,
    glossary: true,
    qa: true,
    analysis: true,
    notes: false,
    readme: true,
    ...(includePrefs ?? {}),
  })
  const [minutes, setMinutes] = useState('30')
  const [timeNote, setTimeNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  // 1.2.47：表格上方的文档名搜索（只匹配名字）。
  const [docQuery, setDocQuery] = useState('')
  // 1.2.55：多选与批量操作的状态，同样要放在提前 return 之前。
  const [picked, setPicked] = useState(() => new Set())
  const [batchPick, setBatchPick] = useState(null)
  // 切换筛选或换项目都清空选择，免得选中的行已经不在表里（1.2.55）。
  useEffect(() => {
    setPicked(new Set())
  }, [docQuery, projectId])
  // 折叠状态必须在任何提前 return 之前声明：ProjectDetail 在没有项目时先渲染占位，
  // 如果 useState 放在 return 之后，第二次渲染的 hook 数量会变，React 直接抛 #310。
  const [openSections, setOpenSections] = useState(() => readSections())

  // 草稿只在切换项目时回填一次；之后用户输入自己说了算，不会被刷新覆盖。
  useEffect(() => {
    if (!project || !projectId) return
    const restored = draft && draft.fields ? draft : null
    setFields(
      restored
        ? { ...restored.fields }
        : {
            name: project.name ?? '',
            client: project.client ?? '',
            batch: project.batch ?? '',
            dueAt: project.dueAt ?? '',
            note: project.note ?? '',
          },
    )
    setBrief(restored ? { ...(restored.brief ?? {}) } : project.brief ? { ...project.brief } : {})
    setTmValue(restored?.tmValue ?? librarySelectValue(project.tmIds))
    setGlossaryValue(restored?.glossaryValue ?? librarySelectValue(project.glossaryIds))
    setDefaultTm(restored?.defaultTm ?? project.defaultWriteTmId ?? '')
    setMinutes(restored?.minutes ?? '30')
    setTimeNote(restored?.timeNote ?? '')
    setConfirmDelete(false)
  }, [projectId, epoch])

  if (!project) {
    return h('div', { className: 'cait-proj-detail' }, h('p', { className: 'cait-hint' }, t('projects.pick')))
  }

  const tmLibraries = libraries?.tm ?? []
  const glossaryLibraries = libraries?.glossary ?? []
  const effectiveTm = project.resources?.effectiveTmIds ?? []
  const inbox = Boolean(project.inbox)
  const rows = Array.isArray(project.documentRows) ? project.documentRows : []
  const quoteTotal = analysis?.quote?.total
  const currency = analysis?.quote?.currency ?? ''

  /** 把当前整套表单作为草稿交给 controller：离开/切换时能恢复，也能提醒未保存。 */
  const pushDraft = (next, markDirty = true) => {
    onDraft(
      {
        fields: next.fields,
        brief: next.brief,
        tmValue: next.tmValue,
        glossaryValue: next.glossaryValue,
        defaultTm: next.defaultTm,
        minutes: next.minutes,
        timeNote: next.timeNote,
        settings: {
          name: next.fields.name,
          client: next.fields.client,
          batch: next.fields.batch,
          dueAt: next.fields.dueAt,
          note: next.fields.note,
          tmIds: librarySelectIds(next.tmValue),
          glossaryIds: librarySelectIds(next.glossaryValue),
          defaultWriteTmId: next.defaultTm || null,
        },
      },
      markDirty,
    )
  }

  const base = () => ({ fields, brief, tmValue, glossaryValue, defaultTm, minutes, timeNote })

  const setField = (key, value) => {
    const nextFields = { ...fields, [key]: value }
    setFields(nextFields)
    pushDraft({ ...base(), fields: nextFields })
  }

  const setBriefField = (key, value) => {
    const next = { ...brief, [key]: value }
    setBrief(next)
    pushDraft({ ...base(), brief: next })
  }

  const chooseTm = (value) => {
    setTmValue(value)
    pushDraft({ ...base(), tmValue: value })
  }

  const chooseGlossary = (value) => {
    setGlossaryValue(value)
    pushDraft({ ...base(), glossaryValue: value })
  }

  const chooseDefaultTm = (value) => {
    setDefaultTm(value)
    pushDraft({ ...base(), defaultTm: value })
  }

  const editMinutes = (value) => {
    setMinutes(value)
    pushDraft({ ...base(), minutes: value }, false)
  }

  const editTimeNote = (value) => {
    setTimeNote(value)
    pushDraft({ ...base(), timeNote: value }, false)
  }

  const toggleInclude = (key) => {
    const next = { ...include, [key]: !include[key] }
    setInclude(next)
    onInclude(next)
  }

  const toggleSection = (key) =>
    setOpenSections((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(SECTIONS_KEY, JSON.stringify(next))
      } catch {
        // localStorage 不可用时只在本次会话生效
      }
      return next
    })
  const sectionOpen = (key) => Boolean(openSections[key])

  const meta = [
    [t('projects.languagePair'), `${project.sourceLang || '—'} → ${project.targetLang || '—'}`],
    [t('projects.client'), fields.client || '—'],
    [t('projects.batch'), fields.batch || '—'],
    [t('projects.dueAt'), fields.dueAt || '—'],
    [t('projects.documents'), String(project.documents ?? 0)],
    [t('projects.segments'), String(project.segments ?? 0)],
    [t('projects.percent'), `${project.percent ?? 0}%`],
    [t('projects.minutes'), String(project.minutes ?? 0)],
  ]
  if (quoteTotal !== undefined) {
    meta.push([t('projects.quote'), `${currency} ${Number(quoteTotal).toFixed(2)}`])
  }

  const docActions = !inbox
    ? [
        h(
          'button',
          {
            key: 'new',
            type: 'button',
            className: 'cait-btn cait-btn-primary',
            disabled: Boolean(busy),
            onClick: () => onNewDoc(projectId),
          },
          h(Icon, { name: 'plus', size: 13 }),
          h('span', null, t('projects.newDoc')),
        ),
        h(
          'button',
          {
            key: 'import',
            type: 'button',
            className: 'cait-btn',
            disabled: Boolean(busy),
            onClick: () => onImportDoc(projectId),
          },
          h(Icon, { name: 'upload', size: 13 }),
          h('span', null, t('projects.importDoc')),
        ),
      ]
    : null

  const nameCounts = duplicatedNames(rows)
  const docQueryText = docQuery.trim().toLowerCase()
  const docRows = rows
    .map((doc, orderIndex) => ({ doc, orderIndex }))
    .filter(({ doc }) => !docQueryText || String(doc.name || '').toLowerCase().includes(docQueryText))

  const pickedDocs = rows.filter((doc) => picked.has(doc.id))
  const pickedIds = pickedDocs.map((doc) => doc.id)
  const togglePick = (id, on) => {
    setPicked((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }
  const allVisiblePicked = docRows.length > 0 && docRows.every(({ doc }) => picked.has(doc.id))
  const batchBar = pickedIds.length
    ? h(
        'div',
        { className: 'cait-batchbar' },
        h('span', { className: 'cait-batchcount' }, t('projects.batchCount', { count: pickedIds.length })),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => onBatchMove({ documentIds: pickedIds }),
          },
          h(Icon, { name: 'folder', size: 12 }),
          h('span', null, t('projects.batchMove')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () =>
              onBatchExport({
                items: pickedDocs.map((doc) => {
                  const entry = finalizeFormats(doc.format || 'docx')
                  return {
                    documentId: doc.id,
                    formats: [entry.target, entry.bilingual].filter(Boolean),
                  }
                }),
              }),
          },
          h(Icon, { name: 'check', size: 12 }),
          h('span', null, t('projects.batchFinalize')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'report', ids: pickedIds }),
          },
          h(Icon, { name: 'file', size: 12 }),
          h('span', null, t('projects.batchReport')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'export', ids: pickedIds }),
          },
          h(Icon, { name: 'download', size: 12 }),
          h('span', null, t('projects.batchExport')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini is-danger',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'delete', ids: pickedIds }),
          },
          h(Icon, { name: 'trash', size: 12 }),
          h('span', null, t('projects.batchDelete')),
        ),
        h(
          'button',
          { type: 'button', className: 'cait-minibtn', onClick: () => setPicked(new Set()) },
          t('projects.batchClear'),
        ),
      )
    : null

  const docBatchModals = batchPick
    ? batchPick.kind === 'delete'
      ? h(BatchDeleteModal, {
          t,
          count: batchPick.ids.length,
          busy: Boolean(busy),
          onClose: () => setBatchPick(null),
          onConfirm: () => {
            onBatchDelete(batchPick.ids, projectId)
            setBatchPick(null)
          },
        })
      : h(BatchFormatModal, {
          t,
          title: batchPick.kind === 'report' ? t('projects.batchReport') : t('projects.batchExport'),
          options: batchPick.kind === 'report' ? REPORT_FORMATS : DOC_EXPORT_FORMATS,
          busy: Boolean(busy),
          onClose: () => setBatchPick(null),
          onConfirm: (format) => {
            if (batchPick.kind === 'report') onBatchReport(batchPick.ids, format)
            else onBatchExport({ documentIds: batchPick.ids, formats: [format] })
            setBatchPick(null)
          },
        })
    : null
  const docToolbar = h(
    'div',
    { className: 'cait-proj-search' },
    h(Icon, { name: 'search', size: 13 }),
    h('input', {
      className: 'cait-search-input',
      placeholder: t('projects.searchDocs'),
      value: docQuery,
      onChange: (event) => setDocQuery(event.target.value),
    }),
    docQueryText
      ? h('span', { className: 'cait-hint' }, t('projects.searchCount', { matched: docRows.length, total: rows.length }))
      : null,
    docQueryText
      ? h(
          'button',
          {
            type: 'button',
            className: 'cait-search-clear',
            'aria-label': t('projects.searchClear'),
            title: t('projects.searchClear'),
            onClick: () => setDocQuery(''),
          },
          h(Icon, { name: 'close', size: 11 }),
        )
      : null,
  )

  const docTable = h(
    'div',
    null,
    docToolbar,
    pickedIds.length ? batchBar : null,
    h(
      'div',
      { className: 'cait-proj-tablewrap' },
    h(
      'table',
      { className: 'cait-table cait-proj-table' },
      h(
        'colgroup',
        null,
        h('col', { style: { width: '3%' } }),
        h('col', { style: { width: '4%' } }),
        h('col', { style: { width: '19%' } }),
        h('col', { style: { width: '7%' } }),
        h('col', { style: { width: '11%' } }),
        h('col', { style: { width: '6%' } }),
        h('col', { style: { width: '6%' } }),
        h('col', { style: { width: '10%' } }),
        h('col', { style: { width: '34%' } }),
      ),
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          h(
            'th',
            { className: 'cait-proj-pick' },
            h('input', {
              type: 'checkbox',
              checked: allVisiblePicked,
              'aria-label': t('projects.batchCount', { count: docRows.length }),
              onChange: (event) => {
                setPicked(() => {
                  const next = new Set()
                  if (event.target.checked) for (const { doc } of docRows) next.add(doc.id)
                  return next
                })
              },
            }),
          ),
          h('th', { className: 'cait-proj-seq' }, '#'),
          h('th', null, t('projects.colDocument')),
          h('th', null, t('projects.colStatus')),
          h('th', null, t('projects.colProgress')),
          h('th', null, t('projects.colSegments')),
          h('th', null, t('projects.colWords')),
          h('th', null, t('projects.colUpdated')),
          h('th', null, t('projects.colActions')),
        ),
      ),
      h(
        'tbody',
        null,
        docRows.length
          ? docRows.map(({ doc, orderIndex }) =>
              h(
                'tr',
                {
                  key: doc.id,
                  className: `cait-proj-row${doc.id === docId ? ' is-current' : ''}`,
                  title: t('projects.openDoc'),
                  onClick: () => onOpenDoc(doc.id),
                },
                h(
                  'td',
                  { className: 'cait-proj-pick', onClick: (event) => event.stopPropagation() },
                  h('input', {
                    type: 'checkbox',
                    checked: picked.has(doc.id),
                    'aria-label': doc.name,
                    onChange: (event) => togglePick(doc.id, event.target.checked),
                  }),
                ),
                h('td', { className: 'cait-proj-seq' }, orderIndex + 1),
                h(
                  'td',
                  { className: 'cait-proj-namecell' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'cait-linkbtn cait-proj-docname',
                      title: doc.name,
                      onClick: (event) => {
                        event.stopPropagation()
                        onOpenDoc(doc.id)
                      },
                    },
                    stripDocExtension(doc.name),
                  ),
                  formatTagOf(doc)
                    ? h('span', { className: 'cait-format-tag', title: doc.name }, formatTagOf(doc))
                    : null,
                  (nameCounts.get(String(doc.name || '').trim()) || 0) > 1
                    ? h('span', {
                        className: 'cait-name-dot',
                        title: t('projects.duplicateName'),
                      })
                    : null,
                ),
                h('td', null, statusChip(t, doc)),
                h(
                  'td',
                  null,
                  h('div', { className: 'cait-proj-progress' },
                    h(
                      'div',
                      { className: 'cait-proj-bar', title: `${doc.percent}%` },
                      h('span', { style: { width: `${doc.percent}%` } }),
                    ),
                    h('span', { className: 'cait-proj-percent' }, `${doc.percent}%`),
                  ),
                ),
                h('td', null, doc.segments),
                h('td', null, doc.words),
                h('td', { className: 'cait-proj-updated' }, formatStamp(doc.updatedAt)),
                h(
                  'td',
                  null,
                  h(
                    'div',
                    { className: 'cait-proj-rowactions', onClick: (event) => event.stopPropagation() },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'cait-btn is-mini is-icon',
                        title: t('projects.renameDoc'),
                        'aria-label': t('projects.renameDoc'),
                        disabled: Boolean(busy),
                        onClick: () => onRenameDoc(doc),
                      },
                      h(Icon, { name: 'pencil', size: 13 }),
                    ),
                    h(Menu, {
                      t,
                      label: t('projects.sort'),
                      icon: 'swap',
                      disabled: Boolean(busy),
                      items: [
                        {
                          key: 'up',
                          label: t('projects.moveUp'),
                          icon: 'arrowUp',
                          disabled: Boolean(busy) || orderIndex === 0,
                          onClick: () => onReorderDoc(doc.id, 'up'),
                        },
                        {
                          key: 'down',
                          label: t('projects.moveDown'),
                          icon: 'arrowDown',
                          disabled: Boolean(busy) || orderIndex === rows.length - 1,
                          onClick: () => onReorderDoc(doc.id, 'down'),
                        },
                        // 1.2.56：只想挪到两头的场景给两个直达项，不用一格一格点。
                        {
                          key: 'top',
                          label: t('projects.moveTop'),
                          icon: 'arrowUp',
                          disabled: Boolean(busy) || orderIndex === 0,
                          onClick: () => onReorderDoc(doc.id, 'top'),
                        },
                        {
                          key: 'bottom',
                          label: t('projects.moveBottom'),
                          icon: 'arrowDown',
                          disabled: Boolean(busy) || orderIndex === rows.length - 1,
                          onClick: () => onReorderDoc(doc.id, 'bottom'),
                        },
                      ],
                    }),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'cait-btn is-mini',
                        title: t('projects.finalize'),
                        disabled: Boolean(busy),
                        onClick: () => onFinalizeDoc(doc, project),
                      },
                      h(Icon, { name: 'check', size: 12 }),
                      h('span', null, t('projects.finalize')),
                    ),
                    h(Menu, {
                      t,
                      label: t('projects.rowMore'),
                      icon: 'chevronDown',
                      compact: true,
                      disabled: Boolean(busy),
                      items: rowMoreItems(t, projects, doc, {
                        busy,
                        onMove: onMoveDoc,
                        onPickReport,
                        onExportDoc,
                        onDeleteDoc: (target) => onDeleteDoc(target, project),
                      }),
                    }),
                  ),
                ),
              ),
            )
          : h(
              'tr',
              null,
              h('td', { colSpan: 9 }, h('span', { className: 'cait-hint' }, docQueryText ? t('projects.searchEmpty') : t('projects.noDocs'))),
            ),
      ),
    ),
  ),
  )

  const candidates = (documents ?? []).filter((item) => item.projectId !== projectId)
  const addMore = candidates.length
    ? h(
        'details',
        { className: 'cait-proj-addmore' },
        h(
          'summary',
          null,
          h(Icon, { name: 'plus', size: 13 }),
          t('projects.addDocs'),
        ),
        h(
          'ul',
          { className: 'cait-check-list' },
          candidates.map((item) =>
            h(
              'li',
              { key: item.id },
              h(
                'label',
                { className: 'cait-check' },
                h('input', {
                  type: 'checkbox',
                  checked: false,
                  onChange: (event) => onToggleDoc(item.id, event.target.checked),
                }),
                h('span', null, `${item.name}${item.id === docId ? ` · ${t('projects.current')}` : ''}`),
              ),
              item.projectId && item.projectId !== projectId
                ? h('span', { className: 'cait-hint' }, `→ ${item.projectName ?? ''}`)
                : null,
            ),
          ),
        ),
      )
    : null

  return h(
    'div',
    { className: 'cait-proj-detail' },
    h(
      'header',
      { className: 'cait-proj-hero' },
      h(
        'div',
        { className: 'cait-proj-hero-main' },
        h(
          'h2',
          { className: 'cait-proj-title' },
          inbox ? t('projects.inboxTitle') : project.name,
        ),
        inbox
          ? null
          : h(
          'div',
          { className: 'cait-proj-meta' },
          meta.map(([label, value]) =>
            h('span', { key: label }, h('b', null, label), value),
          ),
        ),
        inbox
          ? h(
              'div',
              { className: 'cait-inbox-intro' },
              h('p', null, t('projects.inboxIntro')),
              h('p', { className: 'cait-inbox-can' }, t('projects.inboxCan')),
              h('p', { className: 'cait-inbox-cannot' }, t('projects.inboxCannot')),
            )
          : h('p', { className: 'cait-hint' }, t('projects.detailHint')),
        project.overdue
          ? h('p', { className: 'cait-hint is-danger' }, t('projects.overdue', { dueAt: project.dueAt }))
          : null,
        analysis
          ? h(
              'p',
              { className: 'cait-hint' },
              `${t('projects.analysis')}：${t('projects.analysisValue', {
                matched: Math.round(analysis.totals?.matchedPercent ?? 0),
                fresh: analysis.totals?.buckets?.new ?? 0,
              })}`,
            )
          : null,
        dirty ? h('span', { className: 'cait-proj-dirty' }, t('projects.unsavedHint')) : null,
      ),
      inbox
        ? null
        : h(
        'div',
        { className: 'cait-proj-hero-actions' },
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn cait-btn-primary',
            disabled: Boolean(busy) || !dirty,
            onClick: () => onSave(),
          },
          saving ? h(Spinner, { size: 13 }) : h(Icon, { name: 'save', size: 13 }),
          h('span', null, t('projects.saveSettings')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            title: t('projects.export'),
            disabled: Boolean(busy),
            onClick: () => onExport(include),
          },
          h(Icon, { name: 'download', size: 13 }),
          h('span', null, t('projects.export')),
        ),
        h(Menu, {
          t,
          label: t('projects.report'),
          icon: 'file',
          disabled: Boolean(busy),
          items: reportItems(t, onPickReport, { kind: 'project', projectId, name: project.name }),
        }),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            title: t('projects.refreshAnalysis'),
            disabled: Boolean(busy),
            onClick: () => onRefreshAnalysis(),
          },
          h(Icon, { name: 'chart', size: 13 }),
          h('span', null, t('projects.refreshAnalysis')),
        ),
        inbox
          ? null
          : confirmDelete
            ? h(
                'span',
                { className: 'cait-confirm' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'cait-btn is-danger',
                    title: t('projects.deleteConfirm'),
                    disabled: Boolean(busy),
                    onClick: () => onDelete(),
                  },
                  h(Icon, { name: 'trash', size: 13 }),
                  h('span', null, t('projects.deleteConfirm')),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'cait-btn',
                    title: t('panel.cancel'),
                    disabled: Boolean(busy),
                    onClick: () => setConfirmDelete(false),
                  },
                  h('span', null, t('panel.cancel')),
                ),
              )
            : h(
                'button',
                {
                  type: 'button',
                  className: 'cait-btn is-danger',
                  title: t('projects.delete'),
                  disabled: Boolean(busy),
                  onClick: () => setConfirmDelete(true),
                },
                h(Icon, { name: 'trash', size: 13 }),
                h('span', null, t('projects.delete')),
              ),
      ),
    ),
    h(
      Panel,
      {
        title: t('projects.docs'),
        count: rows.length,
        actions: docActions,
        hint: inbox ? undefined : t('projects.docsHint'),
      },
      docTable,
      docBatchModals,
      addMore,
    ),
    ...(inbox
      ? []
      : [
    h(
      Panel,
      {
        title: t('projects.settings'),
        open: sectionOpen('settings'),
        onToggle: () => toggleSection('settings'),
      },
      h(
        'div',
        { className: 'cait-formrow' },
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.fieldName')),
          h('input', {
            className: 'cait-input',
            value: fields.name,
            onChange: (event) => setField('name', event.target.value),
          }),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.client')),
          h('input', {
            className: 'cait-input',
            value: fields.client,
            onChange: (event) => setField('client', event.target.value),
          }),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.batch')),
          h('input', {
            className: 'cait-input',
            value: fields.batch,
            onChange: (event) => setField('batch', event.target.value),
            placeholder: t('projects.batchHint'),
          }),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.dueAt')),
          h('input', {
            className: 'cait-input',
            type: 'date',
            value: fields.dueAt,
            onChange: (event) => setField('dueAt', event.target.value),
          }),
        ),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('projects.note')),
        h('textarea', {
          className: 'cait-input',
          rows: 2,
          value: fields.note,
          onChange: (event) => setField('note', event.target.value),
        }),
      ),
    ),
    h(
      Panel,
      {
        title: t('projects.brief'),
        open: sectionOpen('brief'),
        onToggle: () => toggleSection('brief'),
        hint: t('projects.briefHint'),
      },
      h(
        'div',
        { className: 'cait-preset-summary' },
        h(
          'p',
          { className: 'cait-preset-line' },
          briefText(t, brief) || t('preset.empty'),
        ),
        brief?.updatedAt
          ? h(
              'span',
              { className: 'cait-preset-meta' },
              t('preset.meta', {
                source: brief.source === 'ai' ? t('preset.source.ai') : t('preset.source.manual'),
                time: String(brief.updatedAt).replace('T', ' ').slice(0, 16),
              }),
            )
          : null,
        h(
          'button',
          { className: 'cait-btn cait-btn-ghost', onClick: () => onEditPreset(project.id) },
          h(Icon, { name: 'pencil', size: 13 }),
          t('preset.edit'),
        ),
      ),
    ),
    h(
      Panel,
      {
        title: t('ai.consoleShort'),
        count: project.aiOverrides || undefined,
        open: sectionOpen('ai'),
        onToggle: () => toggleSection('ai'),
        hint: t('ai.panelHint'),
        actions: h(
          'button',
          { className: 'cait-btn cait-btn-ghost', onClick: () => onOpenAiConsole(project.id) },
          t('ai.openConsole'),
        ),
      },
      h(
        'p',
        { className: 'cait-hint' },
        project.aiOverrides
          ? t('ai.panelOverrides', { count: project.aiOverrides })
          : t('ai.panelFollow'),
      ),
    ),
    h(
      Panel,
      {
        title: t('projects.resources'),
        open: sectionOpen('resources'),
        onToggle: () => toggleSection('resources'),
      },
      h(
        'div',
        { className: 'cait-formrow' },
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.tm')),
          h(
            'select',
            { className: 'cait-input', value: tmValue, onChange: (event) => chooseTm(event.target.value) },
            h('option', { value: '' }, t('projects.inherit')),
            tmLibraries.map((lib) => h('option', { key: lib.tmId, value: lib.tmId }, lib.name)),
            h('option', { value: '__none__' }, t('projects.none')),
          ),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.glossary')),
          h(
            'select',
            {
              className: 'cait-input',
              value: glossaryValue,
              onChange: (event) => chooseGlossary(event.target.value),
            },
            h('option', { value: '' }, t('projects.inherit')),
            glossaryLibraries.map((lib) =>
              h('option', { key: lib.glossaryId, value: lib.glossaryId }, lib.name),
            ),
            h('option', { value: '__none__' }, t('projects.none')),
          ),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('projects.defaultTm')),
          h(
            'select',
            {
              className: 'cait-input',
              value: effectiveTm.includes(defaultTm) ? defaultTm : '',
              onChange: (event) => chooseDefaultTm(event.target.value),
            },
            h('option', { value: '' }, t('projects.auto')),
            effectiveTm.map((id) => {
              const lib = tmLibraries.find((item) => item.tmId === id)
              return h('option', { key: id, value: id }, lib?.name ?? id)
            }),
          ),
        ),
      ),
    ),
    h(
      Panel,
      {
        title: t('projects.quotePanel'),
        open: sectionOpen('quote'),
        onToggle: () => toggleSection('quote'),
        hint: t('projects.quoteHint'),
      },
      h(
        'div',
        { className: 'cait-quote-summary' },
        h('span', null, `${t('projects.quoteTotal')} ${quoteTotal ?? '—'} ${currency}`.trim()),
        h(
          'button',
          { type: 'button', className: 'cait-btn', onClick: () => onOpenQuote(project, true) },
          t('projects.quoteWhole'),
        ),
        h(
          'button',
          { type: 'button', className: 'cait-btn', onClick: () => onOpenQuote(project) },
          t('projects.quoteByDoc'),
        ),
        h(
          'button',
          { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: () => onOpenQuoteSettings() },
          t('projects.quoteSettings'),
        ),
      ),
    ),
    h(
      Panel,
      {
        title: t('projects.deliveryTime'),
        open: sectionOpen('delivery'),
        onToggle: () => toggleSection('delivery'),
      },
      h(
        'div',
        { className: 'cait-checks' },
        INCLUDE_KEYS.map(([key, label]) =>
          h(
            'label',
            { key, className: 'cait-check' },
            h('input', {
              type: 'checkbox',
              checked: include[key],
              onChange: () => toggleInclude(key),
            }),
            h('span', null, t(label)),
          ),
        ),
      ),
      h('h5', { className: 'cait-panel-sub' }, t('projects.time')),
      h(
        'div',
        { className: 'cait-chips cait-proj-timer' },
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            disabled: Boolean(busy) || project.running,
            onClick: () => onStart(),
          },
          h(Icon, { name: 'play', size: 12 }),
          h('span', null, t('projects.start')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            disabled: Boolean(busy) || !project.running,
            onClick: () => onStop(),
          },
          h(Icon, { name: 'check', size: 12 }),
          h('span', null, t('projects.stop')),
        ),
        h('span', { className: 'cait-hint' }, project.running ? t('projects.running') : ''),
      ),
      h(
        'div',
        { className: 'cait-formrow' },
        h('input', {
          className: 'cait-input',
          style: { width: '80px' },
          value: minutes,
          onChange: (event) => editMinutes(event.target.value),
        }),
        h('input', {
          className: 'cait-input',
          placeholder: t('projects.timeNote'),
          value: timeNote,
          onChange: (event) => editTimeNote(event.target.value),
        }),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            disabled: Boolean(busy),
            onClick: async () => {
              const ok = await onAddTime(Number(minutes), timeNote)
              if (ok) {
                setTimeNote('')
                pushDraft({ ...base(), timeNote: '' }, false)
              }
            },
          },
          t('projects.addTime'),
        ),
      ),
      (project.time?.entries ?? []).length
        ? h(
            'ul',
            { className: 'cait-time-list' },
            project.time.entries.map((entry) =>
              h(
                'li',
                { key: entry.id },
                h(
                  'span',
                  null,
                  `${entry.at.slice(0, 10)} · ${entry.minutes} ${t('projects.minutesUnit')}${entry.note ? ` · ${entry.note}` : ''}`,
                ),
                h(
                  'button',
                  { type: 'button', className: 'cait-linkbtn', title: t('projects.deleteTime'), onClick: () => onDeleteTime(entry.id) },
                  h(Icon, { name: 'trash', size: 12 }),
                ),
              ),
            ),
          )
        : null,
    ),
        ]),
  )
}


/** 1.2.47：表格里显示文档名时去掉末尾扩展名（悬停仍看全名）。 */
// 1.2.53 拍板：名称后面挂一个淡色格式小标签，同名文档另加一个小圆点。
function formatTagOf(doc) {
  const format = String(doc?.format || '')
    .trim()
    .toLowerCase()
  if (!format) return ''
  if (format === 'json-tree') return 'JSON'
  return format.toUpperCase()
}

function duplicatedNames(items) {
  const counts = new Map()
  for (const item of items || []) {
    const name = String(item?.name || '').trim()
    if (!name) continue
    counts.set(name, (counts.get(name) || 0) + 1)
  }
  return counts
}

function stripDocExtension(name) {
  return String(name || '').replace(
    /\.(docx|xlsx|pptx|doc|xls|ppt|epub|html|htm|mhtml|json|xml|txt|md|csv|tmx|srt|vtt|po|rtf|xliff|xlf)$/i,
    '',
  )
}

function AllDocuments({
  t,
  busy,
  documents,
  projects,
  docId,
  onOpenDoc,
  onPickReport,
  onExportDoc,
  onMove,
  onOpenProject,
  onRenameDoc,
  onDeleteDoc,
  onCheckDuplicates,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete,
}) {
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const nameCounts = duplicatedNames(documents ?? [])
  const rows = (documents ?? []).filter((doc) => {
    const code = doc.status?.code ?? ''
    if (filter && code !== filter) return false
    if (!query.trim()) return true
    const text = `${doc.name} ${doc.projectName ?? ''}`.toLowerCase()
    return text.includes(query.trim().toLowerCase())
  })
  const [picked, setPicked] = useState(() => new Set())
  const [batchPick, setBatchPick] = useState(null)
  // 换筛选或换关键词都清空选择（1.2.55）。
  useEffect(() => {
    setPicked(new Set())
  }, [filter, query])
  const pickedIds = rows.filter((doc) => picked.has(doc.id)).map((doc) => doc.id)
  const togglePick = (id, on) => {
    setPicked((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }
  const allVisiblePicked = rows.length > 0 && rows.every((doc) => picked.has(doc.id))
  const batchBar = pickedIds.length
    ? h(
        'div',
        { className: 'cait-batchbar' },
        h('span', { className: 'cait-batchcount' }, t('projects.batchCount', { count: pickedIds.length })),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => onBatchMove({ documentIds: pickedIds }),
          },
          h(Icon, { name: 'folder', size: 12 }),
          h('span', null, t('projects.batchMove')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'report' }),
          },
          h(Icon, { name: 'file', size: 12 }),
          h('span', null, t('projects.batchReport')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'export' }),
          },
          h(Icon, { name: 'download', size: 12 }),
          h('span', null, t('projects.batchExport')),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn is-mini is-danger',
            disabled: Boolean(busy),
            onClick: () => setBatchPick({ kind: 'delete' }),
          },
          h(Icon, { name: 'trash', size: 12 }),
          h('span', null, t('projects.batchDelete')),
        ),
        h(
          'button',
          { type: 'button', className: 'cait-minibtn', onClick: () => setPicked(new Set()) },
          t('projects.batchClear'),
        ),
      )
    : null

  const batchModals = batchPick
    ? batchPick.kind === 'delete'
      ? h(BatchDeleteModal, {
          t,
          count: pickedIds.length,
          busy: Boolean(busy),
          onClose: () => setBatchPick(null),
          onConfirm: () => {
            onBatchDelete(pickedIds, '')
            setBatchPick(null)
          },
        })
      : h(BatchFormatModal, {
          t,
          title: batchPick.kind === 'report' ? t('projects.batchReport') : t('projects.batchExport'),
          options: batchPick.kind === 'report' ? REPORT_FORMATS : DOC_EXPORT_FORMATS,
          busy: Boolean(busy),
          onClose: () => setBatchPick(null),
          onConfirm: (format) => {
            if (batchPick.kind === 'report') onBatchReport(pickedIds, format)
            else onBatchExport({ documentIds: pickedIds, formats: [format] })
            setBatchPick(null)
          },
        })
    : null

  return h(
    'div',
    { className: 'cait-proj-alldocs' },
    h(
      'div',
      { className: 'cait-proj-toolbar' },
      h(
        'div',
        { className: 'cait-chips' },
        STATUS_FILTERS.map((code) =>
          h(
            'button',
            {
              key: code || 'all',
              type: 'button',
              className: `cait-chip${filter === code ? ' is-active' : ''}`,
              onClick: () => setFilter(code),
            },
            code ? t(STATUS_LABEL[code]) : t('projects.statusAll'),
          ),
        ),
      ),
      h(
        'div',
        { className: 'cait-proj-search' },
        h(Icon, { name: 'search', size: 13 }),
        h('input', {
          className: 'cait-search-input',
          placeholder: t('projects.search'),
          value: query,
          onChange: (event) => setQuery(event.target.value),
        }),
        query
          ? h(
              'button',
              {
                type: 'button',
                className: 'cait-search-clear',
                'aria-label': t('projects.searchClear'),
                title: t('projects.searchClear'),
                onClick: () => setQuery(''),
              },
              h(Icon, { name: 'close', size: 11 }),
            )
          : null,
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-ghost',
          onClick: onCheckDuplicates,
        },
        t('projects.checkDuplicates'),
      ),
    ),
    batchBar,
    h(
      'div',
      { className: 'cait-proj-tablewrap' },
      h(
        'table',
        { className: 'cait-table cait-proj-table' },
        h(
          'colgroup',
          null,
          h('col', { style: { width: '3%' } }),
          h('col', { style: { width: '4%' } }),
          h('col', { style: { width: '17%' } }),
          h('col', { style: { width: '9%' } }),
          h('col', { style: { width: '8%' } }),
          h('col', { style: { width: '7%' } }),
          h('col', { style: { width: '6%' } }),
          h('col', { style: { width: '6%' } }),
          h('col', { style: { width: '10%' } }),
          h('col', { style: { width: '30%' } }),
        ),
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            h('th', { className: 'cait-proj-pick' },
              h('input', {
                type: 'checkbox',
                checked: allVisiblePicked,
                'aria-label': t('projects.batchCount', { count: rows.length }),
                onChange: (event) => {
                  setPicked(() => {
                    const next = new Set()
                    if (event.target.checked) for (const doc of rows) next.add(doc.id)
                    return next
                  })
                },
              }),
            ),
            h('th', { className: 'cait-proj-seq' }, '#'),
            h('th', null, t('projects.colDocument')),
            h('th', null, t('projects.colProject')),
            h('th', null, t('projects.colStatus')),
            h('th', null, t('projects.colProgress')),
            h('th', null, t('projects.colSegments')),
            h('th', null, t('projects.colWords')),
            h('th', null, t('projects.colUpdated')),
            h('th', null, t('projects.colActions')),

          ),
        ),
        h(
          'tbody',
          null,
          rows.length
            ? rows.map((doc, orderIndex) =>
                h(
                  'tr',
                  {
                    key: doc.id,
                    className: `cait-proj-row${doc.id === docId ? ' is-current' : ''}`,
                    title: t('projects.openDoc'),
                    onClick: () => onOpenDoc(doc.id),
                  },
                  h(
                    'td',
                    { className: 'cait-proj-pick', onClick: (event) => event.stopPropagation() },
                    h('input', {
                      type: 'checkbox',
                      checked: picked.has(doc.id),
                      'aria-label': doc.name,
                      onChange: (event) => togglePick(doc.id, event.target.checked),
                    }),
                  ),
                  h('td', { className: 'cait-proj-seq' }, orderIndex + 1),
                  h(
                    'td',
                    { className: 'cait-proj-namecell' },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'cait-linkbtn cait-proj-docname',
                        title: doc.name,
                        onClick: (event) => {
                          event.stopPropagation()
                          onOpenDoc(doc.id)
                        },
                      },
                      stripDocExtension(doc.name),
                    ),
                    formatTagOf(doc)
                      ? h('span', { className: 'cait-format-tag', title: doc.name }, formatTagOf(doc))
                      : null,
                    (nameCounts.get(String(doc.name || '').trim()) || 0) > 1
                      ? h('span', {
                          className: 'cait-name-dot',
                          title: t('projects.duplicateName'),
                        })
                      : null,
                  ),
                  h(
                    'td',
                    null,
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'cait-linkbtn',
                        title: doc.projectName || t('projects.inboxTag'),
                        onClick: (event) => {
                          event.stopPropagation()
                          onOpenProject(doc.projectId)
                        },
                      },
                      doc.projectName || t('projects.inboxTag'),
                    ),
                  ),
                  h('td', null, statusChip(t, doc)),
                  h('td', null, `${doc.progress?.percent ?? 0}%`),
                  h('td', null, doc.progress?.total ?? 0),
                  h('td', null, doc.words ?? 0),
                  h('td', { className: 'cait-proj-updated' }, formatStamp(doc.updatedAt)),
                  h(
                    'td',
                    null,
                    h(
                      'span',
                      {
                        className: 'cait-proj-rowactions',
                        onClick: (event) => event.stopPropagation(),
                      },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'cait-btn is-mini is-icon',
                          title: t('projects.renameDoc'),
                          'aria-label': t('projects.renameDoc'),
                          disabled: Boolean(busy),
                          onClick: () => onRenameDoc(doc),
                        },
                        h(Icon, { name: 'pencil', size: 13 }),
                      ),
                      h(Menu, {
                        t,
                        label: t('projects.rowMore'),
                        icon: 'chevronDown',
                        compact: true,
                        disabled: Boolean(busy),
                        items: rowMoreItems(t, projects, doc, {
                          busy,
                          onMove,
                          onPickReport,
                          onExportDoc,
                          onDeleteDoc: (target) => onDeleteDoc(target, null),
                        }),
                      }),
                    ),
                  ),
                ),
              )
            : h(
                'tr',
                null,
                h('td', { colSpan: 10 }, h('span', { className: 'cait-hint' }, t('projects.noMatch'))),
              ),
        ),
      ),
    ),
    batchModals,
  )
}

function ProjectsPage({
  t,
  busy,
  saving,
  dirty,
  state,
  settings,
  documents,
  libraries,
  projects,
  includePrefs,
  draft,
  epoch,
  docId,
  tab,
  onTab,
  onSelect,
  onCreate,
  onDraft,
  onInclude,
  onSave,
  onToggleDoc,
  onDelete,
  onStart,
  onStop,
  onAddTime,
  onDeleteTime,
  onExport,
  onOpenDoc,
  onNewDoc,
  onImportDoc,
  onReport,
  onDocReport,
  onExportDoc,
  onFinalizeDoc,
  onQuoteDocuments,
  onDownloadQuote,
  onOpenQuoteSettings,
  onDeleteDocument,
  onCheckDuplicates,
  onMoveDoc,
  onReorderDoc,
  onRefreshAnalysis,
  onEditPreset,
  onOpenAiConsole,
  onRenameDoc,
  onDeleteDoc,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete,
}) {
  const list = state?.list?.projects ?? projects ?? []
  const documentsCount = (documents ?? []).length
  // 报告格式统一在一个小弹窗里选（HTML 便于阅读/打印，CSV 便于核对数字）。
  const [reportPick, setReportPick] = useState(null)
  const chooseReport = (pick, format) => {
    setReportPick(null)
    const chosen = format || pick.format || 'html'
    if (pick.kind === 'project') onReport(pick.projectId, chosen)
    else onDocReport(pick.documentId, chosen)
  }
  // 「所有文档」的报告列直接给格式，项目页的入口先弹选择框。
  const pickReport = (pick) => (pick.format ? chooseReport(pick) : setReportPick(pick))
  // 定稿：单篇、只生成目标译文；客户/批次默认取文档现值，可临时覆盖。
  const [finalizePick, setFinalizePick] = useState(null)
  const [quotePick, setQuotePick] = useState(null)
  const [deletePick, setDeletePick] = useState(null)
  return h(
    'div',
    { className: 'cait-projpage' },
    h(
      'div',
      { className: 'cait-proj-head' },
      h(
        'div',
        { className: 'cait-libtabs' },
        h(
          'button',
          {
            type: 'button',
            className: `cait-libtabs-item${tab === 'projects' ? ' active' : ''}`,
            onClick: () => onTab('projects'),
          },
          t('projects.tabProjects'),
          h('span', { className: 'cait-libtabs-count' }, list.length),
        ),
        h(
          'button',
          {
            type: 'button',
            className: `cait-libtabs-item${tab === 'docs' ? ' active' : ''}`,
            onClick: () => onTab('docs'),
          },
          t('projects.tabDocs'),
          h('span', { className: 'cait-libtabs-count' }, documentsCount),
        ),
      ),
      h('span', { className: 'cait-libhint' }, t('projects.hint')),
    ),
    tab === 'docs'
      ? h(AllDocuments, {
          t,
          busy,
          documents,
          projects: list,
          docId,
          onOpenDoc,
          onPickReport: pickReport,
          onExportDoc,
          onOpenProject: onSelect,
          onMove: onMoveDoc,
          onRenameDoc,
          onDeleteDoc: (doc) => setDeletePick({ doc, project: null }),
          onCheckDuplicates,
          onBatchMove,
          onBatchExport,
          onBatchReport,
          onBatchDelete,
        })
      : h(
          'div',
          { className: 'cait-proj-body' },
          h(ProjectList, {
            t,
            busy,
            state,
            settings,
            projects: list,
            onSelect,
            onCreate,
          }),
          h(ProjectDetail, {
            t,
            busy,
            saving,
            dirty,
            state,
            documents,
            libraries,
            includePrefs,
            draft,
            epoch,
            docId,
            onDraft,
            onInclude,
            onSave,
            onToggleDoc,
            onDelete,
            onStart,
            onStop,
            onAddTime,
            onDeleteTime,
            onExport,
            onExportDoc,
            onOpenDoc,
            onRenameDoc,
            onNewDoc,
            onImportDoc,
            onReorderDoc,
            projects: list,
            onMoveDoc,
            onDocReport,
            onPickReport: pickReport,
            onFinalizeDoc: (doc, projectRef) => setFinalizePick({ doc, project: projectRef }),
            onDeleteDoc: (doc, projectRef) => setDeletePick({ doc, project: projectRef }),
            onBatchMove,
            onBatchExport,
            onBatchReport,
            onBatchDelete,
            onOpenQuote: (projectRef, whole = false) => setQuotePick({ project: projectRef, whole }),
            onOpenQuoteSettings,
            onRefreshAnalysis,
            onEditPreset,
            onOpenAiConsole,
          }),
        ),
    reportPick
      ? h(ReportPick, { t, busy, pick: reportPick, onPick: chooseReport, onClose: () => setReportPick(null) })
      : null,
    quotePick
      ? h(QuoteModal, {
          t,
          busy,
          whole: Boolean(quotePick.whole),
          projectName: quotePick.project?.name ?? '',
          documents: (documents || []).filter(
            (doc) =>
              String(doc.projectId || doc.project || '') === String(quotePick.project?.id ?? ''),
          ),
          onClose: () => setQuotePick(null),
          onQuote: onQuoteDocuments,
          onDownload: onDownloadQuote,
        })
      : null,
    deletePick
      ? h(DocDeleteModal, {
          t,
          busy,
          doc: deletePick.doc,
          project: deletePick.project,
          onClose: () => setDeletePick(null),
          onChoose: (mode) => {
            // 行对象没有 projectId，把当前项目传下去，删除后才能重拉详情（1.2.51）。
            onDeleteDocument(deletePick.doc, mode, deletePick.project?.id || '')
            setDeletePick(null)
          },
        })
      : null,
    finalizePick
      ? h(FinalizeModal, {
          t,
          busy,
          doc: finalizePick.doc,
          project: finalizePick.project,
          onClose: () => setFinalizePick(null),
          onSubmit: (payload) => {
            onFinalizeDoc({ documentId: finalizePick.doc.id, ...payload })
            setFinalizePick(null)
          },
        })
      : null,
  )
}

/** 报告格式选择：HTML 便于阅读/打印，CSV 便于核对数字。 */
/**
 * 定稿：单篇、只生成目标译文。格式跟随原文，双语对照只在有导出器的格式上可选；
 * 客户/批次默认取文档现值，留空只影响这一篇（报价回退到项目默认）。
 */
/**
 * 按文档报价：勾选若干篇，后端按同样的 TM 口径逐篇小计再合并（minimum 只算一次）。
 * 导出在前端拼 CSV/TXT，避免再为报价单独造一个导出器。
 */
function QuoteModal({ t, busy, documents, onClose, onQuote, onDownload, projectName = '', whole = false }) {
  const list = Array.isArray(documents) ? documents : []
  const [picked, setPicked] = useState(() =>
    whole ? list.map((doc) => doc.id).filter(Boolean) : [],
  )
  const [result, setResult] = useState(null)
  const toggle = (id) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  const calcWith = async (ids) => {
    if (!ids.length) return
    const data = await onQuote(ids)
    if (data) setResult(data)
  }
  const calc = () => calcWith(picked)
  const csv = () => {
    if (!result) return
    // 1.2.42：表头改成中文并带 BOM，Excel 直接双击打开不会乱码；末行用「合计」。
    const quoted = (value) => {
      const text = String(value ?? '')
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const rows = [[t('projects.colDocument'), t('projects.quoteWords'), t('projects.quoteChars'), t('projects.quoteTotal')]]
    result.documents.forEach((row) =>
      rows.push([row.title || row.documentId, row.totalWords, row.totalCharacters, row.subtotal]),
    )
    rows.push([t('projects.quoteTotal'), result.totalWords, result.totalCharacters, result.total])
    const pickedNames = picked
      .map((id) => list.find((doc) => doc.id === id)?.name)
      .filter(Boolean)
    const base =
      picked.length === list.length && projectName
        ? projectName
        : pickedNames.length > 1
          ? `${pickedNames[0]}等${pickedNames.length}篇`
          : pickedNames[0] || projectName || 'quote'
    const safe = String(base).replace(/[\\/:*?"<>|]/g, '_')
    onDownload(
      `${safe}-报价单.csv`,
      `\uFEFF${rows.map((row) => row.map(quoted).join(',')).join('\r\n')}`,
      'text/csv',
    )
  }
  return h(
    Modal,
    { title: t('projects.quotePanel'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint' }, t('projects.quoteHint')),
    h('p', { className: 'cait-mt-hint' }, t('projects.quoteSelect')),
    h(
      "div",
      { className: 'cait-quote-pick' },
      list.map((doc) =>
        h('label', { key: doc.id, className: 'cait-quote-pickrow' },
          h('input', { type: 'checkbox', checked: picked.includes(doc.id), onChange: () => toggle(doc.id) }),
          h('span', { className: 'cait-quote-pickname' }, doc.name),
          h('span', { className: 'cait-quote-pickwords' }, `${doc.totalWords ?? doc.words ?? ''}`),
        ),
      ),
    ),
    result
      ? h(
          "div",
          { className: 'cait-quote-result' },
          h('div', { className: 'cait-quote-head' }, t('projects.quoteResult')),
          h(
            "div",
            { className: 'cait-quote-rows' },
            result.documents.map((row) =>
              h('div', { key: row.documentId, className: 'cait-quote-row' },
                h('span', { className: 'cait-quote-rowname' }, row.title || row.documentId),
                h('span', { className: 'cait-quote-rowcount' }, `${t('projects.quoteWords')} ${row.totalWords} · ${t('projects.quoteChars')} ${row.totalCharacters}`),
                h('span', { className: 'cait-quote-rowsub' }, `${row.subtotal} ${result.currency ?? ''}`),
              ),
            ),
          ),
          h('div', { className: 'cait-quote-total' }, `${t('projects.quoteTotal')} ${result.total} ${result.currency ?? ''}`),
          h(
            "div",
            { className: 'cait-modal-actions' },
            h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: csv }, `${t('nav.export')} CSV`),
          ),
        )
      : null,
    h(
      "div",
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        "button",
        {
          type: 'button',
          className: 'cait-btn cait-btn-ghost',
          disabled: busy || !list.length,
          onClick: () => {
            const ids = list.map((doc) => doc.id).filter(Boolean)
            setPicked(ids)
            calcWith(ids)
          },
        },
        t('projects.quoteWhole'),
      ),
      h(
        "button",
        { type: 'button', className: 'cait-btn cait-btn-primary', disabled: busy || !picked.length, onClick: calc },
        t('projects.quoteCalc'),
      ),
    ),
  )
}

/**
 * 报价参数：币种、计量单位、单价、最低收费与各匹配档位系数。
 * 1.2.38 把「更多 → 报价」删掉之后，项目视图里就没有任何地方能改单价了，这里补一个入口。
 */
function QuoteSettingsModal({ t, busy, state, onClose, onSave }) {
  const [currency, setCurrency] = useState(String(state?.currency ?? 'CNY'))
  const [unit, setUnit] = useState(String(state?.unit ?? 'per1000words'))
  const [rate, setRate] = useState(String(state?.rate ?? 0))
  const [minimum, setMinimum] = useState(String(state?.minimum ?? 0))
  const [discounts, setDiscounts] = useState(() => ({ ...(state?.discounts ?? {}) }))
  useEffect(() => {
    setCurrency(String(state?.currency ?? 'CNY'))
    setUnit(String(state?.unit ?? 'per1000words'))
    setRate(String(state?.rate ?? 0))
    setMinimum(String(state?.minimum ?? 0))
    setDiscounts({ ...(state?.discounts ?? {}) })
  }, [state])
  const buckets = state?.buckets ?? {}
  const unitOptions = [
    ['per1000words', t('quote.unitWords')],
    ['per1000chars', t('quote.unitChars')],
    ['perword', t('quote.unitPerWord')],
  ]
  const setDiscount = (key, value) =>
    setDiscounts((current) => ({ ...current, [key]: Number(value) || 0 }))
  return h(
    Modal,
    { title: t('projects.quoteSettings'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint' }, t('projects.quoteSettingsHint')),
    h(
      'div',
      { className: 'cait-formgrid' },
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('quote.currency')),
        h('input', {
          className: 'cait-input',
          value: currency,
          onChange: (event) => setCurrency(event.target.value),
        }),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('quote.unit')),
        h(
          'select',
          { className: 'cait-input', value: unit, onChange: (event) => setUnit(event.target.value) },
          unitOptions.map(([value, label]) => h('option', { key: value, value }, label)),
        ),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('quote.rate')),
        h('input', {
          className: 'cait-input',
          type: 'number',
          min: '0',
          step: '0.01',
          value: rate,
          onChange: (event) => setRate(event.target.value),
        }),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('quote.minimum')),
        h('input', {
          className: 'cait-input',
          type: 'number',
          min: '0',
          step: '0.01',
          value: minimum,
          onChange: (event) => setMinimum(event.target.value),
        }),
      ),
    ),
    h(
      'div',
      { className: 'cait-formgrid' },
      Object.keys(buckets).map((key) =>
        h(
          'label',
          { key, className: 'cait-field' },
          h('span', null, `${buckets[key]} · ${t('quote.discount')}`),
          h('input', {
            className: 'cait-input',
            type: 'number',
            min: '0',
            max: '2',
            step: '0.05',
            value: String(discounts[key] ?? ''),
            onChange: (event) => setDiscount(key, event.target.value),
          }),
        ),
      ),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: Boolean(busy),
          onClick: () =>
            onSave({
              currency: currency.trim() || 'CNY',
              unit,
              rate: Number(rate) || 0,
              minimum: Number(minimum) || 0,
              discounts,
            }),
        },
        t('quote.save'),
      ),
    ),
  )
}

function FinalizeModal({ t, busy, doc, project, onClose, onSubmit }) {
  const format = String(doc?.format || 'docx').toLowerCase()
  const entry = finalizeFormats(format)
  const canBilingual = Boolean(entry.bilingual)
  const [bilingual, setBilingual] = useState(false)
  const [client, setClient] = useState(String(doc?.client || project?.client || ''))
  const [batch, setBatch] = useState(String(doc?.batch || project?.batch || ''))
  return h(
    Modal,
    {
      title: `${t('projects.finalize')} · ${doc?.name ?? ''}`,
      onClose,
    },
    h('p', { className: 'cait-mt-hint' }, t('projects.finalizeHint')),
    h(
      "div",
      { className: 'cait-formgrid' },
      h('label', { className: 'cait-field' }, h('span', null, t('projects.format')), h('div', { className: 'cait-input cait-input-static' }, entry.target)),
      h('label', { className: 'cait-field' }, h('span', null, t('projects.client')), h('input', { className: 'cait-input', value: client, onChange: (event) => setClient(event.target.value) })),
      h('label', { className: 'cait-field' }, h('span', null, t('projects.batch')), h('input', { className: 'cait-input', value: batch, onChange: (event) => setBatch(event.target.value) })),
    ),
    h(
      'label',
      { className: 'cait-field cait-field-check' },
      h('input', {
        type: 'checkbox',
        checked: bilingual,
        disabled: !canBilingual,
        onChange: (event) => setBilingual(event.target.checked),
      }),
      h('span', null, canBilingual ? t('projects.finalizeBilingual') : t('projects.finalizeBilingualOff')),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: Boolean(busy),
          onClick: () =>
            onSubmit({
              format: entry.target,
              bilingualFormat: bilingual && canBilingual ? entry.bilingual : '',
              client,
              batch,
            }),
        },
        t('projects.finalizeExport'),
      ),
    ),
  )
}

/** 批量导出/报告：先选格式，再交给 controller 打包成 zip 或合并报表。 */
function BatchFormatModal({ t, title, options, busy, onClose, onConfirm }) {
  const [format, setFormat] = useState(options?.[0]?.[0] ?? '')
  return h(
    Modal,
    { title, onClose },
    h('p', { className: 'cait-hint' }, t('projects.batchFormatHint')),
    h(
      'div',
      { className: 'cait-report-pick' },
      (options ?? []).map(([value, key]) =>
        h(
          'label',
          { key: value, className: 'cait-check' },
          h('input', {
            type: 'radio',
            name: 'batch-format',
            value,
            checked: format === value,
            onChange: () => setFormat(value),
          }),
          h('span', null, t(key)),
        ),
      ),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: Boolean(busy) || !format,
          onClick: () => onConfirm(format),
        },
        title,
      ),
    ),
  )
}

/** 批量删除：一次确认，写清篇数与不可恢复。 */
function BatchDeleteModal({ t, count, busy, onClose, onConfirm }) {
  return h(
    Modal,
    { title: t('projects.batchDeleteTitle'), onClose },
    h('p', { className: 'cait-mt-hint' }, t('projects.batchDeleteHint', { count })),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        { type: 'button', className: 'cait-btn cait-btn-danger', disabled: Boolean(busy), onClick: onConfirm },
        t('projects.deletePermanent'),
      ),
    ),
  )
}

/** 删除文档：项目里可以「移到未分类」或「彻底删除」，所有文档页只给彻底删除。 */
function DocDeleteModal({ t, busy, doc, project, onClose, onChoose }) {
  return h(
    Modal,
    { title: `${t('projects.deleteDoc')} · ${doc?.name ?? ''}`, onClose },
    h('p', { className: 'cait-mt-hint' }, t('projects.deleteDocHint')),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      // 未分类是伪项目，对它说「移到未分类」没有意义（1.2.52）。
      project && !project.inbox
        ? h(
            'button',
            { type: 'button', className: 'cait-btn', disabled: Boolean(busy), onClick: () => onChoose('inbox') },
            t('projects.moveToInbox'),
          )
        : null,
      h(
        'button',
        { type: 'button', className: 'cait-btn cait-btn-danger', disabled: Boolean(busy), onClick: () => onChoose('permanent') },
        t('projects.deletePermanent'),
      ),
    ),
  )
}

function ReportPick({ t, busy, pick, onPick, onClose }) {
  if (!pick) return null
  const name = pick.name ?? ''
  return h(
    Modal,
    { title: t('projects.reportTitle'), onClose },
    h(
      'p',
      { className: 'cait-hint' },
      pick.kind === 'project'
        ? t('projects.reportHintProject', { name })
        : t('projects.reportHintDoc', { name }),
    ),
    h(
      'div',
      { className: 'cait-report-pick' },
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn',
          disabled: Boolean(busy),
          onClick: () => onPick(pick, 'html'),
        },
        h(Icon, { name: 'file', size: 13 }),
        h('span', null, t('projects.reportHtml')),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn',
          disabled: Boolean(busy),
          onClick: () => onPick(pick, 'csv'),
        },
        h(Icon, { name: 'download', size: 13 }),
        h('span', null, t('projects.reportCsv')),
      ),
    ),
  )
}

/** 新建文档后的归属确认：已有项目 / 新建项目 / 未分类。 */
function ProjectPicker({ t, busy, pick, onPick, onClose, onDeleteCreated = null }) {
  // 1.2.56：从编辑器闸门（移动 / 控制台 / 审校 / 重译）进来时不能选未分类，
  // 否则选完还在中转站，原动作照样做不成。
  const [projectId, setProjectId] = useState('')
  const [newName, setNewName] = useState('')
  const [cancelAsk, setCancelAsk] = useState(false)
  const documentId = pick?.documentId ?? ''
  const documentIds = pick?.documentIds ?? []
  useEffect(() => {
    setProjectId('')
    setNewName('')
  }, [documentId, documentIds.join(',')])
  if (!pick) return null
  const projects = pick.projects ?? []
  const many = documentIds.length > 1
  // 1.2.58：只有「这次流程刚创建的文档」才在取消时问一句要不要删除。
  const created = Array.isArray(pick.created) ? pick.created.filter(Boolean) : []
  // 1.2.45：语言对在项目创建时锁死，把不同方向的文档加进去会被服务端拒绝。
  // 这里提前把「进不去」的项目标灰，用户不用先撞一次错误提示。
  const wanted = Array.isArray(pick.languages) ? pick.languages.filter(Boolean) : []
  // 1.2.58：服务端按语言族放行（en/en-GB/en-US 同族），客户端不能再用整串相等提前置灰。
  const allows = (project) =>
    !wanted.length ||
    !project.sourceLang ||
    !project.targetLang ||
    wanted.every((pair) => {
      const [source, target] = String(pair).split('>')
      return (
        sameLanguageFamily(source, project.sourceLang) &&
        normalizeLanguage(target) === normalizeLanguage(project.targetLang)
      )
    })
  const dialog = h(
    Modal,
    { title: t('projects.assignTitle'), onClose },
    h(
      'p',
      { className: 'cait-hint' },
      pick.inbox === false
        ? t('projects.moveGateHint')
        : many
          ? t('projects.pickMany', { count: documentIds.length })
          : t('projects.assignHint', { name: pick.name ?? '' }),
    ),
    h(
      'ul',
      { className: 'cait-proj-picklist' },
      pick.inbox === false
        ? null
        : h(
            'li',
            null,
            h(
              'label',
              { className: 'cait-check' },
              h('input', {
                type: 'radio',
                name: 'project-pick',
                checked: projectId === '',
                onChange: () => setProjectId(''),
              }),
              h('span', null, t('projects.assignInbox')),
            ),
          ),
      projects
        .filter((project) => !project.inbox)
        .map((project) =>
          h(
            'li',
            { key: project.id },
            h(
              'label',
              { className: allows(project) ? 'cait-check' : 'cait-check is-disabled' },
              h('input', {
                type: 'radio',
                name: 'project-pick',
                checked: projectId === project.id,
                disabled: !allows(project),
                onChange: () => setProjectId(project.id),
              }),
              h(
                'span',
                null,
                project.name + ' · ' + project.documents + ' ' + t('projects.docsUnit'),
                project.sourceLang && project.targetLang
                  ? h('em', { className: 'cait-pick-pair' }, ' · ' + project.sourceLang + ' → ' + project.targetLang)
                  : null,
                allows(project)
                  ? null
                  : h('em', { className: 'cait-pick-pair is-warn' }, ' · ' + t('projects.langMismatchPick')),
              ),
            ),
          ),
        ),
    ),
    h(
      'label',
      { className: 'cait-field' },
      h('span', null, t('projects.assignNew')),
      h('input', {
        className: 'cait-input',
        placeholder: t('projects.newPlaceholder'),
        value: newName,
        onChange: (event) => setNewName(event.target.value),
      }),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'button',
        { type: 'button', className: 'cait-btn', onClick: created.length ? () => setCancelAsk(true) : onClose },
        t('panel.cancel'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: Boolean(busy),
          onClick: () => onPick({ projectId, newName }),
        },
        busy ? h(Spinner, { size: 13 }) : h(Icon, { name: 'check', size: 13 }),
        h('span', null, t('projects.assign')),
      ),
    ),
  )
  // 点「取消」时再问一次：留下、删掉这次新建的、还是回去继续选（1.2.58）。
  return h(
    Fragment,
    null,
    dialog,
    cancelAsk
      ? h(
          'div',
          {
            className: 'cait-overlay is-nested',
            onMouseDown: (event) => {
              if (event.target === event.currentTarget) setCancelAsk(false)
            },
          },
          h(
            'div',
            { className: 'cait-modal' },
            h('div', { className: 'cait-modal-head' }, h('h3', null, t('projects.leaveTitle'))),
            h(
              'div',
              { className: 'cait-modal-body' },
              h('p', { className: 'cait-hint' }, t('projects.leaveHint', { count: created.length })),
              h(
                'div',
                { className: 'cait-modal-actions is-wrap' },
                h(
                  'button',
                  { type: 'button', className: 'cait-btn', onClick: () => setCancelAsk(false) },
                  t('projects.leaveBack'),
                ),
                h('button', { type: 'button', className: 'cait-btn', onClick: onClose }, t('projects.leaveInbox')),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'cait-btn is-danger',
                    disabled: Boolean(busy),
                    onClick: () => {
                      onDeleteCreated?.(created)
                      onClose()
                    },
                  },
                  t('projects.leaveDelete', { count: created.length }),
                ),
              ),
            ),
          ),
        )
      : null,
  )
}

/** 未保存设置的拦截框：保存并离开 / 放弃修改 / 取消。 */
function ProjectUnsaved({ t, onChoose }) {
  return h(
    Modal,
    { title: t('projects.unsavedTitle'), onClose: () => onChoose('cancel') },
    h('p', { className: 'cait-hint' }, t('projects.unsavedBody')),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'button',
        { type: 'button', className: 'cait-btn', onClick: () => onChoose('cancel') },
        t('panel.cancel'),
      ),
      h(
        'button',
        { type: 'button', className: 'cait-btn is-danger', onClick: () => onChoose('discard') },
        t('projects.unsavedDiscard'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          onClick: () => onChoose('save'),
        },
        h(Icon, { name: 'save', size: 13 }),
        h('span', null, t('projects.unsavedSave')),
      ),
    ),
  )
}

export { ProjectsPage, ProjectPicker, ProjectUnsaved, QuoteSettingsModal }
