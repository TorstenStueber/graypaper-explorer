# Building an explorer for a specification paper

Follow the principles at the top of LESSONS.md throughout.

A recipe for building this app for another paper, written for the JAM Gray
Paper. Read it together with:
- [LESSONS.md](LESSONS.md): why things are done this way;
- [STYLE.md](STYLE.md): the encoding conventions.

The Yellow Paper explorer in this repository is the worked example for every
step.

## 0. What we are building

- **What it is:** a frontend-only web app that presents the paper as a graph
  of definitions.
- **What it must achieve:**
  - **Nothing is lost:** every definition of the paper is encoded in full,
    with the paper's verbatim LaTeX beside it.
  - **Navigable:** every symbol in every formula is a link with a hover
    summary, and each definition shows a dependency graph.
  - **Readable:** a toggle switches between the paper's symbols and readable
    names.
  - **Learnable:** a reading path of chapters with introductions covers the
    whole paper.
  - **Honest:** deviations from the paper are marked as corrections, and
    presentational issues are flagged.

## 1. Preparation (before any code)

1. **Get the paper's LaTeX source.** Pin a version and record it in the
   README.
2. **Take stock of its macros** (the `.sty` / preamble):
   - Note which ones KaTeX lacks; each needs a shim in `paperTex` (verbatim
     display) or a conversion.
   - The Gray Paper relies heavily on macros, so this is a real task.
3. **Find the reference implementation(s)** and test vectors. They supply
   readable names, settle ambiguities and expose paper errors.
   - Python execution specs for the Yellow Paper.
   - For JAM: pick a reference client and the official test vectors.
4. **Make a table of contents** of the paper's definitions per section, and
   find the regular tables that should be generated rather than hand-written
   (the PVM instructions, constants, the state components).
5. **Draft the chapter list of the reading path** (§6): learning order,
   which section goes where. Revise it later, but have it from the start.
6. **Choose the vertical slice** for step 3: one self-contained piece that
   exercises records, functions, a procedure and a predicate.

## 2. Scaffold

- **Stack:** Vite + React + TypeScript + Tailwind v4, `react-router-dom`
  with HashRouter (static hosting), KaTeX with `trust: true` (for
  `\htmlData` links).
- **Copy rather than rewrite** from this repository: `src/model/`,
  `src/components/`, `scripts/check.ts`. They are paper-agnostic except for:
  - paper names in UI strings: "Yellow Paper", `source.section` texts;
  - the kinds in `types.ts` and `meta.ts`: add kinds the Gray Paper needs
    (e.g. state component, PVM instruction, possibly a "protocol constant"
    category);
  - `paperTex` in `expand.ts` (macro shims);
  - the instruction-specific pieces (`op`, `InstructionTable`,
    `gen-instructions.py`): adapt them to the PVM.
- **Wire `npm run build` to run `npm run check` first**, so a broken
  reference never ships.

## 3. The data model

- **One `Def` per concept,** in `src/data/<part>.ts`. All of them are
  assembled in `src/data/index.ts`.
- **Required fields:** `id` (unique, stable, e.g. `fn.Upsilon`), `kind`,
  `sym` (paper notation), `name` (readable), `summary` (one line, which
  becomes the hover text), `source` (section and equation), `group`.
- **The definition itself:**
  - `body`: restructured LaTeX, using `\R{id}` for references and
    `\F{fieldId}{expr}` for field projections. Never write a symbol that has
    a definition as plain LaTeX.
  - `paper`: the verbatim LaTeX from the source, with `paperNote` when the
    body corresponds to only part of the paper's equation.
  - `type`: the signature. Set `typeInferred` when the paper never states
    it.
- **No body?** Then give exactly one of:
  - `external`: where the definition lives;
  - `pending`: allowed only while work is in progress.
- **Records:**
  - `fields`: listed in serialisation order; each field gets `of` and `sub`.
  - `elementNote`: what the paper's element notation means (σ[a]: a state
    and an address).
- **Procedures:** `steps` (ordered local definitions), plus `scope` on each
  local definition.
- **Commentary:**
  - `notes`: explanation.
  - `remarks`: comments on the paper's presentation. A remark starting with
    "Corrected:" marks a deliberate deviation and lands on the Corrections
    page.
- **Completions:** a symbol declared in one section and defined in an
  appendix is merged in `index.ts` (`completions`), not duplicated.

## 4. Workflow per section

1. Read the section in the paper, and the matching code in the reference
   implementation.
2. Create the definitions, starting with sets and records, then functions
   and predicates. Write bodies with link macros, and paste the paper's
   LaTeX verbatim.
3. Write out everything the paper leaves implicit:
   - where-clauses and prose-defined values;
   - "as X except …" substitutions and elided ranges.
   Say so in a remark.
4. Flag presentational issues as remarks. Fix errors only with a
   "Corrected:" remark that quotes the paper and gives the reason (an
   inconsistency, the EIP or reference implementation, incompleteness).
5. Run `npm run check`. It verifies that:
   - every reference resolves;
   - every formula renders in both notations;
   - every definition has a body, `external` or `pending`;
   - the reading path is complete.
6. Look at the new definitions in the browser in both notations: wide
   formulas, label readability, the local dependency graph.
7. Commit (one commit per part of the paper).

After the slice is done, refine the UI with the user once. Then encode the
rest sequentially, with one checkpoint after the first large section.

## 5. Notation rules (summary; details in STYLE.md)

- **Readable names** come from the reference implementation: functions in
  camelCase, constants in UPPER_SNAKE. Mark invented names as ours.
- **Sets** keep the paper's notation in both modes.
- **Records** are types: they are labelled by their type name in both modes,
  shown as "Account ∋ σ[a]".
- **Fields** are projections: labelled `Account.nonce` (readable) and
  σ[a]ₙ (paper), with signature `Account → ℕ₂₅₆`, and applied to actual
  values in formulas.
- **Overloaded letters** get distinct ids. Each page lists its overloads.

## 6. The reading path

- **Chapters** live in `src/data/chapters.ts`: slug, title, groups (and
  `extra` ids moved in from other groups), and an intro.
- **Intro content:** motivation, how the chapter's pieces fit together, and
  what to watch for. The paper's narrative prose goes here, in our own words
  and accurate.
- **Order:**
  1. the big picture;
  2. conventions;
  3. the data;
  4. execution;
  5. block-level validation;
  6. encodings and cryptography;
  7. history and obsolete material.
- **Within a chapter,** definitions are sorted automatically (each after
  what it uses, including through its steps and locals). Forward references
  are shown on each card.
- **When reordering chapters,** measure the number of forward references
  (`forwardRefs` in `src/model/reading.ts`) and keep it low.
- **Intros are not checked against the paper mechanically.** Have them
  reviewed.

## 7. Finishing checklist

- [ ] No `pending` left. Every paper-internal definition has a body.
- [ ] Every top-level definition appears in exactly one chapter, every nested
  one in its parent's card with all its content, and every
  intro has been reviewed.
- [ ] All corrections carry a "Corrected:" remark with its reason.
  Spot-check the Corrections page.
- [ ] Generated tables were regenerated from the pinned paper source.
- [ ] Every formula link is reachable: run the elementFromPoint probe (see
  LESSONS.md, UI) over all reader chapters, at a narrow and a wide window.
- [ ] `npm run build` passes.
- [ ] `scripts/sweep.browser.js`, run in the production build, reports no
  defect on any page, in both notations.
- [ ] LESSONS.md has the new lessons, and STYLE.md the new conventions.

## Generated definitions

Long regular tables are generated from the paper rather than typed in:

- `scripts/gen-instructions.py` reads the PVM instruction tables
  (pvm.tex, A.5) and writes `src/data/instructions.gen.ts`: one definition
  per argument format and per instruction, the paper's LaTeX verbatim, and
  a body with the file's local macros spelled out and linked. Corrections
  are listed in the script with their triage ids. Rerun it after changing
  the script or moving to a new paper version; never edit the output.
  It also groups the gas cost table (A.10) into cost classes, checks that
  the cost table and the instruction tables name the same instructions,
  and derives each instruction's source and destination registers from
  its mutation (the paper gives them in prose only).
- `scripts/gen-hostcalls.py` reads the host-function tables (B.5) and the
  host-call gas costs (definitions.tex) and writes
  `src/data/hostcalls.gen.ts`. It expands the file's local macros, links
  paper macros through `scripts/macro-ids.json`, and breaks rows like source
  code. Run `npx tsx scripts/dump-macro-ids.ts` first: it lists, for each
  paper macro that is the symbol of exactly one definition, that
  definition. Corrections (with triage ids) and layout-only rewrites (with
  the helper names they introduce) are listed in the script.

## Equation coverage

`npm run check:coverage` (also part of the build) reads the paper's LaTeX and
checks that each row of each display equation is quoted by a definition, that
the dependency graph equals the Timeline's edges, and that each constant in
the index of notation has a definition. A row whose quote differs is listed in
`scripts/coverage-exempt.json` with the definitions it was compared with by
hand. When the paper changes a listed row, its key goes stale and the check
fails: compare the row again. Formulas in running text are not checked, nor
are the tables, which the generators read.
