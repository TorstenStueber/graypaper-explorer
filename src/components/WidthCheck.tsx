import katex from 'katex'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { defs } from '../data'
import { expand, type Mode } from '../model/expand'
import { get } from '../model/graph'
import { varsOf } from '../model/vars'

/** Size of display formulas, in px (KaTeX sets them at 1.21 em). */
export const EM = 19.36

/** Width of the definition box's formula area, in px (DefPage at max width). */
export const BOX = 600

/**
 * Developer page: typesets every body off-screen in both notations and lists
 * those wider than the definition box. Line widths cannot be measured in
 * Node, so this is the check for STYLE.md's "bodies fit the box" rule.
 * Not linked from the menu; open #/dev/widths.
 */
export function WidthCheck() {
  const scratch = useRef<HTMLDivElement>(null)
  const [rows, setRows] = useState<[string, Mode, number][] | null>(null)
  useEffect(() => {
    const el = scratch.current!
    const out: [string, Mode, number][] = []
    for (const d of defs)
      if (d.body)
        for (const mode of ['paper', 'names'] as Mode[]) {
          el.innerHTML = katex.renderToString(expand(d.body, mode, get, varsOf(d), undefined, BOX / EM), { displayMode: true, trust: true, strict: false, throwOnError: false })
          const w = el.querySelector('.katex-html')!.getBoundingClientRect().width
          if (w > BOX) out.push([d.id, mode, Math.round(w)])
        }
    el.innerHTML = ''
    setRows(out)
  }, [])
  return (
    <article className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl">Formula widths</h1>
      <p className="mt-2 text-slate-600">Bodies wider than {BOX}px in either notation. Break them like source code (src/data/layout.ts).</p>
      <div ref={scratch} style={{ position: 'absolute', left: -99999, top: 0, whiteSpace: 'nowrap' }} />
      {rows === null ? (
        <p className="mt-4">Measuring…</p>
      ) : (
        <ul id="width-report" data-count={rows.length} className="mt-4 space-y-1">
          {rows.length === 0 && <li>All bodies fit.</li>}
          {rows.map(([id, mode, w]) => (
            <li key={id + mode}>
              <Link className="underline" to={`/def/${encodeURIComponent(id)}`}>{id}</Link> ({mode}): {w}px
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
