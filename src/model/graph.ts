import { formTex, type Def } from './types'
import { refsIn } from './expand'
import { defs } from '../data'

export const byId = new Map<string, Def>(defs.map((d) => [d.id, d]))
export const get = (id: string) => byId.get(id)

/** Remarks recording a deliberate departure from the paper (they start with "Corrected:"). */
export const corrections = (d: Def) => (d.remarks ?? []).filter((r) => r.startsWith('Corrected:'))

/** Remarks recording a reading we chose where the paper is unclear (they start with "Open issue:"). */
export const openIssues = (d: Def) => (d.remarks ?? []).filter((r) => r.startsWith('Open issue:'))

/**
 * A defect of the paper, recorded as a remark on the definition it affects:
 *   "Corrected: [Q-XXX-n] text"   obvious slip, fixed here (Corrections);
 *   "Open issue: [Q-XXX-n] text"  not obvious; a reading was chosen.
 */
export interface Issue {
  kind: 'correction' | 'open'
  /** Triage id, e.g. Q-SER-1. */
  tid: string
  def: Def
  /** The remark without its prefix and id. */
  text: string
}

const ISSUE = /^(Corrected|Open issue): \[([A-Z][A-Z0-9-]*\d[a-z]?)\]\s*/

/** The issue a remark records, or undefined for a presentation remark. */
export function parseIssue(def: Def, remark: string): Issue | undefined {
  const m = ISSUE.exec(remark)
  if (!m) return undefined
  return { kind: m[1] === 'Corrected' ? 'correction' : 'open', tid: m[2], def, text: remark.slice(m[0].length) }
}

export const issuesOf = (d: Def): Issue[] => (d.remarks ?? []).flatMap((r) => parseIssue(d, r) ?? [])

/** Remarks about presentation only (not corrections or open issues). */
export const presentationRemarks = (d: Def) => (d.remarks ?? []).filter((r) => !parseIssue(d, r))

/** Every issue, in definition order. */
export const issues: Issue[] = defs.flatMap(issuesOf)

/** Direct dependencies: everything referenced in type, body, ref and notes. */
function computeUses(d: Def): string[] {
  const ids = [
    ...refsIn(d.type),
    ...formTex(d).flatMap((x) => refsIn(x)),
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

/** Whether a definition is `root` or a field or local somewhere inside it. */
function within(id: string, root: string): boolean {
  if (id === root) return true
  const d = get(id)
  const parent = d?.scope ?? d?.of
  return !!parent && within(parent, root)
}

/** Resolve all references; returns problems. Used by scripts/check.ts. */
export function check(): string[] {
  const problems: string[] = []
  for (const d of defs) {
    for (const id of uses.get(d.id) ?? []) if (!byId.has(id)) problems.push(`${d.id}: unknown reference ${id}`)
    if (d.scope && !byId.has(d.scope)) problems.push(`${d.id}: unknown scope ${d.scope}`)
    if (d.of && !byId.has(d.of)) problems.push(`${d.id}: unknown record ${d.of}`)
    // A local belongs under a definition that uses it, itself or through its parts.
    if (d.scope && !get(d.scope)?.steps?.includes(d.id) && !(usedBy.get(d.id) ?? []).some((u) => within(u, d.scope!))) problems.push(`${d.id}: its parent ${d.scope} does not use it`)
    for (const st of d.steps ?? [])
      if (get(st)?.scope !== d.id) problems.push(`${d.id}: step ${st} must be a local scoped to it`)
    for (const f of [...(d.fields ?? []), ...(d.derived ?? [])]) if (!byId.has(f)) problems.push(`${d.id}: unknown field ${f}`)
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
