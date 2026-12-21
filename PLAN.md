# Plan: scaffold and first vertical slice

For review before any code is written. Follows BUILDING.md §2–4; the parts
specific to the Gray Paper are spelled out here.

## 1. The slice

**Header, recent history and authorization**, with what they depend on:

| Part | Paper | ~Defs | Exercises |
|------|-------|------:|-----------|
| Header 𝐇 and its 10 fields; parent P(H), header validity (parent hash, timeslot, extrinsic hash, author/seal checks only as far as §5 defines them) | header.tex (§5) | 24 | record + fields, functions, predicates, 𝓗∘ℰ convention |
| Header encoding ℰ(H), ℰ_U(H), epoch-mark encoding | serialization.tex:180–200 | 4 | encoder applied to a record (the YP rule), **Correction Q-SER-1** (prose "regular order" vs the formula) |
| Recent history β: β_H entries (header hash, state root, accumulation super-peak, slot, reported packages), β_B belt; β_H† → β_H′ chain | recent_history.tex (§7) | 11 | state component, **intermediate states as procedure steps**, **Correction Q-HIS-3**, **Open issue Q-HIS-1** (empty history) |
| Merkle mountain range/belt: append 𝒜, replace, super-peak M_R | merklization.tex:275ff | ~6 | functions from an appendix, Keccak (external) |
| Authorization pool α and queue φ, α → α′ | authorization.tex (§8) | 5 | state transition with a where-clause, constants O, Q |
| Externals: Blake2b-256, Keccak-256 | notation.tex §cryptography | 2 | `external` pointers |

Why this slice: it is small (~50 definitions), comes early in the reading
order, and contains every Gray Paper–specific kind (state component,
intermediate state, appendix completion). It also has one item each for the
Corrections, Open issues and notation pages. Safrole would be the stronger
test, but at 36 definitions plus the ring VRF it is too big for a first
slice; it comes next.

## 2. Scaffold (copy from yp-explorer, adapt)

- Vite + React + TS + Tailwind v4, HashRouter, KaTeX with `trust: true`;
  copy `src/model`, `src/components`, `scripts/check.ts`.
- **New kinds** in `types.ts` / `meta.ts`:
  - `state` (a component of σ: α, β, …);
  - `intermediate` (β_H†, α′; a procedure step tied to its state component);
  - `external`, which already exists.
  The PVM `instruction` kind and its table come later; the generator is
  adapted from `gen-instructions.py`.
- **Pages:**
  - **Corrections** (as in yp-explorer);
  - **Open issues** (new): paper text, candidate readings, the reading we
    encode, and why;
    definitions that depend on an issue get a visible `open` tag;
  - **Notation**: the conventions found in triage, starting with 𝓗(x) =
    𝓗(ℰ(x)).
- Reuse the yp-explorer remark prefixes ("Corrected:", "Type tightened:",
  "Name ours"), plus "Open issue:" and "Convention:".

## 3. Macros → KaTeX (the main new technical risk)

Inventory: `inventory/00-macros.md` (660 macros).
- **Generate the KaTeX macro table** from preamble.tex with a script, the
  same way as the instruction generator: keep the script and edit it, never
  the output.
  - Rename `¬` in macro names (`\wr¬avspec` → `\wrXavspec`), since KaTeX
    does not accept it.
  - Expand optional arguments.
  - Shim the MnSymbol/mathabx glyphs, `\accentset`, `\nicefrac`, and
    lowercase blackboard letters.
- This serves the verbatim `paper` text only. Our bodies use `\R{id}` /
  `\F{…}` as before.
- Check: every `paper` string of the slice renders without KaTeX errors.
  Later, every equation of the paper.

## 4. Names (NAMING.md recommendation, applied to the slice)

- `names` table generated from the macros:
  - an automatic camelCase proposal;
  - a reviewed override list;
  - provenance per name (`macro`, `macro+edited`, `ours`).
- Field ids come from the `¬` prefix: `\H_\¬parent` → `header.parent`. The
  check verifies that the prefix matches the record.
- Test-vector ASN.1 names (e.g. `Header`, `BlockInfo`) are recorded as
  aliases.

## 5. Checks from day one (`npm run check`)

Carried over: references resolve; every formula renders in both
notations; each definition has exactly one of body / external / pending;
reading-path completeness; no bare `_word` in names.

New, from the sweeps (specs in `questions/sweeps/*.md` §4):
- **C1:** tuple patterns, record constructions and encodings match the
  record's field list in count and order, or carry "Paper reorders:".
- **C2:** arguments of hash, encoder and signature functions are blob-typed
  or go through ℰ; a fixed-width ℰ_n gets a bounded argument.
- **C3/C4:** each partial operator records its precondition, and each use
  records how the precondition is met (guard, invariant or type).
- Every remark beginning "Corrected:" or "Open issue:" refers to a triage id,
  so the two pages stay in sync with `triage/`.

For the slice these run on ~50 definitions. They will be stricter later.

## 6. Reading path (draft; revise as the slice teaches us)

1. Big picture: overview, state and block, the state-transition graph
2. Conventions: notation, sets, sequences, dictionaries, codec basics
3. The header and the chain (header, best chain)
4. Block production: Safrole
5. Recent history and authorization
6. Services: accounts, privileges, supervisors
7. Work: packages, items, reports, guaranteeing
8. Reporting, assurances, availability
9. Accumulation and statistics
10. Disputes and auditing
11. The PVM: machine, instructions, gas model
12. PVM invocations and host calls
13. Encodings: serialization, Merklization, erasure coding, Bandersnatch
14. Constants and the Index of Notation

## 7. Done criteria for the slice

- The ~50 definitions encoded in full, with `paper` verbatim.
- `npm run check` passes, including the new C1/C2 checks on the slice.
- The Corrections page has 2 entries, Open issues 1, and Notation 1.
- In the browser, both notations work, links are clickable (the
  elementFromPoint probe), and the dependency graph is readable.
- Then a UI review with you, as in the YP run, before encoding the rest.

## 8. Questions for you

1. Is the slice right, or would you rather start with Safrole (harder,
   more representative)?
2. NAMING.md's open points: macro-derived names as primary, test-vector
   names as aliases — OK? Intermediate states named by role
   (`recentHistoryAfterParentRoot`) rather than marker (`betaDagger`)?
3. Open issues page: OK to show our chosen reading inline in the
   definition with an `open` tag, or should affected definitions show
   several readings?
