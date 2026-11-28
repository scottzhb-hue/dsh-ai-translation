// Where a glossary chip lands in the target box.
//
// The chip is pasted at the caret instead of being appended, so the spacing has
// to follow the target language: Chinese and other spaceless scripts paste the
// term as is, while English needs a space on the side that touches a word (or a
// closing punctuation mark) and never a double one next to an existing space.

export const SPACELESS_LANGUAGES = /^(zh|ja|ko|th|lo|my|km|bo)/i
const WORD_CHAR = /[\p{L}\p{N}]/u
const CLOSERS = /[,.;:!?)\]]/

export function termInsertion(text, at, value, targetLang) {
  const source = String(text ?? '')
  const term = String(value ?? '')
  const caret = Math.min(Math.max(Number.isInteger(at) ? at : source.length, 0), source.length)
  if (!term) return { text: source, cursor: caret }
  const before = source.slice(0, caret)
  const after = source.slice(caret)
  const spaceless = SPACELESS_LANGUAGES.test(String(targetLang || ''))
  const previous = before.slice(-1)
  const next = after.slice(0, 1)
  const padBefore = !spaceless && (WORD_CHAR.test(previous) || CLOSERS.test(previous))
  const padAfter = !spaceless && WORD_CHAR.test(next)
  const insert = `${padBefore ? ' ' : ''}${term}${padAfter ? ' ' : ''}`
  return { text: `${before}${insert}${after}`, cursor: caret + insert.length }
}
