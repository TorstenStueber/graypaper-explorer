# Readable names for the Gray Paper explorer (proposal)

For the Yellow Paper the readable names came from the Python execution specs.
The Gray Paper has no single executable specification, so we must choose a
source. This document lists the options and recommends one. It was the
proposal; what is in force is in STYLE.md (Readable names).

## What needs a name

| Kind | Examples (paper) | Rough count |
|------|------------------|-------------|
| Sets / record types | 𝔸 (service account), ℝ (work report), 𝕋 (ticket) | ~60 |
| Record components (fields) | a_c, r_s, w_c | ~250 |
| State components and their intermediate states | δ, δ†, δ‡, δ′; ρ, ρ†, ρ‡ | ~20 × 2–4 |
| Functions, invocations, host calls | Ψ_A, Ψ_R, Δ⁺, Δ*, Δ₁, `fetch`, `transfer` | ~200 |
| Constants | E, H, K, G_T, W_E, M_{R,v,ℓ} (gas model) | ~100 |
| Where-clause locals | anonymous letters inside definitions | many hundreds |
| PVM instructions | `add_64`, `load_imm` | ~140, already named in the paper |

## Option A: derive from the paper's own macro names

The preamble already names almost every symbol semantically, and the names
are systematic:

- 207 field macros are record-prefixed with `¬` (`\wr¬avspec` = work report's
  availability spec, `\sa¬codehash`, `\wc¬anchorpoststate`), so the record a
  field belongs to can be read off mechanically;
- 99 constant macros start with `\C` (`\Cepochlen`, `\Cauthpoolsize`,
  `\Cmemosize`, `\CgasRvallinear`);
- state components (`\accounts` = δ, `\authqueue` = φ, `\accumulated` = ξ),
  intermediate states (`\accountspost`, `\recenthistorypostparentstaterootupdate`,
  `\availassignmentspostguarantees`), and functions (`\merklizestate`,
  `\histlookup` = Λ) likewise.

Pros:
- Covers nearly everything except where-clause locals, from one source.
- Written by the paper's authors, versioned with the paper; a new paper
  version brings its names with it, and a diff of macro names shows renames.
- The `¬` prefix gives us the field → record mapping for free, a useful
  cross-check on our record models.
- The authors already mark inconsistencies in it (`% Inconsistent with
  ¬codehash` on `\sa¬codehash`), so it is treated as meaningful.

Cons:
- Run-together lowercase and abbreviations: `avspec`, `xtcount`,
  `preimagecount`, `lookupanchorpoststate`. They need word-splitting into
  camelCase (`availabilitySpec`, `extrinsicCount`), which is a curated table,
  not an algorithm.
- Some are too long to label a symbol (`recenthistorypostparentstaterootupdate`).
- Macros exist for typesetting; a few are shared helpers rather than concepts
  (`\¬serviceindex` reused by several records), and locals have none.
- Readers who know a client implementation will not recognise all of them.

## Option B: names from client implementations / test vectors

JAM has many independent clients and an official test-vector suite whose
data structures have field names. These are the names implementers see.

Pros:
- Familiar to implementers; data-type names match what they debug.
- Test vectors give names for records, state components and fields that are
  checked against real data.

Cons:
- Cover data types well, functions and invocations patchily, where-clause
  locals and the gas model not at all.
- Clients disagree with each other; picking one privileges it, and none is
  normative.
- Not versioned with the paper; they lag or lead it.
- I have not verified their names (the brief says not to rely on prior JAM
  knowledge). Before using them we would pin a test-vector release and
  extract its names mechanically.

## Option C: our own names

Pros: complete freedom, consistent style. Cons: invented names everywhere
need "Name ours" on almost every page, and nobody outside the app knows them.
Only good as a fallback.

## Recommendation

**A, curated, with B as a cross-check and C as the fallback:**

1. A generated table `names.ts` (or JSON) maps every macro to a readable name:
   - an automatic camelCase split proposal from the macro name,
   - hand-corrected in a reviewed override list (`avspec → availabilitySpec`).
2. Fields are named `Record.field` (`WorkReport.availabilitySpec`), with the
   record taken from the `¬` prefix; `npm run check` verifies that a field's
   prefix matches the record it is attached to.
3. Constants become UPPER_SNAKE from the `\C` macros
   (`\Cepochlen → EPOCH_LENGTH`), escaped for KaTeX as in the YP app.
4. Where the test vectors (pinned release) name the same record, field or
   state component differently, the page lists that name as an alias
   ("Test vectors: …") and search finds it. We do not adopt one client's
   names.
5. Where-clause locals and anything without a macro get our own names marked
   "Name ours", as in the YP app.
6. PVM instructions keep the paper's mnemonics, and host calls the paper's
   identifiers (`fetch`, `grow_heap`).
7. Each name records its provenance (`macro`, `macro+edited`, `ours`, or
   `paper` for an identifier the paper itself gives), so the
   "Name ours" remark is generated, not hand-written, and a later paper
   version can be diffed against the table.

Open points for you:
- Is it acceptable that the readable names are ours-from-macros rather than
  any client's?
- Should test-vector aliases be in scope for the first build, or later?
- Intermediate states: name by role (`accountsAfterPreimages`) or by marker
  (`accountsDagger`)? I recommend role, with the marker as the paper symbol.
