# Encoding style guide

How Yellow Paper content is turned into definitions in `src/data/*.ts`.
`npm run check` enforces the mechanical parts; this file covers the rest.

## Scope

- The Shanghai version of the Yellow Paper (`ethereum/yellowpaper`, `Paper.tex`).
- Every equation or normative statement the paper defines becomes a definition with a full `body`.
  Things defined outside the paper get `external` (where they are specified). Parts of the paper
  not encoded yet get `pending` (the section). The end state has no `pending`.
- Prose-only rules that are normative (e.g. "extraData must be at most 32 bytes") are encoded
  as formulas too, with a remark saying the paper only states them in prose.

## One definition per concept

| Paper construct                           | Kind        | Notes |
|-------------------------------------------|-------------|-------|
| tuple type with subscripted components    | `record` + `field`s | fields listed in serialisation order |
| set ($\mathbb{N}_{256}$, $\mathbb{B}$)    | `set`       | same notation in both modes |
| function / predicate                      | `function` / `predicate` | predicates return `set.Bool` |
| named numeric constant                    | `constant`  | |
| where-clause helper                       | `local` with `scope` | unless it is really global: then promote it and add a remark |
| chain of intermediate states (σ₀, σ*, σ′) | `procedure`: the owning definition lists its steps (locals) in `steps` | see below |

## Ids

`<prefix>.<camelName>`. Prefixes: `set.`, `const.`, `fn.`, `pred.`, `proc.`;
records use the bare record name (`header`, `tx`, `account`); fields are `<record>.<fieldName>`;
locals are `<owner-id-without-prefix>.<localName>` (e.g. `upsilon.sigma0`).
Ids never change once committed; names may.

## Readable names

Every notion has one, and names mode shows it everywhere: headings, bodies,
types, prose, timeline, graph and index. Where a name comes from is recorded
in `nameSource` (NAMING.md) and shown next to it.

1. **Definitions:** `name`. Never a symbol (`\mathbb{N}`); the check refuses it.
2. **Variables** (arguments, bound variables, where-values): one line per
   definition in `src/data/vars.ts`, `id: g=gasLeft **m=memory …`. `**x` is
   bold, `^x` Fraktur, `~x` barred, `x_y` subscripted. A definition inherits
   the names of its scope or record, then the global ones. Families use a
   pattern (`host.*`); chapters and conventions have their own lines.
3. **Counting letters** (i, j, k, n, x, y and the type variables T, X) may stay.
4. **Fields** are written `\F{field}{value}`, a field on its own `\Fd{field}`.
   A paper-style subscript `x_f` would show as a subscript in names mode; the
   check refuses it.
5. **Quoting the paper.** Names mode shows no symbol of the paper unless the
   reader asks for it. Verbatim equations are folded. A passage about the
   paper's own notation, recognised by its wording (`proseParts` in
   src/model/vars.ts; `\P{…}` where that fails), uses names too, with
   "‹symbol›" for a symbol that names nothing, and a switch shows it as the
   paper writes it. Word such notes so that they make sense in both forms.

Paper macros need no special treatment: `src/model/notation.ts` turns a bare
macro into a link to the definition that has it as `sym` or `macro`.

## Fonts (readable-names mode)

| Kind | Font | Example |
|------|------|---------|
| set | `\mathit`, capitalised | *Natural*, *ServiceId* |
| record type | `\mathbf` | **Header** |
| field | `\mathsf` | $\mathsf{gasLimit}$ |
| function, predicate, local, procedure step | `\mathit` | *calculateBaseFeePerGas* |
| constant | `\mathrm` UPPER_SNAKE | $\mathrm{ELASTICITY\_MULTIPLIER}$ |

Paper mode always shows the paper's own symbol (`sym`, `ref`).

## Bodies

- Written with `\R{id}` for references and `\F{field}{expr}` for projections: no bare symbols
  for anything that has a definition.
- A sign the paper gives a meaning of its own shows as its name in names mode (`signs` in
  notation.ts). Where the sign also has its ordinary meaning (∪, ∖ and < on dictionaries and
  sequences), write `\R{fn.dictUnion}` etc.; where it is an accent, `\As{id}{paper}{args}`.
- Faithful to the paper's meaning, not its layout: split long conjunctions into named parts,
  name unnamed relations, reference instead of repeating. Any change of structure must be
  visible by comparing with `paper`.
- `paper` holds the paper's LaTeX verbatim (only `eqnarray` → `aligned`, hyperlinks stripped).
  If the definition is one piece of a larger paper equation, `paper` is the whole equation and
  `paperNote` says which part.
- Types: always give one; set `typeInferred` when the paper doesn't state it.

## Procedures

The paper's state chains (σ → σ₀ → σ_P → σ* → σ′) become a definition with `steps`: an ordered
list of local definitions, one per intermediate value, each with a readable name
(e.g. `checkpointState`), its paper symbol, and its body. The procedure page shows the steps
numbered in order; each step is still its own linkable definition.
Tuple-valued functions read through superscripts (Υᵍ, Υˡ, Υᶻ) become separate functions
with a remark linking them.

## Remarks

`remarks` (orange box) are only about the paper's presentation: overloaded letters, hidden
dependencies, types never stated, rules restated, prose-only rules, typos. Keep each to one or
two sentences and factual. `notes` carry explanatory or normative facts.

## Instructions

Each EVM opcode is a definition of kind `instruction` with id `op.MNEMONIC` and
an `op` record (opcode, δ, α). Their bodies are generated from Appendix H's
table by `scripts/gen-instructions.py <path to Paper.tex>`, which writes
`src/data/instructions.ts`; prose-defined parts and the instructions the paper
describes by substitution (CALLCODE, DELEGATECALL, STATICCALL, CREATE2) and
the elided ranges (PUSH, DUP, SWAP, LOG) are filled in by the generator's
hand fixes, each with a remark. Edit the generator, not the output.

## Corrections

Where the paper is wrong against its own prose or the specification it
encodes (e.g. `BE(0)`, the SNARKV pairing check, the genesis gas fields,
`E_prime`), the body states the intended meaning and a remark beginning
"Corrected:" quotes what the paper says. Defects that are only presentational
are flagged in remarks and left in the body's structure.

## Records and fields

A record is a type (a set of tuples) and is always labelled by its type name
(**Account**, **Header**), in both notations. The paper has no symbol for
these types; its `sym` is the paper's notation for a typical element
(σ[a], H, T, …), shown as "Account ∋ σ[a]", and `elementNote` says what the
variables in it stand for. A field is a projection with signature
Account → ℕ_256. Its label is Account.nonce in readable names (qualified by
the type, as in the execution specs) and σ[a]_n in paper notation, which has
no type names. In formulas a field is applied to an actual value: σ[S(T)].nonce.

Dependencies come from a definition's type and body only. Mentions in notes
and remarks are cross-references, not dependencies.

## Types

Types are as tight as is still simple: a fixed length (𝔹₃₂ rather than 𝔹),
a bounded range (ℕ₂₅₆, {0, 1}), and ∪ 𝔹₀ or ∪ {∅} for failure cases. When
the paper states a looser type, the remark "Type tightened: …" says so and
why the tighter type holds. Lengths that depend on arguments stay 𝔹.

A notion written in more than one way (f_n, f^#, on a set or on a sequence, with
an argument left out) lists every form with its own type in
`src/data/typings.ts`, and says what each part may be. Read the types off the
places where the notion is used, not off its most general reading. The check
refuses a script that no form covers, a letter that no form explains, and a
definition without a type.

Readable names never contain a bare underscore, which would typeset as a
subscript. Functions are camelCase (alt_bn128_add becomes altBn128Add);
constants keep UPPER_SNAKE with escaped underscores (`WORD\_BYTES`).
Helpers that build names must escape. `npm run check` rejects an unescaped
`_` followed by a word in any name or symbol.

## Gray Paper: two pages for paper defects

Every deviation and every unresolved problem is recorded, on one of two
pages:

1. **Corrections** (as in the YP app): obvious typos and inconsistencies
   whose resolution is clear from the paper itself (wrong arity in a pattern,
   prose contradicting its formula, 𝓗(x) for 𝓗(ℰ(x))). The body states the
   intended meaning; a remark "Corrected:" quotes the paper.
2. **Open issues**: errors or inconsistencies whose resolution is not
   obvious. Each records the paper text, the candidate readings, which one
   the app encodes and why. Definitions that
   depend on an open issue carry a visible tag, so a reader knows that part
   of the app rests on our choice.

Unstated conventions (lazy bindings, mod on negatives, 𝓗 of structured
values) are stated once on the notation page, not listed as defects.

## The app explains the paper, not an implementation

Implementations and the test vectors are tools for us, never content of
the app. Use them to understand a passage, or to see which reading an
implementation took where the paper is ambiguous, inconsistent, confusing
or wrong; they may be wrong themselves. The app then records the defect
(Corrections or Open issues) and the reading chosen, argued from the paper.
`npm run check` rejects implementation references in definitions.

## Long formulas break like source code

Every body and type must fit its box in both notations. Lay bodies out by
hand for the paper's notation, with the helpers in `src/data/layout.ts`
(`lines`, `call`, `block`, `cases`): a big call gets one argument per line, a
long case distinction puts the definiendum on its own line. Readable names
are up to twice as wide, and boxes differ in width, so rows that still do not
fit are broken automatically (`src/model/wrap.ts`): at wide gaps, then at the
loosest operator, then inside the widest bracket, each level indented. The
paper's verbatim text is never re-broken: it is set smaller, down to 60 %, and
then scrolls.

Checks: `npm run check` breaks every body and type at four widths in both
modes and compares the content before and after. Widths themselves can only be
measured in a browser: `scripts/sweep.browser.js` visits every page and lists
what overflows; `#/dev/widths` checks the bodies alone.

## Defects of the paper are not presentation remarks

A remark "Corrected: [id] …" or "Open issue: [id] …" is a defect. It shows
in its own box on the definition page (red for corrections, amber for open
issues), separate from presentation remarks, and on the Issues page:
everything on one page, one line per issue, grouped by chapter of
the reading path, with a page per chapter for the full text.

## Steps and the timeline

A transition is defined the mathematical way, as intermediate steps
(β_H†, then β_H′). The Timeline page adds the overview: the paper's own
dependency graph (overview.tex:48–66) in stages, in `src/data/transition.ts`.
When a definition is encoded, set `def` on its node. `npm run check` reads
the dependencies off the bodies and fails on any difference from the
paper's line that is not acknowledged (with its triage id) in that file.
A line the paper's graph lacks is added with `added:` and its reason.
