# Sweep C1 — positional tuple patterns vs record definitions

Paper: graypaper v0.8.0, `text/*.tex` (all 30 files, appendices included).

## 1. Method and enumeration

1. `C1-enumerate.py` (in this folder; run from `graypaper/text`) finds every
   `\tuple{…}` and `\tup{…}` with brace matching, splits the body at top-level
   commas and reports arity. Total **643** sites in 22 files.
   - Sites with ≥2 `\isa{…}` components are **record definitions**: 27 found.
     Added by hand (fields declared with `\in`/`\subseteq`, not `\isa`, so the
     script misses them): 𝔸 serviceaccount (accounts.tex:13, 14 fields),
     header (header.tex:5, 10), γ safrole (safrole.tex:51, 4), ℝ ROB entry
     (pvm.tex:957, 5), E_V/E_C/E_F (judgments.tex:31–41), H_E (header.tex:72),
     ψ (judgments.tex:21), E (overview.tex:17), β (recent_history.tex:6),
     π (statistics.tex:11). Total **37 record types**.
   - Function signatures `\tuple{…} \to \tuple{…}`: Ψ, Ψ_1, deblob, Ψ_H,
     host-call F, Ω_□ (general form), Ψ_M, Ψ_I, Ψ_R, Ψ_A, C, I, Δ*, Δ, Δ1,
     Ξ (computereport), A (avspec), C (item-to-digest), I (countupexports),
     P (partition xfers), F (fallback keys), Merkle/Mmr helpers. **26 signatures.**
2. Every arity ≥3 site (**396**) was inspected by hand against its record or
   signature (count, order, component type). All 207 arity-1/2 `\tup` sites
   were screened from the list; those that destructure a record or a function
   result (**61**) were inspected; the rest are literal pairs (`⟨k,v⟩`,
   `⟨OK, 0⟩`, …) with no record behind them.
3. Every call site of a tuple-returning function (`grep 'Psi_M('`, `Psi_R`,
   `Psi_I`, `Psi(`, `accseq`, `accpar`, `accone`, `deblob`, `I(`) was matched
   against the signature.
4. Every record encoding in serialization.tex:120–330 and merklization.tex:20–120
   was compared field-by-field with the record order.
5. Commented-out sites (auditing.tex:90, :149–151; statistics.tex:19) were
   excluded (script does not strip `%`; noted as N/A).

## 2. Sites checked

Grouped; each row is one site or a run of homogeneous sites.

| Site | What | Verdict |
|---|---|---|
| work_packages_and_reports.tex:144–147 | C(item) pattern vs 𝕎 (8 fields) | DEFECT (Q-WP-1) |
| work_packages_and_reports.tex:148–158 | C result vs 𝔻 order | DEFECT (Q-WP-2) |
| work_packages_and_reports.tex:218–226 | ⟨r,e,u⟩ = Ψ_R vs I's ⟨r,u,e⟩ | OK by signature; presentation (Q-WP-3) |
| work_packages_and_reports.tex:200–206 | Ξ args / 𝐑 construction (8) | OK |
| work_packages_and_reports.tex:213, 236 | ⟨t, g⟩ = Ψ_I | OK |
| work_packages_and_reports.tex:304–313 | A args / 𝕐 construction (6) | OK |
| pvm.tex:38–46 | Ψ signature, recursion, Ψ_1 call, deblob unpack | OK |
| pvm.tex:51–69 | deblob, v_blob, v_inst | OK |
| pvm.tex:155–156 | Ψ_1 signature (8 → 6) | DEFECT component type (Q-PVM-10: ∞ missing) |
| pvm.tex:163–166, 186–189 | ε^ϱ / ε* sub-tuples | OK (feed Q-PVM-10) |
| pvm.tex:759–778 | Ψ_H signature (8 → 7), Ψ unpack, F result (5) | OK |
| pvm.tex:784 | host F signature (5 → 5) | OK |
| pvm.tex:797–799 | Y program init | OK |
| pvm.tex:862–877 | Ψ_M; unpack of Ψ_H at :869 has 6 of 7 | DEFECT (Q-PVM-19) |
| pvm.tex:1004–1078 | gas-sim 𝕊 init (6), ℝ entry (5), signatures | OK; ROB entry value built with type macro `\tuple` (C1-3) |
| pvm_invocations.tex:36–51 | Ψ_I, Ψ_M unpack ⟨u,r,∅⟩, F | OK |
| pvm_invocations.tex:68, 526, 605, 638 | 𝕄 instance (5) construction; Ψ call (6→6) in invoke | OK |
| pvm_invocations.tex:77–105 | Ψ_R signature (6→3), Ψ_M unpack, F | OK |
| pvm_invocations.tex:125–165 | 𝕃 (7), Ψ_A signature (5), 𝕆 constructions (named) | OK |
| pvm_invocations.tex:171 | Ψ_M call (6 args), I(…) (3 args) | OK |
| pvm_invocations.tex:186–187 | I: ⟨ψ? ,…⟩ → 𝕃 (7, named) | OK |
| pvm_invocations.tex:225–243 | C: ⟨u, o, (X,Y)⟩ = Ψ_M result order | OK |
| pvm_invocations.tex:282–287 | Ω general form (5) and 4-sub-tuple | OK |
| pvm_invocations.tex:414–1188 | ~120 host-function result tuples (3–5) | OK (each consistent with its own `⟨ε', φ'_7, …⟩ ≡` header) |
| pvm_invocations.tex:808 | χ′ construction (5, named) | OK |
| pvm_invocations.tex:879–894 | new 𝔸 construction (14) | UNSURE, order ≠ record (C1-1) |
| pvm_invocations.tex:990 | 𝕏 construction (6) | OK |
| accumulation.tex:53–72 | R / E on ⟨𝐑, {ℍ}⟩ pairs | OK |
| accumulation.tex:158–170 | P (4→2) | OK |
| accumulation.tex:181–195 | Δ* (5→5), Δ call (4→4), Δ* recursive call | OK |
| accumulation.tex:208–222 | Δ (4→4), χ (5), 𝕆 (6) | OK |
| accumulation.tex:313–315, 341–365 | provisions check; Δ1 (5); 𝕌 construction (7, named) | OK |
| accumulation.tex:390–424 | 𝕊 construction, Δ* unpack (5), S(s) (3) | OK |
| accumulation.tex:401 | θ′ ≡ ⟦⟨s,h⟩ ∈ b⟧ | OK arity (ordering issue is Q-ACM-1) |
| header.tex:5, 37–44, 72 | header, preimage/guarantee encodings, H_E | OK |
| safrole.tex:51, 75, 131–132, 195–197, 238, 266–267, 307, 323 | γ, 𝕋, rotations, F, H_E construction, E_T, ticket construction | OK |
| judgments.tex:21, 30–41, 52–108 | ψ, E_D, E_V/E_C/E_F patterns | OK |
| judgments.tex:154–171 | ⟨f, …⟩ against E_C/E_F (3/4 fields, f in position 2/3) | DEFECT (Q-HDR-1, Q-DIS-1) |
| reporting_assurance.tex:19, 35, 60, 76, 94, 152, 267 | record defs | OK |
| reporting_assurance.tex:282–298, 398, 458 | credential ⟨v,s⟩, ready pairs, ρ′ construction | OK |
| recent_history.tex:6–39 | β, β_H construction (named) | OK |
| merklization.tex:26–28 | β_H encoding: pattern ⟨h, b, s, t, p⟩ vs record ⟨h, s, b, t, p⟩ | DEFECT if positional (C1-2, Q-SER-4) |
| merklization.tex:54–118 | ρ, χ, π, ω, 𝔸 encodings | 𝔸 reorder = Q-SER-4; rest OK |
| serialization.tex:120–200 | header (Q-SER-1), E_T, E_P, E_G, E_A, E_D encodings | header DEFECT (Q-SER-1); rest OK |
| serialization.tex:200–330 | 𝔻, 𝐑, 𝔾, ℙ, 𝕎, 𝕋, 𝕏, 𝕌 encodings | ℙ, 𝕎, 𝕌 reorder = Q-SER-4; 𝔻/𝐑/𝔾/𝕋/𝕏 OK |
| statistics.tex:11–49 | π, validator stats rotation | OK |
| statistics.tex:112–135, 155–192 | 𝐜′/𝐬′ constructions (named, reordered); R(c), R(s) | constructions OK (named); R(c)/R(s) DEFECT (Q-STA-1) |
| overview.tex:16–64 | Υ, σ (17), state-transition dependency tuples | OK (informal) |
| accounts.tex:13–170 | 𝔸, Λ, footprint sums, χ type | OK |
| notation.tex, utilities.tex, erasure_coding.tex, guaranteeing.tex, auditing.tex | examples / pairs | OK |

Tally: 37 record types, 26 signatures, 396 + 61 sites inspected.
DEFECT/UNSURE: 11 groups (8 already known, 3 new).

## 3. Findings

Known, not repeated in full: **Q-WP-1** (definitely wrong), **Q-WP-2**
(possibly wrong: wrong only if positional), **Q-WP-3** (presentation),
**Q-PVM-10** (definitely wrong component type), **Q-PVM-19** (definitely
wrong), **Q-HDR-1 / Q-DIS-1** (definitely wrong if positional),
**Q-SER-1** (definitely inconsistent), **Q-SER-4** (possibly wrong), **Q-STA-1**
(definitely wrong as written).

### C1-1 [possibly wrong, presentation] — new service account built out of record order (new)
pvm_invocations.tex:879–894. `\mathbf{a} \in \serviceaccount = \tup{c, s: ∅, r: {…}, b, …, m, o, p: ∅, r: t, f, a: 0, p: x_s}`
The construction lists codehash first and preimages tenth; 𝔸 (accounts.tex:13)
starts with storage, preimages, requests, gratis, codehash. Some components are
named (`\is{…}`), the five bare ones (c, b, m, o, f) only by matching a local
variable to a field glyph. Read positionally, the record is wrong; read by name, it
works only because local names happen to match field names.
*Proposal:* all components named (or record order); encode as a named record.

### C1-2 [possibly wrong] — β_H Merklization pattern swaps names against positions (covered by Q-SER-4, new aspect)
merklization.tex:28 `\tup{\rh¬headerhash, \rh¬accoutlogsuperpeak, \rh¬stateroot, \rh¬timeslot, \rh¬reportedpackagehashes} \orderedin \recenthistory`
β_H elements are ⟨h, s, b, t, p⟩ (recent_history.tex:8). This is not just a
reordered encoding: the pattern destructures by position, so read literally it
binds `b` ← state root and `s` ← superpeak, then encodes them as ⟨h, s-value, b-value…⟩,
i.e. in record order. By-name reading encodes ⟨h, b, s⟩. The two readings give
different state roots. *Proposal:* decide positional vs named (Q-SER-4); write
`\tup{h, s, b, t, p}` in record order with the encoding listing the desired order.

### C1-3 [possibly wrong, presentation] — ROB entry: value built with the type-constructor macro, fields declared with ⊆ (new)
pvm.tex:957–962 declares ℝ with `\rob¬deps \subseteq \N`, `\rob¬regs \subseteq \Nmax{13}`
(not `\isa`), so a field list cannot be read mechanically; pvm.tex:1078
`\rob \append \tuple{\state¬decoding, …}` uses `\tuple` (type macro) for a value.
Arity and order match (5). *Proposal:* encode fields as ℕ-set types; use `⟨…⟩` for the value.

## 4. Automated check spec (app `scripts/check.ts`)

Data needed in encoded definitions:
- Every record: ordered `fields: {name, glyph, type}[]`.
- Every function: `params: type[]`, `returns: type | type[]` (tuple returns as ordered lists).
- Every tuple *use* encoded as an AST node, one of `tuplePattern` (binder list,
  source expression), `tupleConstruct` (component list, each `named?: field`),
  `encoding` (record, ordered field list).

Checks:
1. **Arity:** for each `tuplePattern` whose source type resolves to a record or
   tuple return type, `binders.length == fields.length` (a trailing `…` binder
   allowed only if it is the last and explicitly marked `rest`).
2. **Position/name agreement:** when a binder's glyph equals some field glyph of
   the record, it must be at that field's index (catches Q-HDR-1, C1-2). Any
   mismatch → error unless the definition carries a "Corrected:" note.
3. **Construction:** each `tupleConstruct` typed as a record has every field
   exactly once; components are either named or in record order; mixed
   (bare out-of-order) → error (C1-1, Q-WP-2).
4. **Component types:** each component/binder type ⊆ the field type, and each
   function body's result cases ⊆ declared codomain per position (Q-PVM-10).
5. **Call sites:** argument count and per-position types match `params`
   (Ψ_M, Ψ, Δ*, Δ, Δ1, I, Ξ…); unpacking of the result matches `returns` (Q-PVM-19).
6. **Encodings:** each record encoding either lists fields in record order or
   carries an explicit `encodingOrder` with a "Paper reorders:" note; it must cover
   all fields exactly once (Q-SER-1, Q-SER-4).
7. **Field access on anonymous tuples:** `x_field` where `x`'s type is an
   unnamed tuple → error (Q-STA-1).
