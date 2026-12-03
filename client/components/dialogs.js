import { h, Fragment, useState, useEffect, useRef } from '../react.js'
import { withBrand } from './brand.js'
import { LANGUAGES, DEFAULT_FUZZY_THRESHOLD, fuzzyPercent } from '../helpers.js'
import { UI_LANGS } from '../locales.js'
import { Spinner, Icon, Modal } from './base.js'
import { LocalMtFields } from './workflow.js'
import { LanguageField } from './language-field.js'

function ExportModal({ t, busy, onClose, onExport, onImportReview, qa }) {
  const issues = qa?.issueCount || 0
  const items = [
    ['bilingual-md', t('modal.export.bilingualMd'), t('modal.export.bilingual'), 'file'],
    ['bilingual-csv', t('modal.export.bilingualCsv'), t('modal.export.bilingual'), 'file'],
    ['tmx', t('modal.export.tmx'), t('modal.export.bilingual'), 'database'],
    ['target-txt', t('modal.export.targetTxt'), t('modal.export.target'), 'download'],
    ['target-md', t('modal.export.targetMd'), t('modal.export.target'), 'download'],
    ['docx', t('modal.export.docx'), t('modal.export.docxGroup'), 'file'],
    ['bilingual-docx', t('modal.export.bilingualDocx'), t('modal.export.bilingual'), 'file'],
    ['bilingual-xlsx', t('modal.export.bilingualXlsx'), t('modal.export.bilingual'), 'file'],
    ['epub', t('modal.export.epub'), t('modal.export.epubGroup'), 'file'],
    ['srt', t('modal.export.srt'), t('modal.export.subtitleGroup'), 'file'],
    ['vtt', t('modal.export.vtt'), t('modal.export.subtitleGroup'), 'file'],
    ['po', t('modal.export.po'), t('modal.export.localizationGroup'), 'file'],
    ['apple-strings', t('modal.export.appleStrings'), t('modal.export.localizationGroup'), 'file'],
    [
      'apple-stringsdict',
      t('modal.export.appleStringsdict'),
      t('modal.export.localizationGroup'),
      'file',
    ],
    ['android', t('modal.export.android'), t('modal.export.localizationGroup'), 'file'],
    ['resx', t('modal.export.resx'), t('modal.export.localizationGroup'), 'file'],
    ['arb', t('modal.export.arb'), t('modal.export.localizationGroup'), 'file'],
    ['yaml', t('modal.export.yaml'), t('modal.export.localizationGroup'), 'file'],
    ['properties', t('modal.export.properties'), t('modal.export.localizationGroup'), 'file'],
    ['xliff', t('modal.export.xliff'), t('modal.export.localizationGroup'), 'file'],
    ['xliff-review', t('modal.export.xliffReview'), t('modal.export.localizationGroup'), 'file'],
    ['xliff2', t('modal.export.xliff2'), t('modal.export.localizationGroup'), 'file'],
    ['sdlxliff', t('modal.export.sdlxliff'), t('modal.export.localizationGroup'), 'file'],
    ['html', t('modal.export.html'), t('modal.export.webGroup'), 'file'],
    ['json-tree', t('modal.export.jsonTree'), t('modal.export.webGroup'), 'file'],
    ['rtf', t('modal.export.rtf'), t('modal.export.officeGroup'), 'file'],
    ['xlsx', t('modal.export.xlsx'), t('modal.export.officeGroup'), 'file'],
    ['pptx', t('modal.export.pptx'), t('modal.export.officeGroup'), 'file'],
    ['document-json', t('modal.export.json'), t('modal.export.current'), 'save'],
  ]
  return h(
    Modal,
    { title: t('modal.export.title'), onClose, wide: true },
    h('p', { className: 'cait-confirm-text' }, t('modal.export.desc')),
    issues
      ? h(
          'div',
          { className: 'cait-qa-banner' },
          h(Icon, { name: 'alert', size: 12 }),
          h(
            'span',
            null,
            `${t('qa.exportBanner', { count: issues })} `,
            t('qa.counts', {
              placeholder: qa.counts.PLACEHOLDER_MISSING,
              number: qa.counts.NUMBER_MISMATCH,
              term: qa.counts.TERM_NOT_USED,
              empty: qa.counts.EMPTY_TARGET,
            }),
          ),
        )
      : null,
    h(
      'div',
      { className: 'cait-export-grid' },
      items.map(([format, label, group, icon]) =>
        h(
          'button',
          {
            key: format,
            className: 'cait-export-item',
            onClick: () => onExport(format),
            disabled: Boolean(busy),
          },
          h(Icon, { name: icon, size: 15 }),
          h('span', null, h('strong', null, label), h('small', null, group)),
        ),
      ),
    ),
    onImportReview
      ? h(
          'div',
          { className: 'cait-review-import' },
          h('p', { className: 'cait-libnote' }, t('modal.export.reviewImportHint')),
          h(
            'label',
            { className: 'cait-btn' },
            h(Icon, { name: 'upload', size: 13 }),
            t('modal.export.reviewImport'),
            h('input', {
              type: 'file',
              accept: '.xliff,.xlf,application/x-xliff+xml',
              style: { display: 'none' },
              disabled: Boolean(busy),
              onChange: (event) => {
                const file = event.target.files?.[0]
                if (file) onImportReview(file)
                event.target.value = ''
              },
            }),
          ),
        )
      : null,
  )
}

function SettingsModal({
  t,
  settings,
  mtRoutes,
  mtLocal,
  busy,
  onClose,
  onSave,
  onTestMtLocal,
  onOpenAiConsole,
}) {
  const [form, setForm] = useState({
    sourceLang: settings.sourceLang,
    targetLang: settings.targetLang,
    fuzzyThreshold: settings.fuzzyThreshold,
    tmLimit: settings.tmLimit,
    uiLang: settings.uiLang || 'auto',
    preprocess: {
      normalizeWhitespace: settings.preprocess?.normalizeWhitespace !== false,
      stripInvisible: settings.preprocess?.stripInvisible !== false,
      collapseBlankLines: settings.preprocess?.collapseBlankLines !== false,
    },
    mt: {
      provider: settings.mt.provider,
      model: settings.mt.model,
      temperature: settings.mt.temperature,
    },
    startAtHome: settings.startAtHome === true,
    mtMode: mtLocal?.enabled ? 'local' : 'route',
    mtLocal: {
      baseUrl: mtLocal?.baseUrl ?? '',
      model: mtLocal?.model ?? '',
      apiKey: '',
      timeoutMs: String(mtLocal?.timeoutMs ?? 60000),
      clearKey: false,
    },
  })
  const [mtResult, setMtResult] = useState(null)
  const routes = Array.isArray(mtRoutes?.providers) ? mtRoutes.providers : []
  const route = routes.find((item) => item.id === form.mt.provider)
  const models = Array.isArray(route?.models) ? route.models : []
  const routeMissing = form.mt.provider !== 'mock' && !route

  // modlens mints vision wrapper routes that list the upstream text models but
  // bridge every call through image handling; label them so a text project does
  // not pick one by mistake.
  const routeLabel = (item, separator) => {
    const sep = separator || ' · '
    const base = `${item.name} (${item.id})`
    if (item.hasModels === false) return `${base}${sep}${t('modal.settings.noModels')}`
    if (item.wrapper) return `${base}${sep}${t('modal.settings.wrapperRoute')}`
    return base
  }

  const setMt = (patch) => setForm((current) => ({ ...current, mt: { ...current.mt, ...patch } }))
  const setPre = (patch) =>
    setForm((current) => ({ ...current, preprocess: { ...current.preprocess, ...patch } }))
  const selectProvider = (provider) => {
    const nextRoute = routes.find((item) => item.id === provider)
    setForm((current) => ({
      ...current,
      mt: {
        ...current.mt,
        provider,
        model: provider === 'mock' ? 'cait-mock' : nextRoute?.models?.[0]?.id || '',
      },
    }))
  }

  const submit = (event) => {
    event.preventDefault()
    const patch = {
      sourceLang: form.sourceLang,
      targetLang: form.targetLang,
      fuzzyThreshold: Number(form.fuzzyThreshold),
      tmLimit: Number(form.tmLimit),
      uiLang: form.uiLang,
      preprocess: {
        normalizeWhitespace: Boolean(form.preprocess.normalizeWhitespace),
        stripInvisible: Boolean(form.preprocess.stripInvisible),
        collapseBlankLines: Boolean(form.preprocess.collapseBlankLines),
      },
      mt: {
        provider: form.mt.provider,
        model: form.mt.model,
        temperature: Number(form.mt.temperature),
      },
      startAtHome: Boolean(form.startAtHome),
      mtLocal:
        form.mtMode === 'local'
          ? {
              enabled: true,
              baseUrl: String(form.mtLocal.baseUrl ?? '').trim(),
              model: String(form.mtLocal.model ?? '').trim(),
              timeoutMs: Number(form.mtLocal.timeoutMs) || 60000,
              ...(form.mtLocal.clearKey
                ? { apiKey: '' }
                : String(form.mtLocal.apiKey ?? '').trim()
                  ? { apiKey: String(form.mtLocal.apiKey).trim() }
                  : {}),
            }
          : { enabled: false },
    }
    onSave(patch)
  }

  return h(
    Modal,
    { title: t('modal.settings.title'), onClose, wide: true },
    h(
      'form',
      { onSubmit: submit },
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.ui')),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('modal.settings.uiLanguage')),
          h(
            'select',
            {
              className: 'cait-input',
              value: form.uiLang,
              onChange: (event) => setForm({ ...form, uiLang: event.target.value }),
            },
            UI_LANGS.map(([code, label]) =>
              h('option', { key: code, value: code }, label || t('modal.settings.uiAuto')),
            ),
          ),
        ),
        h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, withBrand(t, t('modal.settings.uiHint'))),
        h(
          'label',
          { className: 'cait-check' },
          h('input', {
            type: 'checkbox',
            checked: Boolean(form.startAtHome),
            onChange: (event) => setForm({ ...form, startAtHome: event.target.checked }),
          }),
          h('span', null, t('modal.settings.startAtHome')),
        ),
        h('p', { className: 'cait-mt-hint' }, t('modal.settings.startAtHomeHint')),
      ),
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.languages')),
        h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('modal.settings.languagesHint')),
        h(
          'div',
          { className: 'cait-grid2' },
          h(
            'label',
            { className: 'cait-field' },
            h('span', null, t('modal.new.sourceLang')),
            h(
              'select',
              {
                className: 'cait-input',
                value: form.sourceLang,
                onChange: (event) => setForm({ ...form, sourceLang: event.target.value }),
              },
              LANGUAGES.map(([code, label]) =>
                h('option', { key: code, value: code }, `${label} (${code})`),
              ),
            ),
          ),
          h(
            'label',
            { className: 'cait-field' },
            h('span', null, t('modal.new.targetLang')),
            h(
              'select',
              {
                className: 'cait-input',
                value: form.targetLang,
                onChange: (event) => setForm({ ...form, targetLang: event.target.value }),
              },
              LANGUAGES.map(([code, label]) =>
                h('option', { key: code, value: code }, `${label} (${code})`),
              ),
            ),
          ),
        ),
      ),
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.preprocess')),
        h(
          'p',
          { className: 'cait-mt-hint', style: { marginTop: 0 } },
          t('modal.settings.preprocessHint'),
        ),
        ['normalizeWhitespace', 'stripInvisible', 'collapseBlankLines'].map((key) =>
          h(
            'label',
            { key, className: 'cait-checkline' },
            h('input', {
              type: 'checkbox',
              checked: Boolean(form.preprocess[key]),
              onChange: (event) => setPre({ [key]: event.target.checked }),
            }),
            t(`modal.settings.pre.${key}`),
          ),
        ),
      ),
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.tm')),
        h(
          'div',
          { className: 'cait-field' },
          h(
            'div',
            { className: 'cait-fieldhead' },
            h('span', null, `${t('modal.settings.fuzzy')} · ${fuzzyPercent(form.fuzzyThreshold)}%`),
            // Offered only while the slider is away from the default, so the
            // control never takes space in the usual case.
            fuzzyPercent(form.fuzzyThreshold) === fuzzyPercent(DEFAULT_FUZZY_THRESHOLD)
              ? null
              : h(
                  'button',
                  {
                    className: 'cait-linkbtn cait-fieldreset',
                    type: 'button',
                    onClick: () => setForm({ ...form, fuzzyThreshold: DEFAULT_FUZZY_THRESHOLD }),
                  },
                  t('modal.settings.resetDefault'),
                ),
          ),
          h('input', {
            className: 'cait-range',
            type: 'range',
            min: 0.3,
            max: 1,
            step: 0.05,
            value: form.fuzzyThreshold,
            onChange: (event) => setForm({ ...form, fuzzyThreshold: event.target.value }),
          }),
          h('p', { className: 'cait-fieldhint' }, t('modal.settings.fuzzyHint')),
        ),
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('modal.settings.limit')),
          h('input', {
            className: 'cait-input',
            type: 'number',
            min: 1,
            max: 20,
            value: form.tmLimit,
            onChange: (event) => setForm({ ...form, tmLimit: event.target.value }),
          }),
        ),
      ),
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.mt')),
        h(
          'div',
          { className: 'cait-segmented', style: { marginBottom: '7px' } },
          h(
            'button',
            {
              type: 'button',
              className: form.mtMode === 'route' ? 'active' : '',
              onClick: () => setForm((current) => ({ ...current, mtMode: 'route' })),
            },
            t('modal.settings.mtModeRoute'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: form.mtMode === 'local' ? 'active' : '',
              onClick: () => setForm((current) => ({ ...current, mtMode: 'local' })),
            },
            t('modal.settings.mtModeLocal'),
          ),
        ),
        h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('modal.settings.mtModeHint')),
        form.mtMode === 'local'
          ? h(
              'div',
              null,
              h(LocalMtFields, {
                t,
                busy: Boolean(busy),
                value: form.mtLocal,
                onChange: (patch) =>
                  setForm((current) => ({ ...current, mtLocal: { ...current.mtLocal, ...patch } })),
                onTest: async () => {
                  if (!onTestMtLocal) return null
                  const payload = {
                    enabled: true,
                    baseUrl: String(form.mtLocal.baseUrl ?? '').trim(),
                    model: String(form.mtLocal.model ?? '').trim(),
                    timeoutMs: Number(form.mtLocal.timeoutMs) || 60000,
                    ...(form.mtLocal.clearKey
                      ? { apiKey: '' }
                      : String(form.mtLocal.apiKey ?? '').trim()
                        ? { apiKey: String(form.mtLocal.apiKey).trim() }
                        : {}),
                  }
                  const next = await onTestMtLocal(payload)
                  setMtResult(next)
                  return next
                },
                result: mtResult,
                hasKey: Boolean(mtLocal?.hasKey) && !form.mtLocal.clearKey,
              }),
                    )
          : h(
              'div',
              null,
              h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('modal.settings.provider')),
          h(
            'select',
            {
              className: 'cait-input',
              value: form.mt.provider,
              onChange: (event) => selectProvider(event.target.value),
            },
            h('option', { value: 'mock' }, t('mt.mock')),
            routes.map((item) =>
              h(
                'option',
                { key: item.id, value: item.id, disabled: item.hasModels === false },
                routeLabel(item),
              ),
            ),
            routeMissing
              ? h('option', { value: form.mt.provider }, t('modal.settings.routeMissing'))
              : null,
          ),
        ),
        h(
          'p',
          { className: 'cait-mt-hint', style: { marginTop: 0 } },
          withBrand(t, t('modal.settings.routeHint')),
        ),
        routes.length === 0 || mtRoutes?.fallback
          ? h('p', { className: 'cait-mt-hint' }, mtRoutes?.message || t('modal.settings.noRoutes'))
          : null,
        form.mt.provider === 'mock'
          ? h(
              'p',
              { className: 'cait-mt-hint', style: { marginTop: 0, marginBottom: 9 } },
              t('modal.settings.mockHint'),
            )
          : h(
              'div',
              { className: 'cait-settings-sub' },
              h(
                'label',
                { className: 'cait-field' },
                h('span', null, t('modal.settings.model')),
                models.length
                  ? h(
                      'select',
                      {
                        className: 'cait-input',
                        value: form.mt.model,
                        onChange: (event) => setMt({ model: event.target.value }),
                      },
                      models.map((model) =>
                        h(
                          'option',
                          { key: model.id, value: model.id },
                          `${model.name} (${model.id})`,
                        ),
                      ),
                    )
                  : h('input', {
                      className: 'cait-input',
                      value: form.mt.model,
                      readOnly: true,
                      placeholder: t('modal.settings.noModels'),
                    }),
              ),
            ),
          ),
      ),
      h(
        'div',
        { className: 'cait-settings-section' },
        h('h4', { className: 'cait-settings-title' }, t('modal.settings.aiTitle')),
        h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('modal.settings.aiHint')),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            disabled: Boolean(busy),
            onClick: () => {
              onClose()
              onOpenAiConsole?.()
            },
          },
          h(Icon, { name: 'sliders', size: 13 }),
          t('modal.settings.openConsole'),
        ),
      ),
      h(
        'div',
        { className: 'cait-modal-actions' },
        h(
          'button',
          { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose },
          t('modal.settings.cancel'),
        ),
        h(
          'button',
          { type: 'submit', className: 'cait-btn cait-btn-primary', disabled: Boolean(busy) },
          busy === 'settings' ? h(Spinner) : null,
          t('modal.settings.save'),
        ),
      ),
    ),
  )
}

function ConfirmModal({ t, state, busy, onClose, onConfirm, onRemember }) {
  return h(
    Modal,
    { title: state.title || t('modal.confirm.title'), onClose },
    h('p', { className: 'cait-confirm-text' }, state.message),
    state.checkbox
      ? h(
          'label',
          { className: 'cait-confirm-check' },
          h('input', {
            type: 'checkbox',
            checked: Boolean(state.remember),
            onChange: (event) => onRemember?.(event.currentTarget.checked),
          }),
          h('span', null, state.checkbox),
        )
      : null,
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
          className: state.danger === false ? 'cait-btn cait-btn-primary' : 'cait-btn cait-btn-danger',
          onClick: onConfirm,
          disabled: Boolean(busy),
        },
        busy ? h(Spinner) : null,
        state.confirmLabel || t('modal.confirm.ok'),
      ),
    ),
  )
}

// A document preset wins over the project preset field by field, so the AI
// dialog warns before writing a project preset the document would shadow.
const DOC_BRIEF_KEYS = ["domain", "audience", "tone", "notes", "doNotTranslate", "styleSample"]
function docBriefHasFields(doc) {
  const brief = doc?.brief
  if (!brief) return false
  return DOC_BRIEF_KEYS.some((key) => String(brief[key] ?? "").trim())
}

function AiChatModal({ t, doc, ai, busy, mode, segment, index = 0, total = 0, onClose, onSend, onSaveDocPreset, onSaveProjectPreset, onClear }) {
  const [text, setText] = useState("")
  const listRef = useRef(null)
  useEffect(() => {
    const node = listRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [ai.messages, ai.busy])
  const send = () => {
    const value = text.trim()
    if (!value || ai.busy) return
    setText("")
    onSend(value)
  }
  const [helpOpen, setHelpOpen] = useState(false)
  if (helpOpen) {
    return h(
      Modal,
      { title: t("ai.helpTitle"), onClose: () => setHelpOpen(false), wide: true },
      h(
        "div",
        { className: "cait-ai-help" },
        h("p", null, t("ai.helpPoint1")),
        h("p", null, t("ai.helpPoint2")),
        h("p", null, t("ai.helpPoint3")),
      ),
      h(
        "div",
        { className: "cait-modal-actions cait-ai-foot-actions", style: { marginTop: 12 } },
        h(
          "button",
          { className: "cait-btn cait-btn-primary", onClick: () => setHelpOpen(false) },
          t("ai.helpBack"),
        ),
      ),
    )
  }

  const hint = t("ai.hint")
  const inboxDoc = doc?.projectId === 'project_inbox'
  const bubble = (item, index) =>
    h(
      "div",
      {
        key: `bubble-${index}`,
        style: {
          display: "flex",
          gap: 8,
          padding: "6px 9px",
          borderRadius: 8,
          marginBottom: 6,
          background: item.role === "user" ? "rgba(80,120,255,0.12)" : "rgba(128,128,128,0.10)",
        },
      },
      h(
        "span",
        { style: { flex: "0 0 auto", fontSize: 11, opacity: 0.6, paddingTop: 3 } },
        item.role === "user" ? t("ai.you") : t("ai.name"),
      ),
      h("div", { style: { whiteSpace: "pre-wrap", lineHeight: 1.55, minWidth: 0 } }, item.content),
    )
  const brief = ai.brief || null
  const briefRows = brief
    ? Object.keys(brief)
        .filter((key) => brief[key])
        .map((key) => `${key}: ${brief[key]}`)
    : []
  return h(
    Modal,
    { title: t("ai.title"), onClose, wide: true, tone: "ai" },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, doc ? hint : t("ai.noDocument")),
    segment
      ? h(
          "div",
          { className: "cait-ai-segctx" },
          h(
            "div",
            { className: "cait-ai-segctx-head" },
            t("ai.segmentContext")
              .replace("{index}", String(index + 1))
              .replace("{total}", String(total)),
          ),
          h("p", { className: "cait-ai-segctx-src" }, segment.source || ""),
          segment.target
            ? h(
                "p",
                { className: "cait-ai-segctx-target" },
                h("span", { className: "cait-ai-segctx-label" }, t("ai.segmentTarget")),
                segment.target,
              )
            : null,
        )
      : null,
    h(
      "div",
      {
        ref: listRef,
        style: { maxHeight: "38vh", overflowY: "auto", padding: "2px", marginBottom: 8 },
      },
      ai.messages.length
        ? ai.messages.map(bubble)
        : h("p", { className: "cait-mt-hint" }, t("ai.empty")),
      ai.busy ? h("p", { className: "cait-mt-hint" }, h(Spinner), t("ai.thinking")) : null,
    ),
    brief && briefRows.length
      ? h(
          "div",
          {
            style: {
              border: "1px solid rgba(128,128,128,0.28)",
              borderRadius: 8,
              padding: "8px 10px",
              marginBottom: 8,
            },
          },
          h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("ai.briefPreview")),
          h(
            "div",
            { style: { whiteSpace: "pre-wrap", fontSize: 12, opacity: 0.85, marginBottom: 6 } },
            briefRows.join("\n"),
          ),
        )
      : null,
    ai.error
      ? h("p", { className: "cait-mt-hint", style: { color: "var(--cait-danger, #d9534f)" } }, ai.error)
      : null,
    h(
      "div",
      { style: { display: "flex", gap: 8, alignItems: "flex-end" } },
      h("textarea", {
        className: "cait-textarea",
        rows: 2,
        style: { flex: 1, minWidth: 0 },
        value: text,
        placeholder: t("ai.placeholder"),
        onChange: (event) => setText(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault()
            send()
          }
        },
      }),
      h(
        "button",
        { className: "cait-btn cait-btn-primary", onClick: send, disabled: Boolean(ai.busy) || !doc },
        ai.busy ? h(Spinner) : t("ai.send"),
      ),
    ),
    ai.messages.length && docBriefHasFields(doc)
      ? h('p', { className: 'cait-ai-foot-hint' }, t('ai.docOverrideShort'))
      : null,
    h(
      'div',
      { className: 'cait-ai-foot' },
      ai.messages.length && docBriefHasFields(doc) ? null : null,
      h(
        'div',
        { className: 'cait-ai-foot-actions' },
        ai.messages.length
          ? h(
              'button',
              { className: 'cait-btn cait-btn-primary', onClick: onSaveDocPreset, disabled: Boolean(ai.busy) || !doc },
              t('ai.saveDocPreset'),
            )
          : null,
        ai.messages.length && !inboxDoc
          ? h(
              'button',
              { className: 'cait-btn cait-btn-ghost', onClick: onSaveProjectPreset, disabled: Boolean(ai.busy) || !doc },
              t('ai.saveProjectPreset'),
            )
          : null,
        h('span', { className: 'cait-ai-foot-spacer' }),
        h(
          'button',
          { className: 'cait-btn cait-btn-ghost', onClick: () => setHelpOpen(true), title: t('ai.helpTitle') },
          h(Icon, { name: 'book', size: 13 }),
          t('ai.help'),
        ),
        h('button', { className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('ai.close')),
        ai.messages.length
          ? h('button', { className: 'cait-btn cait-btn-ghost', onClick: onClear, disabled: Boolean(ai.busy) }, t('ai.clear'))
          : null,
      ),
    ),
  )
}


function TermModal({ t, doc, state, busy, initial, onSave, onClose }) {
  const [source, setSource] = useState(initial?.source || "");
  const [target, setTarget] = useState(initial?.target || "");
  const [note, setNote] = useState("");
  const [glossaryId, setGlossaryId] = useState(state?.defaultGlossaryId || "");
  const [remember, setRemember] = useState(false);
  const mounted = state?.mounted || [];
  useEffect(() => {
    const preferred = state?.defaultGlossaryId || "";
    if (preferred) setGlossaryId((current) => current || preferred);
  }, [state?.defaultGlossaryId]);
  const canSave = source.trim().length > 0 && target.trim().length > 0 && !busy;
  return h(
    Modal,
    { title: t("term.defineTitle"), onClose, wide: true },
    h("p", { className: "cait-mt-hint" }, t("term.defineHint")),
    state && state.hintSeen === false
      ? h("p", { className: "cait-mt-hint" }, t("term.firstHint"))
      : null,
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.source") + " · " + (doc?.sourceLang || "")),
      h("input", {
        className: "cait-input",
        value: source,
        onChange: (event) => setSource(event.target.value),
        disabled: busy,
      }),
    ),
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.target") + " · " + (doc?.targetLang || "")),
      h("textarea", {
        className: "cait-textarea",
        value: target,
        onChange: (event) => setTarget(event.target.value),
        rows: 3,
        disabled: busy,
      }),
    ),
    mounted.length
      ? h(
          "div",
          { className: "cait-field" },
          h("label", null, t("term.library")),
          h(
            "select",
            {
              className: "cait-input",
              value: glossaryId,
              disabled: mounted.length < 2 || busy,
              onChange: (event) => setGlossaryId(event.target.value),
            },
            mounted.map((item) =>
              h(
                "option",
                { key: item.glossaryId, value: item.glossaryId },
                item.name + " (" + item.entries + ")",
              ),
            ),
          ),
          h(
            "label",
            { className: "cait-check" },
            h("input", {
              type: "checkbox",
              checked: remember,
              onChange: (event) => setRemember(event.target.checked),
              disabled: busy,
            }),
            t("term.remember"),
          ),
        )
      : null,
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.note")),
      h("input", {
        className: "cait-input",
        value: note,
        onChange: (event) => setNote(event.target.value),
        disabled: busy,
      }),
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: busy },
        t("term.cancel"),
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          disabled: !canSave,
          onClick: () =>
            onSave({
              source: source.trim(),
              target: target.trim(),
              note,
              glossaryId,
              remember,
            }),
        },
        busy ? h(Spinner) : t("term.save"),
      ),
    ),
  );
}

function LibraryIoModal({
  t,
  busy,
  mode,
  kind,
  libraries,
  initialLibraryId,
  initialFormat,
  formats,
  onCancel,
  onConfirm,
}) {
  const isImport = mode === 'import'
  const [libraryId, setLibraryId] = useState(initialLibraryId || libraries[0]?.id || '')
  const [format, setFormat] = useState(initialFormat)
  const [file, setFile] = useState(null)
  const fileRef = useRef(null)
  const confirmDisabled = Boolean(busy) || !libraryId || (isImport && !file)
  return h(
    Modal,
    { title: t(isImport ? 'library.import' : 'library.export'), onClose: onCancel },
    h('p', { className: 'cait-mt-hint' }, t(isImport ? 'library.ioHintImport' : 'library.ioHintExport')),
    h(
      'label',
      { className: 'cait-field' },
      h('span', null, t(isImport ? 'library.ioLibrary' : 'library.ioSource')),
      h(
        'select',
        {
          className: 'cait-input',
          value: libraryId,
          onChange: (event) => setLibraryId(event.target.value),
          disabled: Boolean(busy),
        },
        libraries.map((library) => h('option', { key: library.id, value: library.id }, library.name)),
      ),
    ),
    isImport
      ? h(
          'div',
          { className: 'cait-field' },
          h('span', null, t('library.ioFile')),
          h('input', {
            ref: fileRef,
            type: 'file',
            accept: kind === 'tm' ? '.tmx' : '.tbx,.csv,.tsv,.txt,.json',
            style: { display: 'none' },
            onChange: (event) => {
              setFile(event.target.files?.[0] || null)
              event.target.value = ''
            },
          }),
          h(
            'div',
            { className: 'cait-formrow' },
            h(
              'button',
              { className: 'cait-btn', onClick: () => fileRef.current?.click(), disabled: Boolean(busy) },
              h(Icon, { name: 'folder', size: 12 }),
              t('library.ioChooseFile'),
            ),
            h('span', { className: 'cait-hint' }, file ? file.name : t('library.ioNoFile')),
          ),
        )
      : h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('library.ioFormat')),
          h(
            'select',
            {
              className: 'cait-input',
              value: format,
              onChange: (event) => setFormat(event.target.value),
              disabled: Boolean(busy),
            },
            formats.map((item) => h('option', { key: item, value: item }, item.toUpperCase())),
          ),
        ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { className: 'cait-btn', onClick: onCancel, disabled: Boolean(busy) }, t('panel.cancel')),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-primary',
          onClick: () => onConfirm(isImport ? { libraryId, file } : { libraryId, format }),
          disabled: confirmDisabled,
        },
        busy ? h(Spinner) : t(isImport ? 'library.import' : 'library.export'),
      ),
    ),
  )
}

/** 把预设文本切成可比较的句子：按换行、中英文句读与「句点+空格」切分，去掉空句。 */
function splitPresetText(text) {
  return String(text || '')
    .split(/[\r\n]+|[。；;！？!?]+|\.\s+/g)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

/** 对比现有预设与文件预设，返回「只在现有」「只在文件」两类句子；same 表示去空白后一致。 */
function diffPresetText(before, after) {
  const plain = (value) => String(value || '').replace(/\s+/g, ' ').trim()
  const left = splitPresetText(before)
  const right = splitPresetText(after)
  const lower = (list) => new Set(list.map((item) => item.toLowerCase()))
  const rightSet = lower(right)
  const leftSet = lower(left)
  return {
    same: plain(before) === plain(after),
    onlyBefore: left.filter((item) => !rightSet.has(item.toLowerCase())),
    onlyAfter: right.filter((item) => !leftSet.has(item.toLowerCase())),
  }
}

/** 差异弹窗：只做展示，不写回表单；单字段时并排显示两份全文，全部字段时只列差异。 */
function PresetDiffPanel({ t, groups, onClose }) {
  const single = groups.length === 1
  const title = single
    ? `${t('preset.diffTitle')} · ${t(`brief.${groups[0].key}`)}`
    : t('preset.diffAllTitle')
  const body = groups.map((group) => {
    const diff = diffPresetText(group.before, group.after)
    const list = [
      ...diff.onlyBefore.map((text, index) =>
        h(
          'div',
          { className: 'cait-preset-diff-item is-before', key: `before-${index}` },
          h('span', { className: 'cait-preset-diff-tag' }, t('preset.diffOnlyExisting')),
          h('span', { className: 'cait-preset-diff-text' }, text),
        ),
      ),
      ...diff.onlyAfter.map((text, index) =>
        h(
          'div',
          { className: 'cait-preset-diff-item is-after', key: `after-${index}` },
          h('span', { className: 'cait-preset-diff-tag' }, t('preset.diffOnlyIncoming')),
          h('span', { className: 'cait-preset-diff-text' }, text),
        ),
      ),
    ]
    return h(
      'div',
      { className: 'cait-preset-diff-group', key: group.key },
      h('div', { className: 'cait-preset-diff-group-title' }, t(`brief.${group.key}`)),
      group.full
        ? h(
            'div',
            { className: 'cait-preset-diff-grid' },
            h(
              'div',
              { className: 'cait-preset-diff-pane-wrap' },
              h('div', { className: 'cait-preset-diff-pane-title' }, t('preset.diffExisting')),
              h('div', { className: 'cait-preset-diff-pane' }, group.before || t('preset.fieldEmpty')),
            ),
            h(
              'div',
              { className: 'cait-preset-diff-pane-wrap' },
              h('div', { className: 'cait-preset-diff-pane-title' }, t('preset.diffIncoming')),
              h('div', { className: 'cait-preset-diff-pane' }, group.after || t('preset.fieldEmpty')),
            ),
          )
        : null,
      diff.same
        ? h('span', { className: 'cait-preset-diff-same' }, t('preset.diffSame'))
        : h('div', { className: 'cait-preset-diff-list' }, list),
    )
  })
  return h(
    'div',
    {
      className: 'cait-overlay is-nested',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'div',
      {
        className: 'cait-modal cait-modal-wide cait-preset-diff-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': title,
      },
      h(
        'div',
        { className: 'cait-modal-head' },
        h('h3', null, title),
        h(
          'button',
          { className: 'cait-iconbtn', onClick: onClose, 'aria-label': t('preset.diffClose') },
          h(Icon, { name: 'close', size: 14 }),
        ),
      ),
      h('div', { className: 'cait-modal-body' }, body),
      h(
        'div',
        { className: 'cait-modal-actions' },
        h('button', { type: 'button', className: 'cait-btn', onClick: onClose }, t('preset.diffClose')),
      ),
    ),
  )
}

function PresetModal({
  t,
  busy,
  brief,
  loading = false,
  meta = null,
  scope = 'doc',
  onClose,
  onSave,
  learn,
  onLearn,
  onImportPreset,
  onExportPreset,
}) {
  const initial = brief || {}
  const [form, setForm] = useState({
    domain: initial.domain || '',
    audience: initial.audience || '',
    tone: initial.tone || '',
    notes: initial.notes || '',
    doNotTranslate: initial.doNotTranslate || '',
    styleSample: initial.styleSample || '',
  })
  const [choices, setChoices] = useState({})
  const [learnMode, setLearnMode] = useState('bilingual')
  const [mergeMode, setMergeMode] = useState('fill')
  const [picked, setPicked] = useState({ source: [], target: [], single: [] })
  const [learnSources, setLearnSources] = useState(
    Array.isArray(initial.learnSources) ? initial.learnSources : [],
  )
  const [imported, setImported] = useState(null)
  const [importError, setImportError] = useState('')
  const [learnHelp, setLearnHelp] = useState(false)
  // 每次打开都从折叠开始，先让用户看清整体结构，再按需展开；弹窗内记住本次的点开状态。
  const [learnOpen, setLearnOpen] = useState(false)
  const [fieldsOpen, setFieldsOpen] = useState(false)
  const [fieldOpen, setFieldOpen] = useState({})
  const [clearStep, setClearStep] = useState(0)
  const learned = learn?.fields || null
  const sourceFields = learned || imported?.fields || null
  const sourceKeys = sourceFields ? Object.keys(sourceFields) : []
  const learnedFields = sourceKeys

  useEffect(() => {
    if (!sourceFields) return
    const replaceAll = mergeMode === 'all'
    setChoices((prev) => {
      const next = { ...prev }
      for (const key of sourceKeys) {
        const before = String(initial[key] || '').trim()
        next[key] = next[key] || (replaceAll ? 'replace' : before ? 'keep' : 'replace')
      }
      return next
    })
    setForm((prev) => {
      const next = { ...prev }
      for (const key of sourceKeys) {
        if (replaceAll) next[key] = sourceFields[key]
        else if (!String(prev[key] || '').trim()) next[key] = sourceFields[key]
      }
      return next
    })
  }, [learned, imported, mergeMode])

  useEffect(() => {
    const entry = learn?.entry
    if (!entry) return
    setLearnSources((prev) => {
      if (prev.some((item) => item.at === entry.at && item.round === entry.round)) return prev
      return [...prev, entry].slice(-12)
    })
  }, [learn?.entry])

  const applyChoice = (key, mode) => {
    const value = sourceFields?.[key]
    if (!value) return
    const before = String(initial[key] || '').trim()
    const merged = mode === 'merge' && before ? `${before}\n\n${value}` : value
    setChoices((prev) => ({ ...prev, [key]: mode }))
    setForm((prev) => ({ ...prev, [key]: mode === 'keep' ? before : merged }))
  }

  const conflictRows = sourceKeys.filter((key) => {
    const before = String(initial[key] || '').trim()
    if (!before) return false
    // 两边内容一模一样时不必让用户选，跳过可以少一行干扰。
    return !diffPresetText(before, sourceFields?.[key]).same
  })

  // 差异面板：'' 关闭；'all' 全部冲突字段；其他值是单字段。
  const [diffKey, setDiffKey] = useState('')
  const diffGroups = !diffKey
    ? null
    : diffKey === 'all'
      ? conflictRows.map((key) => ({
          key,
          before: String(initial[key] || ''),
          after: String(sourceFields?.[key] || ''),
        }))
      : [
          {
            key: diffKey,
            before: String(initial[diffKey] || ''),
            after: String(sourceFields?.[diffKey] || ''),
            full: true,
          },
        ]


  const MAX_PER_SIDE = 3
  const canLearn =
    learnMode === 'pair'
      ? picked.source.length > 0 && picked.target.length > 0
      : picked.single.length > 0

  const addFiles = (slot, list) => {
    const merged = [...picked[slot], ...Array.from(list || [])].slice(0, MAX_PER_SIDE)
    setPicked((prev) => ({ ...prev, [slot]: merged }))
  }
  const removeFile = (slot, index) =>
    setPicked((prev) => ({ ...prev, [slot]: prev[slot].filter((_, at) => at !== index) }))

  const pickerInput = (slot, labelKey) =>
    h(
      'label',
      { className: 'cait-btn cait-btn-ghost cait-learn-btn' },
      h(Icon, { name: 'upload', size: 13 }),
      t(labelKey),
      h('input', {
        type: 'file',
        multiple: true,
        accept: '.docx,.xlsx,.txt,.md,.csv',
        style: { display: 'none' },
        disabled: Boolean(busy) || Boolean(learn?.busy),
        onChange: (event) => {
          const files = Array.from(event.target.files || [])
          event.target.value = ''
          if (files.length) addFiles(slot, files)
        },
      }),
    )

  const fileList = (slot, labelKey) =>
    h(
      'div',
      { className: 'cait-learn-side' },
      h('span', { className: 'cait-learn-side-label' }, t(labelKey)),
      picked[slot].length
        ? h(
            'div',
            { className: 'cait-learn-files' },
            picked[slot].map((file, index) =>
              h(
                'span',
                { className: 'cait-learn-file', key: `${file.name}-${index}`, title: file.name },
                h('span', { className: 'cait-learn-file-name' }, file.name),
                h(
                  'button',
                  {
                    className: 'cait-learn-file-x',
                    title: t('preset.removeFile'),
                    onClick: () => removeFile(slot, index),
                    disabled: Boolean(busy) || Boolean(learn?.busy),
                  },
                  '×',
                ),
              ),
            ),
          )
        : h('span', { className: 'cait-mt-hint' }, t('preset.noFile')),
      pickerInput(slot, 'preset.pickFile'),
      h(
        'span',
        { className: 'cait-mt-hint' },
        t('preset.sideCount', { n: picked[slot].length, max: MAX_PER_SIDE }),
      ),
    )

  const startLearn = () => {
    if (!canLearn) return
    const entries =
      learnMode === 'pair'
        ? [
            ...picked.source.map((file) => ({ file, role: 'source' })),
            ...picked.target.map((file) => ({ file, role: 'target' })),
          ]
        : picked.single.map((file) => ({ file, role: 'single' }))
    setPicked({ source: [], target: [], single: [] })
    onLearn(entries, learnMode)
  }

  const pickPresetFile = (event) => {
    const file = event.target.files?.[0] || null
    event.target.value = ''
    if (!file || !onImportPreset) return
    setImportError('')
    setImported(null)
    Promise.resolve(onImportPreset(file)).then((result) => {
      if (!result) {
        setImportError(t('preset.importFailed'))
        return
      }
      setImported(result)
    })
  }

  // 六个字段一律用多行文本框：长内容可以换行、滚动，不再被单行输入框裁掉。
  const fieldInput = (key, placeholder, rows = 2) =>
    h('textarea', {
      className: 'cait-textarea',
      rows,
      value: form[key],
      placeholder: t(placeholder),
      onChange: (event) => setForm({ ...form, [key]: event.target.value }),
    })

  const field = (key, label, placeholder, rows) =>
    h('label', { className: 'cait-field' }, h('span', null, t(label)), fieldInput(key, placeholder, rows))

  const fieldCard = (key, label, placeholder, rows) => {
    // 默认折叠：只有用户主动点开过的卡片才展开，其余只显示摘要。
    const open = fieldOpen[key] === true
    const raw = String(form[key] || '').replace(/\s+/g, ' ').trim()
    const summary = !raw ? t('preset.fieldEmpty') : raw.length > 30 ? `${raw.slice(0, 30)}…` : raw
    return h(
      'div',
      { className: 'cait-field-card' },
      h(
        'button',
        {
          type: 'button',
          className: 'cait-field-head',
          'aria-expanded': open,
          onClick: () => setFieldOpen((state) => ({ ...state, [key]: !open })),
        },
        h('span', { className: `cait-caret${open ? ' is-open' : ''}` }, '\u25B8'),
        h('span', { className: 'cait-field-title' }, t(label)),
        h('span', { className: 'cait-field-summary' }, summary),
      ),
      open ? h('div', { className: 'cait-field-body' }, fieldInput(key, placeholder, rows)) : null,
    )
  }

  const stamp = meta?.updatedAt ? String(meta.updatedAt).replace('T', ' ').slice(0, 16) : ''
  const stampSource = meta?.source === 'ai' ? t('preset.source.ai') : t('preset.source.manual')

  if (loading) {
    return h(
      Modal,
      {
        title: t('preset.title'),
        onClose,
        wide: true,
      },
      h(
        'div',
        { className: 'cait-preset-loading' },
        h(Spinner),
        h('span', { className: 'cait-mt-hint' }, t('preset.loading')),
      ),
    )
  }

  return h(
    Fragment,
    null,
    h(
    Modal,
    {
      title: t('preset.title'),
      onClose,
      wide: true,
    },
    h('span', { className: 'cait-preset-scope' }, t(scope === 'project' ? 'preset.projectTitle' : 'preset.docTitle')),
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t(scope === 'project' ? 'preset.projectHint' : 'preset.docHint')),
    stamp
      ? h('span', { className: 'cait-preset-meta' }, t('preset.meta', { source: stampSource, time: stamp }))
      : null,
    h(
      'div',
      { className: `cait-preset-learn${learnOpen ? '' : ' is-collapsed'}` },
      h(
        'div',
        { className: 'cait-learn-title' },
        h(Icon, { name: 'sparkles', size: 12 }),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-learn-toggle',
            onClick: () => setLearnOpen((open) => !open),
            'aria-expanded': learnOpen,
          },
          h('span', { className: `cait-caret${learnOpen ? ' is-open' : ''}` }, '▸'),
          t('preset.learnTitle'),
        ),
        h(
          'button',
          {
            className: 'cait-btn cait-btn-ghost cait-learn-help-btn',
            onClick: () => setLearnHelp((open) => !open),
            title: t('preset.helpTitle'),
          },
          h(Icon, { name: 'book', size: 12 }),
          t('preset.help'),
        ),
      ),
      learnHelp
        ? h(
            'div',
            { className: 'cait-learn-help' },
            h('strong', null, t('preset.helpTitle')),
            h('p', null, t('preset.helpWhat')),
            h('p', null, t('preset.helpModes')),
            h('p', null, t('preset.helpRepeat')),
            h('p', null, t('preset.helpPriority')),
            h('p', null, t('preset.helpQuota')),
            h('p', null, t('preset.helpRecords')),
            h(
              'button',
              { className: 'cait-btn cait-btn-ghost', onClick: () => setLearnHelp(false) },
              t('preset.helpClose'),
            ),
          )
        : null,
      h(
        'div',
        { className: 'cait-learn-modes' },
        [
          ['pair', 'preset.mode.pair'],
          ['bilingual', 'preset.mode.bilingual'],
          ['target', 'preset.mode.target'],
        ].map(([id, key]) =>
          h(
            'button',
            {
              key: id,
              className: `cait-chipbtn${learnMode === id ? ' is-active' : ''}`,
              onClick: () => setLearnMode(id),
              disabled: Boolean(busy) || Boolean(learn?.busy),
            },
            t(key),
          ),
        ),
      ),
      h(
        'div',
        { className: 'cait-learn-lists' },
        learnMode === 'pair'
          ? [fileList('source', 'preset.side.source'), fileList('target', 'preset.side.target')]
          : fileList('single', 'preset.side.single'),
      ),
      h(
        'div',
        { className: 'cait-learn-actions' },
        h(
          'button',
          {
            className: 'cait-btn cait-btn-primary cait-learn-go',
            onClick: startLearn,
            disabled: Boolean(busy) || Boolean(learn?.busy) || !canLearn,
          },
          learn?.busy ? h(Spinner) : null,
          learn?.busy ? t('preset.learning') : t('preset.startLearn'),
        ),
      ),
      h(
        'div',
        { className: 'cait-learn-merge' },
        h('span', { className: 'cait-learn-side-label' }, t('preset.merge.title')),
        ['fill', 'all', 'confirm'].map((id) =>
          h(
            'button',
            {
              key: id,
              className: `cait-chipbtn${mergeMode === id ? ' is-active' : ''}`,
              onClick: () => setMergeMode(id),
              disabled: Boolean(busy) || Boolean(learn?.busy),
            },
            t(`preset.merge.${id}`),
          ),
        ),
      ),
      h('span', { className: 'cait-mt-hint cait-learn-hint' }, t('preset.learnSummary')),
      learn?.quota
        ? h(
            'span',
            { className: 'cait-mt-hint' },
            t('preset.quota', { files: learn.quota.files, maxFiles: learn.quota.maxFiles, chars: Math.round(learn.quota.chars / 1000), maxChars: Math.round(learn.quota.maxChars / 10000) }),
          )
        : h('span', { className: 'cait-mt-hint' }, t('preset.quotaHint')),
      learn?.error ? h('span', { className: 'cait-mt-error' }, learn.error) : null,
      learn?.sources?.length
        ? h('span', { className: 'cait-mt-hint' }, t('preset.learnedFrom', { names: learn.sources.join('、') }))
        : null,
      learnSources.length
        ? h(
            'span',
            { className: 'cait-mt-hint' },
            t('preset.learnSourcesCount', { n: learnSources.length }),
          )
        : null,
    ),
    imported
      ? h(
          'div',
          { className: 'cait-preset-imported' },
          h(
            'span',
            { className: 'cait-mt-hint' },
            t('preset.importedFrom', { name: imported.sourceName || imported.fileName || '' }),
          ),
          imported.warnings?.length
            ? h('span', { className: 'cait-mt-hint is-warn' }, t('preset.importWarnings', { text: imported.warnings.join('；') }))
            : null,
        )
      : null,
    importError ? h('span', { className: 'cait-mt-error' }, importError) : null,
    conflictRows.length
      ? h(
          'div',
          { className: 'cait-preset-conflicts' },
          h(
            'div',
            { className: 'cait-preset-conflict-head' },
            h('p', { className: 'cait-mt-hint' }, t('preset.conflictHint')),
            h(
              'button',
              {
                type: 'button',
                className: 'cait-btn cait-btn-ghost cait-preset-diff-all',
                onClick: () => setDiffKey('all'),
              },
              t('preset.diffAll'),
            ),
          ),
          conflictRows.map((key) =>
            h(
              'div',
              { className: 'cait-conflict-row', key },
              h('span', { className: 'cait-conflict-label' }, t(`brief.${key}`)),
              ['keep', 'replace', 'merge'].map((mode) =>
                h(
                  'button',
                  {
                    className: `cait-chipbtn${(choices[key] || 'keep') === mode ? ' is-active' : ''}`,
                    key: mode,
                    onClick: () => applyChoice(key, mode),
                  },
                  t(`preset.conflict.${mode}`),
                ),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'cait-chipbtn cait-preset-diff-btn',
                  onClick: () => setDiffKey(key),
                },
                t('preset.diff'),
              ),
            ),
          ),
        )
      : null,
h(
  'button',
  {
    type: 'button',
    className: 'cait-preset-fold',
    onClick: () => setFieldsOpen((open) => !open),
    'aria-expanded': fieldsOpen,
  },
  h('span', { className: `cait-caret${fieldsOpen ? ' is-open' : ''}` }, '\u25B8'),
  h('span', { className: 'cait-preset-fold-title' }, t('preset.fieldsTitle')),
  h('span', { className: 'cait-preset-fold-meta' }, t('preset.fieldsCount')),
),
        h(
      'div',
      { className: 'cait-briefform', style: fieldsOpen ? undefined : { display: 'none' } },
      fieldCard('domain', 'brief.domain', 'brief.placeholder.domain', 2),
      fieldCard('audience', 'brief.audience', 'brief.placeholder.audience', 2),
      fieldCard('tone', 'brief.tone', 'brief.placeholder.tone', 2),
      fieldCard('notes', 'brief.notes', 'brief.placeholder.notes', 3),
      fieldCard('doNotTranslate', 'brief.doNotTranslate', 'brief.placeholder.doNotTranslate', 3),
      fieldCard('styleSample', 'brief.styleSample', 'brief.placeholder.styleSample', 4),
      h(
        'div',
        { className: 'cait-preset-clear' },
        clearStep === 0
          ? h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: () => setClearStep(1), disabled: Boolean(busy) }, t('preset.clear'))
          : h('span', { className: 'cait-clear-warn' }, t('preset.clearWarn')),
        clearStep === 1
          ? h(
              'button',
              {
                type: 'button',
                className: 'cait-btn cait-btn-danger',
                onClick: () => {
                  setForm({ domain: '', audience: '', tone: '', notes: '', doNotTranslate: '', styleSample: '' })
                  setChoices({})
                  setClearStep(0)
                },
              },
              t('preset.clearConfirm'),
            )
          : null,
        clearStep === 1
          ? h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: () => setClearStep(0) }, t('panel.cancel'))
          : null,
      ),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'div',
        { className: 'cait-preset-filegroup' },
        h(
          'label',
          { className: 'cait-btn cait-btn-ghost', title: t('preset.importHint') },
          h(Icon, { name: 'upload', size: 13 }),
          t('preset.import'),
          h('input', {
            type: 'file',
            accept: '.docx,.xlsx',
            style: { display: 'none' },
            disabled: Boolean(busy),
            onChange: pickPresetFile,
          }),
        ),
        h(
          'button',
          {
            className: 'cait-btn cait-btn-ghost',
            onClick: () => onExportPreset?.(form),
            disabled: Boolean(busy),
            title: t('preset.exportHint'),
          },
          h(Icon, { name: 'download', size: 13 }),
          t('preset.export'),
        ),
      ),
      h(
        'button',
        { className: 'cait-btn cait-btn-ghost', onClick: onClose, disabled: Boolean(busy) },
        t('modal.confirm.cancel'),
      ),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-primary',
          onClick: () => onSave({ ...form, learnSources: learnSources.length ? learnSources : undefined }),
          disabled: Boolean(busy),
        },
        busy ? h(Spinner) : null,
        t(scope === 'project' ? 'preset.saveProject' : 'preset.saveDoc'),
      ),
    ),
    ),
    diffGroups ? h(PresetDiffPanel, { t, groups: diffGroups, onClose: () => setDiffKey('') }) : null,
  )
}

/**
 * 1.2.54：只读查重结果。按「原文文本 + 目标语言」分组列出，供用户自己决定删哪篇，
 * 不做自动合并。
 */
function DuplicateGroupsModal({ t, groups, onClose }) {
  const list = Array.isArray(groups) ? groups : []
  return h(
    Modal,
    { title: t('duplicateCheck.title'), onClose },
    h('p', { className: 'cait-hint' }, t('duplicateCheck.hint')),
    list.length
      ? h(
          'div',
          { className: 'cait-dupes' },
          ...list.map((group, index) =>
            h(
              'div',
              { className: 'cait-dupes-group', key: 'group-' + index },
              h('div', { className: 'cait-dupes-name' }, group.name || '—'),
              ...group.documents.map((doc) =>
                h(
                  'div',
                  { className: 'cait-dupes-row', key: doc.id },
                  h('span', null, doc.name),
                  h('span', { className: 'cait-hint' }, doc.projectName || t('projects.noProject')),
                  h('span', { className: 'cait-hint' }, `${doc.sourceLang} → ${doc.targetLang}`),
                ),
              ),
            ),
          ),
        )
      : h('p', { className: 'cait-hint' }, t('duplicateCheck.empty')),
    h('div', { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', onClick: onClose }, t('duplicateCheck.close')),
    ),
  )
}

function ImportDuplicateModal({ t, name, projectName, busy, onClose, onConfirm }) {
  return h(
    Modal,
    { title: t('modal.confirm.title'), onClose: busy ? undefined : onClose },
    h('p', { className: 'cait-hint' }, t('modal.import.duplicate', { name: name || '' })),
    h('p', { className: 'cait-hint' }, t('modal.import.duplicateDetail', {
      name: name || '',
      project: projectName || t('projects.noProject'),
    })),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', disabled: Boolean(busy), onClick: onClose }, t('panel.cancel')),
      h('button', { type: 'button', className: 'cait-btn cait-btn-primary', disabled: Boolean(busy), onClick: onConfirm }, t('modal.import.stillImport')),
    ),
  )
}

/**
 * 1.2.51：未分类文档改语言对。项目内的文档不能单独改（语言对由项目决定），
 * 入口也只会在未分类的编辑器里出现。
 */
function LanguagePairModal({ t, doc, busy, onClose, onSave }) {
  const [sourceLang, setSourceLang] = useState(doc?.sourceLang || '')
  const [targetLang, setTargetLang] = useState(doc?.targetLang || '')
  return h(
    Modal,
    { title: t('modal.languagePairTitle'), onClose: busy ? undefined : onClose },
    h('p', { className: 'cait-hint' }, t('modal.languagePairHint')),
    h(
      'div',
      { className: 'cait-formgrid' },
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.sourceLang')),
        h(LanguageField, { t, value: sourceLang, disabled: busy, onChange: setSourceLang }),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('modal.new.targetLang')),
        h(LanguageField, { t, value: targetLang, disabled: busy, onChange: setTargetLang }),
      ),
    ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', disabled: busy, onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn cait-btn-primary',
          disabled: busy,
          onClick: () => onSave({ sourceLang, targetLang }),
        },
        t('modal.languagePairSave'),
      ),
    ),
  )
}

/** 语言对不一致：原位弹窗，必须点一下才消失（1.2.50，替代一闪而过的 toast）。 */
function LanguageMismatchModal({ t, vars = null, onClose }) {
  const detail = vars
    ? t('modal.languageMismatchDetail', {
        document: vars.document || '',
        source: vars.source || '',
        target: vars.target || '',
        project: vars.project || '',
      })
    : ''
  return h(
    Modal,
    { title: t('modal.confirm.title'), onClose },
    h('p', { className: 'cait-hint' }, t('modal.languageMismatch')),
    detail ? h('p', { className: 'cait-hint' }, detail) : null,
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn cait-btn-primary', onClick: onClose }, t('modal.gotIt')),
    ),
  )
}

function RenameDocModal({ t, doc, busy, onClose, onSave }) {
  const [name, setName] = useState(doc?.name || '')
  const [error, setError] = useState('')
  const submit = () => {
    const next = name.trim().replace(/[\r\n\t]+/g, ' ')
    if (!next) {
      setError(t('projects.renameDocEmpty'))
      return
    }
    onSave(next)
  }
  return h(
    Modal,
    { title: t('projects.renameDocTitle'), onClose: busy ? undefined : onClose },
    h('p', { className: 'cait-hint' }, t('projects.renameDocHint')),
    h('input', {
      className: 'cait-input',
      value: name,
      autoFocus: true,
      disabled: Boolean(busy),
      onChange: (event) => {
        setName(event.target.value)
        setError('')
      },
      onKeyDown: (event) => {
        if (event.key === 'Enter') submit()
      },
    }),
    error ? h('p', { className: 'cait-error' }, error) : null,
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', disabled: Boolean(busy), onClick: onClose }, t('panel.cancel')),
      h('button', { type: 'button', className: 'cait-btn cait-btn-primary', disabled: Boolean(busy), onClick: submit }, t('projects.renameDocSave')),
    ),
  )
}

function PrefillConfirmModal({ t, doc, pending, route, busy, onClose, onConfirm }) {
  const model = [route?.provider, route?.model].filter(Boolean).join(' / ')
  return h(
    Modal,
    { title: t('ai.prefillTitle'), onClose: busy ? undefined : onClose },
    h('p', { className: 'cait-hint' }, t('ai.prefillBody')),
    h(
      'div',
      { className: 'cait-prefill-facts' },
      h('div', null, h('span', { className: 'cait-prefill-k' }, t('ai.prefillRoute')), h('span', { className: 'cait-prefill-v' }, model || t('ai.prefillFollows'))),
      h('div', null, h('span', { className: 'cait-prefill-k' }, t('ai.prefillCount')), h('span', { className: 'cait-prefill-v' }, String(pending ?? 0))),
    ),
    h('p', { className: 'cait-hint' }, t('ai.prefillScope')),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h('button', { type: 'button', className: 'cait-btn', disabled: Boolean(busy), onClick: onClose }, t('panel.cancel')),
      h('button', { type: 'button', className: 'cait-btn cait-btn-primary', disabled: Boolean(busy), onClick: onConfirm }, busy ? h(Spinner) : t('ai.prefillGo')),
    ),
  )
}

function BriefModal(props) {
  return h(PresetModal, { ...props, scope: 'doc' })
}

// Used only when an AI-written preset would overwrite fields the human already
// filled in. Showing the difference is the point: the translator decides whether
// the proposal is a better wording or a stale one.
function MemoryBackfillModal({ t, busy, onClose, onConfirm, allowGlobal = false, globalTmName = "" }) {
  return h(
    Modal,
    { title: t('projects.backfillTitle'), onClose },
    h(
      'div',
      { className: 'cait-backfill' },
      h('p', null, t('projects.backfillRisk')),
      allowGlobal
        ? h('p', { className: 'cait-backfill-warn' }, t('projects.backfillGlobalWarn').replace('{name}', globalTmName || ''))
        : null,
      h(
        'div',
        { className: 'cait-modal-actions' },
        h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('projects.backfillCancel')),
        h(
          'button',
          { type: 'button', className: 'cait-btn cait-btn-primary', disabled: busy, onClick: onConfirm },
          busy ? h(Spinner, { size: 13 }) : null,
          t('projects.backfillConfirm'),
        ),
      ),
    ),
  )
}

function PresetConflictModal({ t, conflicts, busy, onClose, onChoose }) {
  const rows = Array.isArray(conflicts) ? conflicts : []
  const [confirming, setConfirming] = useState(false)
  const fields = rows.map((row) => t(`brief.${row.field}`)).join(t('preset.overwriteJoin'))
  return h(
    Modal,
    { title: t('preset.conflictTitle'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('preset.conflictBody')),
    h(
      'div',
      { className: 'cait-conflict-diff' },
      rows.map((row) =>
        h(
          'div',
          { className: 'cait-conflict-diffrow', key: row.field },
          h('span', { className: 'cait-conflict-field' }, t(`brief.${row.field}`)),
          h('span', { className: 'cait-conflict-before', title: row.current }, row.current),
          h('span', { className: 'cait-conflict-arrow' }, '→'),
          h('span', { className: 'cait-conflict-after', title: row.proposed }, row.proposed),
        ),
      ),
    ),
    confirming
      ? h('p', { className: 'cait-conflict-warn' }, t('preset.overwriteWarn').replace('{fields}', fields))
      : null,
    h(
      'div',
      { className: 'cait-modal-actions' },
      confirming
        ? [
            h(
              'button',
              { key: 'back', className: 'cait-btn cait-btn-ghost', onClick: () => setConfirming(false), disabled: Boolean(busy) },
              t('preset.overwriteBack'),
            ),
            h(
              'button',
              { key: 'fill', className: 'cait-btn cait-btn-ghost', onClick: () => onChoose('fill'), disabled: Boolean(busy) },
              t('preset.conflictFill'),
            ),
            h(
              'button',
              { key: 'overwrite', className: 'cait-btn cait-btn-danger', onClick: () => onChoose('all'), disabled: Boolean(busy) },
              busy ? h(Spinner) : null,
              t('preset.overwriteConfirm'),
            ),
          ]
        : [
            h('button', { key: 'cancel', className: 'cait-btn cait-btn-ghost', onClick: onClose, disabled: Boolean(busy) }, t('modal.confirm.cancel')),
            h(
              'button',
              { key: 'replace', className: 'cait-btn cait-btn-ghost', onClick: () => setConfirming(true), disabled: Boolean(busy) },
              t('preset.conflictAll'),
            ),
            h(
              'button',
              { key: 'fill', className: 'cait-btn cait-btn-primary', onClick: () => onChoose('fill'), disabled: Boolean(busy) },
              busy ? h(Spinner) : null,
              t('preset.conflictFill'),
            ),
          ],
    ),
  )
}

function NoteModal({ t, index, segment, notes, busy, onAdd, onUpdate, onDelete, onClose }) {
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState('')
  const [editingText, setEditingText] = useState('')
  const list = Array.isArray(notes) ? notes : []
  const submit = () => {
    const value = text.trim()
    if (!value || busy) return
    onAdd(value)
    setText('')
  }
  return h(
    Modal,
    { title: `${t('notes.title')} · #${index + 1}`, onClose, wide: true },
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('notes.hint')),
    h('div', { className: 'cait-notelist' }, segment?.source || ''),
    list.length
      ? h(
          'div',
          { className: 'cait-notelist' },
          list.map((note) =>
            h(
              'div',
              { className: 'cait-noteitem', key: note.id },
              h(
                'div',
                { className: 'cait-notehead' },
                h(
                  'span',
                  { className: 'cait-noteauthor' },
                  note.author === 'agent' ? 'Agent' : t('notes.user'),
                ),
                h(
                  'span',
                  { className: 'cait-notetime' },
                  String(note.createdAt || '')
                    .replace('T', ' ')
                    .slice(0, 16),
                ),
              ),
              editingId === note.id
                ? h(
                    'div',
                    null,
                    h('textarea', {
                      className: 'cait-input cait-textarea',
                      value: editingText,
                      rows: 3,
                      onChange: (event) => setEditingText(event.target.value),
                    }),
                    h(
                      'div',
                      { className: 'cait-noteactions' },
                      h(
                        'button',
                        { className: 'cait-btn cait-btn-ghost', onClick: () => setEditingId('') },
                        t('notes.cancel'),
                      ),
                      h(
                        'button',
                        {
                          className: 'cait-btn cait-btn-primary',
                          disabled: Boolean(busy) || !editingText.trim(),
                          onClick: () => {
                            onUpdate(note.id, editingText)
                            setEditingId('')
                          },
                        },
                        t('notes.save'),
                      ),
                    ),
                  )
                : h(
                    'div',
                    null,
                    h('div', { className: 'cait-notetext' }, note.text),
                    h(
                      'div',
                      { className: 'cait-noteactions' },
                      h(
                        'button',
                        {
                          className: 'cait-minibtn',
                          onClick: () => {
                            setEditingId(note.id)
                            setEditingText(note.text)
                          },
                        },
                        t('notes.edit'),
                      ),
                      h(
                        'button',
                        { className: 'cait-minibtn cait-danger', onClick: () => onDelete(note.id) },
                        t('notes.delete'),
                      ),
                    ),
                  ),
            ),
          ),
        )
      : h('p', { className: 'cait-mt-hint' }, t('notes.empty')),
    h(
      'div',
      { className: 'cait-noteadd' },
      h('textarea', {
        className: 'cait-input cait-textarea',
        value: text,
        rows: 3,
        placeholder: t('notes.placeholder'),
        onChange: (event) => setText(event.target.value),
      }),
      h(
        'div',
        { className: 'cait-noteactions' },
        h(
          'button',
          {
            className: 'cait-btn cait-btn-primary',
            disabled: Boolean(busy) || !text.trim(),
            onClick: submit,
          },
          busy ? h(Spinner) : null,
          t('notes.add'),
        ),
      ),
    ),
  )
}

function ReplaceModal({ t, busy, preview, undoCount, onPreview, onApply, onUndo, onClose }) {
  const queryRef = useRef(null)
  const [form, setForm] = useState({
    query: '',
    replacement: '',
    scope: 'target',
    matchCase: false,
    regex: false,
  })
  useEffect(() => {
    if (queryRef.current) queryRef.current.focus()
  }, [])
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return h(
    Modal,
    { title: t('replace.title'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('replace.hint')),
    h(
      'div',
      { className: 'cait-replaceform' },
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('replace.query')),
        h('input', {
          ref: queryRef,
          className: 'cait-input',
          value: form.query,
          placeholder: t('replace.queryPlaceholder'),
          onChange: (event) => set('query', event.target.value),
        }),
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('replace.replacement')),
        h('input', {
          className: 'cait-input',
          value: form.replacement,
          placeholder: t('replace.replacementPlaceholder'),
          onChange: (event) => set('replacement', event.target.value),
        }),
      ),
      h(
        'div',
        { className: 'cait-replaceoptions' },
        h(
          'label',
          { className: 'cait-field' },
          h('span', null, t('replace.scope')),
          h(
            'select',
            {
              className: 'cait-input',
              value: form.scope,
              onChange: (event) => set('scope', event.target.value),
            },
            h('option', { value: 'target' }, t('replace.scope.target')),
            h('option', { value: 'source' }, t('replace.scope.source')),
            h('option', { value: 'both' }, t('replace.scope.both')),
          ),
        ),
        h(
          'label',
          { className: 'cait-check' },
          h('input', {
            type: 'checkbox',
            checked: form.matchCase,
            onChange: (event) => set('matchCase', event.target.checked),
          }),
          t('replace.matchCase'),
        ),
        h(
          'label',
          { className: 'cait-check' },
          h('input', {
            type: 'checkbox',
            checked: form.regex,
            onChange: (event) => set('regex', event.target.checked),
          }),
          t('replace.regex'),
        ),
      ),
    ),
    preview
      ? h(
          'div',
          { className: 'cait-replaceresults' },
          h(
            'div',
            { className: 'cait-replacecounts' },
            t('replace.results', {
              count: preview.total,
              segments: preview.matchedSegments || 0,
            }),
          ),
          preview.truncated ? h('p', { className: 'cait-mt-hint' }, t('replace.truncated')) : null,
          preview.matches?.length
            ? h(
                'div',
                { className: 'cait-replacelist' },
                preview.matches.slice(0, 50).map((match, index) =>
                  h(
                    'div',
                    {
                      className: 'cait-replaceitem',
                      key: `${match.uid}-${match.field}-${index}`,
                    },
                    h(
                      'div',
                      { className: 'cait-replacehead' },
                      h('span', null, `#${match.index + 1}`),
                      h(
                        'span',
                        { className: 'cait-replacefield' },
                        t(`replace.field.${match.field}`),
                      ),
                      h('span', { className: 'cait-replacecount' }, `×${match.count}`),
                    ),
                    h('div', { className: 'cait-replacebefore' }, match.before),
                    h('div', { className: 'cait-replaceafter' }, match.after),
                  ),
                ),
              )
            : h('p', { className: 'cait-mt-hint' }, t('replace.noResults')),
        )
      : null,
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'button',
        { className: 'cait-btn cait-btn-ghost', onClick: onClose, disabled: Boolean(busy) },
        t('modal.confirm.cancel'),
      ),
      undoCount
        ? h(
            'button',
            { className: 'cait-btn', onClick: onUndo, disabled: Boolean(busy) },
            t('replace.undo'),
          )
        : null,
      h(
        'button',
        {
          className: 'cait-btn',
          onClick: () => onPreview(form),
          disabled: Boolean(busy) || !form.query,
        },
        t('replace.preview'),
      ),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-primary',
          onClick: () => onApply(form),
          disabled: Boolean(busy) || !form.query || !preview?.total,
        },
        busy ? h(Spinner) : null,
        t('replace.apply'),
      ),
    ),
  )
}

function CommandPalette({ t, items, onClose, onRun }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus()
  }, [])
  const needle = query.trim().toLowerCase()
  const filtered = items.filter((item) => {
    if (!needle) return true
    return `${item.title} ${item.hint || ''}`.toLowerCase().includes(needle)
  })
  useEffect(() => {
    setActive(0)
  }, [query])
  const choose = (item) => {
    if (item) onRun(item)
  }
  return h(
    Modal,
    { title: t('palette.title'), onClose, wide: true },
    h('input', {
      ref: inputRef,
      className: 'cait-input cait-palette-input',
      value: query,
      placeholder: t('palette.placeholder'),
      onChange: (event) => setQuery(event.target.value),
      onKeyDown: (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          setActive((value) => Math.min(value + 1, Math.max(0, filtered.length - 1)))
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          setActive((value) => Math.max(value - 1, 0))
        } else if (event.key === 'Enter') {
          event.preventDefault()
          choose(filtered[active])
        }
      },
    }),
    h(
      'div',
      { className: 'cait-palette-list' },
      filtered.length
        ? filtered.map((item, index) =>
            h(
              'button',
              {
                type: 'button',
                key: item.id,
                className: `cait-palette-item${index === active ? ' active' : ''}`,
                onMouseEnter: () => setActive(index),
                onClick: () => choose(item),
              },
              h('span', { className: 'cait-palette-label' }, item.title),
              item.hint ? h('span', { className: 'cait-palette-hint' }, item.hint) : null,
            ),
          )
        : h('p', { className: 'cait-mt-hint' }, t('palette.empty')),
    ),
    h('p', { className: 'cait-palette-foot' }, t('palette.footer')),
  )
}

function ResourceModal({ t, doc, libraries, mounts, busy, onClose, onSave }) {
  const resources = doc.resources || {}
  const [inheritTm, setInheritTm] = useState(resources.inheritsTm !== false)
  const [inheritGlossary, setInheritGlossary] = useState(resources.inheritsGlossary !== false)
  const [tmIds, setTmIds] = useState(
    () => new Set(resources.tmIds ?? resources.effectiveTmIds ?? []),
  )
  const [glossaryIds, setGlossaryIds] = useState(
    () => new Set(resources.glossaryIds ?? resources.effectiveGlossaryIds ?? []),
  )
  const [defaultWriteTmId, setDefaultWriteTmId] = useState(resources.defaultWriteTmId || '')

  const allTm = libraries?.tm || []
  const allGlossary = libraries?.glossary || []
  const selectedTm = inheritTm ? mounts?.tmIds || [] : Array.from(tmIds)
  const selectedGlossary = inheritGlossary ? mounts?.glossaryIds || [] : Array.from(glossaryIds)
  const tmChoices = allTm.filter((library) => selectedTm.includes(library.tmId))
  const checkedTmIds = new Set(selectedTm)
  const checkedGlossaryIds = new Set(selectedGlossary)
  const defaultTm = tmChoices.some((library) => library.tmId === defaultWriteTmId)
    ? defaultWriteTmId
    : ''

  const toggleId = (setter, id) => {
    setter((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const librarySection = (
    label,
    all,
    idKey,
    checkedIds,
    inherit,
    setInherit,
    toggle,
    inheritLabel,
  ) =>
    h(
      'div',
      { className: 'cait-resource-section' },
      h(
        'div',
        { className: 'cait-resource-head' },
        h('strong', null, t(label)),
        h(
          'label',
          { className: 'cait-checkline' },
          h('input', {
            type: 'checkbox',
            checked: inherit,
            onChange: (event) => setInherit(event.target.checked),
          }),
          t(inheritLabel),
        ),
      ),
      h(
        'div',
        { className: 'cait-resource-list' },
        all.length === 0
          ? h('p', { className: 'cait-meta' }, t('resources.empty'))
          : all.map((library) =>
              h(
                'label',
                { key: library[idKey], className: 'cait-resource-row' },
                h('input', {
                  type: 'checkbox',
                  checked: checkedIds.has(library[idKey]),
                  disabled: inherit,
                  onChange: () => toggle(library[idKey]),
                }),
                h('span', { className: 'cait-resource-name' }, library.name),
                h('span', { className: 'cait-meta' }, library[idKey]),
              ),
            ),
      ),
    )

  return h(
    Modal,
    { title: t('resources.title'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('resources.hint')),
    h(
      'div',
      { className: 'cait-briefform' },
      librarySection(
        'resources.tm',
        allTm,
        'tmId',
        checkedTmIds,
        inheritTm,
        setInheritTm,
        (id) => toggleId(setTmIds, id),
        'resources.inheritTm',
      ),
      librarySection(
        'resources.glossary',
        allGlossary,
        'glossaryId',
        checkedGlossaryIds,
        inheritGlossary,
        setInheritGlossary,
        (id) => toggleId(setGlossaryIds, id),
        'resources.inheritGlossary',
      ),
      h(
        'label',
        { className: 'cait-field' },
        h('span', null, t('resources.defaultWrite')),
        h(
          'select',
          {
            className: 'cait-input',
            value: defaultTm,
            onChange: (event) => setDefaultWriteTmId(event.target.value),
          },
          h(
            'option',
            { value: '' },
            t(inheritTm ? 'resources.followDefault' : 'resources.firstBound'),
          ),
          tmChoices.map((library) =>
            h('option', { key: library.tmId, value: library.tmId }, library.name),
          ),
        ),
      ),
    ),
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
          className: 'cait-btn cait-btn-primary',
          disabled: Boolean(busy),
          onClick: () =>
            onSave({
              tmIds: inheritTm ? null : Array.from(tmIds),
              glossaryIds: inheritGlossary ? null : Array.from(glossaryIds),
              defaultWriteTmId: defaultTm || null,
            }),
        },
        busy ? h(Spinner) : null,
        t('resources.save'),
      ),
    ),
  )
}

function AnalysisModal({ t, analysis, busy, onClose }) {
  const download = (format) => {
    if (!analysis) return
    const pairs = [
      ['segments', analysis.segments],
      ['words', analysis.words],
      ['characters', analysis.characters],
      ['duplicates.groups', analysis.duplicates.groups],
      ['duplicates.segments', analysis.duplicates.segments],
      ['translated', analysis.translated],
      ['confirmed', analysis.confirmed],
      ['ice', analysis.buckets.ice],
      ['exact', analysis.buckets.exact],
      ['fuzzy85', analysis.buckets.fuzzy85],
      ['fuzzy70', analysis.buckets.fuzzy70],
      ['new', analysis.buckets.new],
      ['matched.segments', analysis.matched.segments],
      ['matched.percent', analysis.matched.percent],
      ['leverage.percent', analysis.leverage.percent],
      ['generatedAt', analysis.generatedAt],
    ]
    const content =
      format === 'json'
        ? JSON.stringify(analysis, null, 2)
        : ['metric,value', ...pairs.map(([key, value]) => `${key},${value}`)].join('\n')
    const type = format === 'json' ? 'application/json' : 'text/csv'
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${analysis.name || 'document'}-analysis.${format}`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const rows = analysis
    ? [
        ['analysis.segments', analysis.segments],
        ['analysis.words', analysis.words],
        ['analysis.characters', analysis.characters],
        ['analysis.duplicates', `${analysis.duplicates.segments} / ${analysis.duplicates.groups}`],
        ['analysis.translated', analysis.translated],
        ['analysis.confirmed', analysis.confirmed],
      ]
    : []
  const buckets = analysis
    ? [
        ['analysis.ice', analysis.buckets.ice],
        ['analysis.exact', analysis.buckets.exact],
        ['analysis.fuzzy85', analysis.buckets.fuzzy85],
        ['analysis.fuzzy70', analysis.buckets.fuzzy70],
        ['analysis.new', analysis.buckets.new],
      ]
    : []

  return h(
    Modal,
    { title: t('analysis.title'), onClose, wide: true },
    h('p', { className: 'cait-mt-hint', style: { marginTop: 0 } }, t('analysis.hint')),
    busy || !analysis
      ? h('div', { className: 'cait-empty' }, h(Spinner))
      : h(
          'div',
          { className: 'cait-analysis' },
          h(
            'div',
            { className: 'cait-analysis-grid' },
            rows.map(([label, value]) =>
              h(
                'div',
                { key: label, className: 'cait-analysis-stat' },
                h('span', null, t(label)),
                h('strong', null, String(value)),
              ),
            ),
          ),
          h(
            'div',
            { className: 'cait-analysis-grid' },
            buckets.map(([label, value]) =>
              h(
                'div',
                { key: label, className: 'cait-analysis-stat' },
                h('span', null, t(label)),
                h('strong', null, String(value)),
              ),
            ),
          ),
          h(
            'div',
            { className: 'cait-analysis-total' },
            h('span', null, `${t('analysis.matchRate')} ${analysis.matched.percent}%`),
            h('span', null, `${t('analysis.leverage')} ${analysis.leverage.percent}%`),
          ),
        ),
    h(
      'div',
      { className: 'cait-modal-actions' },
      h(
        'button',
        { className: 'cait-btn cait-btn-ghost', onClick: onClose, disabled: Boolean(busy) },
        t('analysis.close'),
      ),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-ghost',
          onClick: () => download('csv'),
          disabled: Boolean(busy) || !analysis,
        },
        t('analysis.exportCsv'),
      ),
      h(
        'button',
        {
          className: 'cait-btn cait-btn-primary',
          onClick: () => download('json'),
          disabled: Boolean(busy) || !analysis,
        },
        t('analysis.exportJson'),
      ),
    ),
  )
}

export {
  ImportDuplicateModal,
  DuplicateGroupsModal,
  MemoryBackfillModal,
  PrefillConfirmModal,
  RenameDocModal,
  ExportModal,
  SettingsModal,
  ConfirmModal,
  BriefModal,
  PresetModal,
  PresetDiffPanel,
  diffPresetText,
  splitPresetText,
  PresetConflictModal,
  LibraryIoModal,
  AiChatModal,
  TermModal,
  NoteModal,
  ReplaceModal,
  CommandPalette,
  ResourceModal,
  AnalysisModal,
  LanguageMismatchModal,
  LanguagePairModal,
}
