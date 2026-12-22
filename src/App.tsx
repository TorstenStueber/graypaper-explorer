import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { HashRouter, Link, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import type { Mode } from './model/expand'
import { get } from './model/graph'
import { goTo, placeNow, type Place } from './model/scroll'
import { DefPage } from './components/DefPage'
import { Home } from './components/Home'
import { GraphPage } from './components/DepGraph'
import { Issues, IssueTheme } from './components/Issues'
import { issues } from './model/graph'
import { Notation } from './components/Notation'
import { WidthCheck } from './components/WidthCheck'
import { Timeline } from './components/Timeline'
import { ReaderChapter, ReaderContents } from './components/Reader'
import { KindBadge } from './components/KindBadge'
import { SymbolIndex } from './components/SymbolIndex'
import { NotationContext, Prose, Primary, Secondary, TypeSig } from './components/Tex'

type Hover = { id: string; x: number; y: number }

function Tooltip({ hover }: { hover: Hover | null }) {
  if (!hover) return null
  const d = get(hover.id)
  if (!d) return null
  const scope = d.scope ? get(d.scope) : undefined
  return (
    <div
      className="pointer-events-none fixed z-50 w-[26rem] rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-lg"
      style={{ left: Math.min(hover.x, window.innerWidth - 440), top: hover.y + 8 }}
    >
      <div className="flex items-baseline gap-2">
        <Primary d={d} className="text-base" />
        <Secondary d={d} className="text-slate-600" />
        <KindBadge kind={d.kind} />
      </div>
      {d.type && (
        <div className="mt-1 text-slate-700">
          <TypeSig d={d} />
        </div>
      )}
      {scope && <div className="mt-1 text-xs text-slate-500">local to {scope.id}</div>}
      <div className="mt-1 text-slate-600">
        <Prose of={d} text={d.summary} />
      </div>
    </div>
  )
}

function Shell() {
  const navigate = useNavigate()
  const location = useLocation()
  const navType = useNavigationType()
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem('notation') as Mode) || 'paper')
  const [hover, setHover] = useState<Hover | null>(null)

  const setMode = (m: Mode) => {
    setModeState(m)
    localStorage.setItem('notation', m)
  }

  useEffect(() => setHover(null), [location.pathname])

  // Remember the place of every history entry, so Back and Forward return
  // to it (model/scroll.ts). It is written for the *old* entry in a layout
  // effect, i.e. synchronously during the commit of the new page. Writing it
  // from scroll events instead is wrong: when the new page is shorter, the
  // browser clamps the scroll position, and the resulting scroll event can
  // arrive before the key changes and overwrite the old entry's place.
  // The first entry of every page load has the key 'default': tell them apart by address.
  const key = location.key === 'default' ? `default:${location.pathname}${location.search}` : location.key
  const last = useRef<Place>({ y: 0 })
  const lastKey = useRef(key)
  useEffect(() => {
    const track = (e: Event) => {
      if (lastKey.current !== key) return
      if (e.type === 'click') last.current = placeNow(e.target as Element)
      else if (e.target === document.querySelector('main')) last.current = placeNow()
    }
    window.addEventListener('scroll', track, { capture: true, passive: true })
    window.addEventListener('click', track, { capture: true })
    return () => {
      window.removeEventListener('scroll', track, { capture: true })
      window.removeEventListener('click', track, { capture: true })
    }
  }, [key])
  useLayoutEffect(() => {
    if (lastKey.current !== key) {
      sessionStorage.setItem(`place:${lastKey.current}`, JSON.stringify(last.current))
      lastKey.current = key
      last.current = { y: 0 }
    }
  }, [key])

  useEffect(() => {
    const saved = sessionStorage.getItem(`place:${key}`)
    if (navType === 'POP' && saved !== null) {
      last.current = JSON.parse(saved) as Place
      return goTo(last.current)
    }
    // A link into a chapter names the card to show. Only this effect may
    // scroll on navigation: an effect of a page runs again after this one in
    // StrictMode, and would undo the return to a saved place.
    const at = location.pathname.startsWith('/read/') && new URLSearchParams(location.search).get('at')
    if (at && document.getElementById(`def-${at}`)) return goTo({ y: 0, card: `def-${at}`, offset: 16 })
    document.querySelector('main')?.scrollTo(0, 0)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const refAt = (e: MouseEvent) => (e.target as HTMLElement).closest<HTMLElement>('.formula [data-ref]')

  const onClick = (e: MouseEvent) => {
    const el = refAt(e)
    // A formula inside a link (e.g. a "used by" entry) belongs to that
    // link: navigating here as well would push a second history entry.
    if (!el || el.closest('a')) return
    e.preventDefault()
    navigate(`/def/${el.dataset.ref}`)
  }
  const onOver = (e: MouseEvent) => {
    const el = refAt(e)
    if (!el) return setHover(null)
    const r = el.getBoundingClientRect()
    if (hover?.id !== el.dataset.ref) setHover({ id: el.dataset.ref!, x: r.left, y: r.bottom })
  }

  const { pathname } = location
  // One object per mode: every formula on the page depends on it.
  const notation = useMemo(() => ({ mode, setMode }), [mode]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <NotationContext.Provider value={notation}>
      <div className="flex h-screen flex-col bg-slate-50 text-slate-900" onClick={onClick} onMouseOver={onOver}>
        <header className="flex items-center gap-4 border-b border-slate-200 bg-white px-4 py-2">
          <Link to="/" className="font-semibold">
            Gray Paper Explorer
          </Link>
 <Link to="/read" className="text-sm font-semibold text-slate-800 hover:text-slate-900">
              Read in order
            </Link>
          <Link to="/timeline" className="text-sm text-slate-600 hover:text-slate-900">
            Timeline
          </Link>
          <Link to="/issues" className="text-sm text-slate-600 hover:text-slate-900">
            Issues <span className="text-slate-400">({issues.length})</span>
          </Link>
          <Link to="/notation" className="text-sm text-slate-600 hover:text-slate-900">
            Conventions
          </Link>
          <Link to="/graph" className="text-sm text-slate-600 hover:text-slate-900">
            Dependency graph
          </Link>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="text-slate-500">Notation</span>
            <div className="flex overflow-hidden rounded border border-slate-300">
              {(['paper', 'names'] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-2 py-0.5 ${mode === m ? 'bg-slate-800 text-white' : 'bg-white hover:bg-slate-100'}`}
                >
                  {m === 'paper' ? 'Paper symbols' : 'Readable names'}
                </button>
              ))}
            </div>
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <aside className="w-80 shrink-0 border-r border-slate-200 bg-white">
            <SymbolIndex />
          </aside>
          <main data-path={pathname} className="min-w-0 flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/def/:id" element={<DefPage />} />
              <Route path="/graph" element={<GraphPage />} />
              <Route path="/issues" element={<Issues />} />
              <Route path="/issues/:theme" element={<IssueTheme />} />
              <Route path="/notation" element={<Notation />} />
              <Route path="/dev/widths" element={<WidthCheck />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/read" element={<ReaderContents />} />
              <Route path="/read/:slug" element={<ReaderChapter />} />
            </Routes>
          </main>
        </div>
        <Tooltip hover={hover} />
      </div>
    </NotationContext.Provider>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
