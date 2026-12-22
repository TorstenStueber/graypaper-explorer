import { acknowledged, edges, nodes, type Edge } from '../data/transition'
import { defs } from '../data'
import { get } from './graph'

/** The line of the graph that computes a value. */
export const edgeOf = (key: string): Edge | undefined => edges.find((e) => e.out.includes(key))

/** Stage of a value: 0 for the block and the prior state, else one more than its latest input. */
export function stage(key: string, seen = new Set<string>()): number {
  const e = edgeOf(key)
  if (!e || seen.has(key)) return 0
  seen.add(key)
  return 1 + Math.max(0, ...e.from.map((k) => stage(k, seen)))
}

/** Values used by the graph, grouped by stage. */
export function stages(): string[][] {
  const used = new Set(edges.flatMap((e) => [...e.out, ...e.from]))
  const out: string[][] = []
  for (const k of Object.keys(nodes)) if (used.has(k)) (out[stage(k)] ??= []).push(k)
  return out
}

const keyOfDef = new Map(Object.entries(nodes).flatMap(([k, n]) => (n.def ? [[n.def, k] as const] : [])))
/** Components of graph values (ψ_G of ψ): a reference to one counts as a reference to the value. */
const keyOfPart = new Map(Object.entries(nodes).flatMap(([k, n]) => (n.parts ?? []).map((p) => [p, k] as const)))

/** The timeline value a definition is, if any. */
export const timelineKey = (defId: string) => keyOfDef.get(defId)

/** Key of the value a reference denotes: \R{id} or, primed, \R{id}'. */
function keyOf(id: string, primed: boolean): string | undefined {
  const k = keyOfDef.get(id) ?? keyOfPart.get(id)
  if (!k) return undefined
  if (!primed) return k
  // A primed reference to a prior component is its posterior value.
  return nodes[k].kind === 'prior' ? `${k}'` : k
}

/** A definition and everything scoped inside it (its locals and steps). */
function family(id: string): string[] {
  // A step that is itself a value of the graph (β_H† inside β_H′) is an input, not part of the body.
  const kids = defs.filter((d) => d.scope === id && !keyOfDef.has(d.id)).map((d) => d.id)
  return [id, ...kids.flatMap(family)]
}

/**
 * The graph values a definition's body actually uses, read off the bodies of
 * the definition and its locals: \R{id}, \R{id}' (posterior) and the header
 * variable \H. Values computed by an added line are replaced by that line's
 * inputs, so that the result is comparable with the paper's line.
 */
export function derivedFrom(key: string): Set<string> {
  const def = nodes[key].def!
  const out = new Set<string>()
  const todo = family(def)
  const seen = new Set(todo)
  while (todo.length) {
    const body = get(todo.pop()!)?.body ?? ''
    for (const m of body.matchAll(/\\R\{([^}]+)\}('?)/g)) {
      // ψ_O′ written by its own id (state.psi.O.next) is a part of ψ′.
      const part = m[1].endsWith('.next') && !keyOfDef.has(m[1]) ? keyOf(m[1].slice(0, -5), true) : undefined
      const k = keyOf(m[1], m[2] === "'") ?? (part !== key ? part : undefined)
      if (k && (k !== key || !keyOfPart.has(m[1]))) {
        if (k !== key) out.add(k)
      } else {
        // A definition outside the graph (the epoch index e', the function Φ): read through it.
        // A posterior x' outside the graph is read through its definition x.next.
        const id = m[2] === "'" && get(`${m[1]}.next`) ? `${m[1]}.next` : m[1]
        if (get(id)?.body && !get(id)?.scope && !seen.has(id)) {
          seen.add(id)
          todo.push(...family(id))
        }
      }
    }
    if (/\\H(?![A-Za-z_])/.test(body)) out.add('H')
  }
  for (const k of [...out]) {
    const e = edgeOf(k)
    if (e?.added) {
      out.delete(k)
      for (const f of e.from) out.add(f)
    }
  }
  return out
}

export interface Difference {
  out: string
  /** Used by the definitions but not listed by the paper. */
  extra: string[]
  /** Listed by the paper but not used by the definitions. */
  missing: string[]
  why?: string
}

/** Lines whose values are all encoded, compared with what the definitions use. */
export function differences(): Difference[] {
  const res: Difference[] = []
  for (const e of edges) {
    if (e.added) continue
    for (const k of e.out) {
      const d = nodes[k].def && get(nodes[k].def!)
      if (!d || d.pending) continue
      const derived = derivedFrom(k)
      const extra = [...derived].filter((x) => !e.from.includes(x))
      const missing = e.from.filter((x) => !derived.has(x))
      if (extra.length || missing.length) {
        const ack = acknowledged.find((a) => a.out === k)
        res.push({ out: k, extra, missing, why: ack?.why })
      }
    }
  }
  return res
}

/** Differences not matched exactly by an acknowledgement (for the check). */
export function unacknowledged(): string[] {
  const problems: string[] = []
  for (const d of differences()) {
    const ack = acknowledged.find((a) => a.out === d.out)
    const same = (a: string[] = [], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))
    if (!ack || !same(ack.extra, d.extra) || !same(ack.missing, d.missing))
      problems.push(`timeline: ${d.out} uses [${d.extra}] beyond the paper's line and not [${d.missing}] that it lists; acknowledge in src/data/transition.ts`)
  }
  for (const a of acknowledged) if (!differences().some((d) => d.out === a.out)) problems.push(`timeline: acknowledged difference for ${a.out} no longer exists`)
  for (const [k, n] of Object.entries(nodes)) if (n.def && !get(n.def)) problems.push(`timeline: node ${k} names unknown definition ${n.def}`)
  for (const e of edges) for (const k of [...e.out, ...e.from]) if (!nodes[k]) problems.push(`timeline: unknown value ${k}`)
  return problems
}
