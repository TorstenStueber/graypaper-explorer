import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { edges, nodes, type NodeKind } from '../data/transition'
import { get } from '../model/graph'
import { differences, edgeOf, stages } from '../model/transition'
import { Prose, Tex } from './Tex'

const kindStyle: Record<NodeKind, string> = {
  input: 'border-slate-300 bg-slate-50',
  prior: 'border-slate-300 bg-white',
  intermediate: 'border-indigo-200 bg-indigo-50',
  posterior: 'border-emerald-300 bg-emerald-50',
}

/** The symbol or name of a value; encoded ones go through \\R, so that readable-names mode shows their names. */
function NodeSym({ k }: { k: string }) {
  const d = nodes[k].def ? get(nodes[k].def) : undefined
  return <Tex tex={d && !d.pending ? `\\R{${d.id}}` : nodes[k].sym} />
}

/** A value of the graph: its symbol, linked to its definition once encoded. */
function Value({ k, hot, setHot }: { k: string; hot: Set<string>; setHot: (k: string | null) => void }) {
  const n = nodes[k]
  const d = n.def ? get(n.def) : undefined
  const target = d && !d.pending ? d.id : undefined
  const cls = `inline-flex items-baseline gap-1 rounded border px-2 py-0.5 ${kindStyle[n.kind]} ${hot.has(k) ? 'ring-2 ring-amber-400' : ''} ${target ? '' : 'opacity-60'}`
  const inner = <NodeSym k={k} />
  return (
    <span id={k} className="scroll-mt-24" onMouseEnter={() => setHot(k)} onMouseLeave={() => setHot(null)} title={target ? undefined : 'Not yet encoded'}>
      {target ? (
        <Link to={`/def/${encodeURIComponent(target)}`} className={`${cls} hover:underline`}>
          <span className="pointer-events-none">{inner}</span>
        </Link>
      ) : (
        <span className={cls}>{inner}</span>
      )}
    </span>
  )
}

/**
 * The block's state transition in stages, from the paper's dependency graph
 * (§4.2, eq. transitionfunctioncomposition). Each value can be computed once
 * everything in earlier stages is known; values within a stage are
 * independent of each other. Complements the step-by-step definitions.
 */
export function Timeline() {
  const [hotKey, setHot] = useState<string | null>(null)
  const e = hotKey ? edgeOf(hotKey) : undefined
  const hot = new Set<string>(hotKey ? [hotKey, ...(e?.from ?? []), ...edges.filter((x) => x.from.includes(hotKey)).flatMap((x) => x.out)] : [])
  const st = stages()
  const diffs = differences()
  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <h1 className="text-3xl">Timeline of a block</h1>
      <p className="mt-2 max-w-4xl text-slate-700">
        The state transition as the paper's dependency graph states it (§4.2). Each stage needs only the block and values
        from earlier stages; values in one stage can be computed in parallel. Hover a value to see what it is computed from
        and what uses it. (The paper writes these dependencies with the sign ≺, for “is computed from”.)
      </p>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
        {(['input', 'prior', 'intermediate', 'posterior'] as NodeKind[]).map((k) => (
          <span key={k} className={`rounded border px-2 py-0.5 ${kindStyle[k]}`}>
            {{ input: 'the block', prior: 'prior state', intermediate: 'intermediate value', posterior: 'posterior state' }[k]}
          </span>
        ))}
      </div>
      <ol className="mt-6 space-y-6">
        {st.map((keys, i) => (
          <li key={i}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {i === 0 ? 'Given: the block and the prior state' : `Stage ${i}`}
            </h2>
            {i === 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {keys.map((k) => (
                  <Value key={k} k={k} hot={hot} setHot={setHot} />
                ))}
              </div>
            ) : (
              <ul className="mt-2 space-y-2">
                {[...new Set(keys.map((k) => edgeOf(k)!))].map((edge) => (
                  <li key={edge.out.join()} className={`rounded-lg border p-3 ${edge.added ? 'border-dashed border-slate-400' : 'border-slate-200'}`}>
                    <div className="flex flex-wrap items-baseline gap-2">
                      {edge.out.map((k) => (
                        <Value key={k} k={k} hot={hot} setHot={setHot} />
                      ))}
                      <span className="px-1 text-slate-500">from</span>
                      {edge.from.map((k) => (
                        <Value key={k} k={k} hot={hot} setHot={setHot} />
                      ))}
                    </div>
                    {edge.added && (
                      <p className="mt-2 text-sm text-slate-600">
                        <span className="font-semibold">Added here: </span>
                        <Prose text={edge.added} />
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {diffs.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Where the definitions differ from the paper's graph</h2>
          <p className="mt-1 text-sm text-slate-600">
            Read off the encoded definitions and compared with the paper's lines; checked on every build.
          </p>
          <ul className="mt-2 space-y-2">
            {diffs.map((d) => (
              <li key={d.out} className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-950">
                <NodeSym k={d.out} /> also uses{' '}
                {d.extra.length ? d.extra.map((k) => <Fragment key={k}><NodeSym k={k} /> </Fragment>) : 'nothing more'}
                {d.missing.length > 0 && (
                  <>
                    {' '}and does not use {d.missing.map((k) => <Fragment key={k}><NodeSym k={k} /> </Fragment>)}
                  </>
                )}
                {d.why && (
                  <div className="mt-1">
                    <Prose text={d.why} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
