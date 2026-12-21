import { Link } from 'react-router-dom'
import { defs } from '../data'
import { corrections } from '../model/graph'
import { Primary, Prose, Secondary } from './Tex'

/** Every place where the encoding deliberately departs from the paper, with the reason. */
export function Corrections() {
  const list = defs.filter((d) => corrections(d).length > 0)
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <h1 className="text-3xl">Corrections</h1>
      <p className="mt-2 text-slate-700">
        Places where the definition here deliberately differs from the paper, because the paper is inconsistent with
        itself or with the specification it encodes, or is incomplete. Each says what the paper writes and why it was
        changed; the paper's own text is shown verbatim on the definition page. Purely presentational issues are
        listed under Remarks on each page and are not counted here.
      </p>
      <ul className="mt-6 space-y-4">
        {list.map((d) => (
          <li key={d.id} className="rounded-lg border border-slate-200 p-4">
            <Link to={`/def/${encodeURIComponent(d.id)}`} className="flex items-baseline gap-2 hover:underline">
              <Primary d={d} className="text-lg" />
              <Secondary d={d} className="text-slate-600" />
              <span className="ml-auto text-xs text-slate-500">§{d.source.section}</span>
            </Link>
            {corrections(d).map((r, i) => (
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
