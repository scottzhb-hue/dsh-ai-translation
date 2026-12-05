/**
 * A tiny mirror of `lib/lang.js` for the browser. The server is still the
 * authority on language pairs, but the pickers must not grey out a project the
 * server would happily accept (1.2.58).
 */

const LANGUAGE_ALIASES = {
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
}

export function normalizeLanguage(value, fallback = '') {
  const raw = String(value ?? '').trim()
  if (!raw) return fallback
  const key = raw.toLowerCase().replace(/_/g, '-')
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
  return canonical || fallback || raw
}

export function zhScript(code) {
  const tag = String(code ?? '').toLowerCase()
  if (/hant|-tw|-hk|-mo/.test(tag)) return 'hant'
  return 'hans'
}

/**
 * `en`, `en-US`, `en-GB` are one family; `zh-CN` and `zh-TW` are not.
 * Same rule as `lib/lang.js` so the two sides agree.
 */
export function sameLanguageFamily(a, b) {
  const left = normalizeLanguage(a, '').toLowerCase()
  const right = normalizeLanguage(b, '').toLowerCase()
  if (!left || !right) return false
  if (left.split('-')[0] !== right.split('-')[0]) return false
  if (left.split('-')[0] === 'zh') return zhScript(left) === zhScript(right)
  return true
}
