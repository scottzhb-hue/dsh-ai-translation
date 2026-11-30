import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { projectRoot, readAuthoredClient } from './lib/client-source.mjs'
import { collectUsage, findDeadKeys } from './lib/locale-usage.mjs'

// 默认严格：死键即失败。只有显式 `--allow-dead-keys` 才降级为提示。
const strict = !process.argv.includes('--allow-dead-keys')
const { ZH, EN, JA } = await import(pathToFileURL(join(projectRoot, 'client', 'locales.js')).href)
const { PROJECT_DICTS, WORKFLOW_DICTS } = await import(pathToFileURL(join(projectRoot, 'client', 'locales-workflow.js')).href)
const DICTS = {
  zh: { ...ZH, ...WORKFLOW_DICTS.zh, ...PROJECT_DICTS.zh },
  en: { ...EN, ...WORKFLOW_DICTS.en, ...PROJECT_DICTS.en },
  ja: { ...JA, ...WORKFLOW_DICTS.ja, ...PROJECT_DICTS.ja },
}

let failed = false
const fail = (message) => {
  failed = true
  console.error(`✗ ${message}`)
}

// 1. 三本字典的键必须完全对齐：少一个键，界面就会掉到别的语言或直接显示键名。
const allKeys = new Set(Object.values(DICTS).flatMap((dict) => Object.keys(dict)))
for (const [lang, dict] of Object.entries(DICTS)) {
  const missing = [...allKeys].filter((key) => !(key in dict))
  if (missing.length) {
    fail(`${lang} 缺 ${missing.length} 个键：${missing.slice(0, 8).join(', ')}`)
  }
  const empty = Object.entries(dict).filter(
    ([, value]) => typeof value !== 'string' || !value.trim(),
  )
  if (empty.length) {
    fail(
      `${lang} 有 ${empty.length} 个空值：${empty
        .slice(0, 8)
        .map(([key]) => key)
        .join(', ')}`,
    )
  }
}

// 2. 占位符必须跨语言一致：翻译时漏写或改名，运行期就会把 `{count}` 原样显示出来。
const placeholders = (text) => new Set([...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]))
for (const key of allKeys) {
  const shapes = Object.entries(DICTS).map(([lang, dict]) => ({
    lang,
    names: [...placeholders(dict[key])].sort().join(','),
  }))
  const expected = shapes[0].names
  for (const shape of shapes.slice(1)) {
    if (shape.names !== expected) {
      fail(`${key} 的占位符不一致：${shapes.map((s) => `${s.lang}=[${s.names}]`).join(' ')}`)
    }
  }
}

// 3. locale/*.json 是另一条 i18n 通道，重叠的键必须与客户端字典同值。
const localeDir = join(projectRoot, 'locale')
for (const [lang, dict] of Object.entries(DICTS)) {
  const payload = JSON.parse(readFileSync(join(localeDir, `${lang}.json`), 'utf8'))
  for (const [key, value] of Object.entries(payload)) {
    if (key in dict && dict[key] !== value) {
      fail(`locale/${lang}.json 的 ${key} 与 client/locales.js 不一致`)
    }
  }
}

// 4. 死键：定义了但客户端源码里没有任何引用，界面永远不会走到它。
//
// 引用有三种写法（字面量 / 模板前缀 / 字符串拼接），细节见 scripts/lib/locale-usage.mjs。
// 允许清单 `scripts/locale-allowlist.json` 用于保留「暂时没有调用点但有意保留」的键，
// 每条都要写原因；清单里的键必须真实存在，避免清单本身腐烂。
const clientText = readAuthoredClient()

// 4b. 缺失键：源码里写死的 t('key') 必须真的存在，否则界面会原样显示键名（1.2.26 的 `modal.cancel`）。
// 只报「同族前缀存在」的键，避免把文件名、CSS 类名之类的点号字符串误判成文案键。
const usage = collectUsage(clientText)
const missingKeys = [...usage.literals].filter((key) => {
  if (allKeys.has(key)) return false
  const family = `${key.split('.')[0]}.`
  return [...allKeys].some((existing) => existing.startsWith(family))
})
for (const key of missingKeys) {
  fail(`缺失键 ${key}：源码里引用了，但三种语言的字典都没有定义`)
}
const allowlistPath = join(projectRoot, 'scripts', 'locale-allowlist.json')
let allowlist = []
try {
  allowlist = JSON.parse(readFileSync(allowlistPath, 'utf8'))
} catch {
  allowlist = []
}
if (!Array.isArray(allowlist)) fail('scripts/locale-allowlist.json 必须是字符串数组')

const { dead: unused, revived, unknownAllowed } = findDeadKeys([...allKeys], clientText, allowlist)
for (const entry of unknownAllowed) {
  fail(`允许清单里的 ${entry} 在字典中不存在，请删掉这一条`)
}

if (unused.length) {
  const message = `死键 ${unused.length} 个：${unused.slice(0, 10).join(', ')}`
  if (strict) fail(message)
  else console.log(`info: ${message}`)
}

// 允许清单里已经有调用点的条目也要清掉，否则清单会慢慢变成垃圾桶。
if (revived.length) {
  console.log(`info: 允许清单里 ${revived.length} 个键已有引用、可从清单移除：${revived.join(', ')}`)
}

if (failed) process.exit(1)
console.log(`i18n 键齐平：${allKeys.size} 个键 × ${Object.keys(DICTS).length} 种语言`)
