/**
 * Writes scripts/macro-ids.json: for each definition whose symbol is a bare
 * paper macro (no arguments), that macro and the definition's id. Only the
 * paper's own macros count, not plain TeX such as \\varphi. Generators
 * use it to turn paper macros into links. Run before gen-hostcalls.py.
 */
import { writeFileSync } from 'node:fs'
import { defs } from '../src/data'
import { globalMacros } from '../src/data/paperMacros.gen'

/** Where several definitions share a symbol, the one a bare use means. */
const preferred: Record<string, string> = { fnencode: 'fn.encode' }

const byMacro = new Map<string, string[]>()
for (const d of defs) {
  const m = /^\\([A-Za-z¬]+)$/.exec(d.sym.trim())
  if (m && !d.pending && m[1] in globalMacros) byMacro.set(m[1], [...(byMacro.get(m[1]) ?? []), d.id])
}
const out: Record<string, string> = {}
for (const [k, ids] of byMacro) {
  if (k in preferred) out[k] = preferred[k]
  else if (ids.length === 1) out[k] = ids[0]
  else console.log(`ambiguous \\${k}: ${ids.join(', ')} (left unlinked)`)
}
// Record fields, by their `¬` macro: X_\\sa¬balance is the projection of X.
const fields: Record<string, string> = {}
for (const d of defs) if (d.kind === 'field' && d.macro?.includes('¬')) {
  if (d.macro in fields) throw new Error(`two fields share \\${d.macro}`)
  fields[d.macro] = d.id
}
writeFileSync('scripts/field-ids.json', JSON.stringify(fields, null, 1) + '\n')
writeFileSync('scripts/macro-ids.json', JSON.stringify(out, null, 1) + '\n')
// The readable name's length in characters, for generators that pack lines.
const nameLen: Record<string, number> = {}
for (const [k, id] of Object.entries(out)) {
  const d = defs.find((x) => x.id === id)!
  nameLen[k] = (d.name ?? '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}\\]/g, '').length
}
writeFileSync('scripts/macro-namelen.json', JSON.stringify(nameLen, null, 1) + '\n')
console.log(Object.keys(out).length, 'macros')
