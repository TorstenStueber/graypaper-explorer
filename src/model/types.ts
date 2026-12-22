/**
 * The definition graph schema.
 *
 * All LaTeX strings may contain two link macros, resolved by `expand`:
 *   \R{id}          a reference to definition `id`
 *   \F{id}{expr}    field `id` projected out of the expression `expr`
 *                   (paper notation: expr_sub, readable notation: expr.name)
 * Prose strings may contain inline math between $...$ with the same macros.
 */

export type Kind =
  | 'set'
  | 'record'
  | 'field'
  | 'function'
  | 'predicate'
  | 'constant'
  | 'local'
  | 'parameter'
  | 'instruction'
  | 'state'
  | 'intermediate'

export interface SourceRef {
  /** Section number and title in the Gray Paper, e.g. "5 The Header". */
  section: string
  /** Source file in the paper repository, e.g. "text/header.tex"; selects its local macros. */
  file?: string
  /** Equation number(s) in the rendered paper, when applicable. */
  eq?: string
}

/** One way a notion is written, with its type (src/data/typings.ts). */
export interface Form {
  /** The notation, LaTeX. */
  form: string
  /** Its type; one that starts with ⊂ or = says what set it is. Empty: only the note says it. */
  type: string
  /** What its parts may be: [part, type, explanation (prose)]. A part explained by an earlier form is not repeated. */
  where?: [part: string, type: string, text?: string][]
  /** Prose. */
  note?: string
}

/** The formulas of a definition's typings. */
export const formTex = (d: { forms?: Form[] }): string[] =>
  (d.forms ?? []).flatMap((x) => [typed(x.form, x.type), ...(x.where ?? []).map(([a, b]) => typed(a, b))])
/** `x : T`, or `x ⊂ T` where the type is a relation. */
export const typed = (x: string, type: string) => (type ? (/^(\\subset|=)/.test(type) ? `${x} ${type}` : `${x} : ${type}`) : x)
export const formProse = (d: { forms?: Form[] }): string[] =>
  (d.forms ?? []).flatMap((x) => [...(x.note ? [x.note] : []), ...(x.where ?? []).flatMap((w) => (w[2] ? [w[2]] : []))])

export interface Def {
  id: string
  kind: Kind
  /** How the paper typesets the symbol on its own (the page heading). */
  sym: string
  /** How a reference to it is typeset in formulas; defaults to `sym`. */
  ref?: string
  /** Readable name, used in "names" notation mode. LaTeX. */
  name: string
  /**
   * Where the readable name comes from (NAMING.md):
   *   macro:        the paper's macro name, camel-cased (`macro` gives it);
   *   macro+edited: derived from the macro, words expanded or reordered;
   *   ours:         no macro; invented here ("Name ours").
   *   paper:        an identifier the paper itself gives, such as a host
   *                 call's name (\texttt{fetch}).
   */
  nameSource?: 'macro' | 'macro+edited' | 'ours' | 'paper'
  /** The paper's macro for this symbol, without backslash (e.g. "rh¬headerhash"). */
  macro?: string
  /** For records whose type the paper names (𝔸, 𝕂): that symbol. Paper-mode references use it. */
  typeSym?: string
  /** The bare letter(s), to find overloads (e.g. "F" or "P"). */
  glyph?: string
  /** For fields: the record id and the subscript the paper uses. */
  of?: string
  sub?: string
  /** Type or signature, LaTeX. */
  type?: string
  /** Every way it is written, each with its type; `type` is then the short version. */
  forms?: Form[]
  /** True if the paper never states the type and we inferred it. */
  typeInferred?: boolean
  /** The defining term, LaTeX (display math). Omitted for primitives. */
  body?: string
  /**
   * The defining equation verbatim as the paper typesets it (plain LaTeX, no
   * link macros), shown side by side with `body` so the restructuring can be
   * checked. When `body` is a piece of a larger paper equation, `paper` is
   * that whole equation and `paperNote` says which part corresponds.
   */
  paper?: string
  paperNote?: string
  /**
   * Why there is no `body`. Every definition without a body (other than
   * records and fields) must give exactly one of these; enforced by check().
   *   external: defined outside the Gray Paper; says where (prose).
   *   pending:  defined in the paper, in this section, but not yet encoded here.
   */
  external?: string
  pending?: string
  /**
   * For procedures (the paper's chains of intermediate states): the ordered
   * steps, each a local definition scoped to this one.
   */
  steps?: string[]
  /**
   * For records: what the variables in the paper's element notation `sym`
   * stand for (e.g. σ and a in σ[a]). Prose. A record itself is a type and is
   * always labelled by `name`; `sym` is how the paper writes a typical element.
   */
  elementNote?: string
  /** For records: field ids in serialisation order. */
  fields?: string[]
  /** For records: values derived from the fields (written like fields, not part of the tuple). */
  derived?: string[]
  /** Scope: id of the definition this one is local to. */
  scope?: string
  /** One-sentence meaning. Prose. */
  summary: string
  /** Further normative or explanatory facts, often scattered in the paper. */
  notes?: string[]
  /** Issues with the paper's own presentation worth flagging. */
  remarks?: string[]
  group: string
  source: SourceRef
}
