import { CatError } from './errors.js'
import { briefPromptBlock } from './brief.js'
import { canonicalLanguage } from './lang.js'
import { collectStreamText } from './mt.js'
import { cleanText, now } from './text-utils.js'
import {
  briefForAi,
  contextLines,
  glossaryLimitForAi,
} from './ai-config.js'

const MAX_REVISE_CHARS = 4000
const MAX_SOURCE_CHARS = 4000

/**
 * Build the re-translation prompt without calling a model, so the AI console can
 * show exactly what will be sent and the method below cannot drift from it.
 */
export function buildRevisePrompt(store, doc, index, ai) {
  const segment = doc.segments[index]
  const source = cleanText(segment.source, '原文').slice(0, MAX_SOURCE_CHARS)
  if (!source) {
    throw new CatError('REVISE_EMPTY_SOURCE', '当前句段没有原文，无法重译。', 422)
  }
  const window = ai.contexts.revise
  const lines = contextLines(doc, index, window)
  const previous = [...lines.before, ...lines.after]
  const limit = glossaryLimitForAi(ai)
  const hits = limit
    ? store.findGlossaryHits(segment.source, doc.sourceLang, doc.id).slice(0, limit)
    : []
  const terms = hits.map(
    (hit) =>
      `- ${hit.term} => ${hit.target}${hit.forbidden ? ' (forbidden)' : ''}${
        hit.preferred ? ' (preferred)' : ''
      }`,
  )
  const brief = briefForAi(store.briefForDocument(doc), ai.injection)
  const src = canonicalLanguage(doc.sourceLang)
  const tgt = canonicalLanguage(doc.targetLang)
  const prompt = [
    `Translate ONE segment from ${src} to ${tgt}. This is a re-translation: aim for a publishable target text, not a literal rendering.`,
    'Return only the translated text. No quotes, no explanations, no segment numbers.',
    briefPromptBlock(brief),
    previous.length
      ? `Context segments (source => target, for tone and terminology continuity):\n${previous.join('\n')}`
      : '',
    terms.length ? `Glossary terms in this segment:\n${terms.join('\n')}` : '',
    `Source: ${source}`,
  ]
    .filter((part) => String(part ?? '').trim())
    .join('\n\n')
  const system =
    'You are a professional translator. Produce one fluent, accurate translation in the target language, following the brief and the glossary, and staying consistent with the previous segments.'
  return {
    source,
    prompt,
    system,
    context: {
      before: lines.before.length,
      after: lines.after.length,
      glossary: hits.length,
    },
  }
}

export const reviseMethods = {
  async reviseSegment({ documentId, index } = {}) {
    const doc = this.requireDocument(documentId)
    this.requireWritableDocumentProject(doc.id)
    const at = Number(index)
    this.findSegment(doc, at)
    const ai = this.effectiveAiFor(doc)
    const built = buildRevisePrompt(this, doc, at, ai)
    const { prompt, system, context } = built
    const started = Date.now()
    const local = this.mtLocalState?.() ?? { enabled: false }
    let text = ''
    let provider = 'local'
    let model = local.model || ''
    if (local.enabled && local.baseUrl && local.model) {
      text = await this.mtLocalChat({ system, prompt })
      if (!text) {
        throw new CatError(
          'REVISE_EMPTY',
          `本地 MT 没有返回译文（${local.baseUrl} / ${local.model}）。`,
          502,
        )
      }
    } else {
      const route = await this.resolveAiRoute('translate', doc)
      if (route.mock) {
        throw new CatError(
          'REVISE_UNAVAILABLE',
          'AI 重译需要可用的 DSH 模型路由；当前只有离线术语替换。',
          409,
        )
      }
      provider = route.provider
      model = route.model
      try {
        const stream = await this.mtRuntime.stream({
          provider,
          model,
          messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
          system,
          temperature: ai.routes.translate.temperature,
          purpose: 'cait-revise',
          signal: AbortSignal.timeout(60000),
        })
        text = await collectStreamText(stream)
      } catch (error) {
        this.logger?.warn?.(
          `CAIT: revise failed provider=${provider} model=${model}: ${error?.message || error}`,
        )
        throw new CatError(
          'REVISE_ROUTE_ERROR',
          `AI 重译调用失败（${provider} / ${model}）：${error?.message || error?.code || String(error)}`,
          502,
        )
      }
      if (!text) {
        throw new CatError('REVISE_EMPTY', '模型没有返回译文。', 502)
      }
    }
    const cleaned = cleanText(
      String(text)
        .replace(/^```[a-z]*\s*/i, '')
        .replace(/```$/, '')
        .replace(/^["'「]+|["'」]+$/g, ''),
      '译文',
    ).slice(0, MAX_REVISE_CHARS)
    if (!cleaned) throw new CatError('REVISE_EMPTY', '模型没有返回译文。', 502)
    const stamp = now()
    const segment = doc.segments[at]
    segment.revise = {
      text: cleaned,
      at: stamp,
      provider,
      model,
      before: context.before,
      after: context.after,
    }
    this.touch()
    this.schedulePersist?.()
    return {
      documentId: doc.id,
      index: at,
      revise: { ...segment.revise },
      provider,
      model,
      context: { before: context.before, after: context.after, glossary: context.glossary },
      latencyMs: Date.now() - started,
    }
  },

  clearRevise({ documentId, index } = {}) {
    const doc = this.requireDocument(documentId)
    const at = Number(index)
    const segment = this.findSegment(doc, at)
    delete segment.revise
    this.touch()
    this.schedulePersist?.()
    return { documentId: doc.id, index: at, revise: null }
  },
}

export { MAX_REVISE_CHARS }
