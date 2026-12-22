import { conventions } from '../data/conventions'
import { Prose } from './Tex'

/** Conventions the paper relies on without stating them. */
export function Notation() {
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <h1 className="text-3xl">Unstated conventions</h1>
      <p className="mt-2 text-slate-700">
        The paper relies on these conventions without stating them. They are not errors, and the definitions in this
        explorer assume them throughout instead of marking each use.
      </p>
      <ul className="mt-6 space-y-4">
        {conventions.map((c) => (
          <li key={c.id} id={c.id} className="rounded-lg border border-slate-200 p-4">
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <p className="mt-2 text-slate-800">
              <Prose of={`convention.${c.id}`} text={c.text} />
            </p>
            <p className="mt-1 text-xs text-slate-500">Our notes: {c.triage.join(', ')}</p>
          </li>
        ))}
      </ul>
    </article>
  )
}
