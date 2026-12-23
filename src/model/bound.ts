import type { Def } from './types'
import { formTex } from './types'
import { get } from './graph'

/** One variable: a letter, plain, bold or accented, or a Greek one, with its mark. */
const V = String.raw`(?:\\(?:mathbf|mathfrak|mathcal|overline|bar|hat|tilde|mathbb)\{[A-Za-z]\}|\\(?:alpha|beta|gamma|delta|epsilon|varepsilon|theta|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega|imath|iota|eta|zeta|ell)(?![A-Za-z])|(?<![\\A-Za-z])[A-Za-z](?![A-Za-z]))(?:'|\^\\(?:dagger|ddagger|\*)|\^\*|\^!)?`

/** The formula with links, words and spacing taken out, so that only variables and signs remain. */
const bare = (t: string) =>
  t
    .replace(/\\(?:R|Fd|Lk)\{[^{}]*\}/g, ' ◦ ')
    .replace(/\\F\{[^{}]*\}/g, ' ◦ ')
    .replace(/\\(?:text|mathtt|token|mathrm|mathsf|texttt|operatorname|begin|end|mathit)\{[^{}]*\}/g, ' ; ')
    .replace(/\\(?:quad|qquad|big|Big|bigg|left|right|,|;|!|:|\s)/g, ' ')
    .replace(/&/g, ' ')
const variables = (t: string) => [...bare(t).matchAll(new RegExp(V, 'g'))].map((m) => m[0])

/** Variables a formula introduces: before ≡, ⟺, ↦, ∈, =, ≤ or "the", by a set builder, or in "for … such that". */
function introduced(t: string): string[] {
  const c = bare(t)
  const out: string[] = []
  const heads = c.split(/\\equiv|\\Longleftrightarrow|\\iff|\\Leftrightarrow|\\mapsto/)
  heads.slice(0, -1).forEach((h, k) => out.push(...variables(k ? h.split('\n').pop()! : h)))
  const list = String.raw`((?:${V}|[\s,(){}\[\]_^0-9◦+]|\\tup|\\sq|\\kv|\\dots|\\subrange|\\isa?(?![a-z]))+)`
  for (const m of c.matchAll(new RegExp(list + String.raw`(?:\\in(?![a-zA-Z])|\\orderedin|=|\\sub|\\le(?![a-z])|<)`, 'g'))) out.push(...variables(m[1]))
  for (const m of t.matchAll(new RegExp(`(${V})\\s*\\\\text\\{ the `, 'g'))) out.push(m[1])
  for (const m of t.matchAll(new RegExp(`(?:\\\\build\\{|\\\\\\{\\\\,\\s*)(${V})(?:\\}|\\s*\\\\mid)`, 'g'))) out.push(m[1])
  for (const m of t.matchAll(/\\text\{for \}(.*?)\\text\{ such that\}/g)) out.push(...variables(m[1]))
  return out
}

const own = (d: Def) => [...[d.body, d.sym, ...formTex(d)].filter(Boolean).flatMap((t) => introduced(t!)), ...variables(d.sym), ...(d.forms ?? []).flatMap((f) => variables(JSON.stringify(f).replace(/\\\\/g, '\\')))]

/** What the reader is told to read in: the convention on the running program. */
const MACHINE = [String.raw`\mathbf{c}`, String.raw`\mathbf{k}`, String.raw`\mathbf{j}`, String.raw`\imath`, String.raw`\varphi`, String.raw`\mu`]

/**
 * Variables of a definition's body that nothing introduces: not the body, its
 * signature or steps, nor the definitions it is local to. For a field, those
 * of its type. A heuristic; the check lists the definitions it misreads.
 */
export function unbound(d: Def): string[] {
  if (d.kind === 'field') return [...new Set(variables(d.type ?? ''))]
  if (!d.body) return []
  const known = new Set<string>()
  for (let o: Def | undefined = d; o; o = o.scope ? get(o.scope) : undefined) {
    for (const v of own(o)) known.add(v)
    for (const s of o.steps ?? []) for (const v of own(get(s)!)) known.add(v)
  }
  if ((d.notes ?? []).some((n) => /running program \(Conventions/.test(n))) MACHINE.forEach((v) => known.add(v))
  return [...new Set(variables(d.body))].filter((v) => !known.has(v) && !known.has(v.replace(/['^].*$/, '')))
}
