import { h, useState } from '../react.js'
import { Modal, Spinner } from './base.js'

/**
 * AI 控制台：一个弹窗，两个作用域。
 *
 * 「本项目」写 project.ai 的稀疏覆盖（只存改动过的键，空 = 跟随全局）；
 * 「全局默认」写 settings 里的同一组字段，供所有没覆盖它们的项目使用。
 * 两页共用一张表单，避免两处 UI 对同一批字段给出不同的解释。
 */
const TASKS = [
  ['translate', 'ai.task.translate'],
  ['review', 'ai.task.review'],
  ['chat', 'ai.task.chat'],
]
const FEATURES = [
  ['suggestion', 'ai.feature.suggestion'],
  ['revise', 'ai.feature.revise'],
  ['review', 'ai.feature.review'],
  ['chat', 'ai.feature.chat'],
]
const CONTEXTS = [
  ['revise', 'ai.task.revise'],
  ['review', 'ai.task.review'],
  ['chat', 'ai.task.chat'],
]

const PROVIDER_FALLBACK = [{ id: '', name: '' }]

function clone(value) {
  return JSON.parse(JSON.stringify(value ?? null))
}

function providersOf(mtRoutes) {
  const list = Array.isArray(mtRoutes?.providers) ? mtRoutes.providers : []
  return list.length ? list : PROVIDER_FALLBACK
}

function modelsOf(mtRoutes, providerId) {
  const route = providersOf(mtRoutes).find((item) => item.id === providerId)
  return Array.isArray(route?.models) ? route.models : []
}

function initialDraft(scope, data, settings) {
  if (scope === 'project') {
    const effective = clone(data?.effective) || {}
    return {
      routes: clone(effective.routes) || {},
      features: clone(effective.features) || {},
      contexts: clone(effective.contexts) || {},
      injection: clone(effective.injection) || {},
    }
  }
  return {
    routes: {
      translate: {
        provider: settings?.mt?.provider ?? '',
        model: settings?.mt?.model ?? '',
        temperature: settings?.mt?.temperature ?? 0.2,
      },
      review: {
        provider: settings?.review?.provider ?? '',
        model: settings?.review?.model ?? '',
        temperature: settings?.review?.temperature ?? 0,
      },
      chat: {
        provider: settings?.chat?.provider ?? '',
        model: settings?.chat?.model ?? '',
        temperature: settings?.chat?.temperature ?? 0.3,
      },
    },
    features: clone(settings?.features) || {},
    contexts: clone(settings?.ai?.contexts) || clone(data?.global?.contexts) || {},
    injection: clone(settings?.ai?.injection) || clone(data?.global?.injection) || {},
  }
}

/**
 * 「恢复跟随全局」的草稿：直接拿全局归一后的值。保存时 sparseFromDraft
 * 与之比较得到空对象，服务端随即删除 project.ai。
 */
function draftFromGlobal(data) {
  const global = clone(data?.global) || {}
  return {
    routes: clone(global.routes) || {},
    features: clone(global.features) || {},
    contexts: clone(global.contexts) || {},
    injection: clone(global.injection) || {},
  }
}

/** 项目那份只保留与全局不同的键，空对象表示完全跟随。 */
export function sparseFromDraft(draft, global) {
  const sparse = {}
  const routes = {}
  for (const [task] of TASKS) {
    const base = global?.routes?.[task] ?? {}
    const value = draft.routes?.[task] ?? {}
    const entry = {}
    if (value.provider !== base.provider && value.provider !== undefined) entry.provider = value.provider
    if (value.model !== base.model && value.model !== undefined) entry.model = value.model
    if (Number(value.temperature) !== Number(base.temperature) && value.temperature !== undefined) {
      entry.temperature = Number(value.temperature)
    }
    if (Object.keys(entry).length) routes[task] = entry
  }
  if (Object.keys(routes).length) sparse.routes = routes
  const features = {}
  for (const [key] of FEATURES) {
    const base = global?.features?.[key] !== false
    const value = draft.features?.[key] !== false
    if (value !== base) features[key] = value
  }
  if (Object.keys(features).length) sparse.features = features
  const contexts = {}
  for (const [task] of CONTEXTS) {
    const base = global?.contexts?.[task] ?? {}
    const value = draft.contexts?.[task] ?? {}
    const entry = {}
    if (Number(value.before) !== Number(base.before)) entry.before = Number(value.before) || 0
    if (Number(value.after) !== Number(base.after)) entry.after = Number(value.after) || 0
    if (Object.keys(entry).length) contexts[task] = entry
  }
  if (Object.keys(contexts).length) sparse.contexts = contexts
  const injection = {}
  const gInj = global?.injection ?? {}
  const value = draft.injection ?? {}
  for (const key of ['glossary', 'brief', 'styleSample']) {
    const base = gInj[key] !== false
    if ((value[key] !== false) !== base) injection[key] = value[key] !== false
  }
  if (Number(value.glossaryMax) !== Number(gInj.glossaryMax ?? 12)) {
    injection.glossaryMax = Math.max(0, Math.min(12, Number(value.glossaryMax) || 0))
  }
  if (Object.keys(injection).length) sparse.injection = injection
  return sparse
}

function clampPair(before, after) {
  const nextAfter = Math.max(0, Math.min(8, Number(after) || 0))
  const nextBefore = Math.max(0, Math.min(8, Math.min(8 - nextAfter, Number(before) || 0)))
  return { before: nextBefore, after: nextAfter }
}

function Section({ title, hint, children }) {
  return h(
    'section',
    { className: 'cait-ai-section' },
    h('div', { className: 'cait-ai-section-head' }, h('strong', null, title), hint ? h('span', null, hint) : null),
    children,
  )
}

function RouteRow({ t, task, draft, setDraft, mtRoutes, scope, locked = false, chip = '' }) {
  const route = draft.routes?.[task] ?? {}
  const providers = providersOf(mtRoutes)
  const models = modelsOf(mtRoutes, route.provider)
  const setRoute = (patch) =>
    setDraft((current) => ({
      ...current,
      routes: { ...current.routes, [task]: { ...(current.routes?.[task] || {}), ...patch } },
    }))
  return h(
    'div',
    { className: `cait-ai-row${locked ? ' is-locked' : ''}` },
    h('span', { className: 'cait-ai-label' }, t(`ai.task.${task}`)),
    h(
      'select',
      {
        className: 'cait-input',
        value: route.provider ?? '',
        disabled: locked,
        onChange: (event) => {
          const provider = event.currentTarget.value
          const next = modelsOf(mtRoutes, provider)
          setRoute({ provider, model: next[0]?.id ?? '' })
        },
      },
      scope === 'project' ? h('option', { value: '' }, t('ai.followGlobal')) : null,
      providers
        .filter((item) => item.id)
        .map((item) => h('option', { key: item.id, value: item.id }, item.name || item.id)),
    ),
    h(
      'select',
      {
        className: 'cait-input',
        value: route.model ?? '',
        disabled: locked,
        onChange: (event) => setRoute({ model: event.currentTarget.value }),
      },
      models.length
        ? models.map((item) => h('option', { key: item.id, value: item.id }, item.id))
        : h('option', { value: route.model ?? '' }, route.model || t('ai.modelPlaceholder')),
    ),
    h('input', {
      className: 'cait-input cait-ai-temp',
      type: 'number',
      min: 0,
      max: 2,
      step: 0.1,
      value: route.temperature ?? 0.2,
      disabled: locked,
      onChange: (event) => setRoute({ temperature: Number(event.currentTarget.value) || 0 }),
    }),
    locked && chip ? h('span', { className: 'cait-ai-chip' }, chip) : null,
  )
}

export function ProjectRequiredModal({ t, projects = [], busy, onClose, onResolve }) {
  const [projectId, setProjectId] = useState('')
  const [newName, setNewName] = useState('')
  // The caller may hand in the projects envelope instead of the list itself;
  // a non-array here used to throw "projects.filter is not a function" and
  // take the whole dialog down.
  const usable = (Array.isArray(projects) ? projects : []).filter(
    (item) => item.id !== 'project_inbox',
  )
  const picked = Boolean(projectId)
  const creating = Boolean(newName.trim())
  const ready = picked || creating
  return h(
    Modal,
    { title: t('ai.gateTitle'), onClose },
    h('p', { className: 'cait-ai-banner' }, t('ai.gateBody')),
    h(
      'div',
      { className: 'cait-gate-grid' },
      h(
        'div',
        { className: `cait-gate-card${picked ? ' is-active' : ' is-idle'}` },
        h('div', { className: 'cait-gate-head' }, t('ai.gateExisting')),
        usable.length
          ? h(
              'select',
              {
                className: 'cait-input',
                value: projectId,
                onChange: (event) => {
                  setProjectId(event.currentTarget.value)
                  if (event.currentTarget.value) setNewName('')
                },
              },
              h('option', { value: '' }, t('ai.gatePick')),
              usable.map((item) =>
                h(
                  'option',
                  { key: item.id, value: item.id },
                  `${item.name} · ${t('ai.gateDocs', { count: Number(item.documents) || 0 })}`,
                ),
              ),
            )
          : h('p', { className: 'cait-gate-empty' }, t('ai.gateNoProject')),
      ),
      h(
        'div',
        { className: `cait-gate-card${creating ? ' is-active' : ' is-idle'}` },
        h('div', { className: 'cait-gate-head' }, t('ai.gateCreate')),
        h('input', {
          className: 'cait-input',
          value: newName,
          placeholder: t('ai.gateNewName'),
          onChange: (event) => {
            setNewName(event.currentTarget.value)
            if (event.currentTarget.value.trim()) setProjectId('')
          },
        }),
      ),
    ),
    h(
      'div',
      { className: 'cait-gate-foot' },
      h('span', { className: 'cait-gate-hint' }, t('ai.gateContinueHint')),
      h(
        'div',
        { className: 'cait-modal-actions' },
        h(
          'button',
          { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose },
          t('panel.cancel'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'cait-btn',
            disabled: busy || !ready,
            onClick: () => onResolve({ projectId, newName }),
          },
          t('ai.gateContinue'),
        ),
      ),
    ),
  )
}

export function AiConsoleModal({
  t,
  scope,
  data,
  settings,
  mtRoutes,
  busy,
  preview,
  onClose,
  onScope,
  onSave,
  onPreview,
}) {
  const [draft, setDraft] = useState(() => initialDraft(scope, data, settings))
  const [task, setTask] = useState('revise')
  const setFeature = (key, value) =>
    setDraft((current) => ({ ...current, features: { ...current.features, [key]: value } }))
  const setWindow = (key, patch) =>
    setDraft((current) => {
      const merged = { ...(current.contexts?.[key] || {}), ...patch }
      return {
        ...current,
        contexts: { ...current.contexts, [key]: clampPair(merged.before, merged.after) },
      }
    })
  const setInjection = (patch) =>
    setDraft((current) => ({ ...current, injection: { ...current.injection, ...patch } }))

  const body = !data
    ? h('div', { className: 'cait-ai-loading' }, h(Spinner, null), t('ai.loading'))
    : h(
        'div',
        { className: 'cait-ai-console' },
        h(
          'div',
          { className: 'cait-ai-tabs' },
          h(
            'button',
            {
              type: 'button',
              className: `cait-chipbtn${scope === 'project' ? ' is-active' : ''}`,
              onClick: () => onScope('project'),
            },
            t('ai.scopeProject', { name: data.projectName || t('ai.noProject') }),
          ),
          h(
            'button',
            {
              type: 'button',
              className: `cait-chipbtn${scope === 'global' ? ' is-active' : ''}`,
              onClick: () => onScope('global'),
            },
            t('ai.scopeGlobal'),
          ),
        ),
        scope === 'project'
          ? h('p', { className: 'cait-ai-banner' }, t('ai.banner'))
          : h('p', { className: 'cait-ai-banner' }, t('ai.globalBanner')),

        h(
          Section,
          { title: t('ai.sectionRoutes'), hint: t('ai.routesHint') },
          h('p', { className: 'cait-ai-hint cait-ai-routehelp' }, t('ai.taskTranslateDef')),
          h('p', { className: 'cait-ai-hint cait-ai-routehelp' }, t('ai.taskReviewDef')),
          h('p', { className: 'cait-ai-hint cait-ai-routehelp' }, t('ai.taskChatDef')),
          TASKS.map(([key]) =>
            h(RouteRow, {
              key,
              t,
              task: key,
              draft,
              setDraft,
              mtRoutes,
              scope,
              locked: key === 'translate' && Boolean(data.local?.enabled),
              chip: t('ai.localChip'),
            }),
          ),
          h('p', { className: 'cait-ai-hint cait-ai-localhint' }, t('ai.localNote')),
        ),
        h(
          Section,
          { title: t('ai.sectionFeatures') },
          h(
            'div',
            { className: 'cait-ai-checks' },
            FEATURES.map(([key, label]) =>
              h(
                'label',
                { key, className: 'cait-ai-check' },
                h('input', {
                  type: 'checkbox',
                  checked: draft.features?.[key] !== false,
                  onChange: (event) => setFeature(key, event.currentTarget.checked),
                }),
                t(label),
              ),
            ),
          ),
        ),
        h(
          Section,
          { title: t('ai.sectionContext'), hint: t('ai.contextHint') },
          CONTEXTS.map(([key, label]) =>
            h(
              'div',
              { key, className: 'cait-ai-row cait-ai-context-row' },
              h('span', { className: 'cait-ai-label' }, t(label)),
              h('input', {
                className: 'cait-input cait-ai-num',
                type: 'number',
                min: 0,
                max: 8,
                value: draft.contexts?.[key]?.before ?? 0,
                onChange: (event) => setWindow(key, { before: Number(event.currentTarget.value) }),
              }),
              h('span', { className: 'cait-ai-hint' }, t('ai.before')),
              h('input', {
                className: 'cait-input cait-ai-num',
                type: 'number',
                min: 0,
                max: 8,
                value: draft.contexts?.[key]?.after ?? 0,
                onChange: (event) => setWindow(key, { after: Number(event.currentTarget.value) }),
              }),
              h('span', { className: 'cait-ai-hint' }, t('ai.after')),
            ),
          ),
          h('p', { className: 'cait-ai-hint' }, t('ai.contextTotalHint')),
        ),
        h(
          Section,
          { title: t('ai.sectionInjection') },
          h(
            'div',
            { className: 'cait-ai-checks' },
            h(
              'label',
              { className: 'cait-ai-check' },
              h('input', {
                type: 'checkbox',
                checked: draft.injection?.glossary !== false,
                onChange: (event) => setInjection({ glossary: event.currentTarget.checked }),
              }),
              t('ai.injectGlossary'),
            ),
            h('input', {
              className: 'cait-input cait-ai-num',
              type: 'number',
              min: 0,
              max: 12,
              value: draft.injection?.glossaryMax ?? 12,
              onChange: (event) => setInjection({ glossaryMax: Number(event.currentTarget.value) || 0 }),
            }),
            h(
              'label',
              { className: 'cait-ai-check' },
              h('input', {
                type: 'checkbox',
                checked: draft.injection?.brief !== false,
                onChange: (event) => setInjection({ brief: event.currentTarget.checked }),
              }),
              t('ai.injectBrief'),
            ),
            h(
              'label',
              { className: 'cait-ai-check' },
              h('input', {
                type: 'checkbox',
                checked: draft.injection?.styleSample !== false,
                onChange: (event) => setInjection({ styleSample: event.currentTarget.checked }),
              }),
              t('ai.injectStyle'),
            ),
          ),
        ),
        h(
          Section,
          { title: t('ai.sectionPreview'), hint: t('ai.previewHint') },
          h(
            'div',
            { className: 'cait-ai-row' },
            h(
              'select',
              {
                className: 'cait-input',
                value: task,
                onChange: (event) => setTask(event.currentTarget.value),
              },
              h('option', { value: 'revise' }, t('ai.task.revise')),
              h('option', { value: 'review' }, t('ai.task.review')),
              h('option', { value: 'chat' }, t('ai.task.chat')),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'cait-btn cait-btn-ghost',
                disabled: preview?.busy,
                onClick: () => onPreview(task),
              },
              t('ai.preview'),
            ),
            preview?.busy ? h(Spinner, null) : null,
          ),
          preview?.error
            ? h('p', { className: 'cait-ai-error' }, preview.error)
            : preview?.result
              ? h(
                  'div',
                  { className: 'cait-ai-preview' },
                  h(
                    'div',
                    { className: 'cait-ai-preview-meta' },
                    `${preview.result.route?.provider || '-'} / ${preview.result.route?.model || '-'} · ${t(
                      'ai.previewChars',
                      { count: preview.result.chars },
                    )}`,
                  ),
                  h('pre', null, preview.result.prompt || preview.result.system || ''),
                )
              : null,
        ),
      )

  return h(
    Modal,
    { title: t('ai.consoleTitle'), onClose, wide: true },
    body,
    h(
      'div',
      { className: 'cait-modal-actions' },
      scope === 'project'
        ? h(
            'button',
            {
              type: 'button',
              className: 'cait-btn cait-btn-ghost',
              disabled: busy || !data,
              onClick: () => onSave('project', draftFromGlobal(data)),
            },
            t('ai.resetProject'),
          )
        : null,
      h('button', { type: 'button', className: 'cait-btn cait-btn-ghost', onClick: onClose }, t('panel.cancel')),
      h(
        'button',
        {
          type: 'button',
          className: 'cait-btn',
          disabled: busy || !data,
          onClick: () => onSave(scope, draft),
        },
        t(scope === 'global' ? 'ai.saveGlobal' : 'ai.saveProject'),
      ),
    ),
  )
}
