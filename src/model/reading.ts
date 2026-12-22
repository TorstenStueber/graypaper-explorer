import { chapters, type Chapter, type Section } from '../data/chapters'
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

/** Definitions a section names by id or pattern; '@Group' takes only the others. */
const named = new Set<string>()
for (const c of chapters) for (const s of c.sections) for (const it of s.items) {
  if (typeof it !== 'string') for (const d of top) { if (it.test(d.id)) named.add(d.id) }
  else if (!it.startsWith('@')) named.add(it)
}

function members(s: Section): Def[] {
  return s.items.flatMap((it) => {
    if (typeof it !== 'string') return top.filter((d) => it.test(d.id))
    if (it.startsWith('@')) return top.filter((d) => d.group === it.slice(1) && !named.has(d.id))
    const d = byId.get(it)
    return d && isTopLevel(d) ? [d] : []
  })
}

/**
 * Within a section, each definition comes after everything in the section it
 * uses (stable topological order; ties and cycles keep the given order).
 */
function sorted(list: Def[]): Def[] {
  const ids = new Set(list.map((d) => d.id))
  const deps = new Map(list.map((d) => [d.id, new Set([...(allUses.get(d.id) ?? [])].filter((x) => ids.has(x)))]))
  const out: Def[] = []
  const done = new Set<string>()
  const pending = [...list]
  while (pending.length) {
    let i = pending.findIndex((d) => [...deps.get(d.id)!].every((x) => done.has(x)))
    if (i < 0) i = 0 // cycle: take the first in the given order
    const [d] = pending.splice(i, 1)
    out.push(d)
    done.add(d.id)
  }
  return out
}

/** Definitions of each section, by chapter. */
export const sectionDefs = new Map(chapters.map((c) => [c.slug, c.sections.map((s) => sorted(members(s)))]))
export const chapterDefs = new Map(chapters.map((c) => [c.slug, sectionDefs.get(c.slug)!.flat()]))

/** Chapter index (0-based) and position of every top-level definition. */
export const position = new Map<string, { chapter: number; index: number }>()
chapters.forEach((c, ci) => chapterDefs.get(c.slug)!.forEach((d, i) => position.set(d.id, { chapter: ci, index: i })))

/** The chapter a definition is shown in, nested ones with their parent. */
export const chapterOf = (d: Def): Chapter => chapters[position.get(home(d).id)!.chapter]

/** Every definition of a chapter in reading order, nested ones after their parent. */
const nested = new Map<string, Def[]>()
for (const d of [...defs].sort((a, b) => order.get(a.id)! - order.get(b.id)!)) if (!isTopLevel(d)) nested.set(home(d).id, [...(nested.get(home(d).id) ?? []), d])
export const chapterIndex = new Map(chapters.map((c) => [c.slug, chapterDefs.get(c.slug)!.flatMap((d) => [d, ...(nested.get(d.id) ?? [])])]))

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
  for (const c of chapters) for (const s of c.sections) for (const it of s.items) {
    if (typeof it === 'string' && !it.startsWith('@') && !(byId.has(it) && isTopLevel(byId.get(it)!))) errs.push(`chapter ${c.slug}: ${it} is not a top-level definition`)
    if (!members({ title: '', items: [it] }).length) errs.push(`chapter ${c.slug}: ${it} matches nothing`)
  }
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
