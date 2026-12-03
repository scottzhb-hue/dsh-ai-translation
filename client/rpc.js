const API = '/cait/api/rpc'

// `code` is what the UI translates (client/errors.js); `message` is the fallback
// shown verbatim when a code has no copy yet, and `vars` fills placeholders such
// as the HTTP status.
class ClientError extends Error {
  constructor(message, code, vars) {
    super(message)
    this.name = 'ClientError'
    this.code = code
    this.vars = vars
  }
}

class RpcError extends ClientError {
  constructor(message, code, vars) {
    super(message, code, vars)
    this.name = 'RpcError'
  }
}

async function rpc(method, params = {}) {
  let response
  try {
    response = await fetch(API, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params }),
    })
  } catch (error) {
    // UI copy comes from the error code (client/errors.js); this is only a fallback.
    throw new RpcError(`Cannot reach the AI Translation service: ${error?.message ?? error}`, 'NETWORK')
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok || !payload?.ok) {
    const message = payload?.error?.message || `The AI Translation service returned HTTP ${response.status}`
    // 服务端可以带 vars（例如语言对不一致时的文档名与项目名）；保留 status 供其它文案使用。
throw new RpcError(message, payload?.error?.code || 'HTTP', { status: response.status, ...(payload?.error?.vars || {}) })
  }
  return payload.data
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function stripExtension(name) {
  return String(name || '').replace(/\.[^.]+$/, '')
}

function filePayload(file) {
  const extension = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase()
  if (
    extension === 'docx' ||
    extension === 'xlsx' ||
    extension === 'pptx' ||
    extension === 'epub' ||
    extension === 'doc' ||
    extension === 'docm' ||
    extension === 'xls' ||
    extension === 'xlsm' ||
    extension === 'ppt'
  ) {
    return file.arrayBuffer().then((buffer) => {
      const bytes = new Uint8Array(buffer)
      let binary = ''
      const chunk = 0x8000
      for (let offset = 0; offset < bytes.length; offset += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunk))
      }
      return { name: file.name, base64: btoa(binary) }
    })
  }
  return file.text().then((text) => ({ name: file.name, text }))
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime || 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename || 'cait-export'
  // Some embedded webviews ignore `download` and would navigate the whole panel
  // to the blob (the workbench then looks "crashed"). `_blank` keeps that
  // failure contained in a new window instead.
  link.target = '_blank'
  link.rel = 'noopener'
  document.body.appendChild(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }
}

function decodeBase64(value) {
  const binary = atob(String(value ?? ''))
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

async function copyText(value) {
  if (!navigator.clipboard?.writeText) {
    throw new ClientError('Clipboard is not available in this environment.', 'CLIPBOARD')
  }
  await navigator.clipboard.writeText(value)
}

export {
  ClientError,
  RpcError,
  rpc,
  escapeRegExp,
  formatBytes,
  stripExtension,
  filePayload,
  downloadFile,
  decodeBase64,
  copyText,
}
