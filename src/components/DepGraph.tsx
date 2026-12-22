import { Link } from 'react-router-dom'
import { get, readingOrder, usedBy, uses } from '../model/graph'
import { defs } from '../data'
import { kindColor } from './meta'
import { labelWidth, Primary, Secondary, useNotation } from './Tex'

const MIN_W = 170
const H = 52
const GX = 70
const GY = 16

/** Graph nodes are definitions other than sets; a field stands for its record. */
function node(id: string): string | undefined {
  const d = get(id)
  if (!d || d.kind === 'set') return undefined
  return d.kind === 'field' && d.of ? d.of : d.id
}

function edgesOf(nodes: Set<string>): [string, string][] {
  const out = new Map<string, [string, string]>()
  for (const from of nodes)
    for (const dep of uses.get(from) ?? []) {
      const to = node(dep)
      if (to && to !== from && nodes.has(to)) out.set(`${from}>${to}`, [from, to])
    }
  return [...out.values()]
}

/**
 * Layered drawing: each definition sits one column right of its rightmost
 * dependency, so everything a definition needs is to its left.
 */
export function DepGraph({ ids, focus }: { ids: string[]; focus?: string }) {
  const nodes = new Set(ids.map(node).filter((x): x is string => !!x))
  const edges = edgesOf(nodes)
  const { mode } = useNotation()
  // Wide enough for the longest label: 17 px per em, plus the dot and padding.
  const W = Math.max(MIN_W, ...[...nodes].map((n) => Math.ceil(labelWidth(get(n)!, mode) * 17 + 44)))
  const deps = new Map<string, string[]>([...nodes].map((n) => [n, []]))
  for (const [a, b] of edges) deps.get(a)!.push(b)

  const layer = new Map<string, number>()
  const visit = (n: string, stack: Set<string>): number => {
    if (layer.has(n)) return layer.get(n)!
    if (stack.has(n)) return 0
    stack.add(n)
    const l = Math.max(-1, ...deps.get(n)!.map((m) => visit(m, stack))) + 1
    stack.delete(n)
    layer.set(n, l)
    return l
  }
  for (const n of nodes) visit(n, new Set())

  const cols: string[][] = []
  for (const n of nodes) (cols[layer.get(n)!] ??= []).push(n)
  // Order each column by the mean row of its dependencies (one barycenter sweep).
  const row = new Map<string, number>()
  cols.forEach((col) => {
    const key = (n: string) => {
      const r = deps.get(n)!.map((m) => row.get(m) ?? 0)
      return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0
    }
    col.sort((a, b) => key(a) - key(b) || a.localeCompare(b))
    col.forEach((n, i) => row.set(n, i))
  })

  const pos = (n: string) => ({ x: layer.get(n)! * (W + GX), y: row.get(n)! * (H + GY) })
  const width = cols.length * (W + GX) - GX
  const height = Math.max(...cols.map((c) => c.length)) * (H + GY) - GY

  return (
    <div data-graph className="overflow-auto rounded-lg border border-slate-200 bg-white p-4">
      <div className="relative" style={{ width, height }}>
        <svg className="absolute inset-0" width={width} height={height}>
          <defs>
            <marker id="arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#94a3b8" />
            </marker>
          </defs>
          {edges.map(([a, b]) => {
            const p = pos(a)
            const q = pos(b)
            const x1 = p.x
            const y1 = p.y + H / 2
            const x2 = q.x + W
            const y2 = q.y + H / 2
            const mid = (x1 + x2) / 2
            const hot = focus && (a === focus || b === focus)
            return (
              <path
                key={`${a}>${b}`}
                d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                fill="none"
                stroke={hot ? '#2563eb' : '#cbd5e1'}
                strokeWidth={hot ? 1.6 : 1}
                markerEnd="url(#arrow)"
              />
            )
          })}
        </svg>
        {[...nodes].map((n) => {
          const d = get(n)!
          const p = pos(n)
          return (
            <Link
              key={n}
              to={`/def/${n}`}
              className={`absolute flex flex-col justify-center overflow-hidden rounded border px-2 text-xs hover:shadow ${
                n === focus ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-300 bg-white'
              }`}
              style={{ left: p.x, top: p.y, width: W, height: H }}
            >
              <span className="pointer-events-none flex items-baseline gap-2 whitespace-nowrap">
                <span className={`h-2 w-2 shrink-0 rounded-full ${kindColor[d.kind]}`} />
                <Primary d={d} className="text-sm" />
              </span>
              <span className="pointer-events-none truncate text-slate-500">
                <Secondary d={d} />
              </span>
            </Link>
          )
        })}
      </div>
      <div className="mt-2 text-xs text-slate-400">
        Arrows point from a definition to what it uses; prerequisites are to the left. Fields are folded into their
        record; sets are omitted.
      </div>
    </div>
  )
}

/** The neighbourhood of one definition: all prerequisites plus direct users. */
export function LocalGraph({ id }: { id: string }) {
  return <DepGraph ids={[id, ...readingOrder(id), ...(usedBy.get(id) ?? [])]} focus={node(id)} />
}

export function GraphPage() {
  return (
    <article className="p-8">
      <h1 className="mb-1 text-2xl font-semibold">Dependency graph</h1>
      <p className="mb-4 text-slate-600">All definitions, layered so each one appears right of everything it uses.</p>
      <DepGraph ids={defs.map((d) => d.id)} />
    </article>
  )
}
