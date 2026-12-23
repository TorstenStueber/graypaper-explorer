import katex from 'katex'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { defs, typedTwice, typedUnknown } from '../src/data'
import { check, get } from '../src/model/graph'
import { proseParts, varsOf } from '../src/model/vars'
import { vars } from '../src/data/vars'
import { acknowledged, edges, nodes } from '../src/data/transition'
import { expand, paperTex, refLabel, type Mode } from '../src/model/expand'
import { group, rewrite, word } from '../src/model/notation'
import { formProse, formTex } from '../src/model/types'
import { cramped, unnamed, visibleSymbols } from '../src/model/leftovers'
import { checkUsage } from '../src/model/usage'
import { notBlockConditions } from '../src/data/assembled'
import { unbound } from '../src/model/bound'
import { chapters, type Chapter } from '../src/data/chapters'
import { conventions } from '../src/data/conventions'
import { unsafeMathml } from '../src/model/mathmlSafe'
import { chapterDefs, chapterOf, checkReading, home, position } from '../src/model/reading'
import { unacknowledged } from '../src/model/transition'

const problems = [...check(), ...checkReading(), ...unacknowledged()]

// A bare underscore before a word typesets the word's first letter as a
// subscript (WORD_BYTES → WORD with subscript B). Names must escape it (\_).
for (const d of defs)
  for (const [field, s] of [['name', d.name], ['sym', d.sym], ['ref', d.ref ?? '']] as const)
    if (/(?<!\\)_[A-Za-z]{2}/.test(s)) problems.push(`${d.id}: unescaped underscore in ${field}: ${s}`)

const IMPL = /test vector|\.rs\b|crates\//i

// The app explains the paper, not an implementation.
for (const d of defs)
  for (const s of [d.summary, d.paperNote ?? '', d.elementNote ?? '', d.external ?? '', d.pending ?? '', ...(d.notes ?? []), ...(d.remarks ?? [])])
    if (IMPL.test(s)) problems.push(`${d.id}: mentions an implementation: ${s.slice(0, 60)}…`)

// The same for the conventions page and the chapter intros.
for (const c of conventions) if (IMPL.test(c.text)) problems.push(`convention ${c.id}: mentions an implementation`)
for (const c of chapters) if (IMPL.test([c.intro, ...c.sections.map((x) => x.text ?? '')].join(' '))) problems.push(`chapter ${c.slug}: mentions an implementation`)

// A name derived from a macro says which macro.
for (const d of defs)
  if ((d.nameSource === 'macro' || d.nameSource === 'macro+edited') && !d.macro)
    problems.push(`${d.id}: nameSource ${d.nameSource} but no macro`)

// Fields are named after the paper's `¬` macros. All fields of one record
// share the macro prefix before `¬` (`rh¬headerhash` → record of `rh`), so a
// field filed under the wrong record shows up.
for (const d of defs) {
  if (d.kind !== 'record' || !d.fields) continue
  const prefixes = new Set(d.fields.map((f) => get(f)?.macro?.split('¬')[0]).filter((x) => x !== undefined))
  if (prefixes.size > 1) problems.push(`${d.id}: fields come from different macro families: ${[...prefixes].join(', ')}`)
}

/** Read the parenthesised argument starting at s[i] === '('. */
function parenArg(s: string, i: number): string {
  let depth = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue }
    if (s[j] === '(' || s[j] === '{') depth++
    else if ((s[j] === ')' || s[j] === '}') && --depth === 0) return s.slice(i + 1, j)
  }
  return s.slice(i + 1)
}

const hasNote = (d: (typeof defs)[number], prefix: string) =>
  [...(d.notes ?? []), ...(d.remarks ?? [])].some((n) => n.startsWith(prefix))

// C1 (questions/sweeps/C1-tuples.md): where a body lists three or more
// fields of one record, they appear in the record's order, or the
// definition says "Paper reorders:".
// Host functions are generated row by row, so their order is the paper's.
for (const d of defs) {
  if (d.id.startsWith('host.')) continue
  const byRecord = new Map<string, number[]>()
  for (const m of (d.body ?? '').matchAll(/\\F\{([^}]+)\}/g)) {
    const f = get(m[1])
    if (!f?.of) continue
    const idx = get(f.of)!.fields!.indexOf(f.id)
    if (idx < 0) continue // a derived value, not part of the tuple
    const seen = byRecord.get(f.of) ?? []
    if (!seen.includes(idx)) seen.push(idx)
    byRecord.set(f.of, seen)
  }
  for (const [rec, idx] of byRecord)
    if (idx.length >= 3 && idx.some((x, i) => i > 0 && x < idx[i - 1]) && !hasNote(d, 'Paper reorders:'))
      problems.push(`${d.id}: lists fields of ${rec} out of order (C1); say "Paper reorders:" if the paper does`)
}

// C2 (questions/sweeps/C2-hash-encode.md): hash functions take blobs. An
// argument must be an encoding, a concatenation, or blob-typed; a structured
// value goes through \R{fn.encode} explicitly (the 𝓗 = 𝓗∘ℰ convention is
// stated once, not used silently). "Blob argument:" notes justify the rest.
const blobTyped = (arg: string) => {
  const m = /^\s*\\R\{([^}]+)\}\s*$/.exec(arg) ?? /^\s*\\F\{([^}]+)\}\{(?:[^{}]|\{[^{}]*\})*\}\s*$/.exec(arg)
  const t = m && get(m[1])?.type
  return !!t && /^\\R\{set\.B\}(_\{?\d+\}?)?$/.test(t.trim())
}
for (const d of defs) {
  const body = d.body ?? ''
  for (const m of body.matchAll(/\\R\{fn\.(blake2b|keccak)\}\(/g)) {
    const arg = parenArg(body, m.index! + m[0].length - 1)
    const ok = /^\s*\\R\{fn\.(encode|mmrEncode)/.test(arg) || /\\concat/.test(arg) || blobTyped(arg) || hasNote(d, 'Blob argument:')
    if (!ok) problems.push(`${d.id}: ${m[1]} applied to ${arg.slice(0, 60)}, which is not a blob (C2); encode it first`)
  }
  // A fixed-width encoding needs an argument whose type bounds it.
  for (const m of body.matchAll(/\\R\{fn\.encodeFixed\}_(\d+)\(/g)) {
    const arg = parenArg(body, m.index! + m[0].length - 1)
    const f = /^\s*\\F\{([^}]+)\}/.exec(arg)?.[1] ?? /^\s*\\R\{([^}]+)\}\s*$/.exec(arg)?.[1]
    const t = (f && get(f)?.type) || ''
    const bounded = /\\R\{set\.T\}|\\R\{set\.N\}_|\\R\{set\.serviceId\}/.test(t)
    if (!bounded && !hasNote(d, 'Bound:'))
      problems.push(`${d.id}: ℰ_${m[1]} of ${arg.slice(0, 40)} has no bounded type (C2); add a "Bound:" note`)
  }
}

// Every "Corrected:" or "Open issue:" remark cites a triage entry that
// exists, so the Corrections and Open issues pages stay in step with triage/.
// The entries themselves are working notes that are not published; their ids
// are listed in triage-ids.json, which must match them where they exist.
const triageIds = new Set<string>(JSON.parse(readFileSync('scripts/triage-ids.json', 'utf8')))
const triageHas = (id: string) => triageIds.has(id)
if (existsSync('triage')) {
  const triage = readdirSync('triage').filter((f) => f.endsWith('.md')).map((f) => readFileSync(`triage/${f}`, 'utf8')).join('\n')
  const found = new Set([...triage.matchAll(/^\| ([A-Z][A-Z0-9-]*\d) (?:\||\/)/gm)].map((m) => m[1]))
  for (const id of new Set([...found, ...triageIds])) if (!found.has(id) || !triageIds.has(id)) problems.push(`scripts/triage-ids.json is out of step with triage/: ${id}`)
}
// Conventions: links resolve, triage ids exist.
for (const c of conventions) {
  for (const m of c.text.matchAll(/\\[RF]\{([^}]+)\}/g)) if (!get(m[1])) problems.push(`convention ${c.id}: unknown reference ${m[1]}`)
  for (const t of c.triage) if (!triageHas(t)) problems.push(`convention ${c.id}: triage id ${t} not found`)
}
for (const d of defs)
  for (const r of d.remarks ?? []) {
    const m = /^(Corrected|Open issue): \[([A-Z][A-Z0-9-]*\d)[a-z]?\]/.exec(r)
    if (/^(Corrected|Open issue):/.test(r) && !m) problems.push(`${d.id}: "${r.slice(0, 30)}…" must cite a triage id, as "[Q-XXX-n]" or, for one part of an entry, "[Q-XXX-na]"`)
    else if (m && !triageHas(m[2])) problems.push(`${d.id}: triage id ${m[2]} not found in triage/`)
  }

/** Drop braces around a whole formula: {{x_l}} → x_l. */
function unbrace(t: string): string {
  t = t.trim()
  while (t.startsWith('{') && t.endsWith('}')) {
    let depth = 0, whole = true
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '\\') { i++; continue }
      if (t[i] === '{') depth++
      else if (t[i] === '}' && --depth === 0 && i < t.length - 1) { whole = false; break }
    }
    if (!whole) break
    t = t.slice(1, -1).trim()
  }
  return t
}

// A reference typesets its symbol in braces, so \R{id}_k under a symbol that
// already has a subscript (A_n, 𝓔_l) shows two subscripts side by side.
// Such definitions need a bare `ref` (A, 𝓔) for use with a subscript.
{
  const subscripted = new Set(
    defs
      .filter((d) => d.kind !== 'record' && d.kind !== 'field')
      .filter((d) => {
        try { katex.renderToString(unbrace(paperTex(d.ref ?? d.sym).replace(/[_^]\{\}/g, '')) + '_{x}', { throwOnError: true, strict: false }); return false }
        catch (e) { return /Double subscript/.test((e as Error).message) }
      })
      .map((d) => d.id),
  )
  for (const d of defs) {
    const texts = [d.body ?? '', d.type ?? '', d.summary, ...(d.notes ?? []), ...(d.remarks ?? [])]
    for (const t of texts)
      for (const m of t.matchAll(/\\R\{([^}]+)\}_/g))
        if (subscripted.has(m[1])) problems.push(`${d.id}: \\R{${m[1]}}_ adds a second subscript to its symbol; give ${m[1]} a bare ref`)
  }
}

// The Cantor basis is a table of 16 polynomials in α, copied by hand. Compare
// it with the paper's table (erasure_coding.tex) term by term (Q-EC-7).
{
  const exps = (row: string) =>
    row.split('+').map((t) => t.trim()).map((t) => (t === '1' ? 0 : Number(/\^\{?(\d+)\}?$/.exec(t)?.[1] ?? 1)))
  try {
    const tex = readFileSync('../graypaper/text/erasure_coding.tex', 'utf8')
    const tab = tex.slice(tex.indexOf('\\begin{tabular}'), tex.indexOf('\\end{tabular}'))
    const paper = [...tab.matchAll(/\$v_\{?(\d+)\}?\$\s*&\s*\$([\s\S]*?)\$\\\\/g)].map((m) => exps(m[2].replace(/\\authpool/g, 'a')).join(','))
    const body = get('const.cantorBasis')?.body ?? ''
    const ours = [...body.matchAll(/v_\{(\d+)\} = ([^&\\]*(?:\\alpha[^&\\]*)*)/g)].map((m) => exps(m[2].replace(/\\alpha/g, 'a')).join(','))
    if (paper.length !== 16 || ours.length !== 16 || paper.some((p, i) => p !== ours[i]))
      problems.push(`const.cantorBasis differs from the paper's table (${ours.length} rows here, ${paper.length} in the paper)`)
  } catch {
    problems.push('const.cantorBasis: cannot read ../graypaper/text/erasure_coding.tex to compare')
  }
}

// Every LaTeX string must render in both notation modes.
const opts = { throwOnError: true, strict: false, trust: true } as const
for (const d of defs) {
  const tex = [d.sym, d.ref, d.name, d.type, d.body, ...formTex(d), d.paper && paperTex(d.paper, d.source.file)].filter(Boolean) as string[]
  const prose = [d.summary, d.paperNote ?? "", d.elementNote ?? "", ...(d.notes ?? []), ...(d.remarks ?? [])]
  for (const s of prose) for (const m of s.matchAll(/\$([^$]+)\$/g)) tex.push(m[1])
  for (const mode of ['paper', 'names'] as Mode[])
    for (const t of tex) {
      try {
        const bad = unsafeMathml(katex.renderToString(expand(t, mode, get, varsOf(d)), opts))
        if (bad) throw new Error(`MathML would break in the browser: ${bad}`)
      } catch (e) {
        problems.push(`${d.id} [${mode}]: ${(e as Error).message.split('\n')[0]}`)
      }
    }
}

// Breaking a long formula (model/wrap.ts) must give valid TeX with the same
// content, whatever the width of the box.
{
  // What breaking may change: rows, alignment, indentation, bracket sizes.
  const content = (t: string) =>
    t
      .replace(/\\(begin|end)\{(aligned|cases)\}|\\\\|&|\\q?quad(?![A-Za-z])|\\(left|right|middle|big|Big)(?![A-Za-z])\.?|\\[ ,;:!]|\{\}|\s/g, '')
      .replace(/\\(mid|vert)(?![A-Za-z])|\|/g, '|')
      .replace(/[{}]/g, '')
  for (const d of defs)
    for (const t of [d.body, d.type, ...formTex(d)])
      if (t)
        for (const mode of ['paper', 'names'] as Mode[])
          for (const limit of [14, 24, 34, 60])
            try {
              const wrapped = expand(t, mode, get, varsOf(d), undefined, limit)
              katex.renderToString(wrapped, { ...opts, displayMode: true })
              const a = content(expand(t, mode, get, varsOf(d)))
              const b = content(wrapped)
              if (a !== b) {
                let i = 0
                while (a[i] === b[i]) i++
                throw new Error(`content changed: …${a.slice(Math.max(0, i - 20), i + 40)}… became …${b.slice(Math.max(0, i - 20), i + 40)}…`)
              }
            } catch (e) {
              problems.push(`${d.id} [${mode}, broken at ${limit} em]: ${(e as Error).message.split('\n')[0]}`)
            }
}

// Chapter and section texts: every link resolves, every formula renders.
const chapterTexts = (c: Chapter) => [c.intro, ...c.sections.flatMap((x) => (x.text ? [x.text] : []))]
for (const c of chapters) for (const text of chapterTexts(c)) {
  for (const m of text.matchAll(/\\[RF]\{([^}]+)\}/g)) if (!get(m[1])) problems.push(`chapter ${c.slug}: unknown reference ${m[1]}`)
  for (const m of text.matchAll(/\$([^$]+)\$/g))
    for (const mode of ['paper', 'names'] as Mode[]) {
      try {
        const bad = unsafeMathml(katex.renderToString(expand(m[1], mode, get), opts))
        if (bad) throw new Error(`MathML would break in the browser: ${bad}`)
      } catch (e) {
        problems.push(`chapter ${c.slug} [${mode}]: ${(e as Error).message.split('\n')[0]}`)
      }
    }
}

// The assembled transition: one new value per state component, and every
// predicate either a condition on a block or listed as something else.
{
  const next = [...get('state.sigma.next')!.body!.matchAll(/\\R\{(state\.[^}]+)\.next\}/g)].map((m) => m[1]).filter((x) => x !== 'state.sigma')
  const now = [...get('state.sigma')!.body!.matchAll(/\\R\{(state\.[^}]+)\}/g)].map((m) => m[1]).filter((x) => x !== 'state.sigma')
  if (now.length !== 17 || next.join() !== now.join()) problems.push(`state.sigma.next: its components do not match those of the state: ${next.join()}`)
  const body = get('pred.blockValid')!.body!
  for (const d of defs) {
    if (d.kind !== 'predicate') continue
    const inBody = body.includes(`\\R{${d.id}}`)
    if (d.id === 'pred.blockValid') continue
    if (inBody === d.id in notBlockConditions) problems.push(`${d.id}: must be either a condition in pred.blockValid or listed in notBlockConditions (src/data/assembled.ts)`)
  }
  for (const id of Object.keys(notBlockConditions)) if (get(id)?.kind !== 'predicate') problems.push(`notBlockConditions: ${id} is not a predicate`)
}

problems.push(...checkUsage())
// A use that gives its own index must not add it to a name that has one.
for (const d of defs)
  for (const t of [d.type, d.body, d.summary, ...(d.notes ?? [])])
    for (const m of (t ?? '').matchAll(/\\R\{([^}]+)\}_/g))
      if (get(m[1]) && /_(\w|\{[^{}]*\})$/.test(refLabel(get(m[1])!, 'names', get))) problems.push(`${d.id}: double subscript on ${m[1]} in names mode`)

/** Definitions that chapters may use before the one that defines them, and why. */
const forwardOk = new Set([
  // Tickets and slots are defined by one another; offenders are left out of the next validator set.
  'header', 'set.ringProof', 'state.gamma.next', 'state.psi.O.next',
  // Black boxes until the part on the PVM.
  'set.exitReason', 'fn.PsiI', 'fn.PsiR', 'fn.PsiA', 'fn.blockGas',
  // Disputes come first in a block but last in the story; accumulation and history likewise.
  'state.rho.dagger', 'state.recentHistory.next', 'state.xi', 'state.omega', 'state.authQueue.next',
])
/** Used in passing (by the header, or the VRF output) before the chapter they belong to. */
const notationElsewhere = new Set(['set.bsSignature', 'fn.bsSign', 'set.ringProof', 'fn.ringRoot'])

// The reading order. Uses include notations written as macros or infix signs,
// which the graph of explicit links does not show.
{
  const used = new Map<string, Set<string>>()
  for (const d of defs) {
    const h = home(d).id
    const set = used.get(h) ?? new Set<string>()
    used.set(h, set)
    for (const t of [d.type, d.body, d.ref])
      for (const m of t ? rewrite(t, 'names', varsOf(d)).matchAll(/\\(?:R|Lk|F|Fd)\{([^{}]+)\}/g) : []) {
        const u = get(m[1])
        if (u && home(u).id !== h) set.add(home(u).id)
      }
  }
  const chapterNo = (id: string) => position.get(id)!.chapter
  const firstUse = new Map<string, string>()
  const seenForward = new Set<string>()
  let forward = 0
  for (const c of chapters)
    for (const d of chapterDefs.get(c.slug)!)
      for (const u of used.get(d.id) ?? []) {
        if (!firstUse.has(u)) firstUse.set(u, c.slug)
        if (chapterNo(u) <= chapterNo(d.id)) continue
        forward++
        // The overview is a map of what follows, and the header names a bit of everything.
        if (c.slug === 'overview' || c.slug === 'blocks') continue
        seenForward.add(u)
        if (!forwardOk.has(u)) problems.push(`reading order: ${d.id} (chapter ${c.slug}) uses ${u}, which comes later, in ${chapterOf(get(u)!).slug}`)
      }
  for (const u of forwardOk) if (!seenForward.has(u)) problems.push(`reading order: ${u} is allowed as a forward reference but is none`)
  // A notation of the paper's §3 is introduced where it is first needed.
  for (const d of defs) {
    if (!position.has(d.id) || !/^3\b/.test(d.source.section) || !firstUse.has(d.id)) continue
    const at = chapterOf(d).slug
    if (['first-notations', 'encoding'].includes(at) || firstUse.get(d.id) === at || notationElsewhere.has(d.id)) continue
    problems.push(`reading order: the notation ${d.id} is introduced in ${at} but first used in ${firstUse.get(d.id)}`)
  }
  const shown = chapters.flatMap((c) => c.sections.flatMap((x) => x.conventions ?? []))
  for (const c of conventions) if (shown.filter((x) => x === c.id).length !== 1) problems.push(`convention ${c.id}: must be shown in exactly one section`)
  for (const x of shown) if (!conventions.some((c) => c.id === x)) problems.push(`chapters: unknown convention ${x}`)
  console.log(`reading order: ${chapters.length} chapters, ${forward} uses of definitions from later chapters`)
}

/** Written with brackets in both modes; the name shows the form. */
const NOTATION_IS_NAME = new Set(['fn.dictLookup', 'fn.seqIndex'])

// Names mode leaves no symbol behind: every variable of a definition has a
// readable name (src/data/vars.ts) and every notion a link. Only counting
// letters and formulas quoted from the paper keep their letters.
const leftovers = (where: string, of: Def | string | undefined, formulas: string[], prose: string[]) => {
  const left = new Set<string>()
  const all = [...formulas, ...prose.flatMap((t) => proseParts(t).filter((p) => p.math && !p.quoted).map((p) => p.s))]
  for (const t of all) {
    const out = expand(t, 'names', get, varsOf(of), (v) => left.add(v))
    // A field is written x.field; a subscripted one is the paper's x_f, not linked with \\F.
    for (const m of out.matchAll(/_[{(\s]*\\htmlData\{ref=([^}]*)\}/g)) if (get(m[1])?.kind === 'field') problems.push(`${where}: field ${m[1]} is a subscript in names mode (use \\F)`)
  }
  // TeX outside $…$ would show as source.
  for (const t of prose) for (const p of proseParts(t)) if (!p.math && /\\|[α-ωΑ-Ω]/.test(p.s)) problems.push(`${where}: raw TeX or a bare symbol in prose: ${p.s.trim().slice(0, 60)}`)
  // And what is typeset shows none, quotes of the paper included (Prose in
  // components/Tex.tsx replaces a quoted symbol that names nothing).
  const quoted = prose.flatMap((t) => proseParts(t).filter((p) => p.math && (p.quoted || p.s.includes('\\P{')) && !unnamed(p.s, of)).map((p) => p.s))
  for (const t of [...all, ...quoted]) {
    // A notation reads in formulas as its definition is headed.
    for (const [, id, shown] of rewrite(t, 'names', varsOf(of)).matchAll(/\\Lk\{([^{}]+)\}\{\\(?:mathit|text)\{([^{}]+)\}\}/g))
      if (shown.trim() !== word(id)) problems.push(`${where}: ${id} is written ${shown.trim()} but named ${word(id)}`)
    const shown = expand(t, 'names', get, varsOf(of))
    const seen = visibleSymbols(shown)
    if (seen.length) problems.push(`${where}: names mode shows ${[...new Set(seen)].join(' ')} in ${t.slice(0, 60)}`)
    // The paper's ∅ is both "none" and the empty set; here the empty set is \emset.
    if (/\\(emptyset|varnothing)/.test(t) || /\\(cap|cup|setminus)(?![a-zA-Z])[^=]*(=|\\neq?) *(\\R\{const\.none\}|\\none(?![a-zA-Z]))/.test(t)) problems.push(`${where}: write the empty set as \\emset in ${t.slice(0, 60)}`)
    // Names next to each other are words: they need a space (separate in notation.ts).
    const touching = cramped(shown)
    if (touching.length) problems.push(`${where}: no space between ${[...new Set(touching)].join(', ')} in ${t.slice(0, 60)}`)
  }
  if (left.size) problems.push(`${where}: no readable name for ${[...left].join(' ')} (add it to src/data/vars.ts, or link it)`)
}
const texts = (d: Def) => [...formProse(d), d.summary, d.paperNote, d.elementNote, d.external, ...(d.notes ?? []), ...(d.remarks ?? [])].filter(Boolean) as string[]
for (const d of defs) leftovers(d.id, d, [d.name, refLabel(d, 'names', get), d.body, d.type, ...formTex(d)].filter(Boolean) as string[], texts(d))
for (const c of chapters) leftovers(`chapter ${c.slug}`, `chapter.${c.slug}`, [], [c.title, ...chapterTexts(c), ...c.sections.map((x) => x.title)])
for (const c of conventions) leftovers(`convention ${c.id}`, `convention.${c.id}`, [], [c.title, c.text])
for (const e of edges) if (e.added) leftovers(`timeline ${e.out.join()}`, undefined, [], [e.added])
for (const e of acknowledged) leftovers(`timeline ${e.out}`, undefined, [], [e.why])
for (const [k, n] of Object.entries(nodes)) if (!n.def) leftovers(`timeline ${k}`, undefined, [n.sym], [])
for (const id of Object.keys(vars)) if (!/\*$|^(chapter|convention)\./.test(id) && !get(id)) problems.push(`src/data/vars.ts names variables of ${id}, which does not exist`)
for (const d of defs) {
  if (!d.nameSource) problems.push(`${d.id}: nameSource is missing (NAMING.md)`)
  // A definition named by its own symbol has no readable name.
  const n = d.name.replace(/\\math(it|sf|rm|bf|tt)\{[^{}]*\}/g, '').replace(/\\langle|\\rangle|\\dagger|\\ddagger|\\!|\\_/g, '')
  if (/\\[A-Za-z]/.test(n)) problems.push(`${d.id}: its name ${d.name} is a symbol`)
}

// A definition writes what it defines by its name, not by the paper's sign.
// A condition may be stated without its name, a local value by taking a tuple
// apart, and the PVM's tables list effects.
for (const d of defs)
  if (d.body && !d.scope && !/^(pred|instr|pvmfmt|gascost|host)\./.test(d.id) && !NOTATION_IS_NAME.has(d.id) && !rewrite(d.body, 'names', varsOf(d)).includes(`{${d.id}}`))
    problems.push(`${d.id}: its body never shows its name ${d.name} in names mode`)

// A lone $ means a formula was cut, e.g. by a shell expanding $x in a heredoc.
for (const d of defs) for (const t of texts(d)) if ((t.replace(/\\\$/g, '').match(/\$/g) ?? []).length % 2) problems.push(`${d.id}: unbalanced $ in "${t.slice(0, 80)}"`)

// Typings (src/data/typings.ts). Everything that is a value has a type.
// Sets and records are types; an instruction changes the machine, and its
// arguments are typed by its format.
for (const id of typedTwice) problems.push(`${id}: typings.ts gives a type, but the entry states one itself`)
for (const id of typedUnknown) problems.push(`typings.ts: unknown definition ${id}`)
for (const d of defs) {
  if (!d.type && !(d.kind === 'record' || (d.kind === 'set' && d.body) || /^(instr|pvmfmt)\./.test(d.id))) problems.push(`${d.id}: no type; add one, or put it in src/data/typings.ts`)
  // A field that holds a signature says what is signed, and links the predicate that checks it.
  if (d.kind === 'field' && /\\R\{set\.(edSignature|bsSignature|blsSignature|ringProof)\}(?![_^])/.test(d.type ?? '') && !/\\R\{pred\./.test([d.summary, ...(d.notes ?? [])].join(' '))) problems.push(`${d.id}: does not say what the signature is on`)
  // An input says where it comes from (block.final is chosen by Grandpa).
  if (d.id.startsWith('xt.') && d.kind === 'parameter' && !(d.notes ?? []).some((n) => /An input, .*\\R\{(extrinsic|xt\.disputes)\}/.test(n))) problems.push(`${d.id}: does not say where it comes from`)
  if (/(\\to|\\times) *\\dots *$|\\\{\\top/.test(d.type ?? '')) problems.push(`${d.id}: its type is not written out`)
}
// Each way a function or set is written with scripts (f_n, f^#, S_{a…b}) has a form of its own.
{
  const shape = (s: string) => {
    if (/^\^/.test(s)) return /\\#/.test(s) ? (/[a-z]/.test(s.replace(/\\[A-Za-z#]+/g, '')) ? '^x#' : '^#') : /-1/.test(s) ? '^-1' : '^'
    return /\\dots/.test(s) ? '_range' : /:/.test(s) ? '_bound' : '_'
  }
  const written = (tex: string, of: Def) => {
    const x = rewrite(tex, 'names', varsOf(of))
    const out: [string, string][] = []
    for (const m of x.matchAll(/\\(R|Lk)\{([^{}]+)\}/g)) {
      let i = m.index! + m[0].length
      if (m[1] === 'Lk') i = group(x, i)[1]
      const parts: string[] = []
      while (x[i] === '_' || x[i] === '^') {
        const n = x[i + 1] === '{' ? group(x, i + 1)[1] : i + 1 + (/^\\(?:[A-Za-z]+|.)|^./.exec(x.slice(i + 1))?.[0].length ?? 1)
        parts.push(shape(x.slice(i, n))); i = n
      }
      if (parts.length) out.push([m[2], [...new Set(parts)].sort().join(' ')])
    }
    return out
  }
  const have = new Map(defs.map((d) => [d.id, new Set((d.forms ?? []).flatMap((x) => written(x.form, d)).filter(([id]) => id === d.id).map(([, s]) => s))]))
  const said = new Set<string>()
  for (const d of defs)
    for (const t of [d.body, d.type])
      for (const [id, s] of t ? written(t, d) : []) {
        // T^n is a form of set.tuple; ♭ and ♮ on a block are only marks.
        const u = get(id)!
        if (!['function', 'set', 'predicate'].includes(u.kind) || /^(state|fn\.cyclic)/.test(id) || (u.kind === 'set' && s === '^') || id === 'block' || have.get(id)!.has(s) || said.has(id + s)) continue
        said.add(id + s)
        problems.push(`${id}: written with ${s} (in ${d.id}), but typings.ts has no form for that`)
      }
}
// Every letter in a form is explained: what may stand there.
for (const d of defs) {
  if (!d.forms) continue
  const letters = (s: string) => new Set((s.replace(/\\(?:R|F|As|text|token|len)(?=\{)/g, '').replace(/\{(?:[a-z]+\.[A-Za-z0-9.]+|block|state)\}/g, ' ').match(/\\mathbf\{[a-z]\}|\\imath|(?<![\\A-Za-z{.])[A-Za-z](?![A-Za-z}])|(?<=\{)[A-Za-z](?=\})/g) ?? []).map((x) => x.replace(/[{}]/g, '')))
  const known = new Set(d.forms.flatMap((x) => (x.where ?? []).flatMap((w) => [...letters(w[0])])))
  for (const x of d.forms)
    for (const s of [x.form, x.type, ...(x.where ?? []).map((w) => w[1])])
      for (const l of letters(s))
        if (!known.has(l) && !new RegExp(`(^|[^A-Za-z])${l.replace(/\\/g, '\\\\')}(?![A-Za-z]).{0,12}\\\\(in|orderedin)(?![A-Za-z])`).test(x.form + ' ' + x.type)) problems.push(`${d.id}: typings.ts does not say what ${l} is in ${x.form}`)
}

// Every variable of a definition is introduced in it, or in the one it is local to.
// These are read wrongly by the heuristic: the variable is bound in another way.
const BOUND_OTHERWISE = new Set(['set.tuple', 'fn.segRoot', 'pred.acceptable', 'set.gf16', 'const.cantorBasis', 'fn.PsiHStar', 'fn.blockGas', 'fn.overlapCostShift', 'fn.PsiA.F'])
for (const d of defs) {
  // Instructions share the context stated by the convention running-program.
  if (/^(instr|pvmfmt|gascost)\./.test(d.id)) continue
  const free = unbound(d)
  if (free.length && !BOUND_OTHERWISE.has(d.id)) problems.push(`${d.id}: nothing introduces ${free.join(' ')}`)
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`ok: ${defs.length} definitions, all references resolve and render`)
