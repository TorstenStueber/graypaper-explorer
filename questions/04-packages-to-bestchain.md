# Questions 04: Work Packages … Best Chain

Legend: **[definite]** = definitely wrong as written; **[possible]** = possibly wrong / ambiguity.

## Work packages and reports (text/work_packages_and_reports.tex)

### Q-WP-1 [definite] — item-to-digest pattern omits a field
- Location: WP:144-147. Category: type mismatch.
- Quote: `\tup{\¬serviceindex, \¬codehash, \¬payload, \wi¬accgaslimit, \¬exportcount, \wi¬importsegments, \wi¬extrinsics}`
- Issue: 𝕎 (eq:workitem) has 8 components (s, c, y, g, a, e, i, x); the destructuring pattern has 7 — the refine gas limit g is missing. Positional match is impossible.
- Proposal: insert `\wi¬refgaslimit` after `\¬payload`; mark "Corrected:".

### Q-WP-2 [definite] — digest tuple order differs from 𝔻
- Location: WP:149-158 vs reporting_assurance.tex:94-105. Category: inconsistency.
- Issue: C produces (s, c, y, g, l, u, i, **e**, x, z); 𝔻 is (s, c, y, g, l, u, i, x, z, **e**). Harmless if tuples are named-field records, wrong if positional (and serialization order matters).
- Proposal: follow 𝔻 order; ask which is canonical.

### Q-WP-3 [possible] — Ψ_R result order vs I result order
- Location: WP:226 `\tup{r, \mathbf{e}, u} = \Psi_R(...)` vs I returns `\tup{r, u, \mathbf{e}}`. Category: presentation.
- Issue: reorder is legitimate but easy to misread; confirm Ψ_R's codomain order in the PVM invocation section.

### Q-WP-4 [definite, minor] — unused local h
- Location: WP:229 `\also h = \blake{\wpX}`. Category: presentation.
- Issue: h is never used in I (h elsewhere in the where-clause is a different bound variable). Dead definition.
- Proposal: drop; record as "Corrected: unused local removed" or just note.

### Q-WP-5 [possible] — Ψ_R receives c, not the item's core explicitly
- Location: WP:227. The free c refers to Ξ's core argument; fine, but I(p, j) is written as a 2-argument function while depending on c, **t**, **l** from the enclosing scope. Ask whether to model I as a closure. Category: presentation.

### Q-WP-6 [possible] — segment-root constraint quantifies over Ξ that may return ∇
- Location: WP:243-244 `(\computereport(\wpX, c, \mathbf{d}, v)_\wr¬avspec)_\as¬segroot = e`. Category: partial function out of domain.
- Issue: Ξ ∈ ℝ ∪ {∇}; field access on ∇ is undefined. Also "∃ c, d, v" means any core/dict/size, so the segment root is not unique only if Ξ depends on them (it does via **l** → imports → exports). Intended reading: the report actually guaranteed for that package.
- Proposal: add "Ξ(...) ≠ ∇" conjunct; ask whether existential over **d** is intentional.

### Q-WP-7 [possible] — S_l / J_l choose **b** existentially and index b[n] unchecked
- Location: WP:261-262. Category: partial function out of domain.
- Issue: `\segsX\subb{n}` with `\merklizecd{\segsX} = L(r)`: **b** is any preimage of a constant-depth root (unique only up to padding / length), and n < |**b**| is never required. Import of index ≥ exported count is undefined.
- Proposal: require n < (that package's) segment count; ask whether an out-of-range import makes the package invalid (E) or the item fail.

### Q-WP-8 [possible] — dependency count uses a set of h but bound n is irrelevant; and h⊞ pattern syntax
- Location: WP:90, 214. Category: presentation.
- Issue: pattern `\tup{h^\boxplus, n} \in \wiX_\wi¬importsegments` is a pattern-match on the tag; fine, but ℍ^⊞ tagging is defined only in prose (WP:88). Need a formal definition of tagging for the app.

### Q-WP-9 [possible] — "if no segments are exported, each item of s♣ is the zero hash"
- Location: WP:320, 326. Category: ambiguity.
- Issue: with **s** = [] ⇒ P(**s**) = [], 𝒞^{#} of empty is [], and `{}^T_v` of an empty sequence is undefined in general — the subscript v is what fixes the length, but `{}^T_v` is not defined in the notation section (grep found only `\transpose` = ^T). Then ℳ_B^#(v empty sequences) = v copies of ℳ_B([]) — is ℳ_B([]) = 𝟘_ℍ? Must be cross-checked with eq:simplemerkleroot.
- Proposal: define subscripted transpose; confirm ℳ_B([]).

### Q-WP-10 [possible] — W_G / z must be integral
- Location: WP:320-321 `\erasurecodemany{v}{\nicefrac{\Csegmentsize}{z}}`, z = 2·𝒟(v). Category: partial function.
- Issue: 4104/(2·𝒟(v)) is an integer for v = 1023 (𝒟 = 342 → 6) and the tiny-config, but not for arbitrary v ∈ 𝕍. Ask for the admissible v.

### Q-WP-11 [definite, minor] — zero-pad typography
- Location: WP:333-334. Category: presentation.
- Issue: codomain `\blob[k \cdot n]` with k unbound (should be ∪_k or "for some k"); body uses `\len{x}` for argument `\mathbf{x}`.

### Q-WP-12 [possible] — P's output must fit in a segment
- Location: WP:182-190. Category: type mismatch (unstated precondition).
- Issue: 𝒫_{W_G} pads to a *multiple* of W_G; result is in 𝕁 only if encoded (path, 64 hashes) ≤ W_G. True (≤ 64·32 + path + prefixes ≪ 4104) but not stated. Last page may have < 64 hashes: does ℒ_6 pad?

### Q-WP-13 [possible] — local macros not \undef'd
- Location: WP:342-349. `\justifysegmentdata`, `\segrootlookup`, `\allexports` remain defined; `\marshallrefine` is defined but never used. Category: presentation (risk: J and L leaking into later sections as unrelated glyphs).

### Q-WP-14 [possible] — retention time inconsistency for bundle shards
- Location: WP:176 ("until finality of the block in which the availability … is assured") vs assurance.tex:5 ("need not be retained after the work-report is considered audited"). Category: inconsistency (off-chain).

### Q-WP-15 [possible] — 𝕁_0 (`\segment_0`) zero segment
- Location: WP:222-224. Category: undefined symbol (in this slice).
- Issue: zero-element subscript convention must be confirmed in notation (𝟘_ℍ is `\hash[0]`, analogous). Check other slices.

### Q-WP-16 [possible] — oversize check vs eq:limitworkreportsize
- Location: WP:223, 230 vs reporting_assurance.tex:127. Consistent (both count |t| + successful result sizes), but I checks `|r| + z > W_R` where z only sums *previous* items' surviving blobs — correct. Note only; no change.

## Guaranteeing (text/guaranteeing.tex)

### Q-GUA-1 [possible] — H(E(r)) vs H(r)
- Location: guaranteeing:25 `\blake{\encode{\mathbf{r}}}` vs eq:guarantorsig (reporting_assurance.tex:~291) `\blake{\g¬workreport}`. Category: inconsistency (presentation).
- Issue: equivalent under notation.tex:159 (hash inputs implicitly encoded) but inconsistent style. Choose one form for the app.

### Q-GUA-2 [definite, minor] — glyph l reused
- Location: guaranteeing:18-25. Category: overloading hazard.
- Issue: **l** = segment-root dictionary and l = signing payload within 5 lines (and l = bundle length field). Proposal: "Name ours" for the payload.

### Q-GUA-3 [possible] — v as assurer-set size vs v validator index
- Location: guaranteeing:18, 21. `v` is the assuring-set size here; in auditing/beefy v is a validator index; in eq:guarantorsig v is a validator index. Category: overloading hazard.

## Assurance (text/assurance.tex)

### Q-ASR-1 [possible] — informal only
- Location: assurance.tex:1-9. Category: presentation. No formal definitions; the on-chain assurance extrinsic is elsewhere. "28 days" should be tied to a constant (672 epochs × E × P); no such named constant exists. Ask whether to introduce one ("Name ours").

## Auditing (text/auditing.tex)

### Q-AUD-1 [definite] — A_n has no defining equation
- Location: auditing:87-92 (`% TODO: #445 ^^^ Fix this.`). Category: undefined symbol.
- Issue: A_n is only typed; the required property (v ∈ A_0(r) for our own selection; A_n built from verified announcements) is commented out. U and a_n depend on it.

### Q-AUD-2 [possible] — U(r) is vacuously true when A_n(r) = ∅
- Location: auditing:159-162. Category: suspected error.
- Issue: `∃n: A_n(r) ⊆ J_⊤(r)` holds for any tranche with no announcers (e.g. a report no one selected in tranche 0, or a future tranche n). Then a report with no negative judgments counts as audited with zero audits. Probably intended: A_n(r) ≠ ∅, or ∀ announced tranches.
- Proposal: ask; likely add `A_n(r) ≠ ∅` or quantify over n ≤ current tranche.

### Q-AUD-3 [possible] — q indexed by |κ|/3 instead of core count; ρ[c] may be ∅
- Location: auditing:41-48. Category: partial function out of domain / inconsistency.
- Issue: (a) `(\availassignments[c]_g)_r` is undefined when ρ[c] = ∅ (the "when" test itself evaluates it). (b) Length |κ|/3 is not necessarily an integer and differs from ℕ_C used in eq:availableworkreports (reporting_assurance.tex:183) — it encodes "active cores" (cf. eq:guarantorsig `< |κ'|/3`). (c) **R** is derived from ρ‡ (post-judgment) while q reads prior ρ — consistent for membership but worth noting.
- Proposal: guard `ρ[c] ≠ ∅ ∧ …`; ask whether |κ|/3 vs C is intentional.

### Q-AUD-4 [definite] — appending a natural to an octet string
- Location: auditing:82 `\Xannounce \append n \concat …` and auditing:105 `\blake{\wrX}\append n`. Category: type mismatch.
- Issue: `\append` (++) appends one element; n ∈ ℕ is coerced to an octet only if n < 256 (notation.tex:147). Tranche numbers are bounded (≈ slot/8 s ⇒ n ≤ 0 normally, since 𝒯 − P·H_T < P? — actually tranches run 8 s apart while slots are 6 s, so n is small), but the encoding is unspecified. Proposal: `ℰ_1(n)` explicitly; ask.

### Q-AUD-5 [possible] — tranche timing vs slot length
- Location: auditing:70-72. Category: ambiguity.
- Issue: 𝖠 = 8 s > P = 6 s: "every 8 seconds following a new time slot, a new tranche begins" — n counts from the audited block's slot, so tranches continue across subsequent slots; prose "following a new time slot" suggests reset per slot. Clarify.

### Q-AUD-6 [possible] — s_n type changes between n = 0 and n > 0
- Location: auditing:55 vs 105, and 79 ("evidence s_n"). Category: inconsistency.
- Issue: s_0 is a single signature; s_n for n > 0 is a function of r. The announcement "evidence s_n" thus is a family. Also a_n (italic predicate) vs **a**_n (bold set) — overloading hazard.

### Q-AUD-7 [possible] — reconstruction uses ℛ_{|κ|} not the assuring set size
- Location: auditing:114. Category: inconsistency.
- Issue: WP:297 and WP:338 stress the assuring set may differ in size from the active set; the report records it as (r_s)_v, and M uses (r_s)_v. Recovery should use ℛ_{(r_s)_v}.

### Q-AUD-8 [possible] — x_n encodes a *set*
- Location: auditing:83. Category: ambiguity.
- Issue: `\encode{\set{…}}` — set serialization requires an ordering; confirm the codec defines set encoding (sorted?).

### Q-AUD-9 [definite, minor] — **j**_* undefined
- Location: auditing:155. Category: undefined symbol. Presumably ∪_n **j**_n.

### Q-AUD-10 [possible] — e_n uses ⇔ with a case expression
- Location: auditing:120-125. Category: presentation. Fine logically; note M and ∃p unique only if B is injective (it is an encoding, so yes).

### Q-AUD-11 [possible] — "fewer than two-thirds-plus-one" vs judgments section
- Location: auditing:174, 13. Category: inconsistency to cross-check with judgments.tex thresholds (⌊2/3 V⌋+1, 0, ⌊V/3⌋). Prose "greater than 1/3 negative" vs verdict thresholds — confirm in disputes slice.

### Q-AUD-12 [possible] — a_n probability formula
- Location: auditing:106. Category: ambiguity.
- Issue: Expected number of auditors per no-show is 𝖥 only if exactly |κ| validators evaluate it; |κ|/(65536 𝖥)·X < m ⇔ X < 65536·𝖥·m/|κ|; fine. Note real-valued comparison; no defect. `\subrange{0}{2}` = bytes 0..+2. OK.

## Beefy (text/beefy.tex)

### Q-BEE-1 [possible] — mixed prior/posterior terms
- Location: beefy:8 `\activeset'\subb{v}…\text{last}(\recenthistory)_b`. Category: inconsistency.
- Issue: κ' (posterior) together with unprimed β_H. If β_H is prior, `last(β_H)` is the parent block's entry, not "the block's most recent" MMR. Probably should be β'_H. Also `last` is partial on empty β_H (genesis).

### Q-BEE-2 [possible] — "Keccak hash of the MMR" vs super-peak b
- Location: beefy:4 vs 8. Category: ambiguity. Prose says it signs the Keccak hash; the formula signs the super-peak field b directly. Confirm b is already a Keccak-based super-peak (recent history section).

## Best chain (text/best_chain.tex)

### Q-BC-1 [definite] — 𝐀 used as a function
- Location: best_chain:18, 23, 24 (`\ancestors(\header^\best)`) and 32 (`\ancestors^\best`). Category: inconsistency / type mismatch.
- Issue: eq:ancestors (header.tex:20) defines 𝐀 as *the* ancestor set of the current header, not a function. Two different notations for the same thing within one section. Proposal: define 𝐀(H) explicitly ("Type tightened:").

### Q-BC-2 [possible] — equivocating H^B unconstrained
- Location: best_chain:20-25. Category: suspected error.
- Issue: H^B is not required to be valid, known, or by the same author; any header with same timeslot would block. Prose says "two valid blocks at the same timeslot". Also equivocation in Safrole is per-author/slot. Proposal: add "H^B a valid imported header".

### Q-BC-3 [possible] — disregarded (disputed) chains not in formal criteria
- Location: best_chain:10-25 vs auditing:172. Category: inconsistency.
- Issue: auditing says the best block must not contain a block with a report ≥ 1/3 judged invalid; the formal acceptability conditions do not mention it (𝐔^♭ covers only auditedness, which via U fails if J_⊥ nonempty and < 2/3 positive — partially covers it). Ask whether to add explicitly.

### Q-BC-4 [possible] — 𝐔^♭ and 𝐓^A superscript conventions
- Location: best_chain:19, 32. Category: presentation.
- Issue: 𝐔 is defined for "our block B" (auditing:165) and 𝐓 for the current block (safrole.tex:165); superscripting to rebind to another block is the "all associated terms similarly superscripted" convention (best_chain:8). Needs explicit function form in the app (𝐔(B), 𝐓(H)).

### Q-BC-5 [possible] — sum over 𝐓 booleans
- Location: best_chain:32. 𝐓 ∈ {0,1} per safrole.tex:165/171, so the sum is fine; but definitions.tex:177 calls it a "condition"/boolean. Minor type note.

## Cross-section glyph overloads found
- S: item size (WP:113), import data fn S_l (WP:261), announcement set (auditing:82).
- J: justify fn J_l (WP:262), judgments J_⊤/J_⊥ (auditing), 𝖩 constant, 𝒥_x Merkle.
- A: availability specifier (WP:303), announcements A_n (auditing), 𝐀 ancestors, 𝖠 tranche seconds.
- C: item-to-digest (WP:142), candidate bundle C(r) (auditing:116), ℂ, 𝒞.
- E: error condition (WP:214), accumulation E(·), ℰ codec, 𝖤 epoch length.
- L: segment-root lookup (WP:257), L size fn (reporting_assurance.tex:129), ℒ_x, 𝖫.
- a / **a**: accumulate gas limit, authorizer hash (preamble flags O/L), tranche set **a**_n, predicate a_n.
- c: code hash vs core (preamble flags O/L); **c** context.
- e: export count vs segment root (preamble O/L), **e** exports, e_n evaluations, κ_e.
- g: refine gas limit (item) vs gas limit (digest = accumulate limit!) vs auth gas used (report).
- u: auth code hash, erasure root, gas used; **u** auth code.
- l / **l**: srlookup, bundle length, guarantee payload, BLS key, local in P.
- v: assurer count vs validator index. n: segment count vs tranche vs import index.
- **w**: work-items field and work-item variable.
- **q**: audit report sequence vs accumulation local.
