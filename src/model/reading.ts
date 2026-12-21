import { chapters, type Chapter } from '../data/chapters'
import { defs } from '../data'
import type { Def } from './types'
import { locals, uses } from './graph'

/** Definitions shown inside a parent are not reading-path entries of their own. */
export const parentOf = (d: Def) => (d.kind === 'local' || d.kind === 'intermediate' || d.kind === 'parameter' || d.kind === 'field' ? (d.of ?? d.scope) : undefined)
export const isTopLevel = (d: Def) => !parentOf(d)

const byId = new Map(defs.map((d) => [d.id, d] as const))

/** The top-level definition a definition is shown under. */
export function home(d: Def): Def {
  let x = d
  while (!isTopLevel(x)) x = byId.get(parentOf(x)!)!
  return x
}

/** What a top-level definition uses, including through its fields, steps and locals; lifted to top level. */
const allUses = new Map<string, Set<string>>()
for (const d of defs) {
  const h = home(d).id
  if (!allUses.has(h)) allUses.set(h, new Set())
  for (const u of uses.get(d.id) ?? []) {
    const t = home(byId.get(u)!).id
    if (t !== h) allUses.get(h)!.add(t)
  }
}

const order = new Map(defs.map((d, i) => [d.id, i]))
const top = defs.filter(isTopLevel)
const extraHome = new Map(chapters.flatMap((c) => (c.extra ?? []).map((id) => [id, c.slug] as const)))

function members(c: Chapter): Def[] {
  return top.filter((d) => extraHome.get(d.id) === c.slug || (!extraHome.has(d.id) && c.groups.includes(d.group)))
}

/**
 * Within a chapter, each definition comes after everything in the chapter it
 * uses (stable topological order; ties and cycles keep the data order).
 */
function sorted(list: Def[]): Def[] {
  const ids = new Set(list.map((d) => d.id))
  const deps = new Map(list.map((d) => [d.id, new Set([...(allUses.get(d.id) ?? [])].filter((x) => ids.has(x)))]))
  const out: Def[] = []
  const done = new Set<string>()
  const pending = [...list].sort((a, b) => order.get(a.id)! - order.get(b.id)!)
  while (pending.length) {
    let i = pending.findIndex((d) => [...deps.get(d.id)!].every((x) => done.has(x)))
    if (i < 0) i = 0 // cycle: take the first in data order
    const [d] = pending.splice(i, 1)
    out.push(d)
    done.add(d.id)
  }
  return out
}

export const chapterDefs = new Map(chapters.map((c) => [c.slug, sorted(members(c))]))

/** Chapter index (0-based) and position of every top-level definition. */
export const position = new Map<string, { chapter: number; index: number }>()
chapters.forEach((c, ci) => chapterDefs.get(c.slug)!.forEach((d, i) => position.set(d.id, { chapter: ci, index: i })))


/** Uses of `d` (lifted to top level) that the reading path only reaches later. */
export function forwardRefs(d: Def): string[] {
  const p = position.get(d.id)
  if (!p) return []
  const later = [...(allUses.get(d.id) ?? [])]
    .filter((id) => {
      const q = position.get(id)
      return q && (q.chapter > p.chapter || (q.chapter === p.chapter && q.index > p.index))
    })
  return later
}

/** Reading-path consistency: every top-level definition in exactly one chapter. */
export function checkReading(): string[] {
  const errs: string[] = []
  const slugs = chapters.map((c) => c.slug)
  slugs.forEach((x, i) => slugs.indexOf(x) !== i && errs.push(`chapter ${x}: duplicate slug`))
  const seen = new Map<string, string>()
  for (const c of chapters)
    for (const d of chapterDefs.get(c.slug)!) {
      if (seen.has(d.id)) errs.push(`${d.id}: in chapters ${seen.get(d.id)} and ${c.slug}`)
      seen.set(d.id, c.slug)
    }
  // Nested definitions are shown in their parent's card: as a field, a step or a local.
  for (const d of defs)
    if (!isTopLevel(d)) {
      const p = byId.get(parentOf(d)!)
      const shown = p && (p.fields?.includes(d.id) || p.derived?.includes(d.id) || p.steps?.includes(d.id) || (locals.get(p.id) ?? []).includes(d.id))
      if (!shown) errs.push(`${d.id}: not shown in its parent ${parentOf(d)}`)
    }
  for (const d of top) if (!seen.has(d.id)) errs.push(`${d.id}: in no chapter (group "${d.group}")`)
  return errs
}
