/**
 * 1.2.56: 批量报告/导出的文件名。
 * 规则（用户 m07400 拍板）：单篇「项目名-文档名-定稿-YYYYMMDD.ext」；
 * 多篇「项目名-首篇名等N篇-报告-YYYYMMDD.ext」；跨项目用「多项目」，
 * 中转站用「中转站」；日期取本地时间；非法字符换下划线；上限 120 字。
 */
const INVALID = /[\\/:*?"<>|\r\n\t]/g
const MAX_BASE = 120

export function sanitizeName(text, max = MAX_BASE) {
  const value = String(text ?? "")
    .replace(INVALID, "_")
    .replace(/\s+/g, " ")
    .trim()
  const sliced = Array.from(value).slice(0, max).join("")
  return sliced.replace(/^[. ]+|[. ]+$/g, "")
}

export function todayStamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0")
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
}

/** 一组文档的共同「项目域」：单项目用项目名，跨项目用「多项目」。 */
export function scopeName(projectNames = []) {
  const names = [...new Set((Array.isArray(projectNames) ? projectNames : []).filter(Boolean))]
  if (!names.length) return "中转站"
  if (names.length === 1) return sanitizeName(names[0]) || "项目"
  return "多项目"
}

/** 命名主干（不含扩展名）。verb 是 报告 / 定稿 / 导出。 */
export function reportBaseName({ projectNames = [], documents = [], verb = "报告", keepExtension = false } = {}) {
  const docs = Array.isArray(documents) ? documents.filter((doc) => doc && (doc.name || doc)) : []
  const names = docs.map((doc) => String(doc.name ?? doc))
  const scope = scopeName(projectNames)
  const verbText = sanitizeName(verb) || "报告"
  const stamp = todayStamp()
  if (!names.length) return sanitizeName(`${scope}-${verbText}-${stamp}`)
  const first = names[0]
  const showExt = keepExtension || names.length === 1
  const firstName = showExt ? first : first.replace(/\.[A-Za-z0-9]{1,6}$/, "")
  const label = names.length === 1 ? firstName : `${firstName}等${names.length}篇`
  return sanitizeName(`${scope}-${label}-${verbText}-${stamp}`)
}
