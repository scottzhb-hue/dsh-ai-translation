import { h, useEffect, useRef, useState } from '../react.js'
import { withBrand } from './brand.js'
import { Spinner, Icon, CaitMark, Modal } from './base.js'
import { DocumentSourceForm } from './forms.js'
import { UsageBadge } from './usage.js'

function CaitSidebarIcon({ size = 18, active }) {
  return h(
    'span',
    {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        color: active ? 'var(--dsw-alias-brand-primary)' : 'currentColor',
      },
      'aria-hidden': true,
    },
    h(CaitMark, { size }),
  )
}

function SaveBanner({ t, storage, stale, onRefresh }) {
  const error = storage?.error ? String(storage.error) : ''
  if (!error && !stale) return null
  const message = error
    ? `${t('storage.saveFailed')}${error}${stale ? ` ${t('storage.stale')}` : ''}`
    : t('storage.stale')
  return h(
    'div',
    { className: `cait-savebanner${error ? ' is-error' : ''}`, role: 'alert' },
    h(
      'span',
      { className: 'cait-savebanner-icon' },
      h(Icon, { name: error ? 'alert' : 'refresh', size: 14 }),
    ),
    h('span', { className: 'cait-savebanner-text' }, message),
    h('button', { className: 'cait-btn cait-btn-ghost', onClick: onRefresh }, t('common.refresh')),
  )
}

function DocTabs({ t, documents, activeId, busy, onOpen, onClose, onNew }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const list = documents || []
  const active = list.find((doc) => doc.id === activeId) || list[0]
  const others = list.filter((doc) => doc.id !== active?.id)
  const renderTab = (doc, extra = '') =>
    h(
      'div',
      { key: doc.id, className: `cait-doctab${doc.id === activeId ? ' active' : ''}${extra}` },
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          className: 'cait-doctab-main',
          'aria-selected': doc.id === activeId,
          title: `${doc.name} · ${doc.progress.percent}%`,
          onClick: () => onOpen(doc.id),
        },
        h('span', { className: 'cait-doctab-name' }, doc.name),
        h('span', { className: 'cait-doctab-progress' }, `${doc.progress.percent}%`),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-doctab-close',
          title: t('tabs.close'),
          'aria-label': t('tabs.close'),
          disabled: Boolean(busy),
          onClick: (event) => {
            event.stopPropagation()
            onClose(doc.id)
          },
        },
        h(Icon, { name: 'close', size: 11 }),
      ),
    )
  return h(
    'div',
    { className: 'cait-doctabs', role: 'tablist', 'aria-label': t('tabs.title') },
    active
      ? renderTab(active, others.length ? ' is-current' : '')
      : null,
    others.length
      ? h(
          'div',
          { className: 'cait-doctabs-more', ref: wrapRef },
          h(
            'button',
            {
              type: 'button',
              className: `cait-doctabs-morebtn${open ? ' open' : ''}`,
              'aria-haspopup': 'true',
              'aria-expanded': open,
              title: t('tabs.restTabs', { count: others.length }),
              onClick: () => setOpen(!open),
            },
            h('span', null, t('tabs.restTabs', { count: others.length })),
            h(Icon, { name: 'chevronDown', size: 11 }),
          ),
          open
            ? h(
                'div',
                { className: 'cait-opendocs-menu cait-doctabs-menu', role: 'menu' },
                others.map((doc) =>
                  h(
                    'div',
                    { key: doc.id, className: 'cait-opendocs-row' },
                    h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        className: 'cait-opendocs-main',
                        title: doc.name,
                        onClick: () => {
                          setOpen(false)
                          onOpen(doc.id)
                        },
                      },
                      h('span', { className: 'cait-opendocs-name' }, doc.name),
                      h(
                        'span',
                        { className: 'cait-opendocs-progress' },
                        `${doc.progress?.percent ?? 0}%`,
                      ),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'cait-opendocs-close',
                        title: t('tabs.close'),
                        'aria-label': t('tabs.close'),
                        disabled: Boolean(busy),
                        onClick: (event) => {
                          event.stopPropagation()
                          onClose(doc.id)
                        },
                      },
                      h(Icon, { name: 'close', size: 11 }),
                    ),
                  ),
                ),
              )
            : null,
        )
      : null,
    onNew
      ? h(
          'button',
          {
            type: 'button',
            className: 'cait-doctab-new',
            title: t('tabs.new'),
            'aria-label': t('tabs.new'),
            disabled: Boolean(busy),
            onClick: onNew,
          },
          h(Icon, { name: 'plus', size: 13 }),
          h('span', null, t('tabs.new')),
        )
      : null,
  )
}

// 非文档视图里的常驻入口：文档视图用标签条，其它视图用这个下拉，
// 这样切到项目 / 库 / 对齐 / 首页时也能直接回到已打开的文档。
function OpenDocsMenu({ t, documents, busy, onOpen, onClose }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const list = documents || []
  if (!list.length) return null
  return h(
    'div',
    { className: 'cait-opendocs', ref: wrapRef },
    h(
      'button',
      {
        type: 'button',
        className: `cait-opendocs-btn${open ? ' open' : ''}`,
        'aria-haspopup': 'true',
        'aria-expanded': open,
        title: t('tabs.openList'),
        onClick: () => setOpen(!open),
      },
      h(Icon, { name: 'folder', size: 12 }),
      h('span', { className: 'cait-opendocs-count' }, t('tabs.openCount', { count: list.length })),
      h(Icon, { name: 'chevronDown', size: 11 }),
    ),
    open
      ? h(
          'div',
          { className: 'cait-opendocs-menu', role: 'menu', 'aria-label': t('tabs.openList') },
          h('p', { className: 'cait-opendocs-title' }, t('tabs.openList')),
          list.map((item) =>
            h(
              'div',
              { key: item.id, className: 'cait-opendocs-row' },
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitem',
                  className: 'cait-opendocs-main',
                  title: item.name,
                  onClick: () => {
                    setOpen(false)
                    onOpen(item.id)
                  },
                },
                h('span', { className: 'cait-opendocs-name' }, item.name),
                h(
                  'span',
                  { className: 'cait-opendocs-progress' },
                  `${item.progress?.percent ?? 0}%`,
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'cait-opendocs-close',
                  title: t('tabs.close'),
                  'aria-label': t('tabs.close'),
                  disabled: Boolean(busy),
                  onClick: (event) => {
                    event.stopPropagation()
                    onClose(item.id)
                  },
                },
                h(Icon, { name: 'close', size: 11 }),
              ),
            ),
          ),
        )
      : null,
  )
}

function MoreMenu({ t, items, disabled = false, title }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return h(
    'div',
    { className: 'cait-more', ref: wrapRef },
    h(
      'button',
      {
        type: 'button',
        className: `cait-btn${open ? ' active' : ''}`,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        disabled,
        title: title || t('nav.more'),
        onClick: () => setOpen((value) => !value),
      },
      h('span', { className: 'cait-btn-label' }, t('nav.more')),
      h('span', { className: 'cait-more-caret' }, h(Icon, { name: 'arrowRight', size: 12 })),
    ),
    open
      ? h(
          'div',
          { className: 'cait-more-menu', role: 'menu' },
          items.map((item) =>
            h(
              'button',
              {
                key: item.key,
                type: 'button',
                role: 'menuitem',
                className: 'cait-more-item',
                disabled: Boolean(item.disabled),
                title: item.title,
                onClick: () => {
                  setOpen(false)
                  item.onSelect()
                },
              },
              h(Icon, { name: item.icon, size: 14 }),
              h('span', null, item.label),
            ),
          ),
        )
      : null,
  )
}

function RecentDocsModal({ t, documents, busy, onClose, onDelete, onClear }) {
  return h(
    Modal,
    { title: t('doc.cleanTitle'), onClose },
    h('p', { className: 'cait-modal-hint' }, withBrand(t, t('doc.cleanHint'))),
    documents.length
      ? h(
          'div',
          { className: 'cait-recent-list' },
          documents.map((doc) =>
            h(
              'div',
              { key: doc.id, className: 'cait-recent-row' },
              h(
                'div',
                { className: 'cait-recent-meta' },
                h('strong', null, doc.name),
                h(
                  'small',
                  null,
                  `${doc.sourceLang} → ${doc.targetLang} · ${doc.progress.confirmed}/${doc.progress.total}`,
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'cait-iconbtn cait-recent-del',
                  title: t('doc.delete'),
                  'aria-label': t('doc.delete'),
                  disabled: Boolean(busy),
                  onClick: () => onDelete(doc),
                },
                h(Icon, { name: 'trash', size: 12 }),
              ),
            ),
          ),
        )
      : h('p', { className: 'cait-muted cait-tiny' }, t('doc.cleanEmpty')),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'button',
        { className: 'cait-btn cait-btn-ghost', onClick: onClose, disabled: Boolean(busy) },
        t('modal.confirm.cancel'),
      ),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-danger',
          onClick: onClear,
          disabled: Boolean(busy) || !documents.length,
        },
        busy ? h(Spinner) : null,
        t('doc.cleanAll'),
      ),
    ),
  )
}

function Topbar({
  t,
  doc,
  data,
  usage,
  onUsage,
  busy,
  onNew,
  onImport,
  onExport,
  onSettings,
  onBack,
  canGoBack,
  onOpenAiConsole,
  onOpenDoc,
  onCloseDoc,
  pre,
  onPreTranslate,
  onOpenDelivery,
  onOpenBatch,
  onOpenQuote,
  onCancelPreTranslate,
  onReplace,
  inboxDoc,
  view,
  onView,
  onHome,
  projectOpen = false,
}) {
  const progress = doc?.progress || { percent: 0, confirmed: 0, total: 0 }
  const documentsView = view === 'documents'
  const projectsView = view === 'projects'
  // 选中某个项目时，「新建 / 导入」由项目详情里的文档卡提供，工具栏不再重复一套。
  const canCreateHere = projectsView && !projectOpen
  const viewTabs = [
    { id: 'projects', label: t('projects.title') },
    { id: 'libraries', label: t('nav.libraries') },
    { id: 'align', label: t('nav.align') },
  ]
  return h(
    'header',
    { className: 'cait-topbar' },
    h(
      'button',
      {
        type: 'button',
        className: `cait-brand${view === 'home' ? ' active' : ''}`,
        title: t('home.open'),
        onClick: () => (onHome ? onHome() : onView('home')),
      },
      h('span', { className: 'cait-logo' }, h(CaitMark, { size: 17 })),
      h(
        'span',
        { className: 'cait-brand-text' },
        h('strong', null, t('app.title')),
        h('span', null, t('app.subtitle')),
      ),
    ),
    h(
      'div',
      { className: 'cait-viewtabs' },
      viewTabs.map((tab) =>
        h(
          'button',
          {
            key: tab.id,
            type: 'button',
            className: `cait-viewtab${view === tab.id ? ' active' : ''}`,
            onClick: () => onView(tab.id),
          },
          tab.label,
        ),
      ),
    ),
    documentsView
      ? h(
          'div',
          { className: 'cait-docbar' },
          h(
            'button',
            {
              type: 'button',
              className: 'cait-doc-back',
              title: t('projects.backToProject'),
              onClick: () => onView('projects'),
            },
            h(Icon, { name: 'folder', size: 12 }),
            h('span', null, doc?.projectName || t('projects.title')),
          ),
          h(DocTabs, {
            t,
            documents: data.openDocuments || data.documents || [],
            activeId: doc?.id,
            busy,
            onOpen: onOpenDoc,
            onClose: onCloseDoc,
          }),
          doc
            ? h(
                'span',
                { className: 'cait-doc-progress' },
                `${progress.confirmed}/${progress.total} · ${progress.percent}%`,
              )
            : null,
        )
      : h(
          'div',
          { className: 'cait-docbar' },
          h(OpenDocsMenu, {
            t,
            documents: data?.openDocuments || data?.documents || [],
            busy,
            onOpen: onOpenDoc,
            onClose: onCloseDoc,
          }),
        ),
    h(
      'div',
      { className: 'cait-actions' },
      documentsView
        ? h(
            'button',
            {
              className: 'cait-btn',
              onClick: onOpenAiConsole,
              disabled: Boolean(busy) || !doc || inboxDoc,
              title: inboxDoc ? t('ai.inboxLocked') : `${t('ai.consoleTitle')} (Ctrl+Shift+A)`,
              'aria-keyshortcuts': 'Control+Shift+A',
            },
            h(Icon, { name: 'sliders', size: 14 }),
            h('span', { className: 'cait-btn-label' }, t('ai.consoleShort')),
          )
        : null,
      h(UsageBadge, { t, usage, onOpen: onUsage, disabled: !usage }),
      documentsView && pre && pre.running
        ? h(
            'span',
            { className: 'cait-pre-status', title: t('pretranslate.running') },
            h(Spinner),
            h('span', null, `${t('pretranslate.running')} ${pre.done}/${pre.total}`),
            h(
              'button',
              {
                type: 'button',
                className: 'cait-iconbtn',
                title: t('pretranslate.cancel'),
                'aria-label': t('pretranslate.cancel'),
                onClick: onCancelPreTranslate,
              },
              h(Icon, { name: 'close', size: 13 }),
            ),
          )
        : null,
      canCreateHere
        ? h(
            'button',
            { className: 'cait-btn', onClick: onNew, disabled: Boolean(busy), title: t('nav.new') },
            h(Icon, { name: 'plus', size: 14 }),
            h('span', { className: 'cait-btn-label' }, t('nav.new')),
          )
        : null,
      canCreateHere
        ? h(
            'button',
            {
              className: 'cait-btn',
              onClick: onImport,
              disabled: Boolean(busy),
              title: t('nav.import'),
            },
            h(Icon, { name: 'download', size: 14 }),
            h('span', { className: 'cait-btn-label' }, t('nav.import')),
          )
        : null,
      canGoBack
        ? h(
            'button',
            {
              type: 'button',
              className: 'cait-btn cait-btn-ghost cait-back',
              onClick: onBack,
              title: t('nav.backHint'),
              'aria-label': t('nav.backHint'),
            },
            h(Icon, { name: 'arrowLeft', size: 14 }),
            h('span', { className: 'cait-btn-label' }, t('nav.back')),
          )
        : null,
      h(
        'button',
        {
          className: 'cait-iconbtn',
          onClick: onSettings,
          disabled: Boolean(busy),
          title: t('nav.settings'),
        },
        h(Icon, { name: 'settings', size: 15 }),
      ),
    ),
  )
}

function EmptyState({ t, settings, busy, onCreate, onDemo, onBackToProject, onOpenDocs }) {
  return h(
    'div',
    { className: 'cait-empty' },
    h(
      'div',
      { className: 'cait-empty-inner' },
      h(
        'div',
        { className: 'cait-empty-nav' },
        h(
          'button',
          { className: 'cait-btn', onClick: onBackToProject, disabled: Boolean(busy) },
          h(Icon, { name: 'folder', size: 13 }),
          t('empty.backToProject'),
        ),
        h(
          'button',
          { className: 'cait-btn', onClick: onOpenDocs, disabled: Boolean(busy) },
          h(Icon, { name: 'file', size: 13 }),
          t('empty.openDocs'),
        ),
      ),
      h('span', { className: 'cait-kicker' }, `${t('app.title')} · CAT WORKBENCH`),
      h('h1', null, t('empty.title')),
      h('p', { className: 'cait-lede' }, withBrand(t, t('empty.desc'))),
      h(
        'div',
        { className: 'cait-features' },
        h(
          'div',
          { className: 'cait-feature' },
          h('strong', null, h(Icon, { name: 'database', size: 12 }), t('empty.features.tm')),
          h('span', null, t('empty.features.tmDesc')),
        ),
        h(
          'div',
          { className: 'cait-feature' },
          h('strong', null, h(Icon, { name: 'book', size: 12 }), t('empty.features.glossary')),
          h('span', null, t('empty.features.glossaryDesc')),
        ),
        h(
          'div',
          { className: 'cait-feature' },
          h('strong', null, h(Icon, { name: 'sparkles', size: 12 }), t('empty.features.mt')),
          h('span', null, t('empty.features.mtDesc')),
        ),
      ),
      h(DocumentSourceForm, {
        t,
        settings,
        busy,
        submitLabel: t('empty.create'),
        onSubmit: onCreate,
      }),
      h(
        'div',
        { className: 'cait-demo-row' },
        h('span', null, t('empty.demoHint')),
        h(
          'button',
          { className: 'cait-linkbtn', onClick: onDemo, disabled: Boolean(busy) },
          t('empty.demo'),
        ),
      ),
    ),
  )
}

export {
  CaitSidebarIcon,
  SaveBanner,
  DocTabs,
  OpenDocsMenu,
  RecentDocsModal,
  Topbar,
  EmptyState,
}
