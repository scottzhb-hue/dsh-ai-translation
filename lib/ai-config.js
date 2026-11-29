import { clamp, clampInt } from './similarity.js'

/**
 * AI 控制台：一份「生效配置」由全局设置和项目覆盖合成。
 *
 * 全局那份住在 settings 里（mt/review/chat 路由、features、ai.contexts、
 * ai.injection），项目那份是稀疏覆盖 project.ai：只存改过的键，没改的项
 * 自动跟随全局。文档级不做，避免第三个层级让「到底哪来的」说不清。
 */
export const AI_TASKS = ['translate', 'review', 'chat']
export const AI_FEATURES = ['suggestion', 'revise', 'review', 'chat']
export const AI_CONTEXT_TASKS = ['revise', 'review', 'chat']
export const MAX_CONTEXT_EACH = 8
export const MAX_CONTEXT_TOTAL = 8
export const MAX_GLOSSARY = 12
export const MAX_CONTEXT_CHARS = 600

const PROVIDER_MAX = 120
const MODEL_MAX = 200

export const DEFAULT_AI = {
  routes: {
    translate: { provider: '', model: '', temperature: 0.2 },
    review: { provider: '', model: '', temperature: 0 },
    chat: { provider: '', model: '', temperature: 0.3 },
  },
  features: { suggestion: true, revise: true, review: true, chat: true },
  contexts: {
    revise: { before: 3, after: 0 },
    review: { before: 3, after: 1 },
    chat: { before: 0, after: 0 },
  },
  injection: { glossary: true, glossaryMax: 12, brief: true, styleSample: true },
}

function clipText(value, max = MAX_CONTEXT_CHARS) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

/**
 * 单侧上限 8，但「前 + 后」合计不超过 8：保后文、压前文。
 * 顺序固定为先夹后文再夹前文，这样用户把后文调到 8 时前文自动变 0，
 * 而不是两个 8 都留着却悄悄截断。
 */
export function clampWindow(before, after) {
  const nextAfter = clampInt(after, 0, MAX_CONTEXT_EACH, 0)
  const nextBefore = clampInt(before, 0, Math.min(MAX_CONTEXT_EACH, MAX_CONTEXT_TOTAL - nextAfter), 0)
  return { before: nextBefore, after: nextAfter }
}

function normalizeRoute(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const route = {}
  if (raw.provider !== undefined) route.provider = String(raw.provider ?? '').trim().slice(0, PROVIDER_MAX)
  if (raw.model !== undefined) route.model = String(raw.model ?? '').trim().slice(0, MODEL_MAX)
  const temperature = Number(raw.temperature)
  if (Number.isFinite(temperature)) route.temperature = clamp(temperature, 0, 2)
  return Object.keys(route).length ? route : null
}

/** 全局那一份（稀疏归一，缺的键用默认值）。 */
export function normalizeAiConfig(raw) {
  const config = structuredClone(DEFAULT_AI)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return config
  for (const task of AI_TASKS) {
    const route = normalizeRoute(raw.routes?.[task])
    if (route) config.routes[task] = { ...config.routes[task], ...route }
  }
  if (raw.features && typeof raw.features === 'object' && !Array.isArray(raw.features)) {
    for (const key of AI_FEATURES) {
      if (typeof raw.features[key] === 'boolean') config.features[key] = raw.features[key]
    }
  }
  if (raw.contexts && typeof raw.contexts === 'object' && !Array.isArray(raw.contexts)) {
    for (const task of AI_CONTEXT_TASKS) {
      const window = raw.contexts[task]
      if (!window || typeof window !== 'object' || Array.isArray(window)) continue
      const current = config.contexts[task]
      config.contexts[task] = clampWindow(
        window.before === undefined ? current.before : window.before,
        window.after === undefined ? current.after : window.after,
      )
    }
  }
  if (raw.injection && typeof raw.injection === 'object' && !Array.isArray(raw.injection)) {
    if (typeof raw.injection.glossary === 'boolean') config.injection.glossary = raw.injection.glossary
    if (raw.injection.glossaryMax !== undefined) {
      config.injection.glossaryMax = clampInt(
        raw.injection.glossaryMax,
        0,
        MAX_GLOSSARY,
        config.injection.glossaryMax,
      )
    }
    if (typeof raw.injection.brief === 'boolean') config.injection.brief = raw.injection.brief
    if (typeof raw.injection.styleSample === 'boolean') {
      config.injection.styleSample = raw.injection.styleSample
    }
  }
  return config
}

/**
 * 项目那一份是稀疏覆盖：只保留出现过的键，空对象就等于「完全跟随全局」。
 * 路由用空字符串表示「这一项继承全局」，而不是「清空成无路由」。
 */
export function normalizeProjectAi(raw) {
  const ai = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return ai
  const routes = {}
  for (const task of AI_TASKS) {
    const route = normalizeRoute(raw.routes?.[task])
    if (route) routes[task] = route
  }
  if (Object.keys(routes).length) ai.routes = routes
  const features = {}
  for (const key of AI_FEATURES) {
    if (typeof raw.features?.[key] === 'boolean') features[key] = raw.features[key]
  }
  if (Object.keys(features).length) ai.features = features
  const contexts = {}
  for (const task of AI_CONTEXT_TASKS) {
    const window = raw.contexts?.[task]
    if (!window || typeof window !== 'object' || Array.isArray(window)) continue
    const entry = {}
    if (window.before !== undefined) entry.before = clampInt(window.before, 0, MAX_CONTEXT_EACH, 0)
    if (window.after !== undefined) entry.after = clampInt(window.after, 0, MAX_CONTEXT_EACH, 0)
    if (Object.keys(entry).length) contexts[task] = entry
  }
  if (Object.keys(contexts).length) ai.contexts = contexts
  const injection = {}
  if (typeof raw.injection?.glossary === 'boolean') injection.glossary = raw.injection.glossary
  if (raw.injection?.glossaryMax !== undefined) {
    injection.glossaryMax = clampInt(raw.injection.glossaryMax, 0, MAX_GLOSSARY, MAX_GLOSSARY)
  }
  if (typeof raw.injection?.brief === 'boolean') injection.brief = raw.injection.brief
  if (typeof raw.injection?.styleSample === 'boolean') injection.styleSample = raw.injection.styleSample
  if (Object.keys(injection).length) ai.injection = injection
  return ai
}

/**
 * 合成生效配置，同时记下每个键来自哪一层（'project' / 'global'），
 * 供控制台显示徽标和「恢复全局默认」按钮判断是否可点。
 */
export function effectiveAi(globalRaw, projectRaw) {
  const global = normalizeAiConfig(globalRaw)
  const project = normalizeProjectAi(projectRaw)
  const routes = {}
  const sources = { routes: {}, features: {}, contexts: {}, injection: {} }
  for (const task of AI_TASKS) {
    const base = global.routes[task]
    const override = project.routes?.[task] ?? {}
    const provider = override.provider !== undefined ? override.provider : base.provider
    const model = override.model !== undefined ? override.model : base.model
    const temperature = Number.isFinite(override.temperature) ? override.temperature : base.temperature
    routes[task] = { provider, model, temperature }
    sources.routes[task] = {
      provider: override.provider !== undefined && override.provider !== '' ? 'project' : 'global',
      model: override.model !== undefined && override.model !== '' ? 'project' : 'global',
      temperature: Number.isFinite(override.temperature) ? 'project' : 'global',
    }
  }
  const features = {}
  for (const key of AI_FEATURES) {
    const override = project.features?.[key]
    features[key] = typeof override === 'boolean' ? override : global.features[key]
    sources.features[key] = typeof override === 'boolean' ? 'project' : 'global'
  }
  const contexts = {}
  for (const task of AI_CONTEXT_TASKS) {
    const base = global.contexts[task]
    const override = project.contexts?.[task] ?? {}
    const window = clampWindow(
      override.before !== undefined ? override.before : base.before,
      override.after !== undefined ? override.after : base.after,
    )
    contexts[task] = window
    sources.contexts[task] = {
      before: override.before !== undefined ? 'project' : 'global',
      after: override.after !== undefined ? 'project' : 'global',
    }
  }
  const injection = {}
  for (const key of ['glossary', 'glossaryMax', 'brief', 'styleSample']) {
    const override = project.injection?.[key]
    injection[key] = override !== undefined ? override : global.injection[key]
    sources.injection[key] = override !== undefined ? 'project' : 'global'
  }
  return { routes, features, contexts, injection, sources, project: project, global }
}

export function aiFromSettings(settings) {
  return normalizeAiConfig({
    routes: {
      translate: {
        provider: settings.mt?.provider ?? '',
        model: settings.mt?.model ?? '',
        temperature: settings.mt?.temperature ?? 0.2,
      },
      review: {
        provider: settings.review?.provider ?? '',
        model: settings.review?.model ?? '',
        temperature: settings.review?.temperature ?? 0,
      },
      chat: {
        provider: settings.chat?.provider ?? '',
        model: settings.chat?.model ?? '',
        temperature: settings.chat?.temperature ?? 0.3,
      },
    },
    features: settings.features,
    contexts: settings.ai?.contexts,
    injection: settings.ai?.injection,
  })
}

/** 严格按窗口取前/后文，只长度受限、不跨段合并。 */
export function contextLines(doc, index, window) {
  const before = []
  const after = []
  const at = Number(index)
  if (!doc || !Array.isArray(doc.segments) || !Number.isInteger(at)) return { before, after }
  if (at < 0 || at >= doc.segments.length) return { before, after }
  for (let cursor = at - 1; cursor >= 0 && before.length < window.before; cursor -= 1) {
    const segment = doc.segments[cursor]
    const target = String(segment?.target ?? '').trim()
    if (!segment || !target) continue
    before.unshift(`previous: ${clipText(segment.source)} => ${clipText(target)}`)
  }
  for (let cursor = at + 1; cursor < doc.segments.length && after.length < window.after; cursor += 1) {
    const segment = doc.segments[cursor]
    if (!segment) continue
    const target = String(segment.target ?? '').trim()
    after.push(`next: ${clipText(segment.source)}${target ? ` => ${clipText(target)}` : ''}`)
  }
  return { before, after }
}

/**
 * 注入开关同样作用在 brief 上：关掉 brief 就整块不给，关掉风格样例只去掉
 * styleSample 字段，其余字段照给。
 */
export function briefForAi(brief, injection) {
  if (!brief || !injection.brief) return null
  if (injection.styleSample) return brief
  return { ...brief, styleSample: '' }
}

export function glossaryLimitForAi(ai) {
  if (!ai.injection.glossary) return 0
  return clampInt(ai.injection.glossaryMax, 0, MAX_GLOSSARY, MAX_GLOSSARY)
}

/** How many scalar overrides a project carries, for the project-detail badge. */
export function countAiOverrides(raw) {
  const sparse = normalizeProjectAi(raw)
  let count = 0
  const walk = (value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const item of Object.values(value)) walk(item)
    } else {
      count += 1
    }
  }
  walk(sparse)
  return count
}

export { clamp }
