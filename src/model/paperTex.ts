/**
 * Expand the Gray Paper's own macros so that its verbatim LaTeX renders in
 * KaTeX. The macro table is generated from the paper's sources
 * (scripts/gen-macros.ts); this file only implements expansion, because
 * KaTeX's own macro mechanism has no optional arguments and does not accept
 * the paper's `¬` in macro names.
 */
import { globalMacros, localMacros } from '../data/paperMacros.gen'

export interface Macro {
  /** Number of arguments, including the optional one. */
  n: number
  /** Default of the optional first argument, if the macro has one. */
  opt?: string
  body: string
}

const NAME = /^\\([A-Za-z¬]+)/

function readGroup(s: string, i: number, open: string, close: string): [string, number] {
  let depth = 0
  for (let j = i; j < s.length; j++) {
    const c = s[j]
    if (c === '\\') {
      j++
      continue
    }
    if (c === open) depth++
    else if (c === close && --depth === 0) return [s.slice(i + 1, j), j + 1]
  }
  throw new Error(`unbalanced ${open}${close} in: ${s.slice(i, i + 80)}`)
}

/** Read one undelimited macro argument starting at s[i] (after optional spaces). */
function readArg(s: string, i: number): [string, number] {
  while (s[i] === ' ' || s[i] === '\n') i++
  if (s[i] === '{') return readGroup(s, i, '{', '}')
  if (s[i] === '\\') {
    const m = NAME.exec(s.slice(i))
    const len = m ? m[0].length : 2
    return [s.slice(i, i + len), i + len]
  }
  return [s[i], i + 1]
}

/**
 * Expand every paper macro in `tex`. `file` (e.g. "text/header.tex") selects
 * the macros that file defines locally, which take precedence.
 */
export function expandPaper(tex: string, file?: string, depth = 0): string {
  if (depth > 40) throw new Error(`macro expansion too deep in: ${tex.slice(0, 80)}`)
  const local = file ? localMacros[file] : undefined
  let out = ''
  let i = 0
  let changed = false
  while (i < tex.length) {
    if (tex[i] === '\\') {
      const m = NAME.exec(tex.slice(i))
      if (!m) {
        out += tex.slice(i, i + 2)
        i += 2
        continue
      }
      const mac = local?.[m[1]] ?? globalMacros[m[1]]
      if (!mac) {
        out += m[0]
        i += m[0].length
        continue
      }
      let j = i + m[0].length
      const args: string[] = []
      let n = mac.n
      if (mac.opt !== undefined) {
        let k = j
        while (tex[k] === ' ') k++
        if (tex[k] === '[') {
          const [a, next] = readGroup(tex, k, '[', ']')
          args.push(a)
          j = next
        } else args.push(mac.opt)
        n--
      }
      for (let a = 0; a < n; a++) {
        const [arg, next] = readArg(tex, j)
        args.push(arg)
        j = next
      }
      // Substitute arguments; keep a control word and a following letter apart.
      let body = mac.body.replace(/#(\d)/g, (_, d, off: number, b: string) => {
        const a = args[Number(d) - 1] ?? ''
        return /\\[A-Za-z]+$/.test(b.slice(0, off)) && /^[A-Za-z]/.test(a) ? ` ${a}` : a
      })
      // Keep a letter after a control word separate from it.
      if (/^[A-Za-z]/.test(tex[j] ?? '') && /\\[A-Za-z]+$/.test(body)) body += ' '
      // Group the expansion, as TeX would for a macro used as a sub- or
      // superscript (`x_\¬foo`), unless grouping would break it: alignment
      // tabs, row breaks and \middle must stay at the outer level.
      const single = /^(\\[A-Za-z]+|\\.|.)$/.test(body.trim())
      const unsafe = single || /&|\\\\|\\middle|\\begin|\\end/.test(body) || (body.match(/\\left\b/g)?.length ?? 0) !== (body.match(/\\right\b/g)?.length ?? 0)
      out += unsafe ? body : `{${body}}`
      i = j
      changed = true
    } else {
      out += tex[i]
      i++
    }
  }
  return changed ? expandPaper(out, file, depth + 1) : out
}
