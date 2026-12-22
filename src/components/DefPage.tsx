import { Fragment } from 'react'
import { readingLink } from './Reader'
import { home, position } from '../model/reading'
import { chapters } from '../data/chapters'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { corrections, get, issuesOf, openIssues, presentationRemarks, locals, overloads, readingOrder, usedBy, uses } from '../model/graph'
import { mentionedBy, notationUsed, usersOf, whyUnused } from '../model/usage'
import { throughout } from '../data/usage'
import type { Def } from '../model/types'
import { IssueBoxes } from './IssueBoxes'
import { stage, timelineKey } from '../model/transition'
import { KindBadge } from './KindBadge'
import { paperTex } from '../model/expand'
import { LocalGraph } from './DepGraph'
import { PaperBox, Prose, SymRef, Tex, Primary, Secondary, TypeSig, Forms, labelWidth, useNotation } from './Tex'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</h2>
      {children}
    </section>
  )
}

/** One row: symbol, readable name, summary. */
function DefRow({ d }: { d: Def }) {
  return (
    <Link to={`/def/${d.id}`} className="group flex items-baseline gap-3 rounded px-2 py-1 hover:bg-slate-50">
      <span className="pointer-events-none min-w-16 shrink-0">
        <Primary d={d} />
      </span>
      <span className="pointer-events-none shrink-0 text-slate-700">
        <Secondary d={d} />
      </span>
      <span className="truncate text-sm text-slate-500">
        <Prose of={d} text={d.summary} />
      </span>
    </Link>
  )
}

function DefList({ ids }: { ids: string[] }) {
  if (!ids.length) return <div className="px-2 text-sm text-slate-400">None.</div>
  return (
    <div>
      {ids.map((id) => {
        const d = get(id)
        return d ? <DefRow key={id} d={d} /> : null
      })}
    </div>
  )
}

/** Direct dependencies, each expandable to show its own definition inline. */
function Unfold({ ids }: { ids: string[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <div className="space-y-1">
      {ids.map((id) => {
        const d = get(id)
        if (!d) return null
        const can = !!(d.body || d.type)
        return (
          <div key={id} className="rounded border border-slate-200">
            <button
              disabled={!can}
              onClick={() => setOpen({ ...open, [id]: !open[id] })}
              className="flex w-full items-baseline gap-3 px-2 py-1 text-left hover:bg-slate-50 disabled:cursor-default disabled:hover:bg-transparent"
            >
              <span className="w-3 text-slate-400">{can ? (open[id] ? '▾' : '▸') : ''}</span>
              <span className="pointer-events-none min-w-16">
                <Primary d={d} />
              </span>
              <span className="pointer-events-none text-slate-700">
                <Secondary d={d} />
              </span>
              {d.type && (
                <span className="pointer-events-none flex w-full min-w-0 text-sm text-slate-500">
                  <TypeSig d={d} />
                </span>
              )}
            </button>
            {open[id] && (
              <div className="border-t border-slate-100 px-4 py-2 text-sm">
                <Prose of={d} text={d.summary} />
                {d.body && <Tex of={d} tex={d.body} display className="highlight-links" />}
                <Link to={`/def/${id}`} className="text-xs text-blue-700 hover:underline">
                  open →
                </Link>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Everything a nested definition (step, local, field) says beyond its heading line. */
function NestedDetail({ d, body = true, showPaper = true }: { d: Def; body?: boolean; showPaper?: boolean }) {
  return (
    <>
      {body && d.body && <Tex of={d} tex={d.body} display className="highlight-links" />}
      {!showPaper && d.paperNote && (
        <div className="text-xs text-slate-500">
          <Prose of={d} text={d.paperNote} />
        </div>
      )}
      {showPaper && d.paper && (
        <PaperBox title="Paper, verbatim" tex={paperTex(d.paper, d.source.file)} className="mt-1 rounded border border-dashed border-slate-300 bg-slate-100/60 px-3 py-1">
          {d.paperNote && (
            <div className="text-xs text-slate-500">
              <Prose of={d} text={d.paperNote} />
            </div>
          )}
        </PaperBox>
      )}
      {d.notes?.map((n, i) => (
        <p key={`n${i}`} className="mt-1 text-sm text-slate-600">
          <Prose of={d} text={n} />
        </p>
      ))}
      <IssueBoxes d={d} compact />
      {presentationRemarks(d).map((n, i) => (
        <p key={`r${i}`} className="mt-1 rounded bg-orange-50 px-2 py-1 text-sm text-orange-950">
          <Prose of={d} text={n} />
        </p>
      ))}
    </>
  )
}

/** Verbatim paper text shared by several children, shown once. */
function SharedPaper({ d, kids }: { d: Def; kids: Def[] }) {
  const texts = [...new Set(kids.map((k) => k.paper).filter((t): t is string => !!t && t !== d.paper && kids.filter((k) => k.paper === t).length > 1))]
  return (
    <>
      {texts.map((t) => (
        <PaperBox
          key={t}
          title={`Gray Paper, verbatim, for the ${kids.length > 1 ? 'items' : 'item'} above`}
          tex={paperTex(t, d.source.file)}
          className="mt-3 rounded-lg border border-dashed border-slate-300 bg-slate-100/60 px-4 py-3"
        />
      ))}
    </>
  )
}

/** Whether a child's own verbatim text is worth showing (not its parent's, not shared with siblings). */
const ownPaper = (child: Def, parent: Def, kids: Def[]) =>
  !!child.paper && child.paper !== parent.paper && kids.filter((k) => k.paper === child.paper).length === 1

/**
 * Everything that defines `d`: header, summary, definition (restructured and
 * verbatim), fields, procedure steps, locals, notes and remarks. Used by the
 * definition page and, inline, by the reader.
 */
export function DefContent({ d, inReader = false }: { d: Def; inReader?: boolean }) {
  const scope = d.scope ? get(d.scope) : undefined
  const record = d.of ? get(d.of) : undefined
  const loc = (locals.get(d.id) ?? []).filter((x) => !d.steps?.includes(x))
  const { mode } = useNotation()
  return (
    <>
      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <KindBadge kind={d.kind} />
        {corrections(d).length > 0 && (
          <Link to="/issues" className="rounded bg-red-100 px-1.5 py-0.5 uppercase tracking-wide text-red-800" title="This definition deliberately differs from the paper; see Remarks.">
            corrected
          </Link>
        )}
        {openIssues(d).length > 0 && (
          <Link to="/issues" className="rounded bg-amber-100 px-1.5 py-0.5 uppercase tracking-wide text-amber-800" title="The paper is unclear here; this definition encodes a chosen reading. See Remarks.">
            open issue
          </Link>
        )}
        {scope && (
          <span>
            local to <SymRef id={scope.id} className="highlight-links" />
          </span>
        )}
        {record && (
          <span>
            field of <SymRef id={record.id} className="highlight-links" />
          </span>
        )}
        <span className="ml-auto">
          Gray Paper §{d.source.section}
          {d.source.eq && `, eq. ${d.source.eq}`}
        </span>
      </div>

      <header className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        {inReader ? (
          <h3 className="text-2xl">
            <Link to={`/def/${encodeURIComponent(d.id)}`} className="hover:underline">
              <span className="pointer-events-none">
                <Primary d={d} />
              </span>
            </Link>
          </h3>
        ) : (
          <h1 className={labelWidth(d, mode) > 18 ? 'text-xl' : 'text-3xl'}>
            <Primary d={d} />
          </h1>
        )}
        <span className="text-xl text-slate-600">
          <Secondary d={d} />
        </span>
        {d.nameSource && (
          <span className="text-xs text-slate-500" title="Where the readable name comes from (NAMING.md)">
            {d.nameSource === 'ours'
              ? 'Name ours'
              : d.nameSource === 'paper'
              ? "the paper's own identifier"
              : `name from the paper's macro${d.macro ? ` \\${d.macro}` : ''}${d.nameSource === 'macro+edited' ? ', edited' : ''}`}
          </span>
        )}
        {d.type && !d.forms && (
          <span className="flex w-full min-w-0 items-start text-lg text-slate-700">
            <TypeSig d={d} className="highlight-links" />
            {d.typeInferred && (
              <span className="ml-2 rounded bg-yellow-100 px-1 text-[10px] uppercase text-yellow-800" title="The paper does not state this type; it was inferred.">
                inferred
              </span>
            )}
          </span>
        )}
      </header>

      <p className="mt-3 text-slate-800">
        <Prose of={d} text={d.summary} />
      </p>
      {d.kind === 'record' && mode === 'paper' && (
        <p className="mt-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          <span className="font-semibold">Notation.</span> This is a type (a set of tuples).{' '}
          {d.typeSym ? (
            <>
              The paper calls it <Tex as="paper" tex={d.typeSym} /> and writes a typical element as <Tex as="paper" tex={d.sym} />
            </>
          ) : (
            <>
              The paper has no symbol for it; it writes a typical element as <Tex as="paper" tex={d.sym} />
            </>
          )}
          {d.elementNote ? <>, where <Prose text={d.elementNote} /></> : <>, a variable name with no meaning of its own</>}
          . A field <Tex tex={String.raw`\mathsf{x}`} /> is a projection{' '}
          <Tex tex={String.raw`${d.name} \to \ldots`} />: the paper writes it applied to that element,{' '}
          <Tex as="paper" tex={String.raw`${d.sym}_{\mathrm{x}}`} />; readable names call the field{' '}
          <Tex tex={String.raw`${d.name}.\mathsf{x}`} /> and write its application to a value{' '}
          <Tex tex={String.raw`v` + '.' + String.raw`\mathsf{x}`} />.
        </p>
      )}

      {d.forms && (
        <Section title={d.forms.length > 1 ? 'Forms and their types' : 'Type'}>
          <Forms d={d} />
        </Section>
      )}

      {(d.body || d.paper) && (
        <Section title={d.paper && d.body && mode === 'paper' ? 'Definition — restructured, then as in the paper' : 'Definition'}>
          <div className={d.paper && d.body ? 'grid gap-3' : ''}>
            {d.body && (
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3">
                <Tex of={d} tex={d.body} display className="highlight-links" />
              </div>
            )}
            {d.paper && (
              <PaperBox
                title={`Gray Paper §${d.source.section}, verbatim`}
                tex={paperTex(d.paper, d.source.file)}
                className="min-w-0 rounded-lg border border-dashed border-slate-300 bg-slate-100/60 px-4 py-3"
              >
                {d.paperNote && (
                  <div className="text-xs text-slate-500">
                    <Prose of={d} text={d.paperNote} />
                  </div>
                )}
              </PaperBox>
            )}
          </div>
        </Section>
      )}

      {(d.external || d.pending) && (
        <Section title="Definition">
          {d.external ? (
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
              <span className="mr-2 rounded bg-slate-200 px-1 text-[10px] uppercase text-slate-700">external</span>
              Defined outside the Gray Paper: <Prose of={d} text={d.external} />
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              <span className="mr-2 rounded bg-amber-200 px-1 text-[10px] uppercase text-amber-900">not yet encoded</span>
              Defined in the Gray Paper, <Prose of={d} text={d.pending!} /> That section is not part of this explorer yet.
            </div>
          )}
        </Section>
      )}

      {d.fields && (
        <Section title="Fields (in serialisation order)">
          <FieldTable ids={d.fields} />
        </Section>
      )}

      {d.derived && (
        <Section title="Derived values (not stored in the tuple)">
          <FieldTable ids={d.derived} />
        </Section>
      )}

      {d.steps && (
        <Section title="Procedure (steps in order)">
          <ol className="space-y-2">
            {d.steps.map((sid, i) => {
              const st = get(sid)!
              return (
                <li key={sid} className="flex gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs text-white">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/def/${sid}`} className="flex flex-wrap items-baseline gap-x-2 text-sm hover:underline">
                      <span className="pointer-events-none">
                        <Primary d={st} />
                      </span>
                      <span className="pointer-events-none text-slate-500">
                        <Secondary d={st} />
                      </span>
                      <span className="text-slate-600">
                        <Prose of={st} text={st.summary} />
                      </span>
                    </Link>
                    <NestedDetail d={st} showPaper={ownPaper(st, d, d.steps!.map((x) => get(x)!))} />
                  </div>
                </li>
              )
            })}
          </ol>
          <SharedPaper d={d} kids={d.steps.map((x) => get(x)!)} />
        </Section>
      )}

      {loc.length > 0 && (
        <Section title="Local definitions (where-clause)">
          <ul className="space-y-2">
            {loc.map((lid) => {
              const l = get(lid)!
              return (
                <li key={lid} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                  <Link to={`/def/${lid}`} className="flex flex-wrap items-baseline gap-2 text-sm hover:underline">
                    <span className="pointer-events-none">
                      <Primary d={l} />
                    </span>
                    <span className="pointer-events-none text-slate-500">
                      <Secondary d={l} />
                    </span>
                    {l.type && (
                      <span className="pointer-events-none flex w-full min-w-0 text-slate-600">
                        <TypeSig d={l} />
                      </span>
                    )}
                    <span className="text-slate-600">
                      <Prose of={l} text={l.summary} />
                    </span>
                  </Link>
                  <NestedDetail d={l} showPaper={ownPaper(l, d, loc.map((x) => get(x)!))} />
                </li>
              )
            })}
          </ul>
          <SharedPaper d={d} kids={loc.map((x) => get(x)!)} />
        </Section>
      )}

      {d.notes && (
        <Section title="Notes">
          <ul className="list-disc space-y-1 pl-5 text-slate-700">
            {d.notes.map((n, i) => (
              <li key={i}>
                <Prose of={d} text={n} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {issuesOf(d).length > 0 && (
        <Section title="Defects in the paper">
          <IssueBoxes d={d} />
        </Section>
      )}

      {presentationRemarks(d).length > 0 && (
        <Section title="On the paper's presentation">
          <ul className="space-y-1 rounded-lg border border-orange-200 bg-orange-50 px-4 py-2 text-sm text-orange-950">
            {presentationRemarks(d).map((n, i) => (
              <li key={i}>
                <Prose of={d} text={n} />
              </li>
            ))}
          </ul>
        </Section>
      )}

    </>
  )
}

function FieldTable({ ids }: { ids: string[] }) {
  const { mode } = useNotation()
  return (
          <table className="w-full table-fixed text-sm">
            <thead className="text-left text-xs text-slate-400">
              <tr>
                {mode === 'paper' && <th className="w-16 py-1 pr-3 font-normal">Paper</th>}
                <th className="w-40 py-1 pr-3 font-normal">Name</th>
                <th className="w-2/5 py-1 pr-3 font-normal">Type</th>
                <th className="py-1 font-normal">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {ids.map((fid) => {
                const f = get(fid)!
                return (
                  <Fragment key={fid}>
                  <tr className="border-t border-slate-100 align-baseline">
                    {mode === 'paper' && (
                    <td className="py-1 pr-3">
                      <Link to={`/def/${fid}`} className="hover:underline">
                        <span className="pointer-events-none">
                          <Tex as="paper" tex={f.sym} />
                        </span>
                      </Link>
                    </td>
                    )}
                    <td className="py-1 pr-3">
                      <Link to={`/def/${fid}`}>
                        <span className="pointer-events-none">
                          <Tex tex={f.name} />
                        </span>
                      </Link>
                    </td>
                    <td className="py-1 pr-3">{f.type && <Tex of={f} tex={f.type} display className="signature highlight-links" />}</td>
                    <td className="py-1 text-slate-600">
                      <Prose of={f} text={f.summary} />
                    </td>
                  </tr>
                  {(f.body || f.paper || f.notes || f.remarks) && (
                    <tr>
                      {mode === 'paper' && <td />}
                      <td colSpan={3} className="pb-2">
                        <NestedDetail d={f} />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
  )
}

export function DefPage() {
  const { id = '' } = useParams()
  const d = get(id)
  if (!d) return <div className="p-8 text-slate-500">Unknown definition “{id}”.</div>

  const deps = uses.get(d.id) ?? []
  const rev = usersOf(d.id)
  const linkedBy = usedBy.get(d.id) ?? []
  const mentions = mentionedBy(d.id)
  const signs = notationUsed(d.id)
  const order = readingOrder(d.id)
  const over = overloads(d)

  return (
    <article className="mx-auto max-w-[1400px] p-8">
      <DefContent d={d} />
      {readingLink(home(d).id) && (
        <p className="mt-3 text-xs text-slate-500">
          <Link to={readingLink(home(d).id)!} className="text-blue-700 hover:underline">
            Show in the reading path
          </Link>{' '}
          (chapter {position.get(home(d).id)!.chapter + 1}: {chapters[position.get(home(d).id)!.chapter].title})
        </p>
      )}
      {timelineKey(d.id) && (
        <p className="mt-1 text-xs text-slate-500">
          <Link to={`/timeline#${encodeURIComponent(timelineKey(d.id)!)}`} className="text-blue-700 hover:underline">
            Show in the timeline
          </Link>{' '}
          (stage {stage(timelineKey(d.id)!)} of the block's state transition)
        </p>
      )}

      {(deps.length > 0 || linkedBy.length > 0) && d.kind !== 'set' && (
        <Section title="Dependency graph (prerequisites and direct users)">
          <LocalGraph id={d.id} />
          {rev.some((x) => !linkedBy.includes(x)) && (
            <p className="mt-1 text-xs text-slate-500">Definitions that use this one only as notation are not drawn; the list under “Used by” is complete.</p>
          )}
        </Section>
      )}

      {deps.length > 0 && (
        <Section title={`Uses (${deps.length}) — click ▸ to unfold`}>
          <Unfold ids={deps} />
        </Section>
      )}

      {signs.length > 0 && (
        <Section title={`Also uses, as notation (${signs.length})`}>
          <div className="flex flex-wrap gap-x-5 gap-y-1 px-2 text-sm">
            {signs.map((x) => (
              <SymRef key={x} id={x} className="highlight-links" />
            ))}
          </div>
        </Section>
      )}

      {(throughout[d.id] || rev.length > 0 || whyUnused(d.id) || !mentions.length) && (
      <Section title={rev.length ? `Used by (${rev.length})` : 'Used by'}>
        {throughout[d.id] || (!rev.length && whyUnused(d.id)) ? (
          <p className="px-2 text-sm text-slate-600">
            <Prose of={d} text={throughout[d.id] ?? whyUnused(d.id)!} />
          </p>
        ) : (
          <DefList ids={rev} />
        )}
      </Section>
      )}

      {mentions.length > 0 && (
        <Section title={`Mentioned by (${mentions.length})`}>
          <DefList ids={mentions} />
        </Section>
      )}

      {order.length > deps.length && (
        <Section title="Reading order (all prerequisites, dependencies first)">
          <ol className="flex flex-wrap gap-x-1 gap-y-1 text-sm">
            {order.map((x, i) => (
              <li key={x} className="flex items-baseline gap-1">
                <SymRef id={x} className="highlight-links" />
                {i < order.length - 1 && <span className="text-slate-300">→</span>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {over.length > 0 && (
        <Section title="Same letter, different meaning">
          <DefList ids={over.map((o) => o.id)} />
        </Section>
      )}
    </article>
  )
}
