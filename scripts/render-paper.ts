/**
 * Render every display equation and inline formula of the Gray Paper with
 * KaTeX after macro expansion, and report the ones that fail.
 *
 *   npx tsx scripts/render-paper.ts [path to graypaper] [--list]
 *
 * This is the check that the macro table (gen-macros.ts + macro-shims.ts)
 * covers the whole paper, not just the encoded definitions.
 */
import katex from 'katex'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expandPaper } from '../src/model/paperTex'
import { unsafeMathml } from '../src/model/mathmlSafe'

const root = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '../graypaper'
const list = process.argv.includes('--list')

const ENVS = 'equation|equation\\*|align|align\\*|gather|gather\\*|multline|eqnarray'
// Remove comments, and \newcommand definitions (their #1 is not math).
const strip = (s: string) => s.replace(/(?<!\\)%.*$/gm, '').replace(/\\(re)?newcommand\*?\{[^}]*\}(\[\d\])?/g, '\\relax')

/** Paper LaTeX environments → what KaTeX accepts in display mode. */
export function displayBody(env: string, body: string): string {
  const b = body.replace(/\\label\{[^}]*\}/g, '').replace(/\\nonumber|\\notag/g, '')
  if (/^(align|eqnarray)/.test(env)) return `\\begin{aligned}${b}\\end{aligned}`
  if (/^gather/.test(env)) return `\\begin{gathered}${b}\\end{gathered}`
  return b
}

let total = 0
let failed = 0
const errors = new Map<string, number>()
for (const f of readdirSync(join(root, 'text')).filter((f) => f.endsWith('.tex')).sort()) {
  const file = `text/${f}`
  const src = strip(readFileSync(join(root, file), 'utf8'))
  const items: [string, string, boolean][] = []
  for (const m of src.matchAll(new RegExp(`\\\\begin\\{(${ENVS})\\}([\\s\\S]*?)\\\\end\\{\\1\\}`, 'g')))
    items.push([m[0].slice(0, 60), displayBody(m[1], m[2]), true])
  const noDisplay = src.replace(new RegExp(`\\\\begin\\{(${ENVS})\\}[\\s\\S]*?\\\\end\\{\\1\\}`, 'g'), '')
  for (const m of noDisplay.matchAll(/(?<!\\)\$((?:\\\$|[^$])+)\$/g)) items.push([m[1].slice(0, 60), m[1], false])
  for (const [where, tex, display] of items) {
    if (/#\d/.test(tex)) continue // the body of a macro definition, not a formula
    total++
    try {
      const html = katex.renderToString(expandPaper(tex, file), { throwOnError: true, strict: false, trust: true, displayMode: display })
      const bad = unsafeMathml(html)
      if (bad) throw new Error(`MathML would break in the browser: ${bad}`)
    } catch (e) {
      failed++
      const msg = (e as Error).message.split('\n')[0].replace(/at position \d+.*/, '')
      errors.set(msg, (errors.get(msg) ?? 0) + 1)
      if (list) console.log(`${file}: ${where.replace(/\s+/g, ' ')}\n   ${msg}`)
    }
  }
}
console.log(`${total - failed} of ${total} formulas render`)
for (const [msg, n] of [...errors].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(String(n).padStart(5), msg)
if (failed) process.exit(1)
