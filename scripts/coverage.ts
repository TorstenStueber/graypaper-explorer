/**
 * Equation coverage: every row of every display equation in the paper must
 * be quoted by some definition. Rows are compared by token 4-grams, after
 * dropping layout (alignment, spacing, braces, labels) and expanding the
 * file's argument-free local macros.
 *
 *   npm run check:coverage [-- --all] [path to graypaper checkout]
 *
 * Rows below THRESHOLD must be listed in scripts/coverage-exempt.json (key:
 * "file:hash"), with the definitions that were compared with the row by hand
 * and why their quote differs. The dependency graph (§4.2.1) is compared
 * with the Timeline's edges instead. Not covered: formulas in running text
 * and the tables (the instruction, gas-cost and host-call tables are read by
 * the generators).
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { defs } from '../src/data'
import { edges, nodes } from '../src/data/transition'

const args = process.argv.slice(2)
const all = args.includes('--all')
const root = args.find((a) => !a.startsWith('--')) ?? '../graypaper'
const THRESHOLD = 0.75
const N = 4

const stripComments = (s: string) => s.replace(/(^|[^\\])%[^\n]*/g, '$1')
const LAYOUT = /\\(label|begin|end|abracegroup|abracegrouptwo|bracegroup)(\[[^\]]*\])?(\{[^}]*\})?|\\(quad|qquad|left|right|displaystyle|nonumber|notag|tag|,|;|!|:| )(?![A-Za-z])/g
const tokens = (s: string) =>
  s.replace(/\\\\(\[[^\]]*\])?/g, ' ').replace(LAYOUT, ' ').match(/\\[A-Za-z¬]+|\\.|[A-Za-z]|\d+|[^\s{}&,~]/g) ?? []
const grams = (t: string[]) => (t.length < N ? [t.join(' ')] : t.slice(N - 1).map((_, i) => t.slice(i, i + N).join(' ')))

/** Split at row breaks outside braces and nested environments. */
function rows(s: string): string[] {
  const out: string[] = []
  let depth = 0, env = 0, cur = ''
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('\\begin{', i)) env++
    if (s.startsWith('\\end{', i)) env--
    if (s.startsWith('\\\\', i) && depth === 0 && env === 0) { out.push(cur); cur = ''; i++; continue }
    if (s[i] === '\\') { cur += s[i] + (s[i + 1] ?? ''); i++; continue }
    if (s[i] === '{') depth++
    if (s[i] === '}') depth--
    cur += s[i]
  }
  return [...out, cur].filter((r) => tokens(r).length > 0)
}

const files = readdirSync(`${root}/text`).filter((f) => f.endsWith('.tex'))
const src = new Map(files.map((f) => [f, stripComments(readFileSync(`${root}/text/${f}`, 'utf8'))] as const))
const locals = new Map<string, [RegExp, string][]>()
for (const [f, s] of src)
  locals.set(f, [...s.matchAll(/\\newcommand\*?\{\\([^}]+)\}\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g)].map((m) => [new RegExp(`\\\\${m[1]}(?![A-Za-z¬])`, 'g'), m[2]]))
const expand = (f: string, s: string) => {
  for (let k = 0; k < 2; k++) for (const [re, v] of locals.get(f) ?? []) s = s.replace(re, () => ` ${v} `)
  return s
}

const quoted = new Map<string, Set<string>>()
for (const d of defs) {
  if (!d.paper) continue
  const f = (d.source?.file ?? '').replace('text/', '')
  for (const g of grams(tokens(expand(f, d.paper)))) quoted.set(g, (quoted.get(g) ?? new Set()).add(d.id))
}

// The dependency graph: each row must be an edge of the Timeline, and the reverse.
const nodeKey = new Map(Object.entries(nodes).map(([k, n]) => [tokens(n.sym).join(''), k]))
const names = (s: string) =>
  s.replace(/\\label\{[^}]*\}|\\!|\\tup|[{}&\s]/g, '').split(',').map((x) => nodeKey.get(tokens(x).join('')) ?? `?${x}`).sort().join(' ')
const edgeKey = (l: string, r: string) => `${names(l)} < ${names(r)}`
const graph = new Set(edges.filter((e) => !e.added).map((e) => `${[...e.out].sort().join(' ')} < ${[...e.from].sort().join(' ')}`))

const exemptFile = 'scripts/coverage-exempt.json'
const exempt: Record<string, { defs: string[]; why: string }> = existsSync(exemptFile) ? JSON.parse(readFileSync(exemptFile, 'utf8')) : {}
const used = new Set<string>()
let total = 0, bad = 0
for (const [f, s] of src) {
  const re = /\\begin\{(equation|align|gather|multline)(\*?)\}([\s\S]*?)\\end\{\1\2\}|\\\[([\s\S]*?)\\\]/g
  for (const m of s.matchAll(re)) {
    const line = s.slice(0, m.index).split('\n').length
    for (const r of rows(m[3] ?? m[4] ?? '')) {
      total++
      if (f === 'overview.tex' && r.includes('\\prec')) {
        if (!graph.delete(edgeKey(...(r.split('\\prec') as [string, string])))) { bad++; console.log(`dependency not in the Timeline: ${r.trim()}`) }
        continue
      }
      const g = grams(tokens(expand(f, r)))
      const score = g.filter((x) => quoted.has(x)).length / g.length
      if (score >= THRESHOLD) continue
      const key = `${f}:${createHash('sha1').update(tokens(r).join(' ')).digest('hex').slice(0, 8)}`
      if (key in exempt) { used.add(key); if (!all) continue }
      else bad++
      console.log(`${key} (~line ${line}) ${(score * 100).toFixed(0)}%${key in exempt ? ' exempt' : ''}: ${r.replace(/\s+/g, ' ').trim().slice(0, 230)}`)
    }
  }
}
for (const e of graph) { bad++; console.log(`Timeline edge not in the paper: ${e}`) }
const ids = new Set(defs.map((d) => d.id))
for (const [k, e] of Object.entries(exempt)) {
  if (!used.has(k)) { bad++; console.log(`stale exemption ${k}`) }
  for (const d of e.defs) if (!ids.has(d)) { bad++; console.log(`exemption ${k} names unknown definition ${d}`) }
}

// Constants of the Index of Notation: each must be some definition's macro or symbol.
const have = defs.map((d) => `${d.sym} ${d.macro ?? ''} ${d.paper ?? ''}`).join('\n')
for (const m of src.get('definitions.tex')!.matchAll(/\\item\[\$(\\C[A-Za-z]+)/g))
  if (!new RegExp(`\\\\?${m[1].slice(1)}(?![A-Za-z])`).test(have)) { bad++; console.log(`constant ${m[1]} has no definition`) }

console.log(bad ? `${bad} problems (${total} equation rows)` : `ok: ${total} equation rows quoted or exempt (${used.size} exempt)`)
process.exit(bad ? 1 : 0)
