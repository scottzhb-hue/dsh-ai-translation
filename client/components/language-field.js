import { h, useEffect, useState } from '../react.js'
import { Icon } from './base.js'

/**
 * 语言对输入：内置常用语言 + 「其它（自定义代码）」。
 *
 * 存储的一直是语言代码（en / zh-CN / pt-BR …），界面上尽量显示人名语言名，
 * 代码作为次要信息。Intl.DisplayNames 需要当前语言，因此优先读 <html lang>。
 */
export const BUILTIN_LANGUAGE_CODES = [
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
]

const CUSTOM = '__custom__'
const BASE_WITH_VARIANTS = ['en', 'fr', 'pt', 'es']

/**
 * 1.2.51：基础码（en / fr / pt / es）不再从列表里隐藏——识别器返回的就是纯 `en`，
 * 隐藏后用户永远选不回来。基础项用「通用英语 · en」这种写法与地区变体区分。
 */
export function visibleLanguageCodes() {
  return BUILTIN_LANGUAGE_CODES
}

export function isBaseCode(code) {
  return BASE_WITH_VARIANTS.includes(code)
}
let displayNames = null

function uiLocale() {
  if (typeof document !== 'undefined' && document.documentElement?.lang) {
    return document.documentElement.lang
  }
  if (typeof navigator !== 'undefined' && navigator.language) return navigator.language
  return 'en'
}

function languageNames() {
  if (displayNames) return displayNames
  try {
    displayNames = new Intl.DisplayNames([uiLocale()], { type: 'language', fallback: 'code' })
  } catch {
    displayNames = null
  }
  return displayNames
}

// 中文变体按国内习惯命名，其余语言继续用系统名库。
const ZH_VARIANT_NAMES = {
  'zh-cn': '简体中文',
  'zh-hans': '简体中文',
  'zh-sg': '简体中文',
  'zh-tw': '繁體中文（台灣）',
  'zh-hk': '繁體中文（香港）',
  'zh-hant': '繁體中文',
}

/**「英语（美国）」这样的可读名；没有 Intl 数据时退回代码。 */
export function languageLabel(code, t) {
  const value = String(code || '')
  if (!value) return ''
  if (uiLocale().toLowerCase().startsWith('zh')) {
    const fixed = ZH_VARIANT_NAMES[value.toLowerCase()]
    if (fixed) return fixed
  }
  const api = languageNames()
  if (api) {
    try {
      const name = api.of(value)
      if (name && name !== value) return name
    } catch {
      /* fall through */
    }
  }
  return t ? t('lang.unknown', { code: value }) : value
}

function isBuiltin(code) {
  return BUILTIN_LANGUAGE_CODES.includes(code)
}

/**
 * 一个下拉 + 自定义输入。`onChange` 给出最终代码；自定义模式下输入框里的
 * 代码会在停止输入时提交（仍由服务端做最终校验）。
 */
export function LanguageField({ t, value, onChange, disabled = false, id }) {
  const [custom, setCustom] = useState(() => Boolean(value) && !isBuiltin(value))
  const [draft, setDraft] = useState(() => (isBuiltin(value) ? '' : String(value || '')))

  useEffect(() => {
    const builtin = isBuiltin(value)
    setCustom(!builtin && Boolean(value))
    setDraft(builtin ? '' : String(value || ''))
    // 只有外部值变化才同步；输入过程中不回写，避免光标跳动。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const selectValue = custom ? CUSTOM : value || ''

  return h(
    'span',
    { className: 'cait-langfield' },
    h(
      'select',
      {
        id,
        className: 'cait-input cait-langfield-select',
        value: selectValue,
        disabled,
        onChange: (event) => {
          const next = event.target.value
          if (next === CUSTOM) {
            setCustom(true)
            setDraft('')
            onChange('')
            return
          }
          setCustom(false)
          setDraft('')
          onChange(next)
        },
      },
      visibleLanguageCodes().map((code) =>
        h(
          'option',
          { key: code, value: code },
          isBaseCode(code)
            ? `${t('lang.general')}${languageLabel(code, t)} · ${code}`
            : `${languageLabel(code, t)} · ${code}`,
        ),
      ),
      custom && value && !isBuiltin(value)
        ? h('option', { key: '__current', value: value }, `${value} · ${t('lang.custom')}`)
        : null,
      h('option', { key: CUSTOM, value: CUSTOM }, t('lang.custom')),
    ),
    custom
      ? h('input', {
          className: 'cait-input cait-langfield-code',
          value: draft,
          disabled,
          placeholder: t('lang.customPlaceholder'),
          spellCheck: false,
          onChange: (event) => {
            const next = event.target.value.trim()
            setDraft(next)
            onChange(next)
          },
        })
      : null,
  )
}

/** 源 ↔ 目标 对调。放在两个语言选择中间。 */
export function SwapLanguages({ t, disabled, onSwap }) {
  return h(
    'button',
    {
      type: 'button',
      className: 'cait-btn cait-btn-ghost cait-langswap',
      title: t('lang.swap'),
      'aria-label': t('lang.swap'),
      disabled,
      onClick: onSwap,
    },
    h(Icon, { name: 'swap', size: 13 }),
  )
}
