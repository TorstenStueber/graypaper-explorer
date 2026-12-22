import { memo, useMemo, useState, type MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { defs } from '../data'
import { parts } from '../data/chapters'
import { chapterIndex } from '../model/reading'
import { corrections, openIssues } from '../model/graph'
import type { Def, Kind } from '../model/types'
import { Primary, Secondary } from './Tex'
import { kindColor, kindLabel, plain } from './meta'

const kinds = (Object.keys(kindLabel) as Kind[]).filter((k) => defs.some((d) => d.kind === k))

/**
 * One entry. A plain link, memoised: the index has close to a thousand
 * entries, and router links would all render again on every navigation.
 */
const Row = memo(function Row({ d, active }: { d: Def; active: boolean }) {
  return (
    <a
      href={`#/def/${encodeURIComponent(d.id)}`}
      data-id={d.id}
      className={`index-row flex items-baseline gap-2 rounded px-2 py-1 ${active ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-100'} ${d.scope ? 'pl-5' : ''}`}
    >
      <span className="pointer-events-none min-w-12 shrink-0">
        <Primary d={d} />
      </span>
      <span className="truncate text-slate-600">
        <Secondary d={d} />
      </span>
      {d.pending && (
        <span className="ml-auto shrink-0 text-[10px] text-amber-600" title={`Not yet encoded: ${d.pending}`}>
          todo
        </span>
      )}
      {corrections(d).length > 0 && (
        <span className="ml-auto shrink-0 text-[10px] text-red-600" title="The paper has a slip here, corrected in this definition.">
          fix
        </span>
      )}
      {openIssues(d).length > 0 && (
        <span className="ml-auto shrink-0 text-[10px] text-amber-600" title="The paper is unclear here; this definition uses a chosen reading.">
          open
        </span>
      )}
      {d.external && (
        <span className="ml-auto shrink-0 text-[10px] text-slate-400" title={`External: ${d.external}`}>
          ext
        </span>
      )}
    </a>
  )
})

export const SymbolIndex = memo(function SymbolIndex() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const active = pathname.startsWith('/def/') ? decodeURIComponent(pathname.slice(5)) : ''
  const onClick = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('a[data-id]')?.dataset.id
    if (!id || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(`/def/${encodeURIComponent(id)}`)
  }
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<Kind | null>(null)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const hit = (d: Def) => {
      if (kind && d.kind !== kind) return false
      if (!needle) return true
      const hay = [d.id, plain(d.sym), plain(d.name), d.glyph ?? '', d.summary].join(' ').toLowerCase()
      return hay.includes(needle)
    }
    return parts.map((p) => ({ part: p, chapters: p.chapters.map((c) => ({ c, items: chapterIndex.get(c.slug)!.filter(hit) })).filter((x) => x.items.length) })).filter((x) => x.chapters.length)
  }, [q, kind])

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 border-b border-slate-200 p-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search symbol, name, meaning…"
          className="w-full rounded border border-slate-300 px-2 py-1 text-sm outline-none focus:border-blue-500"
        />
        <div className="flex flex-wrap gap-1">
          {kinds.map((k) => (
            <button
              key={k}
              onClick={() => setKind(kind === k ? null : k)}
              className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${
                kind === k ? kindColor[k] + ' ring-1 ring-current' : 'bg-white text-slate-500 hover:bg-slate-100'
              }`}
            >
              {kindLabel[k]}
            </button>
          ))}
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 text-sm" onClick={onClick}>
        {filtered.map(({ part, chapters }) => (
          <div key={part.title} className="mb-4">
            <div className="px-2 pt-1 text-sm font-semibold text-slate-700">{part.title}</div>
            {chapters.map(({ c, items }) => (
              <div key={c.slug} className="mb-3">
                <a href={`#/read/${c.slug}`} title="Read this chapter" className="block px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-blue-700">
                  {c.title}
                </a>
                {items.map((d) => (
                  <Row key={d.id} d={d} active={d.id === active} />
                ))}
              </div>
            ))}
          </div>
        ))}
        {!filtered.length && <div className="p-2 text-slate-400">No matches.</div>}
      </nav>
    </div>
  )
})
