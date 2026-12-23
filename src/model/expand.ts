import { expandPaper } from './paperTex'
import { infixIds, rewrite, separate, type VarMap } from './notation'
import { wrapFormula } from './wrap'
import type { Def } from './types'

export type Mode = 'paper' | 'names'

/** Read a brace-balanced argument starting at s[i] === '{'. Returns [content, indexAfter]. */
function readArg(s: string, i: number): [string, number] {
  if (s[i] !== '{') throw new Error(`expected '{' at ${i} in: ${s}`)
  let depth = 0
  for (let j = i; j < s.length; j++) {
    const c = s[j]
    if (c === '\\') {
      j++
      continue
    }
    if (c === '{') depth++
    else if (c === '}') {
      depth--
      if (depth === 0) return [s.slice(i + 1, j), j + 1]
    }
  }
  throw new Error(`unbalanced braces in: ${s}`)
}

const link = (id: string, tex: string) => `\\htmlData{ref=${id}}{${tex}}`

/**
 * Expand \R and \F macros into KaTeX-renderable LaTeX with \htmlData links.
 * Unknown ids render in red so they are visible during authoring.
 */
/**
 * Expand \R and \F links, then the paper's own macros. Our TeX uses the
 * paper's macros freely; without a source file, the scope is the paper's
 * last file (all local macros still defined at the end).
 */
export function expand(tex: string, mode: Mode, get: (id: string) => Def | undefined, vars: VarMap = {}, left?: (t: string) => void, limit?: number): string {
  const visible = (t: string) => expandPaper(expandLinks(t, mode, get), DEFAULT_FILE)
  const own = rewrite(tex, mode, vars, left)
  const r = mode === 'names' ? separate(own, (id) => { const d = get(id); return d ? refLabel(d, mode, get) : '' }) : own
  return visible(limit ? wrapFormula(r, limit, visible, mode === 'names') : r)
}

const DEFAULT_FILE = 'text/definitions.tex'

function expandLinks(tex: string, mode: Mode, get: (id: string) => Def | undefined): string {
  let out = ''
  let i = 0
  while (i < tex.length) {
    if (tex.startsWith('\\R{', i)) {
      const [id, next] = readArg(tex, i + 2)
      const d = get(id)
      if (!d) out += `\\color{red}{\\text{??${id}}}`
      else {
        const op = infixIds[id]
        const shown = op && mode === 'names' ? `\\mathit{${op}}` : refLabel(d, mode, get)
        out += op ? `\\mathbin{${link(id, shown)}}` : `{${link(id, expandLinks(shown, mode, get))}}`
      }
      i = next
    } else if (tex.startsWith('\\Lk{', i)) {
      // A link whose text is given.
      const [id, n1] = readArg(tex, i + 3)
      const [shown, n2] = readArg(tex, n1)
      out += `{${link(id, expandLinks(shown, mode, get))}}`
      i = n2
    } else if (tex.startsWith('\\Fd{', i)) {
      // A field named on its own, as in ⟨source: …, dest: …⟩.
      const [id, next] = readArg(tex, i + 3)
      const d = get(id)!
      out += `{${link(id, mode === 'names' ? d.name : (d.sub ?? d.sym))}}`
      i = next
    } else if (tex.startsWith('\\F{', i)) {
      const [id, n1] = readArg(tex, i + 2)
      const [expr, n2] = readArg(tex, n1)
      const d = get(id)
      const e = expandLinks(expr, mode, get)
      if (!d || d.sub === undefined) out += `{${e}}.\\color{red}{\\text{??${id}}}`
      else if (mode === 'names') out += `{${e}}.${link(id, d.name)}`
      // KaTeX flattens {x_a}_b onto one level; lower the outer subscript by
      // hand, further for each level of nested projection inside expr.
      else if (depth(expr) > 0)
        out += `{${e}}_{\\raisebox{-${0.3 * depth(expr)}em}{$\\scriptstyle ${link(id, d.sub)}$}}`
      else out += `{${e}}_{${link(id, d.sub)}}`
      i = n2
    } else {
      out += tex[i]
      i++
    }
  }
  return out
}

/**
 * How a reference to a definition is typeset.
 *  - Records are types: their type name, or in paper mode the paper's symbol
 *    for the type if it has one (𝔸). Their `sym` is only the paper's notation
 *    for a typical element, such as σ[a].
 *  - Fields are projections. Readable names qualify them by their record type,
 *    Account.nonce; the paper has no type names, so it shows the projection of
 *    a typical element, σ[a]_n. (Inside formulas, \F applies a field to an
 *    actual value instead.)
 */
export function refLabel(d: Def, mode: Mode, get: (id: string) => Def | undefined): string {
  if (d.kind === 'record') return mode === 'paper' && d.typeSym ? d.typeSym : d.name
  if (d.kind === 'field' && mode === 'names') {
    const rec = d.of ? get(d.of) : undefined
    return rec ? `{${rec.name}}.${d.name}` : d.name
  }
  // `ref` leaves out the index of a family (a for a_n), for a use to give its own; so does the name.
  if (mode === 'names') return d.ref ? d.name.replace(/_n$/, '') : d.name
  return d.ref ?? d.sym
}

/** Maximum nesting depth of \F projections in a string. */
export function depth(tex: string): number {
  let best = 0
  let i = 0
  while ((i = tex.indexOf('\\F{', i)) >= 0) {
    const [, n1] = readArg(tex, i + 2)
    const [expr, n2] = readArg(tex, n1)
    best = Math.max(best, 1 + depth(expr))
    i = n2
  }
  return best
}

/** All ids referenced by a LaTeX or prose string. */
export function refsIn(s: string | undefined): string[] {
  if (!s) return []
  const ids: string[] = []
  const re = /\\(?:[RF]|Fd|As)\{([^}]+)\}/g
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) ids.push(m[1])
  return ids
}

/**
 * Prepare verbatim paper LaTeX for KaTeX: expand the paper's own macros
 * (with the local macros of its source file), then lower nested subscripts.
 */
export function paperTex(tex: string, file?: string): string {
  return expandPaper(tex, file)
}
