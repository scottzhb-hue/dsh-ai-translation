export class CatError extends Error {
  // 1.2.49：`vars` 让界面能把具体对象名填进错误文案（例如语言对不一致时指出哪篇文档、哪个项目）；
  // 没有 vars 的旧错误完全不受影响。
  constructor(code, message, status = 400, vars = null) {
    super(message)
    this.name = 'CatError'
    this.code = code
    this.status = status
    this.vars = vars
  }
}
