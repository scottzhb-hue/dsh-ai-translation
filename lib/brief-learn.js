// Learn a translation preset (the six brief fields) from reference documents.
//
// Three shapes: a bilingual file (source + target columns), a target-only file
// (a finished translation), and a pair of files (source + its translation).
// Each side may carry up to three files; one project may accumulate at most
// twelve sources and 200k characters across rounds. The result is returned to
// the client and never written here, so the user can review every field first.
import { CatError } from './errors.js'
import { BRIEF_FIELDS, BRIEF_LIMITS, cleanBriefValue } from './brief.js'
import { parseDocx } from './docx.js'
import { parseXlsx } from './xlsx.js'
import { collectStreamText } from './mt.js'
import { now } from './text-utils.js'

export const MAX_LEARN_FILES = 3
export const MAX_LEARN_ROUND_FILES = 12
export const MAX_LEARN_CHARS = 200000
export const MAX_SAMPLE_LINES = 60
export const MAX_SAMPLE_CHARS = 30000
const MAX_LINE_CHARS = 400

const FIELD_HINTS = {
  domain: 'subject area / genre, one short phrase',
  audience: 'who reads the translation and what they already know',
  tone: 'register and voice the translation should use',
  notes: 'other instructions a translator must follow',
  doNotTranslate: 'names, terms, citations that stay in the source language',
  styleSample: 'two or three representative target sentences copied from the reference',
}

function decodeBase64(value) {
  try {
    return Buffer.from(String(value || ''), 'base64')
  } catch {
    throw new CatError('LEARN_FILE_INVALID', '有文件无法读取，请重新选择。', 422)
  }
}

function sampleLines(text) {
  return String(text || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, MAX_SAMPLE_LINES)
    .map((line) => line.slice(0, MAX_LINE_CHARS))
}

function extractOne(file, role) {
  const name = String(file?.name || 'reference').slice(0, 200)
  const lower = name.toLowerCase()
  const buffer = decodeBase64(file?.base64)
  if (buffer.length > MAX_LEARN_CHARS) {
    throw new CatError('LEARN_TOO_LARGE', '参考文档内容过多，请分几次或只挑几段。', 422)
  }
  let lines = []
  let bilingual = false
  if (lower.endsWith('.xlsx')) {
    const parsed = parseXlsx(buffer)
    const segments = Array.isArray(parsed?.segments) ? parsed.segments : []
    lines = segments
      .map((segment) => {
        const source = String(segment?.source || '').trim()
        const target = String(segment?.target || '').trim()
        if (source && target) return `${source.slice(0, 200)} => ${target.slice(0, 200)}`
        return (target || source).slice(0, MAX_LINE_CHARS)
      })
      .filter(Boolean)
    bilingual = lines.some((line) => line.includes('=>'))
  } else if (lower.endsWith('.docx')) {
    lines = sampleLines(parseDocx(buffer))
  } else {
    lines = sampleLines(buffer.toString('utf8'))
  }
  const text = lines.join('\n')
  return {
    name,
    role,
    lines: lines.slice(0, MAX_SAMPLE_LINES),
    chars: text.length,
    truncated: lines.length >= MAX_SAMPLE_LINES || text.length >= MAX_SAMPLE_CHARS,
    bilingual,
  }
}

function parseFields(output) {
  const raw = String(output || '')
    .replace(/```[a-zA-Z]*/g, '')
    .replace(/```/g, '')
    .trim()
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start < 0 || end <= start) {
    throw new CatError('LEARN_EMPTY', 'AI 没有返回可用的归纳结果，请重试或手工填写。', 502)
  }
  let parsed
  try {
    parsed = JSON.parse(raw.slice(start, end + 1))
  } catch {
    throw new CatError('LEARN_EMPTY', 'AI 返回的归纳结果不是有效 JSON，请重试。', 502)
  }
  const fields = {}
  for (const field of BRIEF_FIELDS) {
    const value = parsed?.[field]
    if (typeof value === 'string' && value.trim()) {
      fields[field] = cleanBriefValue(field, value).slice(0, BRIEF_LIMITS[field])
    }
  }
  return fields
}

export const briefLearnMethods = {
  async learnPreset({
    files,
    mode = 'bilingual',
    target = 'doc',
    documentId,
    projectId,
    learnSources: existing = [],
  } = {}) {
    const list = Array.isArray(files) ? files : []
    const shape = mode === 'pair' || mode === 'target' ? mode : 'bilingual'
    const sources = list.filter((file) => file && file.role === 'source')
    const targets = list.filter((file) => file && file.role === 'target')
    const singles = list.filter((file) => file && file.role !== 'source' && file.role !== 'target')
    if (shape === 'pair' ? !sources.length || !targets.length : !singles.length) {
      throw new CatError(
        'LEARN_FILE_REQUIRED',
        shape === 'pair' ? '双文档模式需要原文与译文各至少一份。' : '请先选择参考文档。',
        422,
      )
    }
    if (sources.length > MAX_LEARN_FILES || targets.length > MAX_LEARN_FILES || singles.length > MAX_LEARN_FILES) {
      throw new CatError('LEARN_TOO_MANY_FILES', `每侧最多 ${MAX_LEARN_FILES} 个文档。`, 422)
    }
    const history = Array.isArray(existing) ? existing : []
    const previousFiles = history.reduce((sum, item) => sum + (Array.isArray(item?.sources) ? item.sources.length : 0), 0)
    const previousChars = history.reduce((sum, item) => sum + Number(item?.chars || 0), 0)
    if (previousFiles + list.length > MAX_LEARN_ROUND_FILES) {
      throw new CatError(
        'LEARN_PROJECT_LIMIT',
        `同一个项目累计最多参考 ${MAX_LEARN_ROUND_FILES} 份文档，已用 ${previousFiles} 份。可以新建项目，或先修改已有的预设。`,
        422,
      )
    }
    const extracted = list.map((file) => {
      const role = shape === 'pair' ? (file.role === 'target' ? 'target' : 'source') : 'single'
      return extractOne(file, role)
    })
    const totalChars = extracted.reduce((sum, item) => sum + item.chars, 0)
    if (previousChars + totalChars > MAX_LEARN_CHARS) {
      throw new CatError(
        'LEARN_PROJECT_CHARS',
        `同一个项目累计最多读取 ${Math.round(MAX_LEARN_CHARS / 10000)} 万字符，已用 ${Math.round(previousChars / 1000)}k。请分到其它项目，或只挑几段。`,
        422,
      )
    }
    const bilingual = shape === 'bilingual' && extracted.some((item) => item.bilingual)
    let sample = ''
    if (shape === 'pair') {
      sample = [
        `### SOURCE references`,
        extracted.filter((item) => item.role === 'source').map((item) => `## ${item.name}\n${item.lines.join('\n')}`).join('\n\n'),
        '',
        `### TARGET translations`,
        extracted.filter((item) => item.role === 'target').map((item) => `## ${item.name}\n${item.lines.join('\n')}`).join('\n\n'),
      ].join('\n')
    } else {
      sample = extracted.map((item) => `### ${item.name}\n${item.lines.join('\n')}`).join('\n\n')
    }
    sample = sample.slice(0, MAX_SAMPLE_CHARS)

    const route = await this.resolveMtRoute()
    if (route.mock) {
      throw new CatError(
        'LEARN_ROUTE_UNAVAILABLE',
        '未配置可用的 DSH 模型路由，暂时无法自动归纳；可以先手工填写预设。',
        503,
      )
    }
    const fieldsSpec = BRIEF_FIELDS.map((field) => `- ${field}: ${FIELD_HINTS[field]}`).join('\n')
    const intro =
      shape === 'pair'
        ? 'Below are SOURCE texts and their TARGET translations by the same translator the user wants to imitate. Learn the target style; use the source only to see what the translator keeps, adapts or leaves untranslated.'
        : shape === 'target'
          ? 'Below is finished target-language text with NO source text. Infer the preset from the target text alone and do not invent source-side facts.'
          : bilingual
            ? 'The references below contain source→target pairs from a translator the user wants to imitate.'
            : 'The references below are finished target-language texts the user wants to imitate.'
    const prompt = [
      intro,
      'Infer a translation preset for future jobs. Answer with ONE JSON object and nothing else.',
      'Use these keys, omit a key when the sample gives no evidence:',
      fieldsSpec,
      'Keep every value short (domain/tone ≤ 120 chars, styleSample ≤ 400 chars). Write the values in Chinese.',
      '',
      'Reference:',
      sample,
    ].join('\n')

    let output = ''
    try {
      const stream = await this.mtRuntime.stream({
        provider: route.provider,
        model: route.model,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
        system: 'You analyse reference translations and summarise their style as a compact translation brief.',
        temperature: 0.2,
        purpose: 'cait-preset-learn',
        signal: AbortSignal.timeout(60000),
      })
      output = await collectStreamText(stream)
    } catch (error) {
      this.logger?.warn?.(`CAIT: preset learning failed provider=${route.provider}: ${error?.message || error}`)
      throw new CatError(
        'LEARN_ROUTE_ERROR',
        `AI 归纳失败（${route.provider} / ${route.model}）：${error?.message || error}`,
        502,
      )
    }

    const at = now()
    const round = Math.floor(previousFiles / MAX_LEARN_FILES) + 1
    return {
      target: target === 'project' ? 'project' : 'doc',
      mode: shape,
      documentId: documentId || null,
      projectId: projectId || null,
      fields: parseFields(output),
      sources: extracted.map((item) => item.name),
      entry: {
        mode: 'round',
        shape,
        round,
        at,
        chars: totalChars,
        sources: extracted.map((item) => ({ name: item.name, role: item.role, chars: item.chars, truncated: item.truncated })),
        provider: route.provider,
        model: route.model,
      },
      quota: {
        files: previousFiles + list.length,
        maxFiles: MAX_LEARN_ROUND_FILES,
        chars: previousChars + totalChars,
        maxChars: MAX_LEARN_CHARS,
      },
      bilingual,
      learnedAt: at,
      provider: route.provider,
      model: route.model,
    }
  },
}
