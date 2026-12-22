import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { chapters } from '../data/chapters'
import { chapterDefs, forwardRefs, position } from '../model/reading'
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
      {later.length > 0 && (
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
        The whole paper as a sequence of chapters, in an order meant for learning it. Each chapter starts with an
        introduction giving the context and motivation, then shows its definitions in full, each after the definitions
        of the chapter it uses. Every definition of the paper appears exactly once.
      </p>
      <ol className="mt-6 space-y-2">
        {chapters.map((c, i) => (
          <li key={c.slug} className="flex items-baseline gap-3">
            <span className="w-6 text-right text-slate-400">{i + 1}.</span>
            <Link to={`/read/${c.slug}`} className="text-blue-700 hover:underline">
              {c.title}
            </Link>
            <span className="text-xs text-slate-400">
              {chapterDefs.get(c.slug)!.length > 0 && `${chapterDefs.get(c.slug)!.length} definitions`}
            </span>
          </li>
        ))}
      </ol>
    </article>
  )
}

export function ReaderChapter() {
  const { slug = '' } = useParams()
  const [search] = useSearchParams()
  const at = search.get('at')
  const index = chapters.findIndex((c) => c.slug === slug)

  useEffect(() => {
    const el = at && document.getElementById(`def-${at}`)
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
    document.querySelector('main')?.scrollTo(0, el ? el.offsetTop : 0)
  }, [slug, at])

  if (index < 0) return <div className="p-8 text-slate-500">Unknown chapter “{slug}”.</div>
  const c = chapters[index]
  const list = chapterDefs.get(c.slug)!
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <div className="text-xs uppercase tracking-wider text-slate-400">
        <Link to="/read" className="hover:underline">
          Reading path
        </Link>{' '}
        · chapter {index + 1} of {chapters.length}
      </div>
      <h1 className="mt-1 text-3xl font-semibold">{c.title}</h1>
      <div className="mt-4 max-w-[900px]">
        <Intro of={`chapter.${c.slug}`} text={c.intro} />
      </div>
      {list.length > 0 && (
        <div className="mt-8 space-y-6">
          {list.map((d) => (
            <Card key={d.id} d={d} />
          ))}
        </div>
      )}
      <ChapterNav index={index} />
    </article>
  )
}
