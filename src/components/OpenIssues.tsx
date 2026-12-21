import { Link } from 'react-router-dom'
import { defs } from '../data'
import { openIssues } from '../model/graph'
import { Primary, Prose, Secondary } from './Tex'

/**
 * Places where the paper is unclear or wrong and the fix is not obvious from
 * the paper itself. Each definition here encodes one reading; the remark says
 * which and why, argued from the paper.
 */
export function OpenIssues() {
  const list = defs.filter((d) => openIssues(d).length > 0)
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <h1 className="text-3xl">Open issues</h1>
      <p className="mt-2 text-slate-700">
        Places where the paper is ambiguous, incomplete or inconsistent and the intended meaning cannot be read off the
        paper alone. The definition encodes the reading stated in each entry, with the reason for choosing it. Obvious typos with a clear fix are on the <Link to="/corrections" className="underline">Corrections</Link> page instead.
      </p>
      <ul className="mt-6 space-y-4">
        {list.map((d) => (
          <li key={d.id} className="rounded-lg border border-amber-200 p-4">
            <Link to={`/def/${encodeURIComponent(d.id)}`} className="flex items-baseline gap-2 hover:underline">
              <Primary d={d} className="text-lg" />
              <Secondary d={d} className="text-slate-600" />
              <span className="ml-auto text-xs text-slate-500">§{d.source.section}</span>
            </Link>
            {openIssues(d).map((r, i) => (
              <p key={i} className="mt-2 text-slate-800">
                <Prose text={r} />
              </p>
            ))}
          </li>
        ))}
      </ul>
    </article>
  )
}
