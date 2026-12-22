import { goTo } from '../model/scroll'
import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { chapters, parts, type Section } from '../data/chapters'
import { conventions } from '../data/conventions'
import { chapterDefs, forwardRefs, position, sectionDefs } from '../model/reading'
import type { Def } from '../model/types'
import { DefContent } from './DefPage'
import { Prose, SymRef } from './Tex'

/** Link to a definition's place in the reading path. */
export function readingLink(id: string) {
  const p = position.get(id)
  return p && `/read/${chapters[p.chapter].slug}?at=${encodeURIComponent(id)}`
}

function Intro({ text, of }: { text: string; of: string }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-slate-800">
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i}>
          <Prose of={of} text={para} />
        </p>
      ))}
    </div>
  )
}

function Card({ d }: { d: Def }) {
  const later = forwardRefs(d)
  return (
    <section id={`def-${d.id}`} className="reader-card scroll-mt-4 rounded-xl border border-slate-200 bg-white/60 p-6">
      <DefContent d={d} inReader />
      {later.length > 10 && (
        <p className="mt-4 text-xs text-slate-500">Most of what this names is defined in later chapters. Hover for a summary; it is enough to read on.</p>
      )}
      {later.length > 0 && later.length <= 10 && (
        <p className="mt-4 text-xs text-slate-500">
          Uses definitions that come later in the reading path:{' '}
          {later.map((id, i) => (
            <span key={id}>
              {i > 0 && ', '}
              <SymRef id={id} className="highlight-links" />
            </span>
          ))}
          . Hover for a summary; it is enough to read on.
        </p>
      )}
    </section>
  )
}

const anchor = (title: string) => 's-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** A titled section: its text, the unstated conventions it relies on, its definitions. */
function SectionView({ s, list, of }: { s: Section; list: Def[]; of: string }) {
  return (
    <section id={anchor(s.title)} className="scroll-mt-4">
      <h2 className="text-xl font-semibold text-slate-900">{s.title}</h2>
      {s.text && (
        <div className="mt-2 max-w-[900px]">
          <Intro of={of} text={s.text} />
        </div>
      )}
      <div className="mt-4 space-y-6">
        {list.map((d) => (
          <Card key={d.id} d={d} />
        ))}
      </div>
      {(s.conventions ?? []).map((id) => {
        const c = conventions.find((x) => x.id === id)!
        return (
          <aside key={id} className="mt-4 max-w-[900px] rounded-lg border-l-4 border-slate-300 bg-slate-100/70 px-4 py-2 text-sm text-slate-700">
            <div className="font-semibold">Not stated in the paper: {c.title}</div>
            <Prose of={`convention.${c.id}`} text={c.text} />
          </aside>
        )
      })}
    </section>
  )
}

function ChapterNav({ index }: { index: number }) {
  const prev = chapters[index - 1]
  const next = chapters[index + 1]
  return (
    <nav className="mt-10 flex justify-between gap-4 border-t border-slate-200 pt-4 text-sm">
      {prev ? (
        <Link to={`/read/${prev.slug}`} className="text-blue-700 hover:underline">
          ← {index}. {prev.title}
        </Link>
      ) : (
        <Link to="/read" className="text-blue-700 hover:underline">
          ← Contents
        </Link>
      )}
      {next && (
        <Link to={`/read/${next.slug}`} className="text-right text-blue-700 hover:underline">
          {index + 2}. {next.title} →
        </Link>
      )}
    </nav>
  )
}

export function ReaderContents() {
  return (
    <article className="mx-auto max-w-[900px] p-8">
      <h1 className="text-3xl font-semibold">Read the Gray Paper in order</h1>
      <p className="mt-3 text-slate-700">
        The whole paper as a sequence of chapters, in an order meant for learning it, which is not the paper's own.
        Each chapter starts with an introduction giving the context and motivation, then shows its definitions in full.
        Notation is explained where it is first needed. Every definition of the paper appears exactly once.
      </p>
      {parts.map((p, pi) => (
        <section key={p.title} className="mt-8">
          <h2 className="text-lg font-semibold">
            Part {pi + 1}: {p.title}
          </h2>
          <p className="text-sm text-slate-600">{p.about}</p>
          <ol className="mt-2 space-y-2">
            {p.chapters.map((c) => (
              <li key={c.slug} className="flex items-baseline gap-3">
                <span className="w-6 shrink-0 text-right text-slate-400">{chapters.indexOf(c) + 1}.</span>
                <div>
                  <Link to={`/read/${c.slug}`} className="text-blue-700 hover:underline">
                    {c.title}
                  </Link>{' '}
                  <span className="text-xs text-slate-400">{chapterDefs.get(c.slug)!.length} definitions</span>
                  {c.sections.length > 1 && <div className="text-xs text-slate-500">{c.sections.map((s) => s.title).join(' · ')}</div>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  )
}

export function ReaderChapter() {
  const { slug = '' } = useParams()
  const [search] = useSearchParams()
  const at = search.get('at')
  const index = chapters.findIndex((c) => c.slug === slug)

  useEffect(() => {
    // On Back, the place saved for the page replaces this one (App.tsx).
    if (at && document.getElementById(`def-${at}`)) return goTo({ y: 0, card: `def-${at}`, offset: 16 })
    document.querySelector('main')?.scrollTo(0, 0)
  }, [slug, at])

  if (index < 0) return <div className="p-8 text-slate-500">Unknown chapter “{slug}”.</div>
  const c = chapters[index]
  const lists = sectionDefs.get(c.slug)!
  const part = parts.findIndex((p) => p.chapters.includes(c))
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <div className="text-xs uppercase tracking-wider text-slate-400">
        <Link to="/read" className="hover:underline">
          Reading path
        </Link>{' '}
        · part {part + 1}: {parts[part].title} · chapter {index + 1} of {chapters.length}
      </div>
      <h1 className="mt-1 text-3xl font-semibold">{c.title}</h1>
      <div className="mt-4 max-w-[900px]">
        <Intro of={`chapter.${c.slug}`} text={c.intro} />
      </div>
      {c.sections.length > 1 && (
        <nav className="mt-5 flex max-w-[900px] flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="text-slate-400">In this chapter:</span>
          {c.sections.map((s) => (
            <button key={s.title} onClick={() => document.getElementById(anchor(s.title))?.scrollIntoView()} className="text-blue-700 hover:underline">
              {s.title}
            </button>
          ))}
        </nav>
      )}
      <div className="mt-10 space-y-12">
        {c.sections.map((s, i) => (
          <SectionView key={s.title} s={s} list={lists[i]} of={`chapter.${c.slug}`} />
        ))}
      </div>
      <ChapterNav index={index} />
    </article>
  )
}
