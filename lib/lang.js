import { CatError } from './errors.js'

/**
 * Legacy three-letter codes (ISO 639-2) and the few shorthand tags that turn
 * up in older stores, CSVs and hand-written presets. They are *aliases*, not
 * extra options: the dropdown only offers `BUILTIN_LANGUAGES` plus a custom
 * code, but a store written before 1.2.27 may still say `eng` or `zh`.
 */
export const LANGUAGE_ALIASES = Object.freeze({
  eng: 'en',
  zho: 'zh-CN',
  chi: 'zh-CN',
  cmn: 'zh-CN',
  zh: 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-hant': 'zh-TW',
  jpn: 'ja',
  kor: 'ko',
  deu: 'de',
  ger: 'de',
  fra: 'fr',
  fre: 'fr',
  spa: 'es',
  por: 'pt',
  rus: 'ru',
  ara: 'ar',
  ita: 'it',
  nld: 'nl',
  dut: 'nl',
  pol: 'pl',
  tur: 'tr',
  vie: 'vi',
  tha: 'th',
  ind: 'id',
  hin: 'hi',
})

/** The options the UI offers before "其它 / custom". */
export const BUILTIN_LANGUAGES = Object.freeze([
  'en',
  'en-US',
  'en-GB',
  'zh-CN',
  'zh-TW',
  'pt',
  'pt-BR',
  'pt-PT',
  'es',
  'es-ES',
  'es-419',
  'fr',
  'fr-FR',
  'fr-CA',
  'ja',
  'ko',
  'de',
  'ru',
  'ar',
  'it',
])

export const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/i

export function canonicalLanguage(value) {
  const lang = String(value ?? '').trim()
  if (!lang) return ''
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{1,34}$/.test(lang)) {
    throw new CatError('INVALID_LANGUAGE', `语言代码不合法: ${lang}`)
  }
  try {
    return Intl.getCanonicalLocales(lang.replace(/_/g, '-'))[0]
  } catch {
    throw new CatError('INVALID_LANGUAGE', `语言代码不合法: ${lang}`)
  }
}

function aliasOf(key) {
  if (LANGUAGE_ALIASES[key]) return LANGUAGE_ALIASES[key]
  const [base, ...rest] = key.split('-')
  if (!LANGUAGE_ALIASES[base]) return ''
  const mapped = LANGUAGE_ALIASES[base]
  // `zh-hant` has an explicit alias above; an unknown region (`eng-us`) keeps
  // the region and only hands the base to the alias table.
  return rest.length ? `${mapped.split('-')[0]}-${rest.join('-')}` : mapped
}

/**
 * Lenient normalisation for data that already exists: known aliases become
 * their canonical tag, unknown-but-plausible codes are kept as written, and a
 * value that is not a language tag at all falls back.
 */
export function normalizeLanguage(value, fallback = '') {
  const raw = String(value ?? '').trim()
  if (!raw) return fallback
  const key = raw.toLowerCase().replace(/_/g, '-')
  // 有地区的标签先交给 Intl 规范大小写（zh-cn → zh-CN），再决定是否套用别名，
  // 否则 `zh-cn` 会被基础别名 `zh → zh-CN` 拉成非规范的 `zh-cn`。
  let canonical = ''
  try {
    canonical = Intl.getCanonicalLocales(key)[0] || ''
  } catch {
    canonical = ''
  }
  const lower = canonical.toLowerCase()
  if (LANGUAGE_ALIASES[key]) return LANGUAGE_ALIASES[key]
  if (canonical && LANGUAGE_ALIASES[lower]) return LANGUAGE_ALIASES[lower]
  const [base, ...rest] = key.split('-')
  if (!rest.length && LANGUAGE_ALIASES[base]) return LANGUAGE_ALIASES[base]
  if (canonical) return canonical
  if (!LANGUAGE_CODE_PATTERN.test(key)) return fallback || raw
  return fallback || raw
}

/**
 * Strict normalisation for values coming from a form: anything that is not a
 * language tag is refused with a readable message instead of silently stored.
 */
export function assertLanguage(value, label = '语言') {
  const raw = String(value ?? '').trim()
  if (!raw) throw new CatError('LANGUAGE_INVALID', `${label}不能为空。`, 422)
  const normalized = normalizeLanguage(raw, '')
  if (!normalized || !LANGUAGE_CODE_PATTERN.test(normalized)) {
    throw new CatError(
      'LANGUAGE_INVALID',
      `${label}代码不合法：${raw}。请使用 en、zh-CN 这样的语言代码。`,
      422,
    )
  }
  return normalized
}

export function sameLanguage(a, b) {
  return normalizeLanguage(a, '').toLowerCase() === normalizeLanguage(b, '').toLowerCase()
}

export function assertLanguagePair(sourceLang, targetLang, labels = {}) {
  const source = assertLanguage(sourceLang, labels.source || '源语言')
  const target = assertLanguage(targetLang, labels.target || '目标语言')
  if (sameLanguage(source, target)) {
    throw new CatError('LANGUAGE_SAME_PAIR', '源语言与目标语言不能相同。', 422)
  }
  return { sourceLang: source, targetLang: target }
}

export function cleanLang(value, fallback) {
  const lang = String(value ?? '').trim()
  if (!lang) return fallback
  return normalizeLanguage(lang, fallback)
}

/**
 * Best-effort language code: a value that is not a language tag (a stray CSV
 * column, a term-level attribute) must not fail the whole import.
 */
export function safeLang(value, fallback = '') {
  const lang = String(value ?? '').trim()
  if (!lang) return fallback
  try {
    return canonicalLanguage(lang)
  } catch {
    return fallback
  }
}

export function restoredLang(value, fallback) {
  const lang = String(value ?? '').trim()
  if (!lang) return fallback
  const normalized = normalizeLanguage(lang, '')
  if (!normalized) throw new Error(`数据文件中的语言代码不合法: ${lang}`)
  return normalized
}
