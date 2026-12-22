import { defs } from '../data'
import { bareUses, detected, endResults, throughout } from '../data/usage'
import { refsIn } from './expand'
import { get, uses } from './graph'
import { rewrite } from './notation'
import { formTex } from './types'
import { varsOf } from './vars'

/**
 * Who uses a definition, completely. `uses` (graph.ts) holds the links written
 * in the data. A formula also uses what it writes as notation: |x|, mod, ⟦T⟧,
 * a bare paper macro. Rewriting to names turns those into links, so the names
 * version of a formula tells them; src/data/usage.ts adds the few cases that
 * no rewriting can see.
 */
const LINK = /\\(?:R|Lk|F|Fd)\{([^{}]+)\}/g

const notation = new Map<string, string[]>()
const users = new Map<string, Set<string>>(defs.map((d) => [d.id, new Set<string>()]))
const mentions = new Map<string, Set<string>>(defs.map((d) => [d.id, new Set<string>()]))

for (const d of defs) {
  const linked = new Set([...(uses.get(d.id) ?? []), ...(d.steps ?? [])])
  const found = new Set<string>()
  for (const t of [d.type, d.body, d.ref, ...formTex(d)]) {
    if (!t) continue
    for (const m of rewrite(t, 'names', varsOf(d)).matchAll(LINK)) found.add(m[1])
    for (const [id, re] of Object.entries(detected)) if (re.test(t)) found.add(id)
  }
  for (const [id, by] of Object.entries(bareUses)) if (by.includes(d.id)) found.add(id)
  const extra = [...found].filter((x) => x !== d.id && !linked.has(x) && !(x in throughout))
  notation.set(d.id, extra)
  for (const x of [...linked, ...extra]) users.get(x)?.add(d.id)
  for (const t of [...(d.notes ?? []), ...(d.remarks ?? []), d.summary, d.paperNote ?? '', d.elementNote ?? ''])
    for (const x of refsIn(t)) if (x !== d.id) mentions.get(x)?.add(d.id)
}

/** Definitions whose formulas use this one, by link, notation or bare letter. */
export const usersOf = (id: string): string[] => [...(users.get(id) ?? [])]
/** Definitions that only mention this one, in prose. */
export const mentionedBy = (id: string): string[] => [...(mentions.get(id) ?? [])].filter((x) => !users.get(id)!.has(x))
/** What a definition uses without linking to it. */
export const notationUsed = (id: string): string[] => notation.get(id) ?? []

/** Why a definition that nothing uses is there all the same. */
export function whyUnused(id: string): string | undefined {
  const d = get(id)!
  if (d.kind === 'field') return `Nothing reads this field by itself; it is part of $\\R{${d.of ?? d.scope}}$.`
  return endResults.find(([re]) => re.test(id))?.[1]
}

/** Every unused definition needs a reason; every reason and listed use must be needed. */
export function checkUsage(): string[] {
  const problems: string[] = []
  const unused = defs.filter((d) => d.kind !== 'field' && !(d.id in throughout) && !usersOf(d.id).length && !mentionedBy(d.id).length)
  for (const d of unused) if (!whyUnused(d.id)) problems.push(`${d.id}: nothing uses it. Remove it, link its uses, or say in src/data/usage.ts why it is there`)
  for (const [re] of endResults) if (!defs.some((d) => re.test(d.id) && !usersOf(d.id).length)) problems.push(`usage: ${re} matches no unused definition`)
  for (const id of [...Object.keys(throughout), ...Object.keys(detected)]) if (!get(id)) problems.push(`usage: unknown definition ${id}`)
  for (const [id, by] of Object.entries(bareUses)) {
    if (!get(id)) problems.push(`usage: unknown definition ${id}`)
    for (const b of by) if (!get(b)) problems.push(`usage: unknown definition ${b}`)
      else if (uses.get(b)!.includes(id)) problems.push(`usage: ${b} links to ${id}; no need to list it`)
  }
  // A primed value has its own definition; a link to the prior value plus a prime opens the wrong one.
  for (const d of defs)
    for (const t of [d.type, d.body, d.ref, d.summary, d.paperNote, ...(d.notes ?? []), ...(d.remarks ?? [])])
      for (const m of (t ?? '').matchAll(/\\R\{([^}]+)\}'/g)) if (get(`${m[1]}.next`)) problems.push(`${d.id}: write \\R{${m[1]}.next}, not \\R{${m[1]}}'`)
  return problems
}
