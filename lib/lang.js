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

/** 中文的书写体系：简/繁属于不同语言族，不能因为都叫 zh 就互相放行。 */
function zhScript(code) {
  return /hant|-tw|-hk|-mo/.test(String(code || '').toLowerCase()) ? 'hant' : 'hans'
}

/**
 * 1.2.51：入项目时按「语言族」比较，而不是整串标签相等。
 *
 * en / en-GB / en-US 只是地区习惯不同（colour / color），算同一种语言；
 * zh-CN 与 zh-TW 简繁不同，仍算两个族。方向（源→目标）由调用方分别比较。
 */
export function sameLanguageFamily(a, b) {
  const left = normalizeLanguage(a, '').toLowerCase()
  const right = normalizeLanguage(b, '').toLowerCase()
  if (!left || !right) return false
  const leftBase = left.split('-')[0]
  const rightBase = right.split('-')[0]
  if (leftBase !== rightBase) return false
  if (leftBase === 'zh') return zhScript(left) === zhScript(right)
  return true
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

/**
 * 1.2.44: 轻量源语言识别——只用来给导入弹窗预选语言并对项目语言给出提醒，
 * 识别不出就返回空 code，绝不猜。按脚本（汉字/假名/谚文/西里尔等）先分大族，
 * 拉丁字母再靠高频虚词投票。
 */
const SCRIPT_RULES = [
  { code: 'ko', re: /[\uAC00-\uD7AF\u1100-\u11FF]/g },
  { code: 'ja', re: /[\u3040-\u30FF]/g },
  { code: 'th', re: /[\u0E00-\u0E7F]/g },
  { code: 'he', re: /[\u0590-\u05FF]/g },
  { code: 'ar', re: /[\u0600-\u06FF]/g },
  { code: 'ru', re: /[\u0400-\u04FF]/g },
  { code: 'hi', re: /[\u0900-\u097F]/g },
  { code: 'el', re: /[\u0370-\u03FF]/g },
]

const LATIN_WORDS = {
  en: 'the and of to in is that for with as was on but by this from at not have are be it'.split(' '),
  fr: "le la les des et est dans pour que qui pas une sur au avec ce il ne".split(' '),
  de: 'der die das und ist nicht mit auf für ein eine zu den von im sich dem'.split(' '),
  es: 'el la los las y que de en es por con para una del se al lo'.split(' '),
  pt: 'o a os as e que de em é um uma para com não do da se por'.split(' '),
  it: 'il la di che e un una per con non sono del della gli è'.split(' '),
  nl: 'de het een en van is dat op te zijn voor met niet aan'.split(' '),
  pl: 'i w na z się nie jest do to że oraz jak ale przez dla'.split(' '),
  tr: 've bir bu da de için ile olarak çok daha en gibi'.split(' '),
  id: 'dan yang di ke dari untuk dengan ini itu tidak pada adalah akan'.split(' '),
  vi: 'và của không được những trong là các người cho một này với'.split(' '),
  ro: 'și în de la este care un o pe cu pentru nu se din'.split(' '),
  sv: 'och att det som på är av för med till en ett inte'.split(' '),
  da: 'og at det som på er af for med til en et ikke'.split(' '),
}

function latinScores(sample) {
  const words = String(sample).toLowerCase().match(/[a-zà-öø-ÿ']+/g) || []
  if (!words.length) return { words: 0, scores: {} }
  const scores = {}
  for (const [code, list] of Object.entries(LATIN_WORDS)) {
    const set = new Set(list)
    let hits = 0
    for (const word of words) if (set.has(word)) hits += 1
    scores[code] = hits
  }
  return { words: words.length, scores }
}

export function detectTextLanguage(text) {
  const sample = String(text || '').slice(0, 6000)
  const letters = (sample.match(/[\p{L}]/gu) || []).length
  // 中日韩文字信息密度高：一句话就能定语言，不必等 40 个字母；拉丁字母才需要
  // 足够多的单词才能投票。
  if (letters < 8) return { code: '', confidence: 'low' }
  const counts = {}
  for (const rule of SCRIPT_RULES) {
    const matches = sample.match(rule.re)
    counts[rule.code] = matches ? matches.length : 0
  }
  const han = (sample.match(/[\u3400-\u4DBF\u4E00-\u9FFF]/g) || []).length
  counts.zh = han
  const share = (count) => count / letters
  if (counts.ko >= 8 && share(counts.ko) > 0.25) return { code: 'ko', confidence: 'high' }
  if (counts.ja >= 6) return { code: 'ja', confidence: 'high' }
  if (counts.zh >= 12 && share(counts.zh) > 0.25)
    return { code: 'zh-CN', confidence: share(counts.zh) > 0.5 ? 'high' : 'medium' }
  for (const code of ['th', 'he', 'ar', 'ru', 'hi', 'el']) {
    if (share(counts[code]) > 0.2) return { code, confidence: 'high' }
  }
  const { words, scores } = latinScores(sample)
  const latinLetters = (sample.match(/[a-zà-öø-ÿ]/gi) || []).length
  if (words < 6 || share(latinLetters) < 0.4) return { code: '', confidence: 'low' }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const [bestCode, bestHits] = ranked[0] || ['', 0]
  const second = ranked[1]?.[1] || 0
  if (bestHits < 2) return { code: '', confidence: 'low' }
  const strong = bestHits >= 4 && bestHits >= second * 1.6
  return { code: bestCode, confidence: strong ? 'high' : 'medium' }
}

/**
 * 文本是否「看起来就是 code 这门语言」。
 * 只在中/高置信度时返回 true：短句、纯数字、纯符号一律放过，
 * 免得把正常源文误判成「不译段」而不写记忆库。
 */
/** 1.2.56：短标题也要能判出来。目标语是中日韩时，只要这句绝大部分是
 * 对应脚本的字（≥2 个）就视为同语种候选，不依赖 8 字符门槛；
 * 拉丁文短句仍然不判，避免品牌名之类被误当不译段。 */
const TARGET_SCRIPTS = {
  zh: /[\u3400-\u4DBF\u4E00-\u9FFF]/g,
  ja: /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/g,
  ko: /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/g,
}

function scriptShareHint(text, code) {
  const base = String(code || "").toLowerCase().split("-")[0]
  const re = TARGET_SCRIPTS[base]
  if (!re) return false
  const sample = String(text || "").slice(0, 600)
  const letters = (sample.match(/[\p{L}]/gu) || []).length
  if (!letters) return false
  const hits = (sample.match(re) || []).length
  return hits >= 2 && hits / letters >= 0.8
}

export function looksLikeLanguage(text, code) {
  if (!text || !code) return false
  if (scriptShareHint(text, code)) return true
  const guess = detectTextLanguage(text)
  if (!guess?.code || guess.confidence === 'low') return false
  return sameLanguage(guess.code, code)
}
