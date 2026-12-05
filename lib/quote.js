/**
 * 报价：把「这份稿子多少钱」变成可解释的算式。
 *
 * 单价按 1k 词（或 1k 字符 / 词），每个匹配档位乘一个折扣系数：
 * 100% 与 ICE 几乎不用动笔，85–99% 只需轻改，70–84% 要重写一部分，新句段全价。
 * 这是本地工具的估算，不替代合同——所以每一项都写清字数与系数，方便译员自己核对。
 */

import { CatError } from './errors.js'
import { classifyLeverage } from './analysis.js'
import { countWords, csvCell, withBom } from './text-utils.js'
import { clamp } from './similarity.js'

const UNITS = { per1000words: '1k 词', per1000chars: '1k 字符', perword: '词' }
const BUCKET_LABELS = {
  ice: 'ICE / 上下文匹配',
  exact: '100% 匹配',
  fuzzy85: '85–99%',
  fuzzy70: '70–84%',
  new: '新句段',
}

function quoteSettings(settings) {
  const quote = settings.quote ?? {}
  return {
    currency: String(quote.currency ?? 'CNY'),
    unit: UNITS[quote.unit] ? quote.unit : 'per1000words',
    rate: Number(quote.rate) >= 0 ? Number(quote.rate) : 0,
    minimum: Number(quote.minimum) >= 0 ? Number(quote.minimum) : 0,
    discounts: {
      ice: Number(quote.discounts?.ice ?? 0.3),
      exact: Number(quote.discounts?.exact ?? 0.3),
      fuzzy85: Number(quote.discounts?.fuzzy85 ?? 0.6),
      fuzzy70: Number(quote.discounts?.fuzzy70 ?? 0.8),
      new: Number(quote.discounts?.new ?? 1),
    },
  }
}

function round2(value) {
  return Math.round(value * 100) / 100
}

/**
 * Shared maths for both a single document (per-segment TM lookups) and a whole
 * project (bucket totals already aggregated by analyzeDocument). Keeping one
 * function means a project quote can never drift from the sum of its parts.
 */
function buildQuote(config, sums) {
  const quantity = (bucket) =>
    config.unit === 'per1000words'
      ? (sums.wordBuckets[bucket] ?? 0) / 1000
      : config.unit === 'per1000chars'
        ? (sums.charBuckets[bucket] ?? 0) / 1000
        : (sums.wordBuckets[bucket] ?? 0)
  const lines = Object.keys(BUCKET_LABELS).map((bucket) => {
    const amount = quantity(bucket) * config.rate * config.discounts[bucket]
    return {
      bucket,
      label: BUCKET_LABELS[bucket],
      segments: sums.counts[bucket] ?? 0,
      words: sums.wordBuckets[bucket] ?? 0,
      characters: sums.charBuckets[bucket] ?? 0,
      quantity: round2(quantity(bucket)),
      discount: config.discounts[bucket],
      amount: round2(amount),
    }
  })
  const subtotal = round2(lines.reduce((sum, line) => sum + line.amount, 0))
  return { lines, subtotal, total: round2(Math.max(subtotal, config.minimum)) }
}

export const quoteMethods = {
  quoteState() {
    const config = quoteSettings(this.settings)
    return { ...config, unitLabel: UNITS[config.unit], buckets: BUCKET_LABELS }
  },

  setQuote({ currency, unit, rate, minimum, discounts } = {}) {
    const current = quoteSettings(this.settings)
    const next = {
      currency: currency === undefined ? current.currency : String(currency).trim().toUpperCase().slice(0, 8),
      unit: unit === undefined ? current.unit : UNITS[unit] ? unit : current.unit,
      rate: rate === undefined ? current.rate : clamp(Number(rate) || 0, 0, 1e6),
      minimum: minimum === undefined ? current.minimum : clamp(Number(minimum) || 0, 0, 1e9),
      discounts: { ...current.discounts },
    }
    if (discounts && typeof discounts === 'object' && !Array.isArray(discounts)) {
      for (const key of Object.keys(BUCKET_LABELS)) {
        if (discounts[key] === undefined) continue
        next.discounts[key] = clamp(Number(discounts[key]) || 0, 0, 3)
      }
    }
    this.settings.quote = next
    this.touch()
    this.persist()
    return this.quoteState()
  },

  /**
   * Quote a set of documents together: per-document subtotals plus one combined
   * total, so the project-wide minimum is applied once instead of per document.
   */
  quoteDocuments({ documentIds } = {}) {
    const ids = Array.isArray(documentIds) ? documentIds : []
    const docs = ids.map((id) => this.requireDocument(id))
    if (!docs.length) throw new CatError('DOCUMENT_IDS_REQUIRED', '请至少选择一篇文档。', 422)
    const config = quoteSettings(this.settings)
    const sumsOf = (doc) => {
      const counts = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
      const wordBuckets = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
      const charBuckets = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
      let totalWords = 0
      let totalCharacters = 0
      for (const segment of doc.segments) {
        const source = String(segment.source ?? '')
        if (!source.trim()) continue
        const words = countWords(source)
        const chars = Array.from(source).length
        totalWords += words
        totalCharacters += chars
        const result = this.lookupTM({ query: source, threshold: 0.7, limit: 1, documentId: doc.id })
        const bucket = classifyLeverage(result.matches[0])
        counts[bucket] += 1
        wordBuckets[bucket] += words
        charBuckets[bucket] += chars
      }
      return { counts, wordBuckets, charBuckets, totalWords, totalCharacters }
    }

    const totals = {
      counts: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
      wordBuckets: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
      charBuckets: { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 },
    }
    let totalWords = 0
    let totalCharacters = 0
    let segmentCount = 0
    const clients = new Set()
    const batches = new Set()
    const documents = docs.map((doc) => {
      const sums = sumsOf(doc)
      for (const key of Object.keys(totals.counts)) {
        totals.counts[key] += sums.counts[key]
        totals.wordBuckets[key] += sums.wordBuckets[key]
        totals.charBuckets[key] += sums.charBuckets[key]
      }
      totalWords += sums.totalWords
      totalCharacters += sums.totalCharacters
      segmentCount += doc.segments.length
      if (doc.client) clients.add(doc.client)
      if (doc.batch) batches.add(doc.batch)
      return {
        documentId: doc.id,
        title: doc.name,
        client: doc.client ?? '',
        batch: doc.batch ?? '',
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang,
        totalWords: sums.totalWords,
        totalCharacters: sums.totalCharacters,
        segments: doc.segments.length,
        buckets: sums.counts,
        subtotal: buildQuote(config, sums).subtotal,
      }
    })
    const overall = buildQuote(config, totals)
    return {
      title: documents.length === 1 ? documents[0].title : `${documents.length} 篇文档`,
      client: [...clients].join(' / '),
      batch: [...batches].join(' / '),
      sourceLang: docs[0].sourceLang,
      targetLang: docs[0].targetLang,
      currency: config.currency,
      unit: config.unit,
      unitLabel: UNITS[config.unit],
      rate: config.rate,
      minimum: config.minimum,
      documents,
      totalWords,
      totalCharacters,
      segments: segmentCount,
      buckets: totals.counts,
      lines: overall.lines,
      subtotal: overall.subtotal,
      total: overall.total,
      generatedAt: new Date().toISOString(),
    }
  },

  quoteDocument({ documentId } = {}) {
    const doc = this.requireDocument(documentId)
    const config = quoteSettings(this.settings)
    const buckets = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
    const wordBuckets = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
    const charBuckets = { ice: 0, exact: 0, fuzzy85: 0, fuzzy70: 0, new: 0 }
    let totalWords = 0
    let totalChars = 0

    for (let index = 0; index < doc.segments.length; index += 1) {
      const segment = doc.segments[index]
      const source = String(segment.source ?? '')
      if (!source.trim()) continue
      const segmentWords = countWords(source)
      const segmentChars = Array.from(source).length
      totalWords += segmentWords
      totalChars += segmentChars
      const result = this.lookupTM({ query: source, threshold: 0.7, limit: 1, documentId: doc.id, index })
      const bucket = classifyLeverage(result.matches[0])
      buckets[bucket] += 1
      wordBuckets[bucket] += segmentWords
      charBuckets[bucket] += segmentChars
    }

    const { lines, subtotal, total } = buildQuote(config, {
      counts: buckets,
      wordBuckets,
      charBuckets,
    })

    return {
      documentId: doc.id,
      title: doc.name,
      client: doc.client ?? '',
      batch: doc.batch ?? '',
      sourceLang: doc.sourceLang,
      targetLang: doc.targetLang,
      currency: config.currency,
      unit: config.unit,
      unitLabel: UNITS[config.unit],
      rate: config.rate,
      minimum: config.minimum,
      totalWords,
      totalCharacters: totalChars,
      segments: doc.segments.length,
      buckets,
      lines,
      subtotal,
      total,
      generatedAt: new Date().toISOString(),
    }
  },

  /**
   * Quote from pre-aggregated numbers (a whole project), without walking every
   * segment again. `buckets` are segment counts, `wordBuckets` / `charBuckets`
   * the same buckets measured in words and characters.
   */
  quoteSummary({
    title = '',
    client = '',
    sourceLang = '',
    targetLang = '',
    segments = 0,
    totalWords = 0,
    totalCharacters = 0,
    buckets = {},
    wordBuckets = {},
    charBuckets = {},
  } = {}) {
    const config = quoteSettings(this.settings)
    const { lines, subtotal, total } = buildQuote(config, {
      counts: buckets,
      wordBuckets,
      charBuckets,
    })
    return {
      title,
      client,
      sourceLang,
      targetLang,
      currency: config.currency,
      unit: config.unit,
      unitLabel: UNITS[config.unit],
      rate: config.rate,
      minimum: config.minimum,
      totalWords,
      totalCharacters,
      segments,
      buckets,
      lines,
      subtotal,
      total,
      generatedAt: new Date().toISOString(),
    }
  },

  exportQuote({ documentId, format = 'txt' } = {}) {
    const quote = this.quoteDocument({ documentId })
    const fmt = String(format ?? 'txt').toLowerCase()
    const base = quote.title.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'quote'
    if (fmt === 'json') {
      return {
        filename: `${base}.quote.json`,
        mime: 'application/json; charset=utf-8',
        content: `${JSON.stringify(quote, null, 2)}\n`,
        count: quote.segments,
      }
    }
    if (fmt === 'csv') {
      const lines = ['bucket,label,segments,words,characters,quantity,discount,amount,currency']
      for (const line of quote.lines) {
        lines.push(
          [
            line.bucket,
            csvCell(line.label),
            line.segments,
            line.words,
            line.characters,
            line.quantity,
            line.discount,
            line.amount,
            quote.currency,
          ].join(','),
        )
      }
      lines.push(['total', '', quote.segments, quote.totalWords, '', '', '', quote.total, quote.currency].join(','))
      return {
        filename: `${base}.quote.csv`,
        mime: 'text/csv; charset=utf-8',
        content: withBom(`${lines.join('\n')}\n`),
        count: quote.segments,
      }
    }
    if (fmt !== 'txt') throw new CatError('INVALID_EXPORT_FORMAT', `报价单不支持导出为 ${fmt}。`, 422)
    const rows = [
      `报价单 · ${quote.title}`,
      `语言对：${quote.sourceLang} → ${quote.targetLang}`,
      `生成时间：${quote.generatedAt}`,
      '',
      `单价：${quote.rate} ${quote.currency} / ${quote.unitLabel}`,
      `最低收费：${quote.minimum} ${quote.currency}`,
      '',
      '档位          句段    字数    计费量     系数    金额',
    ]
    for (const line of quote.lines) {
      rows.push(
        `${line.label.padEnd(14)}${String(line.segments).padStart(5)}${String(line.words).padStart(8)}${String(
          line.quantity,
        ).padStart(10)}${String(line.discount).padStart(8)}${String(line.amount).padStart(10)}`,
      )
    }
    rows.push('', `小计：${quote.subtotal} ${quote.currency}`, `合计：${quote.total} ${quote.currency}`)
    return {
      filename: `${base}.quote.txt`,
      mime: 'text/plain; charset=utf-8',
      content: `${rows.join('\n')}\n`,
      count: quote.segments,
    }
  },

  /** 按当前文档给出「加权字数」总览，供分析面板与报价面板共用。 */
  quotePreview({ documentId } = {}) {
    const report = this.analyzeDocument({ documentId: this.requireDocument(documentId).id })
    return {
      documentId: report.documentId,
      words: report.words,
      characters: report.characters,
      buckets: report.buckets,
      leverage: report.leverage,
    }
  },
}
