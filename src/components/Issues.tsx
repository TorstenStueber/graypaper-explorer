import { Link, useParams, useSearchParams } from 'react-router-dom'
import { chapters } from '../data/chapters'
import { chapterOf } from '../model/reading'
import { issues, type Issue } from '../model/graph'
import { firstSentence } from '../model/text'
import { IssueBadge, issueStyle } from './IssueBoxes'
import { Primary, Prose, Secondary } from './Tex'

type Kind = Issue['kind'] | 'all'

/** By chapter of the reading path. */
function byTheme(list: Issue[]) {
  return chapters.map((c) => [c, list.filter((i) => chapterOf(i.def) === c)] as const).filter(([, l]) => l.length)
}

function KindFilter({ kind, set }: { kind: Kind; set: (k: Kind) => void }) {
  const count = (k: Kind) => (k === 'all' ? issues.length : issues.filter((i) => i.kind === k).length)
  return (
    <div className="mt-4 flex gap-2 text-sm">
      {(['all', 'correction', 'open'] as Kind[]).map((k) => (
        <button
          key={k}
          onClick={() => set(k)}
          className={`rounded-full border px-3 py-1 ${kind === k ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 hover:bg-slate-100'}`}
        >
          {k === 'all' ? 'All' : issueStyle[k].label + 's'} ({count(k)})
        </button>
      ))}
    </div>
  )
}

/** One issue on one line: badge, symbol, first sentence. The full text unfolds. */
function IssueRow({ iss }: { iss: Issue }) {
  return (
    <li id={iss.tid} className="scroll-mt-20">
      <details className="group rounded border border-transparent px-2 py-1.5 open:border-slate-200 open:bg-white hover:bg-slate-50">
        <summary className="cursor-pointer list-none">
          <div className="flex items-baseline gap-3">
            <IssueBadge issue={iss} />
            <Link to={`/def/${encodeURIComponent(iss.def.id)}`} className="min-w-0 truncate hover:underline" onClick={(e) => e.stopPropagation()}>
              <Primary d={iss.def} /> <Secondary d={iss.def} className="text-slate-500" />
            </Link>
            <span className="ml-auto shrink-0 text-xs text-slate-400">§{iss.def.source.section.split(' ')[0]}</span>
          </div>
          <div className="text-slate-700 group-open:hidden">
            <Prose of={iss.def} text={firstSentence(iss.text)} />
          </div>
        </summary>
        <div className="mt-1 text-slate-800">
          <Prose of={iss.def} text={iss.text} />
        </div>
      </details>
    </li>
  )
}

/**
 * All defects of the paper at one glance: corrections (obvious slips, fixed
 * here) and open issues (a reading had to be chosen), one line each,
 * grouped by theme. Each theme also has a page of its own.
 */
export function Issues() {
  const [params, setParams] = useSearchParams()
  const kind = (params.get('kind') as Kind) ?? 'all'
  const list = issues.filter((i) => kind === 'all' || i.kind === kind)
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <h1 className="text-3xl">Issues in the paper</h1>
      <p className="mt-2 max-w-4xl text-slate-700">
        <span className={`rounded px-1 ${issueStyle.correction.badge}`}>Corrections</span> are obvious slips: a typo or
        an inconsistency whose fix is clear from the paper itself. The definitions here use the fixed version.{' '}
        <span className={`rounded px-1 ${issueStyle.open.badge}`}>Open issues</span> are places where the paper is
        ambiguous, incomplete or inconsistent and the right reading is not obvious; each says which reading the
        definitions here use, and why. Ids refer to our notes. Click a line for the full text.
      </p>
      <KindFilter kind={kind} set={(k) => setParams(k === 'all' ? {} : { kind: k })} />
      {byTheme(list).map(([theme, l]) => (
        <section key={theme.slug} className="mt-6">
          <h2 className="flex items-baseline gap-3 border-b border-slate-200 pb-1 text-lg font-semibold">
            <Link to={`/issues/${theme.slug}`} className="hover:underline">
              {theme.title}
            </Link>
            <span className="text-sm font-normal text-slate-500">
              {l.length} {l.length === 1 ? 'issue' : 'issues'}
            </span>
          </h2>
          <ul className="mt-1">
            {l.map((i) => (
              <IssueRow key={`${i.def.id} ${i.tid} ${i.text}`} iss={i} />
            ))}
          </ul>
        </section>
      ))}
      {list.length === 0 && <p className="mt-6 text-slate-500">None.</p>}
    </article>
  )
}

/** One theme's issues in full. */
export function IssueTheme() {
  const { theme } = useParams()
  const name = chapters.find((c) => c.slug === theme)?.title ?? theme
  const list = issues.filter((i) => chapterOf(i.def).slug === theme)
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <Link to="/issues" className="text-sm text-slate-500 hover:underline">
        ← All issues
      </Link>
      <h1 className="mt-1 text-3xl">Issues: {name}</h1>
      <ul className="mt-6 space-y-4">
        {list.map((iss) => (
          <li key={`${iss.def.id} ${iss.tid} ${iss.text}`} id={iss.tid} className={`rounded-lg border-l-4 px-4 py-3 ${issueStyle[iss.kind].box}`}>
            <div className="flex items-baseline gap-3">
              <IssueBadge issue={iss} />
              <Link to={`/def/${encodeURIComponent(iss.def.id)}`} className="hover:underline">
                <Primary d={iss.def} /> <Secondary d={iss.def} className="text-slate-600" />
              </Link>
              <span className="ml-auto text-xs text-slate-500">§{iss.def.source.section}</span>
            </div>
            <p className="mt-2">
              <Prose of={iss.def} text={iss.text} />
            </p>
          </li>
        ))}
      </ul>
    </article>
  )
}
