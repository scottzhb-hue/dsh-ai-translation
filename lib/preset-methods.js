// Import / export translation presets as office files (DOCX / XLSX).
//
// Both methods live on the store so the RPC layer can expose them like any
// other handler. Import is read-only: it parses the file and returns the six
// brief fields for the dialog to merge; nothing is written until the user
// presses save, so the document → project inheritance order never changes.
import { CatError } from './errors.js'
import { normalizeBrief } from './brief.js'
import { buildPresetDocx, parsePresetFile, PRESET_MIME_DOCX } from './preset-file.js'
import { safeBaseName } from './text-utils.js'

export const presetMethods = {
  exportPreset({ scope = 'doc', brief = {}, name = '' } = {}) {
    if (scope !== 'doc' && scope !== 'project') {
      throw new CatError('PRESET_SCOPE_INVALID', '未知的预设类型，无法导出。', 422)
    }
    const clean = normalizeBrief(brief) || {}
    const label = scope === 'project' ? 'project' : 'document'
    const base = safeBaseName(`${String(name || label).trim() || label}-preset`) || `${label}-preset`
    return {
      scope,
      filename: `${base}.docx`,
      mime: PRESET_MIME_DOCX,
      content: buildPresetDocx({ scope, brief: clean, name: String(name || '').slice(0, 80) }),
    }
  },

  readPresetFile({ fileName = '', content = '' } = {}) {
    const text = String(content || '')
    if (!text) throw new CatError('PRESET_FILE_EMPTY', '文件是空的，请重新选择。', 422)
    const buffer = Buffer.from(text, 'base64')
    return parsePresetFile(buffer, String(fileName || '').slice(0, 200))
  },
}
