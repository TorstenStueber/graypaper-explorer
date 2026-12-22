import { chapters, parts } from '../data/chapters'
import { Link } from 'react-router-dom'
import { defs } from '../data'
import { Prose, Tex, Primary, Secondary } from './Tex'

const startHere = ['header', 'state.recentHistory.next', 'state.accOutLog.next', 'state.authPool.next', 'fn.encodeUnsignedHeader', 'fn.mmrAppend']

export function Home() {
  const records = defs.filter((d) => d.kind === 'record')
  return (
    <article className="mx-auto max-w-3xl p-8 text-slate-800">
      <h1 className="text-2xl font-semibold">Gray Paper Explorer</h1>
      <p className="mt-2 text-slate-600">
        The JAM Gray Paper (v0.8.0) as a graph of definitions. Every symbol in a formula is a link: hover for its name
        and type, click to open its definition. Use the toggle at the top to switch between the paper's notation and
        readable names.
      </p>
      <p className="mt-2 text-sm text-slate-500">
        The whole paper is encoded, arranged by topic rather than in the paper's order: the notation and overview (§3–§4), the header, Safrole, recent history and authorization (§5–§8), service accounts (§9), disputes (§10), reports, assurances and work packages (§11, §14), accumulation (§12), statistics (§13), guaranteeing, auditing, BEEFY and the best chain (§15–§19), and the appendices: the PVM with its instructions and gas model (A), the invocations and host calls (B), serialization (C), Merklization (D, E), shuffling (F), Bandersnatch (G) and erasure coding (H). The PVM instructions and host calls are generated from the paper's tables. Definitions from outside the paper (Blake2b, Keccak, …) are marked{' '}
        <span className="font-mono">ext</span> and point to their specification. Obvious slips in the paper are fixed and
        listed under <Link to="/issues?kind=correction" className="underline">Corrections</Link>; places where the right reading is
        not obvious are listed under <Link to="/issues?kind=open" className="underline">Open issues</Link>, with the reading
        chosen and the evidence for it.
      </p>

      <Link to="/read" className="mt-6 block rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 hover:bg-blue-100">
        <div className="font-semibold text-blue-900">New to the Gray Paper? Read it in order →</div>
        <div className="text-sm text-blue-900/80">
          {chapters.length} short chapters in {parts.length} parts, each with an introduction for context, then its definitions in full. Every definition of
          the paper appears exactly once.
        </div>
      </Link>

      <h2 className="mt-8 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Or jump to the key definitions</h2>
      <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(14rem,1fr))]">
        {startHere.map((id) => {
          const d = defs.find((x) => x.id === id)!
          return (
            <Link key={id} to={`/def/${id}`} className="rounded-lg border border-slate-200 p-3 hover:border-blue-400">
              <div className="pointer-events-none flex flex-wrap items-baseline gap-x-2 overflow-hidden">
                <Primary d={d} className="text-lg" />
                <Secondary d={d} className="text-slate-600" />
              </div>
              <div className="mt-1 text-sm text-slate-500">
                <Prose of={d} text={d.summary} />
              </div>
            </Link>
          )
        })}
      </div>

      <h2 className="mt-8 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Records</h2>
      <ul className="space-y-1">
        {records.map((d) => (
          <li key={d.id}>
            <Link to={`/def/${d.id}`} className="flex items-baseline gap-3 hover:underline">
              <span className="pointer-events-none">
                <Primary d={d} />
              </span>
              <span className="pointer-events-none">
                <Secondary d={d} />
              </span>
              <span className="text-sm text-slate-500">{d.fields?.length} fields</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Legend</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        <li>
          <span className="rounded bg-yellow-100 px-1 text-[10px] uppercase text-yellow-800">inferred</span> marks a type
          the paper never states.
        </li>
        <li>
          <span className="rounded bg-orange-50 px-1 text-orange-900">Orange boxes</span> collect issues with the paper's
          presentation (overloaded letters, repeated conditions, hidden dependencies).
        </li>
        <li>
          In readable-names mode every notion shows its name, with one font per kind: <Tex as="names" tex={String.raw`\R{set.serviceId}`} /> sets,{' '}
          <Tex as="names" tex={String.raw`\R{header}`} /> record types, <Tex as="names" tex={String.raw`\Fd{header.timeslot}`} /> fields,{' '}
          <Tex as="names" tex={String.raw`\R{fn.shuffle}`} /> functions, predicates and variables,{' '}
          <Tex as="names" tex={String.raw`\R{const.gasGeminiconst}`} /> constants. The paper's symbols appear only on request: unfold a verbatim equation, or press "paper's symbols" at a passage about the paper's notation.
        </li>
        <li>The dashed box under a definition holds the paper's original equation, verbatim.</li>
        <li>
          In the index, <span className="text-[10px] text-slate-400">ext</span> marks something defined outside the
          paper (e.g. Keccak-256).
        </li>
        <li>Local definitions (where-clauses) are indented in the index and say which definition they belong to.</li>
      </ul>
    </article>
  )
}
