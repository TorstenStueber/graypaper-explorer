import katex from 'katex'
import 'katex/dist/katex.min.css'
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { expand, refLabel, type Mode } from '../model/expand'
import { get } from '../model/graph'
import { unnamed } from '../model/leftovers'
import { typed, type Def } from '../model/types'
import { group } from '../model/notation'
import { estimate } from '../model/wrap'
import { proseParts, varsOf } from '../model/vars'

export const NotationContext = createContext<{ mode: Mode; setMode: (m: Mode) => void }>({
  mode: 'paper',
  setMode: () => {},
})
export const useNotation = () => useContext(NotationContext)

const opts = { throwOnError: false, strict: false, trust: true } as const

/** The limit of the last fitted formula: most boxes are equally wide, so it saves typesetting twice. */
let lastLimit: number | undefined

type Job = { el: HTMLElement; outer: HTMLElement; verbatim: boolean; setLimit: (n: number) => void }
const jobs = new Map<HTMLElement, Job>()

/**
 * Fit display formulas to their boxes, all of a page at once: first every
 * write, then every read, then every write. One at a time, each would force a
 * layout of the whole page.
 */
function schedule(job: Job) {
  if (!jobs.size) queueMicrotask(flush)
  jobs.set(job.el, job)
}
function flush() {
  const all = [...jobs.values()].filter((j) => j.el.isConnected)
  jobs.clear()
  for (const j of all) j.outer.style.fontSize = ''
  const sizes = all.map(({ el, outer }) => ({
    box: el.clientWidth,
    width: outer.scrollWidth,
    em: parseFloat(getComputedStyle(outer.querySelector('.katex') ?? outer).fontSize),
  }))
  all.forEach((j, i) => {
    const { box, width, em } = sizes[i]
    if (!box) return
    if (width > box + 1) j.outer.style.fontSize = `${Math.max(0.6, (box - 2) / width)}em`
    if (!j.verbatim) j.setLimit(Math.max(14, Math.floor(box / em)))
  })
}

/** Inline formulas may also break after a comma or an opening bracket, which KaTeX does not allow by itself. */
function breakable(tex: string): string {
  // A long tuple: \\left…\\right and its braces would hold it on one line.
  if (estimate(tex) > 28 && !tex.includes('\\middle')) {
    tex = tex.trim().replace(/\\(left|right)(?=[()])/g, '')
    if (tex[0] === '{' && group(tex, 0)[1] === tex.length) tex = tex.slice(1, -1)
  }
  let out = ''
  let depth = 0
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i]
    if (c === '\\') { out += c + (tex[++i] ?? ''); continue }
    if (c === '{') depth++
    else if (c === '}') depth--
    out += c
    if (depth === 0 && (c === ',' || (c === '(' && !/\\(left|big|Big|bigl|Bigl)\($/.test(out)))) out += '\\allowbreak '
  }
  return out
}

/**
 * Render LaTeX (with \\R / \\F links) in the current notation mode. `of` is
 * the definition the formula belongs to: it gives its variables their
 * readable names. `as` fixes the notation, for labels that show the paper's
 * symbol in either mode. `verbatim` is text of the paper, expanded only.
 * `tail` is punctuation that must not wrap away from the formula.
 */
export function Tex({ tex, display = false, className = '', of, as, quoted = false, verbatim = false, tail = '' }: { tex: string; display?: boolean; className?: string; of?: Def | string; as?: Mode; quoted?: boolean; verbatim?: boolean; tail?: string }) {
  const current = useNotation().mode
  const mode = as ?? current
  const box = useRef<HTMLDivElement>(null)
  // Long display formulas are broken to the width of their box (model/wrap.ts),
  // in whole em, so that dragging the window does not typeset constantly.
  const [limit, setLimit] = useState<number | undefined>(lastLimit)
  const html = useMemo(
    () => {
      const t = verbatim ? tex : expand(tex, mode, get, quoted ? {} : varsOf(of), undefined, display ? limit : undefined)
      const out = katex.renderToString(display ? t : breakable(t) + (tail && `\\text{${tail}}`), { ...opts, displayMode: display })
      // The paper's zodiac signs are symbols, not emoji: ask for the text form.
      return out.replace(/[\u2648-\u2653]/g, '$&\uFE0E')
    },
    [tex, mode, display, of, quoted, verbatim, tail, limit],
  )
  const Tag = display ? 'div' : 'span'
  // What is still wider than its box is set smaller, down to 60%;
  // beyond that the box scrolls. Refitted when the box changes size.
  useLayoutEffect(() => {
    const el = box.current
    if (!display || !el) return
    const outer = el.querySelector<HTMLElement>('.katex-display')
    if (!outer) return
    const fit = () => schedule({ el, outer, verbatim, setLimit: (n) => { lastLimit = n; setLimit(n) } })
    // The observer reports the first size before the first paint, and for a
    // card out of view (content-visibility, index.css) once it is laid out.
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    void document.fonts?.ready.then(() => {
      if (el.checkVisibility?.({ contentVisibilityAuto: true }) ?? true) fit()
    })
    return () => ro.disconnect()
  }, [html, display, verbatim])
  return <Tag ref={box as never} className={`formula ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

/**
 * Prose with inline $...$ math; `of` as for Tex. Passages about the paper's
 * own notation quote its symbols. In names mode these show names like
 * everything else ("‹symbol›" where the symbol names nothing here), and a
 * switch shows the passage in the paper's symbols.
 */
export function Prose({ text, className = '', of }: { text: string; className?: string; of?: Def | string }) {
  const { mode } = useNotation()
  const [original, setOriginal] = useState(false)
  const parts = useMemo(() => proseParts(text), [text])
  const quotes = mode === 'names' && parts.some((p) => p.math && (p.quoted || p.s.includes('\\P{')))
  const symbols = quotes && original
  const tail = (i: number) => (parts[i]?.math && !parts[i + 1]?.math && /^[.,;:)’]+/.exec(parts[i + 1]?.s ?? '')?.[0]) || ''
  return (
    <span className={className}>
      {parts.map((p, i) =>
        !p.math ? (
          <span key={i}>{p.s.slice(tail(i - 1).length)}</span>
        ) : quotes && !symbols && (p.quoted || p.s.includes('\\P{')) && unnamed(p.s, of) ? (
          <span key={i} className="whitespace-nowrap">
            <span className="text-slate-500">‹symbol›</span>
            {tail(i)}
          </span>
        ) : (
          <Tex key={i} tex={p.s} of={of} as={symbols ? 'paper' : undefined} quoted={p.quoted && (mode === 'paper' || symbols)} tail={tail(i)} className="highlight-links" />
        ),
      )}
      {quotes && (
        <button
          className="ml-1 whitespace-nowrap rounded border border-current px-1 align-baseline text-[10px] opacity-60 hover:opacity-100"
          title="This passage is about the paper's own notation"
          onClick={(e) => {
            e.preventDefault() // the passage may be inside a link
            e.stopPropagation()
            setOriginal(!original)
          }}
        >
          {original ? 'readable names' : "paper's symbols"}
        </button>
      )}
    </span>
  )
}

/** A clickable reference to a definition, as its symbol. */
export function SymRef({ id, className = '' }: { id: string; className?: string }) {
  return <Tex tex={String.raw`\R{${id}}`} className={className} />
}

/** Heading label: records and fields as in references; everything else by symbol or name. */
const label = (d: Def, mode: Mode) =>
  d.kind === 'record' || d.kind === 'field' ? refLabel(d, mode, get) : mode === 'paper' ? d.sym : d.name

/** Estimated width of the heading label, in em. */
export const labelWidth = (d: Def, mode: Mode) => estimate(expand(label(d, mode), mode, get, varsOf(d)))

export function Primary({ d, className = '' }: { d: Def; className?: string }) {
  const { mode } = useNotation()
  return <Tex tex={label(d, mode)} of={d} as={mode === 'paper' ? 'paper' : undefined} className={className} />
}

/**
 * The readable name beside a paper symbol, muted. Nothing in names mode,
 * which shows names only, nor when both coincide.
 */
export function Secondary({ d, className = '' }: { d: Def; className?: string }) {
  const { mode } = useNotation()
  if (mode === 'names') return null
  const tex = d.kind === 'record' ? (d.sym === d.name ? '' : String.raw`\ni\, ${d.sym}`) : label(d, 'names')
  if (!tex || tex === label(d, mode)) return null
  return <Tex tex={tex} of={d} as={d.kind === 'record' ? 'paper' : 'names'} className={`opacity-60 ${className}`} />
}

/** Verbatim text of the paper under its heading; folded away in names mode, since it is all symbols. */
export function PaperBox({ title, tex, className, children }: { title: string; tex: string; className: string; children?: ReactNode }) {
  const { mode } = useNotation()
  const head = 'text-[10px] uppercase tracking-wider text-slate-400'
  const body = (
    <>
      <Tex verbatim tex={tex} display className="paper" />
      {children}
    </>
  )
  if (mode === 'paper')
    return (
      <div className={className}>
        <div className={head}>{title}</div>
        {body}
      </div>
    )
  return (
    <details className={className}>
      <summary className={`${head} cursor-pointer hover:text-slate-600`}>{title} (in the paper's symbols)</summary>
      {body}
    </details>
  )
}

/** A definition's signature: a field is a projection from its record. */
export const signature = (d: Def) => (d.kind === 'field' && d.of && d.type ? String.raw`\R{${d.of}} \to ${d.type}` : d.type)

/** Every way a definition is written, with its type and what its parts may be. */
export function Forms({ d, className = '' }: { d: Def; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {d.forms!.map((x, i) => (
        <div key={i} className="min-w-0 border-l-2 border-slate-200 pl-3">
          <Tex of={d} tex={typed(x.form, x.type)} display className="signature highlight-links" />
          {x.note && (
            <div className="text-sm text-slate-600">
              <Prose of={d} text={x.note} />
            </div>
          )}
          {!!x.where?.length && (
            <div className="mt-0.5 flex gap-2 text-sm text-slate-600">
              <span className="shrink-0 pt-0.5 text-slate-500">where</span>
              <div className="min-w-0 flex-1">
                {x.where.map(([part, type, text], j) => (
                  <div key={j} className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                    <Tex of={d} tex={typed(part, type)} display className="signature highlight-links min-w-0 max-w-full" />
                    {text && (
                      <span>
                        <Prose of={d} text={text} />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/** The type of a definition, set as a left-aligned block that wraps to its box. */
export function TypeSig({ d, className = '' }: { d: Def; className?: string }) {
  return (
    <span className={`flex min-w-0 flex-1 items-start gap-2 ${className}`}>
      {!/^(\\subset|=)/.test(signature(d) ?? '') && <span>:</span>}
      <Tex of={d} tex={signature(d) ?? ''} display className="signature min-w-0 flex-1" />
    </span>
  )
}
