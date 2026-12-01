// Import and export translation presets as editable office files.
//
// The exported DOCX is a two-column table (field / content) with a fixed header
// and six fixed rows, so the user can edit the values in Word without changing
// the schema. Reading accepts the same DOCX and a two-column XLSX: both are
// parsed into the six brief fields, unknown rows are ignored with a warning.
import { CatError } from './errors.js'
import { BRIEF_FIELDS, BRIEF_LIMITS, cleanBriefValue } from './brief.js'
import { parseDocxDetailed } from './docx.js'
import { parseXlsx } from './xlsx.js'
import { createZip } from './zip.js'
import { now } from './text-utils.js'

export const PRESET_FILE_MARK = 'CAIT-PRESET v1'
export const PRESET_FILE_MAX_BYTES = 5 * 1024 * 1024
export const PRESET_MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

// Fixed label set. Every label is bilingual so the file stays readable for all
// three UI languages; matching only needs one of the aliases.
// Labels follow the 1.2.33 UI names (学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 /
// 风格样例). The legacy names stay in the alias lists so files exported by older versions
// keep importing; the English half is kept so an older version can still read a new file
// (it matches by the English word, except the multi-word "Do not translate" row).
const FIELDS = [
  { key: 'domain', label: '学科背景 Domain', aliases: ['学科背景', '领域', 'domain'] },
  { key: 'audience', label: '目标读者 Audience', aliases: ['目标读者', '读者', 'audience'] },
  { key: 'tone', label: '译文风格 Tone', aliases: ['译文风格', '语气', 'tone'] },
  { key: 'notes', label: '翻译细则 Notes', aliases: ['翻译细则', '细则', '备注', '说明', 'notes'] },
  { key: 'doNotTranslate', label: '不译说明 Do not translate', aliases: ['不译说明', '不译项', '不要翻译', 'do not translate', 'donottranslate', 'dnt'] },
  { key: 'styleSample', label: '风格样例 Style sample', aliases: ['风格样例', '风格示例', '示例', 'style sample', 'stylesample'] },
]

const HEADER_FIELD = ['字段', 'field', '項目', '字段名']
const HEADER_CONTENT = ['内容', 'content', '值', 'value']

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function cellXml(text, width, bold = false) {
  const lines = String(text ?? '').split(/\r?\n/)
  const paragraphs = lines
    .map(
      (line) =>
        `<w:p><w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`,
    )
    .join('')
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/></w:tcPr>${paragraphs}</w:tc>`
}

function paragraphXml(text, { bold = false, size = 20 } = {}) {
  return `<w:p><w:r><w:rPr>${bold ? '<w:b/>' : ''}<w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`
}

/** Build the preset DOCX: version line, edit rules, then the fixed table. */
export function buildPresetDocx({ scope = 'doc', brief = {}, name = '', exportedAt = now() } = {}) {
  const rows = FIELDS.map((field) => {
    const value = cleanBriefValue(field.key, brief?.[field.key]) || ''
    return `<w:tr>${cellXml(field.label, 2400, true)}${cellXml(value || '—', 6600)}</w:tr>`
  }).join('')
  const headerRow = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${cellXml('字段 Field', 2400, true)}${cellXml('内容 Content', 6600, true)}</w:tr>`
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>`
    + paragraphXml(`${PRESET_FILE_MARK} · scope=${scope} · ${String(exportedAt).slice(0, 16).replace('T', ' ')}${name ? ` · ${name}` : ''}`, { bold: true, size: 22 })
    + paragraphXml('使用说明：只修改「内容 Content」列的取值；请勿修改表头、字段名、行的顺序或数量。字段与结构由插件约定，改动后可能无法导入。', { size: 18 })
    + paragraphXml('How to edit: change the right column only. Do not rename fields, reorder rows, add columns, or delete rows — the schema is fixed by the plugin.', { size: 18 })
    + `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="2400"/><w:gridCol w:w="6600"/></w:tblGrid>${headerRow}${rows}</w:tbl>`
    + `<w:p/>`
    + paragraphXml('提示：值为空表示“不限制”；「风格样例」可以贴两三句有代表性的译文。', { size: 18 })
    + `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`
  return createZip([
    { name: '[Content_Types].xml', data: Buffer.from(contentTypes, 'utf8') },
    { name: '_rels/.rels', data: Buffer.from(rels, 'utf8') },
    { name: 'word/document.xml', data: Buffer.from(document, 'utf8') },
  ])
}

function normalizeLabel(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\s\u3000]+/g, ' ')
    .replace(/[（(].*?[)）]/g, '')
    .split('/')[0]
    .trim()
}

function matchesAlias(text, aliases) {
  if (!text) return false
  if (aliases.includes(text)) return true
  const tokens = text.split(/[\s·|/]+/).filter(Boolean)
  return aliases.some((alias) => tokens.includes(alias))
}

function matchHeader(fieldText, contentText) {
  const field = normalizeLabel(fieldText)
  const content = normalizeLabel(contentText)
  return matchesAlias(field, HEADER_FIELD) && matchesAlias(content, HEADER_CONTENT)
}

function matchField(label) {
  const normalized = normalizeLabel(label)
  return FIELDS.find((field) => matchesAlias(normalized, field.aliases)) || null
}

function rowsFromDocx(buffer) {
  const parsed = parseDocxDetailed(buffer)
  const tables = new Map()
  for (const paragraph of parsed.paragraphs) {
    const meta = paragraph.meta || {}
    if (meta.table === undefined) continue
    const row = meta.row || 0
    const cell = meta.cell || 0
    const table = meta.table
    if (!tables.has(table)) tables.set(table, new Map())
    const tableRows = tables.get(table)
    if (!tableRows.has(row)) tableRows.set(row, new Map())
    const rowCells = tableRows.get(row)
    rowCells.set(cell, [...(rowCells.get(cell) || []), paragraph.text])
  }
  const result = []
  for (const tableRows of tables.values()) {
    const ordered = [...tableRows.entries()].sort((left, right) => left[0] - right[0])
    const rows = ordered.map(([, cells]) => {
      const columns = [...cells.entries()].sort((left, right) => left[0] - right[0])
      return columns.map(([, texts]) => texts.join('\n'))
    })
    result.push(rows)
  }
  return { tables: result, mark: parsed.text.split('\n').find((line) => line.includes(PRESET_FILE_MARK)) || '' }
}

function rowsFromXlsx(buffer) {
  const segments = parseXlsx(buffer)
  return { tables: [segments.map((segment) => [segment.source || '', segment.target || ''])], mark: '' }
}

function collectFields(rows, warnings) {
  const fields = {}
  let headerIndex = -1
  for (let index = 0; index < rows.length; index += 1) {
    if (matchHeader(rows[index][0], rows[index][1])) {
      headerIndex = index
      break
    }
  }
  if (headerIndex < 0) {
    throw new CatError(
      'PRESET_TABLE_MISSING',
      '找不到「字段 Field / 内容 Content」表头。请使用插件导出的模板，或保持两列表格且首行为表头。',
      422,
    )
  }
  const unknown = []
  for (let index = headerIndex + 1; index < rows.length; index += 1) {
    const label = rows[index][0]
    const value = rows[index][1]
    if (!String(label ?? '').trim()) continue
    const field = matchField(label)
    if (!field) {
      unknown.push(String(label).trim())
      continue
    }
    const limit = BRIEF_LIMITS[field.key] || 2000
    const raw = String(value ?? '').trim()
    const normalized = /^[—-]$/.test(raw) ? '' : raw
    const trimmed = normalized.slice(0, limit).trim()
    if (trimmed) fields[field.key] = trimmed
  }
  if (unknown.length) warnings.push(`${unknown.length} 个未识别字段已忽略：${unknown.slice(0, 4).join('、')}${unknown.length > 4 ? '…' : ''}`)
  const missing = FIELDS.filter((field) => !fields[field.key]).map((field) => field.label.split(' ')[0])
  if (missing.length) warnings.push(`文件中缺少：${missing.join('、')}`)
  return fields
}

/** Parse a preset DOCX/XLSX buffer into the six brief fields plus warnings. */
export function parsePresetFile(buffer, fileName = '') {
  if (!Buffer.isBuffer(buffer) || !buffer.length) {
    throw new CatError('PRESET_FILE_EMPTY', '文件是空的，请重新选择。', 422)
  }
  if (buffer.length > PRESET_FILE_MAX_BYTES) {
    throw new CatError('PRESET_FILE_TOO_LARGE', '预设文件超过 5 MB，请精简后再导入。', 422)
  }
  if (buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
    throw new CatError('PRESET_FILE_INVALID', '不是有效的 DOCX/XLSX 文件（文件头不是 ZIP）。', 422)
  }
  const lower = String(fileName || '').toLowerCase()
  const isXlsx = lower.endsWith('.xlsx') || lower.endsWith('.xlsm')
  let parsed
  try {
    parsed = isXlsx ? rowsFromXlsx(buffer) : rowsFromDocx(buffer)
  } catch (error) {
    if (error instanceof CatError) throw error
    throw new CatError('PRESET_FILE_INVALID', `无法读取这个文件：${error.message}`, 422)
  }
  const warnings = []
  let fields = null
  for (const rows of parsed.tables) {
    try {
      const found = collectFields(rows, warnings)
      if (Object.keys(found).length) {
        fields = found
        break
      }
    } catch (error) {
      if (!(error instanceof CatError) || error.code !== 'PRESET_TABLE_MISSING') throw error
    }
  }
  if (!fields) {
    throw new CatError(
      'PRESET_TABLE_MISSING',
      '这张表里没有可用的预设字段。请用插件导出的模板填写，或至少保留两列表头和第 1 列字段名。',
      422,
    )
  }
  const scopeMatch = /scope=(project|doc)/.exec(parsed.mark || '')
  return {
    fields,
    warnings,
    scopeHint: scopeMatch ? scopeMatch[1] : '',
    sourceName: String(fileName || '').slice(0, 120),
    marked: Boolean(parsed.mark),
  }
}

export { FIELDS as PRESET_FILE_FIELDS, BRIEF_FIELDS }
