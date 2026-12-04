// Pure text logic: marks each Hebrew line right-to-left and isolates
// English runs inside it, so they stay where the sentence puts them.

const RLM = '‏'
const LRI = '⁦'
const PDI = '⁩'
const MARKS = /[‎‏⁦-⁩]/g

const HEBREW = /[֐-׿יִ-ﭏ]/
// A Latin run: words with digits and inner punctuation, joined by spaces.
const LATIN_RUN =
  /[A-Za-z][A-Za-z0-9'’_\-+&/.]*(?:[ \t]+[A-Za-z0-9][A-Za-z0-9'’_\-+&/.]*)*/g
// Spans left untouched: inline code, link targets, bare URLs.
const PROTECTED = /(`+)[\s\S]*?\1|\]\([^)]*\)|<[^>\s]+>|https?:\/\/\S+/g
// Leading markdown a line keeps ahead of the mark.
const PREFIX = /^(\s*(?:>\s*)*(?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)?)/

export const hasHebrew = (s: string): boolean => HEBREW.test(s)

const isolateLatin = (text: string): string => {
  let out = ''
  let last = 0
  for (const m of text.matchAll(PROTECTED)) {
    out += wrapRuns(text.slice(last, m.index))
    out += m[0]
    last = (m.index ?? 0) + m[0].length
  }
  return out + wrapRuns(text.slice(last))
}

const wrapRuns = (s: string): string =>
  s.replace(LATIN_RUN, run => {
    const core = run.replace(/[.\-/]+$/, '')
    return `${LTR(core)}${run.slice(core.length)}`
  })

const LTR = (s: string): string => `${LRI}${s}${PDI}`

const fixInline = (text: string): string => {
  const prefix = text.match(PREFIX)?.[1] ?? ''
  const body = text.slice(prefix.length)
  return `${prefix}${RLM}${isolateLatin(body)}`
}

const isTableRule = (line: string): boolean => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line)

const fixLine = (line: string): string => {
  if (!hasHebrew(line)) return line
  if (/^\s*\|/.test(line) && !isTableRule(line)) {
    return line
      .split('|')
      .map(cell => (hasHebrew(cell) ? ` ${fixInline(cell.trim())} ` : cell))
      .join('|')
  }
  return fixInline(line)
}

/** Fixes every Hebrew line of a markdown text; fenced code is left alone. */
export const fixText = (text: string): string => {
  if (!hasHebrew(text)) return text
  const clean = text.replace(MARKS, '')
  let inFence = false
  return clean
    .split('\n')
    .map(line => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence
        return line
      }
      return inFence ? line : fixLine(line)
    })
    .join('\n')
}
