import type { Def } from './types'
import { refsIn } from './expand'
import { defs } from '../data'

export const byId = new Map<string, Def>(defs.map((d) => [d.id, d]))
export const get = (id: string) => byId.get(id)

/** Remarks recording a deliberate departure from the paper (they start with "Corrected:"). */
export const corrections = (d: Def) => (d.remarks ?? []).filter((r) => r.startsWith('Corrected:'))

/** Remarks recording a reading we chose where the paper is unclear (they start with "Open issue:"). */
export const openIssues = (d: Def) => (d.remarks ?? []).filter((r) => r.startsWith('Open issue:'))

/** Direct dependencies: everything referenced in type, body, ref and notes. */
function computeUses(d: Def): string[] {
  const ids = [
    ...refsIn(d.type),
    ...refsIn(d.body),
    ...refsIn(d.ref),
  ]
  // Notes and remarks only mention related definitions; they are not dependencies.
  return [...new Set(ids)].filter((id) => id !== d.id)
}

export const uses = new Map<string, string[]>(defs.map((d) => [d.id, computeUses(d)]))

export const usedBy = new Map<string, string[]>()
for (const d of defs) usedBy.set(d.id, [])
for (const [id, deps] of uses) for (const dep of deps) usedBy.get(dep)?.push(id)

export const locals = new Map<string, string[]>()
for (const d of defs) if (d.scope) locals.set(d.scope, [...(locals.get(d.scope) ?? []), d.id])

/** Transitive dependencies in a valid reading order (dependencies first). */
export function readingOrder(id: string): string[] {
  const seen = new Set<string>()
  const order: string[] = []
  const visit = (x: string) => {
    if (seen.has(x)) return
    seen.add(x)
    for (const y of uses.get(x) ?? []) visit(y)
    order.push(x)
  }
  visit(id)
  return order.filter((x) => x !== id)
}

/** Other definitions sharing the same bare glyph. */
export function overloads(d: Def): Def[] {
  if (!d.glyph) return []
  return defs.filter((e) => e.glyph === d.glyph && e.id !== d.id)
}

/** Resolve all references; returns problems. Used by scripts/check.ts. */
export function check(): string[] {
  const problems: string[] = []
  for (const d of defs) {
    for (const id of uses.get(d.id) ?? []) if (!byId.has(id)) problems.push(`${d.id}: unknown reference ${id}`)
    if (d.scope && !byId.has(d.scope)) problems.push(`${d.id}: unknown scope ${d.scope}`)
    if (d.of && !byId.has(d.of)) problems.push(`${d.id}: unknown record ${d.of}`)
    for (const st of d.steps ?? [])
      if (get(st)?.scope !== d.id) problems.push(`${d.id}: step ${st} must be a local scoped to it`)
    for (const f of d.fields ?? []) if (!byId.has(f)) problems.push(`${d.id}: unknown field ${f}`)
    for (const s of [...(d.notes ?? []), ...(d.remarks ?? []), d.summary, d.paperNote ?? "", d.elementNote ?? ""])
      for (const id of refsIn(s)) if (!byId.has(id)) problems.push(`${d.id}: unknown reference ${id} in prose`)
  }
  for (const d of defs) {
    // A state component is defined by its type; its transition is a separate def.
    const exempt = d.kind === 'field' || d.kind === 'parameter' || !!d.fields || (d.kind === 'state' && !!d.type)
    const why = [d.external, d.pending].filter(Boolean).length
    if (!d.body && !exempt && why !== 1)
      problems.push(`${d.id}: no body, so it needs exactly one of external / pending`)
    if (d.body && why) problems.push(`${d.id}: has a body but is marked external / pending`)
  }
  const seen = new Set<string>()
  for (const d of defs) {
    if (seen.has(d.id)) problems.push(`duplicate id ${d.id}`)
    seen.add(d.id)
  }
  return problems
}
