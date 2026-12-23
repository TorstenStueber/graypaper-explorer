# Lessons for the Gray Paper

The Yellow Paper encoding is a practice run for the JAM Gray Paper. This file
collects what we learned, so the second run starts from it. Conventions that
follow from these lessons are in [STYLE.md](STYLE.md); the step-by-step
recipe is [BUILDING.md](BUILDING.md).

## Fundamental principles

The individual lessons below come down to these. Each was learned from a
concrete mistake, listed with it.

1. **Every problem is a class of problems. Fix the class, then add a check.**
   When something is wrong in one place, find every place with the same
   cause, fix them all, and add an automated check so the class cannot come
   back. Fixing one instance is not done.
   *Cases:* one unlinked-looking `toBeBytes` turned out to be KaTeX boxes
   blocking hundreds of hidden links, plus a scrollbar blocking 12 more.
   The probe over all 4161 links is the check. `WORD_BYTES` typesetting
   with a subscript was one helper failing 11 names; the check now rejects
   any unescaped `_word`. "Is every definition in a chapter?" turned out to
   be "is everything shown?", which was false for 159 nested definitions.
2. **Verify what the reader experiences, not what the data says.**
   - A reference in the data is not a link the reader can use.
   - A definition in a chapter is not a definition shown in full.
   - A name in the code is not a name that typesets correctly.
   Test the rendered result, mechanically where possible: DOM probes,
   rendering every formula in both notations.
   *Cases:* hidden links, dropped where-clauses, subscripted names.
3. **Be suspicious of your own exclusions.** A check that excludes a case
   "because it is obviously fine" is where bugs hide. *Case:* the
   underscore scan excluded all-uppercase names, which were exactly the
   broken ones.
4. **Precision means saying exactly what is true.** Use the tightest
   simple type, and make clear what is a type, what is an element and what
   is a projection.
   *Cases:* 𝔹 → 𝔹₃₂ for hash outputs; "Account ∋ σ[a]" rather than σ[a]
   as a name; `Account.nonce` as a projection rather than a free-standing
   "nonce".
5. **Every deviation from the paper is visible and justified.**
   - Corrections are marked "Corrected:", appear on their own page, and
     quote the paper and give the reason.
   - Tightened types say "Type tightened:".
   - Invented names say "Name ours".
   The reader can always reconstruct the paper.
6. **A reference is not a textbook.** Being navigable is not enough to make
   a paper learnable. That takes an order (the reading path) and context
   (intros), planned from the start.
7. **Notation must be unambiguous on its own.** Every label should make
   clear what kind of thing it denotes and what it depends on, without the
   reader knowing the paper's conventions. Where the paper's notation
   hides this (σ[a] looks like a name but contains two variables), the app
   says so explicitly.

## Goal and the rules that came out of it

- **Goal:** make the paper digestible and navigable without losing any
  precision. The app is a reading aid next to the paper, not a replacement:
  every definition shows the paper's verbatim LaTeX beside our restructured
  version, so every restructuring can be checked.
- **Completeness rule:** everything the paper defines must appear in full;
  things defined elsewhere (Keccak, ECDSA, BLAKE2, the Beacon Chain) only get a
  pointer to their specification (`external`). `pending` is allowed while
  working but must be zero at the end, and `npm run check` enforces that every
  definition has exactly one of body / external / pending. Make this a check
  from day one; it is what guarantees "nothing lost".
- **Include historical and appendix material** (Ethash, genesis, anomalies):
  if the paper defines it, encode it, and mark it historical.

## Process

- **Do one vertical slice first** (here: block header, header validity, base
  fee), refine the UI on it with the user, then encode the rest without
  per-section approval. One checkpoint after the first big section was enough.
- **Commit per part of the paper**; each commit should build on its own.
- **Read the reference implementation alongside** (here the Python execution
  specs). It settles ambiguities, supplies readable names, and exposes paper
  errors (e.g. EIP-197's pairing check, Ethash details). For JAM, find the
  equivalent (reference implementations / test vectors) before starting.
- **Generate large regular tables** (the 144 opcodes) from the paper's LaTeX
  with a script that converts paper notation to link macros, then hand-fix
  the irregular rows in the script. Keep the generator in the repo and edit
  it, never the output. The Gray Paper's PVM instruction set is the obvious
  candidate.
- **Check rendering mechanically**: render every formula (body, type,
  verbatim paper text, prose math) in both notations in a script. KaTeX gaps
  found: `\textsc` (use `\textsf`), `\begin{array}[t]`, `\ceil`, custom paper
  macros. Expect the Gray Paper's macro file to need a KaTeX shim or a
  conversion pass; inventory its macros first.

## Modelling

- **One definition per concept, as a graph.** Kinds that turned out to be
  needed: set, record, field, function, predicate, constant, local (scoped to
  a definition), parameter (of a function), instruction. Add kinds when the
  paper has a genuinely different kind of thing; it pays off in the UI.
- **Link macros instead of plain LaTeX:** `\R{id}` for a reference and
  `\F{field}{expr}` for a projection. Everything else (both notations, links,
  hover, dependency graph, unknown-id errors) is derived from these.
- **Procedures:** the paper's chains of intermediate states (σ₀, σ*, σ′, …)
  are best shown as numbered steps, each a local definition.
- **Where-clauses and prose-defined values** (CALL's result x, SSTORE's v₀, v,
  v′) must be written out as formulas; the paper often defines them only in
  words. Same for things defined by substitution ("as CALL except …") and for
  elided ranges ("⋮"): spell them out and say so in a remark.
- **Completions:** some symbols are declared in one section and defined in an
  appendix (C, δ, α, S). Keep the declaration where the paper introduces it
  and merge the body in from the later section (`completions` in
  `src/data/index.ts`), rather than duplicating.
- **Dependencies come from type and body only.** Counting mentions in notes
  as dependencies made the local graphs nonsensical.

- **A local goes where it is used, not where the paper's "where" stands.**
  Once an inline tuple type has become a record of its own, the variables in
  its fields belong to the record. The check refuses a local whose parent
  does not use it.

- **Every variable is introduced where it is read.** Splitting the paper's
  running text into pages cuts variables off from the sentence that names
  them: a tuple's sibling component, the parts of a result defined earlier,
  "the validator", the running program. Say where they come from in a "where"
  that links the source. The missing links had also hidden dependencies: the
  timeline claimed that the staging set does not depend on the prior state.

## Notation (the most important lessons)

- **Two notations, one toggle.** Paper notation and readable names. Readable
  names come from the reference implementation, camel-cased for LaTeX;
  constants UPPER_SNAKE; invented names marked "Name ours". Don't show both
  notations as one label; the toggle must visibly swap them (primary +
  muted secondary).
- **Sets keep the paper's notation** in both modes (ℕ, 𝔹₃₂): it is standard.
- **Records are types; the paper's letter is a typical element.** The paper
  writes σ[a], H, T for *an* account/header/transaction; σ and a are
  variables. Showing σ[a] as if it named the type was misleading. Records are
  labelled by their type name (**Account**) in both modes, with the paper's
  element notation beside it ("Account ∋ σ[a]") and explained on the page.
- **Fields are projections.** Label them `Account.nonce` in readable names
  (qualified by the type), σ[a]ₙ in paper notation, with signature
  Account → ℕ₂₅₆. In formulas they are applied to actual values:
  σ[S(T)].nonce. The Gray Paper uses subscripts for fields and components even
  more heavily; apply this from the start.
- **Overloaded letters are everywhere** (L, H, M, P, R, δ, …). Every
  definition gets a unique id; overloads are listed on each page. Flag each
  overload in a remark.
- **Nested subscripts:** KaTeX flattens {x_a}_b; lower outer subscripts
  explicitly (done in `expand`/`paperTex`).

- **One symbol, two meanings.** The paper's ∅ is both "no value" and the
  empty set. A macro's name says nothing about which is meant: disjointness
  was defined with "none". The empty set is now always `\emset` ({ }) in our
  text, and the check refuses ∅ and set operations compared with "none".

## Paper errors and gaps

- Keep two categories apart:
  - **Corrections** (the paper contradicts itself or the specification it
    encodes, or is incomplete): the body states the intended meaning, a
    remark starting "Corrected:" quotes the paper, the definition gets a
    `fix` tag, and it appears on the Corrections page.
  - **Presentational issues** (overloading, missing arguments, implicit
    types, prose-only definitions): flagged in remarks, meaning unchanged.
- Typical Yellow Paper defects worth looking for in the Gray Paper too:
  conditions with no solution at a boundary (BE(0)), functions defined but
  never applied (the trie's nibble conversion), undefined cases (empty
  block, invalid signature), swapped tuple positions (genesis), half-open vs
  inclusive ranges mixed, notation used once and never defined (𝐏₂₅₆),
  typos in names (Ξ_BN_PRE), wrong constants vs. the EIP (pairing check).
- Mark inferred types ("inferred") when the paper never states a type.
- **Make types as tight as is still simple.** The paper often types values
  as 𝔹 or ℕ where they always have a fixed length or range: KEC outputs are
  𝔹₃₂, storage values ℕ₂₅₆, a status {0, 1}, precompile outputs 𝔹₃₂ ∪ 𝔹₀
  (empty on failure). Tight types tell the reader much more. Where the paper
  states the looser type itself, say so in a remark ("Type tightened: …").
  Keep the loose type where the tight one would be complicated (lengths that
  depend on arguments, gas bounded only by the input gas). Do this during
  encoding, not as a later pass: derive each type from the body.

- **Type-check applications, not just definitions.** Once records are
  modelled as records (not tuples), every place the paper encodes or hashes
  one directly is a type error: `rlpEncode` takes sequences, so a header
  must go through `headerFields` (L_H) first. The paper elides this in
  parentBlock. Rule: a record is never an argument to a serialisation
  function; `npm run check` flags `rlpEncode` applied to a record-typed
  field.

- **Check partial functions at every use, and check *which* value is meant.**
  `ℓ` (last element) is undefined on the empty sequence, and the paper
  applies it to block receipts that can be empty (first transaction, empty
  block). Worse, in the transaction validity it takes the receipts of the
  *whole* block, where the gas used *before* the transaction is meant, which
  also makes the definition circular. Rule: for every partial function
  (`ℓ`, indexing, division, `P(H)`), ask at each use whether the argument
  can be outside the domain; for every quantity over "the block", ask
  whether it means the whole block or the prefix processed so far.

- **Destructuring binds names that need their own definitions.** The paper
  writes `(σ**, g**, A**, o) ≡ Ξ(…)` and then uses `o` on its own. If only
  the tuple is a definition, every later `o` is an unlinked symbol and looks
  undefined. Rule: a tuple-valued step gets one local per component, defined
  by projection (`o ≡ π₄(initResult)`), and later uses refer to those locals.
  Watch for id clashes: in Λ and Θ, `o` was already the *origin* parameter
  (hence the output's id `out`).

- **Say which state a condition reads.** Λ has σ (before), σ* (after the
  transfer) and σ** (after the init code). The collision check in
  creationFailed reads σ, but next to σ*'s "nonce 1" it looks contradictory.
  Rule: whenever a step reads an earlier state than its neighbours, add a
  note saying so and why.
- **Records stay records in every expression.** A record value written as
  a positional tuple (`(1, v + v', TRIE(∅), KEC(()))` for an account) undoes
  the record notation. Write it with the record's fields; `npm run check`
  flags positional account tuples.

## Reading path (learning the paper from the app alone)

- **A definition graph is a reference, not a textbook.** Each definition was
  precise, but reading them in sidebar order missed the paper's narrative:
  the motivation, how the pieces connect (Υ → Λ/Θ → Ξ → O), and the notation
  conventions of the paper's §3. Plan the reading path from the start, not as
  an afterthought.
- **Chapters with intros** (`src/data/chapters.ts`): each chapter takes the
  definition groups in learning order and opens with an intro written in our
  own words (motivation, how things fit, what to watch for). Intros are where
  the paper's prose goes; keep definition summaries short.
- **Learning order is not paper order:** big picture and conventions first,
  the data (state, transactions, blocks), then execution, then block-level
  validation, encodings and signatures last (as black boxes until then),
  history and obsolete parts at the end.
- **A reading path in the paper's order is only half a reading path.** Ours
  first followed the paper: one chapter with 62 notations, and codec, Merkle
  trees and erasure coding as appendices, although earlier chapters used
  them. Measuring where each notation is first used showed that about 20 are
  needed at the start; most others serve one topic. The order now follows
  the story, in 41 short chapters.
- **"Used by" must count what formulas use, not what we linked.** The list
  held only explicit links, so notation (|x|, mod), result codes, bare
  letters and primed values (written as a link to the prior value plus a
  prime, which also opened the wrong page) looked unused. Uses are now read
  from the names version of each formula (`src/model/usage.ts`).
- **A definition nothing uses is clutter, or an end result.** The build
  refuses an unused definition unless `src/data/usage.ts` says why it is
  there. Notation that the paper defines and never needs is left out and
  recorded in `scripts/coverage-exempt.json`.
- **A naming equation is not a definition.** The paper writes σ′ ≡ Υ(σ, B)
  and then defines Υ piece by piece; showing only that equation made the
  central function look like a template. Where the paper leaves the assembly
  to the reader, write it out, mark it as ours, and let the build check that
  no piece is missing (`src/data/assembled.ts`).
- **Count implicit uses when ordering.** Notations written as macros or infix
  signs are not links, so the definition graph misses them. Measure on the
  rewritten formulas (readable names), where every notation is a link.
- **Within a chapter, sort topologically** (each definition after what it
  uses in the chapter), counting uses through fields, steps and locals of a
  definition: Υ's use of Λ and Θ is in its procedure steps.
- **Forward references are unavoidable; mark them.** Each card says which
  definitions it uses that come later; hovering gives their summary. Measure
  their number when reordering chapters: moving the instruction set before
  the gas costs looked natural but increased them (26 → 35).
- **"Every definition appears" has two levels.** Top-level definitions get a
  chapter; nested ones (fields, steps, locals, parameters) are shown inside
  their parent's card, and the check must verify that too. Showing them
  only as one-line links silently dropped where-clause formulas, step notes
  and field remarks from the reader; nested definitions must show everything
  they carry. Verbatim paper text shared by several steps (one paper
  equation block, split into steps) is shown once, not per step.
- **Check it:** every top-level definition in exactly one chapter, every
  nested one shown in its parent's card, every
  intro reference resolves (unknown `\R` ids only render red, so check them
  explicitly), unique chapter slugs.
- For the Gray Paper: its structure (state, block, the many state components,
  PVM, erasure coding, appendices) will need the same treatment; draft the
  chapter list and intros early, alongside the first slice.

## UI
- **A link in the DOM is not a link the user can use.** KaTeX's layout boxes
  for stacked material (cases, fractions, sub/superscripts) overlap
  neighbouring rows and swallowed hover and click on links underneath
  (`toBeBytes` in rlpEncode's `cases`). The horizontal scrollbar of a wide
  formula likewise covered its last row. Fixes in `src/index.css`: layout
  boxes get `pointer-events: none`, links `auto !important`, and scrolling
  formulas get room below for the scrollbar. Test it mechanically: probe
  `document.elementFromPoint` at the centre of every `[data-ref]` on every
  reader chapter and require it to hit that link (4161 links here).

- A "Read in order" entry point on the home page and in the header; each
  definition page links to its place in the reading path.
- Main column up to 1400px wide: formulas need the room; narrow the window
  to read prose.
- Most useful features: hover tooltips on every symbol, the paper's
  verbatim text (below the definition), local dependency graph, reading order (prerequisites first), "used
  by", overloads, the tags `ext` / `todo` / `fix`, a table page for the
  instruction set, a Corrections page.
- The paper's verbatim text goes *below* our definition, never beside it.
  Side by side halves the width, so long definitions wrap into tall columns
  and wide formulas scroll; the comparison is not worth that. A definition
  should be readable at one glance; the paper text is for checking.
- **Navigation must behave like a normal website.** A single-page app keeps
  the scroll position across "page" changes unless told otherwise: a new page
  must start at its top, and Back/Forward must return to the saved position
  (saved per history entry; here `<main>` scrolls, not the window). Test with
  a random walk: click random visible links, then go Back through all of
  them, and check that each click pushes exactly one history entry and each
  Back restores both page and position. That walk found the real bug: a
  formula inside a link (the "used by" lists) navigated twice, once for the
  symbol and once for the link, so Back went to an unrelated page. Rule: a
  symbol inside a link is not a separate link.
  Second bug, which the random walk missed because it scrolled only short
  distances: the position was saved from scroll events, and when the new
  page is shorter the browser clamps the scroll position, firing a scroll
  event that overwrote the old entry's position. Save the old entry's
  position synchronously when the route changes (a layout effect), never
  from scroll events alone. The test must scroll beyond the height of the
  page that is clicked to (the user's case: far down a reader chapter).
  Third bug, in this app only: the reader lays out only the cards near the
  viewport, so after Back the cards above have placeholder heights and the
  saved number of pixels is another place. Save an element and its place on
  the screen, and hold it there until the page settles (`src/model/scroll.ts`).
  An optimisation of the layout can break navigation: rerun
  `scripts/back.browser.js` after one, in a fresh tab (history holds 50
  entries, then Back jumps) and with the browser pane in view (hidden,
  it draws one frame a second and scroll events come late).
- **An exception while rendering blanks the whole app.** Line breaking recursed
  forever on one formula at one width, because the same widths added in two
  orders fell on both sides of the limit. `scripts/check-wrap.ts` now breaks
  every formula at every width.
- **Signs are names too.** The check for leftover symbols looked only at
  letters, so ¬, ⊤, ⟮…⟯, arrows and tildes stayed in names mode, even in the
  definitions that name them. The check now allows a fixed list of ordinary
  signs and refuses the rest, and every definition must show its own name in
  its own formula.
- **One signature does not type a notation.** `sort` had no type at all, and
  what f_n, f^# or a default argument mean was left to the reader. Each form now
  has its own type, read off its uses. Writing them down also turned up wrong
  types (a value used as a type, a result that is no blob), a form of `sort`
  that no body defined, and slices and ranges that were used but not defined.
- **One place decides the scroll position.** The chapter page scrolled to the
  top in an effect of its own, which StrictMode repeats after the position was
  restored; a correction on the next frame hid this unless a wheel event or key
  came first. Test Back with input arriving during the navigation.
- **Readable names are words and need word spaces.** Juxtaposition that is
  clear with symbols (↕ before a sorted sequence) runs together with names:
  "withLengthsort". Space them in one pass over the finished formula, not
  where each name is written, and check the typeset output.
- **A type does not say where a value comes from.** An input of the block has
  no body, so its page looked unfinished. State that it is an input, who
  supplies it, and which predicate constrains it.
- **A signature means nothing without its inputs.** Wherever a value is a
  signature, state the key, the context (for a VRF) and the message, and link
  the predicate that checks it.
- **Checking and making are different.** A set of valid signatures is right
  where one is checked; where someone makes one, use a signing function whose
  result is in that set. Never use the set as if it were a value.

## Gray Paper, phase 1 (inventory)

- **Inventory first, in parallel, with one shared format.** Seven section
  passes against a common FORMAT.md produced ~780 entries and 245 questions.
  Then merge their defects into classes (questions/00-cross-cutting.md):
  the same defect turned up in several passes independently (tuple arity in
  C, Ψ_M; unguarded ρ[c]), which is the signal for a class.
- **Verify a pass's top claims at the source before reporting them.** One
  pass treated missing-key lookups as undefined; notation.tex defines them as
  ∅, which turns the class into "projection of a possibly-∅ value".
- **The macro file is the name source.** The Gray Paper has no executable
  spec, but its 660 macros are semantic and its field macros carry the
  record as a `¬` prefix (see NAMING.md).
- **Generalise the YP's serialisation rule to hashing:** 𝓗 is applied to
  structured values in several places; a hash or encoder argument must be
  a blob.
- **The Index of Notation is a definition site.** Most constants have their
  value only there.
- **A sweep file must make coverage auditable:** method, candidate count,
  a verdict per site, and declared gaps. Every sweep found the section passes
  had missed sites of known defects (C2 added 8 sites to 6 known questions).
- **Recheck a sweep's "undefined" claims against LaTeX itself:** `\bmod` is
  standard LaTeX; the real defect was two glyphs for one operation with no
  stated behaviour on negatives.
- **Calibrate defect claims.** A heavily reviewed paper has few real errors.
  Separate (a) literal textual errors with obvious intent, (b) unstated
  conventions, (c) genuinely unclear semantics. Only (c) needs outside
  evidence, and agents' "definitely wrong" usually means (a) or (b).
- **Test vectors may not be independent of the implementation.** Check who
  generates them before counting them as a second witness.
- **Triage against an implementation cuts the problem list by an order of
  magnitude.** Of ~267 items, 32 are corrections and 32 open issues; only
  four are consensus-relevant. Most "defects" were presentation or
  unstated conventions.
- **Parallel triage passes label the same issue differently** (θ′ order:
  "divergent" vs "resolved"). Merge with one definition per label: divergent
  means the implementation contradicts what the paper says, not that it
  fills a gap the paper leaves.

## From the first slice (GP)

- **A formula that renders in Node can still vanish in the browser.** KaTeX
  emitted `<mspace/>` (from `\mkern`) inside an `<mo>`. Browsers parse a
  token element's contents as HTML, where `<mspace/>` never closes, so it
  swallowed the visible formula and pushed it 6,000 px off-screen, with no
  error anywhere. The ⧺ shim did this, so every paper formula with ⧺ was
  affected. Now `src/model/mathmlSafe.ts` checks every rendered formula (in
  `npm run check` and `npm run check:paper`). Rule: "renders" means
  "renders in a browser", so a check needs to model the browser's parser too.
- **Generated strings in Python need raw literals.** Writing TypeScript from
  a Python heredoc turned `\a` and `\v` into control characters, which
  KaTeX later reported as "Unexpected character". Use raw strings, or
  write the file directly.
- **A check catches a modelling slip on day one.** The C2 check flagged
  that our own body hashed a work-report without encoding it; the paper's
  𝓗(𝐫) had been copied without applying the 𝓗∘ℰ convention.
- **Evidence is not content.** The first slice cited an implementation in
  remarks and on the Open issues page, as if the app documented it. The app states the defect
  and the chosen reading in terms of the paper (STYLE.md; checked).
- **Width is a property of both notations.** Bodies that fit as symbols
  were up to 4× too wide as readable names. Measure in the browser
  (`#/dev/widths`), not by counting characters.
- **The paper's dependency graph is checkable.** Deriving each value's
  inputs from the bodies and comparing them with overview.tex's graph found
  the omission triage had predicted (β_B′, Q-NOT-20) and nothing else. The
  first run also found two mistakes in the derivation itself (a step that is
  itself a graph value counted as part of the body; an unmapped θ′):
  verify a new check against a known answer before trusting its silence.
- **Encode the notation chapter first, not with the first slice.** The
  first slice read ⧺ as concatenation (prior knowledge) and "corrected" the
  paper twice for appending single elements. §3 defines ⧺ as appending one
  element (notation.tex:132); the paper was right and the remarks were
  wrong. Before writing a remark that the paper misuses a symbol, look the
  symbol up in §3.
- **Checks need their own inputs checked.** The conventions page cited
  triage ids that did not exist; only the new id check on that page found
  it.
- **The dependency check must read through helper definitions.** Safrole's
  posterior values depend on the header only through e′ and m′, which are
  not values of the paper's graph. At first the check saw no dependency at
  all. It now follows references into any definition that is not itself a
  graph value, and the remaining τ′-for-H difference is acknowledged.
- **Records are not all anonymous.** The schema assumed the paper never
  names a record type, but it names several (𝔸, 𝕂, 𝕄, 𝕋, 𝕏). Records now
  carry `typeSym`, used for paper-mode references. Values the paper
  defines from a record's fields (𝐚_𝐜, 𝐚_i, 𝐚_o, 𝐚_t) are `derived` fields:
  written like fields, shown separately, not part of the tuple.

## Posteriors outside the graph are read through their `.next`

The dependency check read `\R{x}'` only when `x` was a value of the
paper's graph. A posterior that is only a component (π_V′, π_L′ inside π′)
was skipped silently, so π′ appeared to use nothing. Now a primed reference
with no graph node reads through the definition `x.next`. The general
lesson: when a check reports "uses []", suspect the checker's reach before
the definition.
- **Values made of components.** ψ is ⟨ψ_G, ψ_B, ψ_W, ψ_O⟩ and E_D is
  ⟨E_V, E_C, E_F⟩; definitions use the components. Graph nodes now list
  their `parts`, and a reference to a part counts as a reference to the
  value. A value's own posterior defined from its parts' posteriors reads
  through their `.next` definitions.
- **A subscripted symbol needs a bare `ref`.** A reference typesets the
  symbol in braces, so `\R{fn.announced}_{n-1}` under the symbol `A_n`
  showed A with two subscripts, and `\R{fn.encodeFixed}_4` showed 𝓔_l 4.
  KaTeX raises no error for `{A_n}_k`, so nothing caught it. A check now
  tries each symbol with an extra subscript, braces stripped, and flags
  every `\R{id}_` whose symbol already has one; such definitions carry a
  bare `ref` (A, 𝓔). Eleven definitions were affected.
- **Hand-copied tables get a check against the source.** The Cantor basis
  of the erasure code is 16 polynomials typed in by hand. A check parses
  the paper's table and compares it term by term; it was shown to fail on
  a one-exponent change before being trusted.
- **Write data files with a quoted heredoc.** An unquoted `<<EOF` let the
  shell expand `${T}` in TypeScript templates to nothing, silently
  dropping the transpositions from two bodies; the type checker's
  unused-variable error was the only sign.
- **Generate regular tables, and keep the corrections in the generator.**
  The 139 PVM instructions were produced from the paper's tables by a
  script that only spells out local macros and adds links. Typing them in
  would have invited copy errors that no check can catch; the generator's
  corrections are explicit, each with its triage id.
- **Link macros only where the symbol is unambiguous.** The first macro map
  took the first definition with a given symbol, so `\fnencode` linked to the
  header encoder. The map now skips symbols that several definitions share,
  with an explicit preference list, and only the paper's own macros count
  (not plain TeX like `\varphi`).
- **Generated layout needs the readable-names width, not the paper width.**
  Almost every overflow in Appendix B came from names mode, where constants
  expand to long names. The generator packs lines by the names' lengths and
  splits conditions at top-level ∨, ∧ and ",\ ", but a few rows still needed
  helper variables, each marked "Name ours".
- **"Nothing is pending" is not "everything is covered".** The pending list
  only knows the gaps we wrote down. `scripts/coverage.ts` starts from the
  paper instead: every row of every display equation must be quoted by a
  definition or be listed with the definition it was compared with. Its first
  run found one missing rule (the fixed-width encoding of a sequence, which
  `deblob` uses) and several definitions without a quote.
- **Quote the paper verbatim.** Two thirds of the hand-checked rows were only
  there because the quote had been retyped, split or abridged. Copying the
  source lets a script do the comparison.

## Readable names everywhere

- **Names for definitions are half the job.** With only definitions named, a
  formula in names mode still read `encode(p)[i]`: arguments, bound variables
  and where-values were symbols. Those need names per definition. A compact
  table (one line per definition, inherited along the scope) made some two
  thousand of them manageable.
- **Rewrite centrally, do not edit the data.** Bare paper macros, operators
  and type brackets are turned into links by one function, for bodies and
  prose alike. Editing hundreds of formulas by hand would have missed some.
- **Let the rewriter report what it could not name.** "Everywhere" is only
  true if the build fails on a leftover. The first version of that check
  skipped the timeline's notes, and leftovers were exactly there: list every
  source of text the app shows, and check all of them.
- **"Everywhere" includes notes about the notation.** We first left symbols in
  passages such as "the paper writes x for …" and beside every name. Readers
  who choose names want none: show names, and the symbols on request.
- **One notion, one word.** Words for infix and bracket notations were typed
  in the rewriter while the headings were typed in the data, and ten differed
  (heading "quotientRemainder", formula "remainder"). Formulas now take the
  word from the definition's name, and the build checks it.
- **Check what is typeset, not what was replaced.** The rewriter reports the
  symbols it met but could not name; it cannot report those it never looked
  at (upright letters as in Dict⟨K, V⟩, subscripts inside names). The build
  therefore reads KaTeX's output and refuses any Greek or special letter and
  any single Latin letter except counting letters and type variables
  (src/model/leftovers.ts). The browser sweep repeats this on every page.
- **Break lines by machine.** 248 bodies were too wide with names. Breaking
  them by hand would have fixed one width only. An estimated width is good
  enough for choosing breaks; what is slightly off is scaled.
- **Prove that a formatter changes nothing.** Comparing the content before
  and after breaking found that tuple types had silently got other brackets.
- **Test layout code at build time as well.** An endless recursion in the
  line breaker passed the type check and the build, and froze the page.

## Performance with many formulas

- Measure in the production build before optimising; typesetting was not the
  problem (60 ms for all formulas of the paper).
- The index of all definitions was rendered again on every navigation and
  hover: memoise its rows and use plain links with one click handler.
- Fitting formulas one at a time forced a layout of the page for each. Do all
  writes, then all reads, then all writes.
- `content-visibility: auto` on reading cards and index rows, with fitting
  driven by the resize observer, took the largest chapter (140,000 elements)
  from over 5 s to 0.4 s.
- Automated page sweeps must know when a page has arrived. Counting elements
  measured the previous page; `<main data-path>` settles it.

## Shell and data files

- An unquoted heredoc expands `$v`, `$k` and `$-` in LaTeX. It damaged the
  erasure-coding text unnoticed, since the result still rendered. Quote the
  delimiter (`<<'EOF'`); the check now also refuses prose with an odd number
  of `$`.
