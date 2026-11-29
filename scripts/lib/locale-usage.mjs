// 判断客户端源码是否真的引用了某个文案键。
//
// 三种引用方式都要覆盖，否则删除死键时会误伤活键：
//   a) 字面量     t('panel.save')
//   b) 模板前缀   t(`review.provider.${provider}`)
//   c) 字符串拼接 t('error.' + code)
//
// 本模块只做纯文本分析，不依赖文件系统，方便单测。
//
// 已知局限：`变量 + '.后缀'` 这种「后缀拼接」无法静态识别（需要知道所有前缀）。
// 客户端目前没有这种写法；若将来引入，请把键加入 scripts/locale-allowlist.json 并写明原因。

const LITERAL = /['"]([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)+)['"]/g
const TEMPLATE = /`([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)*)\.\$\{/g
const CONCAT = /['"]([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_]+)*)\.?['"]\s*\+/g

export function collectUsage(text) {
  const literals = new Set()
  for (const match of text.matchAll(LITERAL)) literals.add(match[1])
  const prefixes = new Set()
  for (const match of text.matchAll(TEMPLATE)) prefixes.add(`${match[1]}.`)
  for (const match of text.matchAll(CONCAT)) {
    prefixes.add(`${match[1].replace(/\.$/, '')}.`)
  }
  return {
    literals,
    prefixes: [...prefixes],
    referenced(key) {
      return this.literals.has(key) || this.prefixes.some((prefix) => key.startsWith(prefix))
    },
  }
}

export function findDeadKeys(keys, text, allowlist = []) {
  const usage = collectUsage(text)
  const allowed = new Set(allowlist)
  const dead = keys.filter((key) => !usage.referenced(key) && !allowed.has(key))
  const revived = allowlist.filter((key) => usage.referenced(key))
  const unknownAllowed = allowlist.filter((key) => !keys.includes(key))
  return { dead, revived, unknownAllowed }
}
