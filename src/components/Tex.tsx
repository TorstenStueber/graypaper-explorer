import katex from 'katex'
import 'katex/dist/katex.min.css'
import { createContext, useContext, useMemo } from 'react'
import { expand, refLabel, type Mode } from '../model/expand'
import { get } from '../model/graph'
import type { Def } from '../model/types'

export const NotationContext = createContext<{ mode: Mode; setMode: (m: Mode) => void }>({
  mode: 'paper',
  setMode: () => {},
})
export const useNotation = () => useContext(NotationContext)

const opts = { throwOnError: false, strict: false, trust: true } as const

/** Render LaTeX (with \R / \F links) in the current notation mode. */
export function Tex({ tex, display = false, className = '' }: { tex: string; display?: boolean; className?: string }) {
  const { mode } = useNotation()
  const html = useMemo(
    () => katex.renderToString(expand(tex, mode, get), { ...opts, displayMode: display }),
    [tex, mode, display],
  )
  const Tag = display ? 'div' : 'span'
  return <Tag className={`formula ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Prose with inline $...$ math. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\$[^$]+\$)/g)
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith('$') && p.endsWith('$') && p.length > 1 ? (
          <Tex key={i} tex={p.slice(1, -1)} className="highlight-links" />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  )
}

/** A clickable reference to a definition, as its symbol. */
export function SymRef({ id, className = '' }: { id: string; className?: string }) {
  return <Tex tex={String.raw`\R{${id}}`} className={className} />
}

/** A definition's label in the current notation (paper symbol or readable name). */
/** Heading label: records and fields as in references; everything else by symbol or name. */
const label = (d: Def, mode: Mode) =>
  d.kind === 'record' || d.kind === 'field' ? refLabel(d, mode, get) : mode === 'paper' ? d.sym : d.name

export function Primary({ d, className = '' }: { d: Def; className?: string }) {
  const { mode } = useNotation()
  return <Tex tex={label(d, mode)} className={className} />
}

/**
 * The label in the other notation, muted; hidden when both coincide. For a
 * record, the paper's notation for a typical element, as "∋ σ[a]".
 */
export function Secondary({ d, className = '' }: { d: Def; className?: string }) {
  const { mode } = useNotation()
  const tex = d.kind === 'record' ? (d.sym === d.name ? '' : String.raw`\ni\, ${d.sym}`) : label(d, mode === 'paper' ? 'names' : 'paper')
  if (!tex || tex === label(d, mode)) return null
  return <Tex tex={tex} className={`opacity-60 ${className}`} />
}

/** A definition's signature: a field is a projection from its record. */
export const signature = (d: Def) => (d.kind === 'field' && d.of && d.type ? String.raw`\R{${d.of}} \to ${d.type}` : d.type)
