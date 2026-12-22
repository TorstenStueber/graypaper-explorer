import katex from 'katex'
import { expand } from './expand'
import { get } from './graph'
import type { Def } from './types'
import { varsOf } from './vars'

/** Whether names mode would leave a symbol of the paper in a formula: one that names nothing here. */
export function unnamed(tex: string, of?: Def | string): boolean {
  let left = tex.includes('\\P{')
  expand(tex, 'names', get, varsOf(of), () => (left = true))
  return left
}

/**
 * Symbols visible in a formula typeset in names mode: Greek, blackboard,
 * calligraphic and Fraktur letters, and single Latin letters other than
 * counting letters and type variables; and every sign that is not ordinary
 * mathematics. A sign to which a definition gives a name must be written as
 * that name (`signs` in notation.ts). Reads KaTeX's output, i.e. what the
 * page shows.
 */
const ORDINARY = new Set([...'0123456789.,;:!()[]{}+-−=≠<>≤≥/|∣_′⋅×÷≡→↦⟺⟹⇔⇒∈∉∋∪∩∖⋃⋂⊆⊂⊕∧∨⋀⋁∀∃∑∏∅√…⋯⌊⌋⌈⌉⟨⟩⎧⎨⎩⎪⎫⎬⎭⎡⎢⎣⎤⎥⎦⎛⎜⎝⎞⎟⎠†‡∗*\u0338\ue020\u200b\u00a0 $&#%’‘“”"\'–‹›'])

export function visibleSymbols(tex: string): string[] {
  const html = katex.renderToString(tex, { output: 'html', throwOnError: true, strict: false, trust: true })
  const out: string[] = [...tex.matchAll(/\\(?:over(?:left|right)arrow|widetilde|tilde|lgroup|rgroup)(?![A-Za-z])/g)].map((m) => `${m[0]} (sign)`)
  let before = ''
  let cls = ''
  const stack: string[] = []
  for (const m of html.matchAll(/<(\/?)([a-z]+)([^>]*)>|([^<]+)/g)) {
    if (m[4] === undefined) {
      if (m[1]) cls = stack.pop() ?? ''
      else if (!m[3].endsWith('/')) { stack.push(cls); cls = /class="([^"]*)"/.exec(m[3])?.[1] ?? '' }
      continue
    }
    const t = m[4].replace(/&[a-z#0-9]+;/g, ' ').replace(/\u200b/g, '')
    if (!t) continue
    for (const c of t) if (!/[\p{L}\p{M}]/u.test(c) && !ORDINARY.has(c)) out.push(`${c} (sign)`)
    const letter = /^[A-Za-z]$/.test(t)
    // A name typeset letter by letter, or its last letter before a prime.
    const inName = /[A-Za-z]$/.test(before) && (/mathit|mathrm|mathbf|mathsf|textsf|texttt|mathtt/.test(cls) || cls === '')
    const counting = /^[ijknxyTX]$/.test(t) && /mathnormal|mathit/.test(cls)
    const operator = !/\bmord\b/.test(cls) // log, max, …: letters without a class of their own
    if (/[\u0370-\u03ff\u2648-\u2653]/.test(t) || /mathbb|mathcal|mathfrak/.test(cls) || (letter && !inName && !counting && !operator)) out.push(`${t} (${cls})`)
    before = t
  }
  return out
}

/**
 * Names typeset next to each other with no sign and no proper space between
 * them ("withLengthsort"). Reads KaTeX's output, i.e. what the page shows.
 */
export function cramped(tex: string): string[] {
  const html = katex.renderToString(tex, { output: 'html', throwOnError: true, strict: false, trust: true })
  const out: string[] = []
  /** What stands last on each script level, and the space after it in em. */
  type At = { word: string; gap: number }
  const levels: At[] = [{ word: '', gap: 0 }]
  const stack: { script: boolean; cls: string }[] = []
  let cls = ''
  for (const m of html.matchAll(/<(\/?)([a-z]+)([^>]*)>|([^<]+)/g)) {
    const at = levels[levels.length - 1]
    if (m[4] === undefined) {
      if (m[1]) {
        const top = stack.pop()
        if (top?.script) levels.pop()
        cls = top?.cls ?? ''
      } else if (!m[3].endsWith('/')) {
        const c = /class="([^"]*)"/.exec(m[3])?.[1] ?? ''
        // Scripts, and rows of an array, are lines of their own.
        const script = /\b(msupsub|vlist-t|mtable)\b/.test(c)
        stack.push({ script, cls })
        if (script) levels.push({ word: '', gap: 0 })
        else if (/\bmspace\b/.test(c)) at.gap += Number(/margin-right:(-?[\d.]+)em/.exec(m[3])?.[1] ?? 1)
        // Brackets and rules drawn without text.
        else if (/\b(mopen|mclose|delimsizing|nulldelimiter|mfrac)\b/.test(c)) at.word = ''
        // A new row or column.
        if (/\b(pstrut|arraycolsep|col-align-\w)\b/.test(c)) levels[levels.length - 1].word = ''
        cls = c
      }
      continue
    }
    const t = m[4].replace(/&[a-z#0-9]+;/g, ' ').replace(/\u200b/g, '')
    if (!t) continue
    const first = /^\p{L}+/u.exec(t)?.[0] ?? '', last = /\p{L}+$/u.exec(t)?.[0] ?? ''
    // The last letter of a name that carries a prime is typeset on its own.
    const primed = first.length === 1 && at.gap === 0 && /mathit|mathrm|mathbf|mathsf|textsf|mathtt/.test(cls)
    if (at.word && first && !primed && at.gap < 0.2 && Math.max(at.word.length, first.length) > 1 && !/\bmop\b/.test(cls)) out.push(`${at.word}·${first}`)
    // A prime belongs to the name before it.
    if (/^[′'†‡∗]+$/.test(t)) continue
    at.word = /\bmop\b/.test(cls) ? '' : primed ? at.word + last : last
    at.gap = 0
  }
  return out
}
