# Questions — 03 Reporting & Assurance, Accumulation, Statistics

RA = text/reporting_assurance.tex, AC = text/accumulation.tex, ST = text/statistics.tex, PA = preamble.tex.
Verdict tags: **[definite]** = definitely wrong as written; **[possible]** = possibly wrong / ambiguity; **[presentation]** = harmless but worth fixing or marking in the explorer.

## Reporting and Assurance

### Q-REP-1 — 𝔼 defined with "∈" instead of "≡" [definite, presentation]
- RA:117, eq:workerror. Category: suspected error.
- `\workerror \in \set{ \oog, \panic, … }`
- As written, 𝔼 is an *element* of a set of tokens, but it is used as a set (`𝔹 ∪ 𝔼`, RA:100, AC:116). It should be `𝔼 ≡ {∞, ↯, ⊚, ⊖, BAD, BIG}`. Explorer: mark "Corrected:".

### Q-REP-2 — Rotation modulus and active-core count are not integers in general [possible]
- RA:215, 226, 293, 463. Category: type mismatch / partial.
- `(x + n) \bmod \frac{\len{\mathbf{c}}}{3}`; `\g¬workreport_\wr¬core < \frac{\len{\activeset'}}{3}`
- With |c| = |κ'| = V the modulus is V/3, an integer only if 3 | V. With the full constants (V = 1023, C = 341) it is fine, but the paper allows |κ'| to change (RA:195, 202), and for "tiny" configurations V may not be divisible by 3. Modulo by a rational is undefined. Propose ⌊·/3⌋ everywhere (RA:226, 293, 463, prose RA:215), or state 3 | |κ'| as an invariant. Also: P assigns cores ⌊i/3⌋ for i < v, which yields ⌈v/3⌉ distinct cores, inconsistent with mod ⌊v/3⌋ if 3 ∤ v.

### Q-REP-3 — Local **p** is bound twice with different types [definite, presentation]
- RA:364 vs RA:426 (both `\local¬incomingpackagehashes`). Category: overloading hazard.
- RA:364 `p ≡ {(r_s)_p | r ∈ I}` (set of hashes); RA:426 `let p = {((g_r)_s)_p ↦ ((g_r)_s)_e | g ∈ E_G}` (dictionary).
- RA:369, 405, 419 use the set; RA:435 uses the dictionary. Explorer needs two distinct names ("Name ours": incomingPackageHashes / incomingSegmentRoots). Ask: rename the second in the paper.

### Q-REP-4 — Dictionary lookups on possibly-missing services in guarantee checks [possible]
- RA:331 `\accounts\subb{\wdX_\wd¬serviceindex}_\sa¬minaccgas`; RA:442 `\accounts\subb{…}_\sa¬codehash`. Category: partial function out of domain.
- Nothing requires `d_s ∈ K(δ)`. If the paper's convention is that a missing key yields ∅ (as `𝓤(f_s, 0)` AC:350 and `𝓤(S[s], …)` ST:167 suggest), then `d_c = ∅_c` is simply false and the block is invalid — but `d_g ≥ ∅_g` is meaningless. Ask: add explicit `d_s ∈ K(δ)` (RA:442 would then imply it if ordered first), and state the missing-key convention in notation.

### Q-REP-5 — Which history: β†_H at RA:374 but β_H at RA:406, 420, 435 [possible, inconsistency]
- Category: inconsistency.
- The anchor check uses `\recenthistorypostparentstaterootupdate` (β†_H), the other three use `\recenthistory` (β_H). If β† only changes the latest state root, the reported-package-hash fields agree and the difference is harmless, but it should be uniform or justified. Verify against recent_history.tex (other slice).

### Q-REP-6 — **I** called a set and a sequence [presentation]
- RA:313 `\set{…}` vs RA:367 "the work-report sequence I". Category: inconsistency.
- Since cores in E_G are unique, set vs sequence only matters for `|p| = |I|`: if two guarantees carried identical reports (impossible since r_c differ) the set would shrink. Harmless; pick one (sequence in core order would also fix ordering for statistics sums).

### Q-REP-7 — Natural-number underflow in rotation/timeslot arithmetic [possible]
- RA:239, 243 `\thetime' - \Crotationperiod`; RA:295 `\Crotationperiod(\floor{\nicefrac{\thetime'}{\Crotationperiod}} - 1)`; RA:380 `\H_\¬timeslot - \Cmaxlookupanchorage`. Category: partial function / off-by-one.
- For τ' < R (genesis), τ' − R and ⌊τ'/R⌋ − 1 are negative; P is then given a negative t and `t mod E` on a negative. Probably irrelevant in practice but undefined over ℕ_T. Ask: clamp (max(0, …)) or specify integer semantics.

### Q-REP-8 — Credential validator index typed ℕ instead of a validator index [presentation]
- RA:270 `\sequence[2:3]{\tuple{\N, \edsignaturebase}}`. Category: type mismatch (loose).
- Bound only by `v < |k|` at RA:293. Explorer: "Type tightened:" ℕ_{V} (or ℕ_{|k|}).

### Q-REP-9 — G (reporters) can contain previous-rotation keys from λ' [possible]
- RA:297–300 with M* using λ' (RA:240); ST:73 credits only `κ'[v]_e ∈ G`. Category: ambiguity.
- A guarantor signing with the previous rotation across an epoch boundary is in λ' and gets no credit in π_V (indexed by κ'), unless their key is also in κ'. Intended? Also G's type is never stated (inferred: set of Ed25519 keys).

### Q-REP-10 — Implicit Boolean→ℕ sums [presentation]
- RA:185 `\sum_{a} a_\xa¬availabilities\subb{\cX}`; ST:44, 56, 73, 122. Category: presentation.
- Bits/Booleans summed or added as 0/1. Fine, but the coercion should be noted once in notation (check notation slice).

### Q-REP-11 — Bound variable **g** shares the macro of field `\aa¬guarantee` [presentation]
- RA:458 `\exists \aa¬guarantee \in \xtguarantees` and RA:313 `\gX`. Category: overloading hazard.
- The result tuple `⟨g, t: τ'⟩` relies on the bound variable having the same glyph as the field name. Explorer: render as `⟨guarantee: g, timestamp: τ'⟩`.

### Q-REP-12 — Unbound-looking `t` in eq:guarantorsig where-clause [presentation, not an error]
- RA:299 `\ffrac{t}{\Crotationperiod}`. Category: presentation.
- `t` is the bound guarantee timeslot (`\g¬timeslot` typesets as t, PA:532) but the source writes a literal `t` rather than the macro. Correct as typeset; flag only for the source-to-graph tooling (macro-based extraction would miss the binding).

### Q-REP-13 — Order of validity conditions: assurance bit vs. timed-out reports [possible]
- RA:174 requires `a_f[c] ⇒ ρ†[c] ≠ ∅`; RA:181–186 makes a report available even if, in the same block, it would be timed out (`H_T ≥ p_t + U`, RA:195). Category: ambiguity.
- So a report can become available in the block in which it times out (availability wins since R is computed first). Probably intended; confirm.

## Accumulation

### Q-ACM-1 — θ' built from a set with unspecified order [definite]
- AC:401 `\lastaccout' \equiv \sq{\tup{s, h} \in \mathbf{b}}`. Category: ambiguity.
- **b** is a set (type B = {⟨ℕ_S, ℍ⟩}, AC:147), but θ' is a sequence that is Merklized in order (recent_history.tex:30, merklization.tex:93). The order is consensus-critical and not stated. Presumably ascending by service id (then hash). Ask the authors; explorer: "Corrected:" once confirmed.

### Q-ACM-2 — Effective supervisor applied outside its domain [definite (partial)]
- AC:231, 235, 285 `\effectivesupervisor{\ps¬accounts}{s}`; domain at accounts.tex:189 is `s ∈ K(d)`. Category: partial function out of domain.
- In Δ*, **s** includes transfer destinations `t_d` (AC:221) and services named in digests, which need not exist in **d** (ejected services, AC:175 notes such transfers are burnt). `d[s]_e` is then undefined, and so are **y** and Δ(s). Also R*'s digests may name a service ejected earlier in the same block. Propose: extend the effective supervisor to `s` itself when `s ∉ K(d)`.

### Q-ACM-3 — Δ* evaluates Δ₁ for services outside **s** [possible]
- AC:259–282 `X(m)`, `X(v)`, `X(r)`, `X(a_c)`, `Δ(v)`, `Δ(a_c)`; AC:284–285 `M(s)` for all `s ∈ K(d)`. Category: ambiguity.
- Δ(s) is defined for any s; for a privileged service not in **s** it runs Δ₁ with zero gas and no operands. The result presumably equals the input state, but this depends on Ψ_A's zero-gas / empty-input behaviour (pvm_invocations, other slice). Also `X(m)` where m is not a key of d. Ask: state that Δ(s) = ⟨e, {}, [], ∅, 0, {}⟩ for s ∉ **s**, or make it explicit.

### Q-ACM-4 — Unaccumulated **R**^! reports are lost when gas runs out [possible]
- AC:90, 451, 453–457. Category: suspected error / ambiguity.
- R* = R^! ⌢ Q(q); only R*[…n] is recorded as accumulated. ω' keeps R^Q and the old ω slots (edited), but reports from R^! beyond n (no dependencies) appear in neither ξ' nor ω' and so are dropped silently. With g ≥ G_A·C + Σ χ_z and each report ≤ G_A this may be impossible (R^! ⊆ one report per core); check whether this guarantee also covers Q(q) and whether it is argued anywhere. If it is an invariant, state it; otherwise R^! remainders need queuing.

### Q-ACM-5 — max of a possibly empty set in Δ₊ [possible]
- AC:188–189 `i = \max(\Nmax{\len{\mathbf{r}} + 1}) : … \le g`. Category: partial function.
- If `Σ t_g + Σ V(f) > g` even for i = 0, the set is empty and max undefined. In the top call t = [] and g ≥ Σ V(χ_z), fine. In recursive calls f = {} but t = t^Q ⌢ t*; g* = g + Σ t*_g − Σ u*. Whether Σ_{t^Q ⌢ t*} t_g ≤ g* always holds is not shown (t^Q gas was budgeted in the previous round's g but not consumed). Ask for the invariant or define i = 0 in that case (and say what happens to transfers then).

### Q-ACM-6 — P typed on sets, applied to sequences [presentation]
- AC:79–80 `P: {ℝ} → {ℍ}`; used on sequences at AC:71 (`P(g)`), 91 (`P(R^!)`), 451 (`P(R*[…n])`). Category: type mismatch.
- Harmless (implicit sequence→set). Explorer: "Type tightened:" P: ⟦ℝ⟧ → {ℍ}, or document the coercion.

### Q-ACM-7 — Y compares a possibly missing request entry to [] [possible]
- AC:315 `\mathbf{d}\subb{s}_\sa¬requests\subb{\tup{\blake{\mathbf{i}}, \len{\mathbf{i}}}} = \sq{}`. Category: partial function out of domain.
- If ⟨H(i), |i|⟩ ∉ K(d[s]_l), the lookup is undefined (or ∅ under a missing-key convention, in which case `∅ = []` must be false). Propose: `⟨H(i), |i|⟩ ∈ K(d[s]_l) ∧ d[s]_l[…] = []`. Same pattern as Q-REP-4; a paper-wide missing-key convention would settle the class.

### Q-ACM-8 — New-service index collision makes the block invalid, but only in prose [possible]
- AC:321. Category: ambiguity.
- The ⋃ forming **n** (AC:288–292) silently merges conflicting entries; validity depends on a prose rule. Explorer should surface this as a constraint. Also unstated: a new service created by s that is simultaneously in K(d) by another route.

### Q-ACM-9 — S(s) has no stated domain for s [presentation]
- AC:417–421 `\set{\kv{s}{S(s)} \mid S(s) \ne \tup{0,0,0}}`. Category: ambiguity.
- s ranges implicitly over ℕ_S (or over services in R*[…n] ∪ transfer dests ∪ K(**u**)). Make the generator explicit.

### Q-ACM-10 — Reused one-letter function names inside the same section [presentation]
- AC:222 N(o) vs AC:426 N(s); AC:257 X(s) (privileges after s) vs AC:432 X(s) (transfer count); AC:295 R(o,a,b) vs RA:226 R(c,n); AC:1 P vs RA:227 P(v,e,t). Category: overloading hazard.
- Explorer needs distinct names (all "Name ours").

### Q-ACM-11 — N(o)'s first component written as a field name [presentation]
- AC:223 `\tup{\ao¬poststate, \is{\ao¬modifiedaccounts}{\emset}, …}`. Category: ambiguity.
- `\ao¬poststate` typesets as bold **e**, which is also the Δ* input partial state `\psX` (PA:633). Reading: "the post-state is the unchanged input **e**" (so a conflicting service's state changes are discarded). Confirm; the source would be clearer as `\is{\ao¬poststate}{\psX}`.

### Q-ACM-12 — n counts more than reports in Δ₊'s where-clause [presentation]
- AC:192 `n = i + |t^!| + |f|` vs AC:185 return value `i + j`. Category: overloading hazard.
- The local n is a "work exists" test, unrelated to the returned report count i + j, and unrelated to `\local¬numberofreportsaccumulated` n (AC:399). Rename one.

### Q-ACM-13 — Index notation inconsistent (`\sub` vs `\subb`) for the same operation [presentation]
- AC:272–282 `\pr¬assigners\sub{c}`, `\ps¬authqueue'\sub{c}` vs AC:271 `\pr¬assigners\subb{c}`; AC:350 `\mathbf{f}\sub{s}` (dictionary lookup with subscript). Category: presentation.
- Typesetting only; the explorer should normalise.

### Q-ACM-14 — ω' rotation relies on m from H_T [possible]
- AC:89 `m = \H_\¬timeslot \bmod \Cepochlen` used again at AC:453; AC:455 uses `\thetime' - \thetime`. Category: inconsistency.
- H_T = τ' is presumably established elsewhere; mixing H_T and τ' in one definition invites mistakes. Also ω' at AC:453 uses `≡` while ξ' at AC:451 uses `=`.

### Q-ACM-15 — g̃ prose references `\wd¬gaslimit` instead of the local g [presentation]
- AC:378 "This draws upon $\wd¬gaslimit$, the gas limit implied by…". Category: presentation.
- The sentence refers to the local g of Δ₁; using the field macro is confusing (same glyph).

## Statistics

### Q-STA-1 — R(c) is an anonymous tuple accessed by field names; trailing comma [definite, presentation]
- ST:115–119 `R(c)_\¬importcount` …; ST:129–134 `\tup{\wdX_\¬importcount, …, \wdX_\¬gasused, }`. Category: type mismatch.
- The summed tuple has no field names, so `R(c)_i` etc. are undefined as written; there is also a stray trailing comma (ST:134). Same for R(s) (ST:158–162, 185–192), where only n is named. Fix: name all components (`⟨i: d_i, x: d_x, …⟩`). Also the elementwise sum of tuples should be noted in notation.

### Q-STA-2 — Parenthesisation of D(c) [possible]
- ST:143–146 `\sum_{…} (\wrX_\wr¬avspec)_\as¬bundlelen + \Csegmentsize\ceil{(\wrX_\wr¬avspec)_\as¬segcount\nicefrac{65}{64}}`. Category: ambiguity.
- The second term uses the summation variable r, so it must be inside the sum, but there are no brackets. Add them.

### Q-STA-3 — Length of the reset accumulator unspecified [possible]
- ST:49 `\sq{\tup{0, \dots}, \dots}`; ST:22 `|π_V| = |κ|`; ST:54 updates `∀v ∈ ℕ_{|κ'|}`. Category: ambiguity / off-by-one.
- On an epoch change the new accumulator should have length |κ'| (to satisfy ST:22 for the posterior), but the length is implicit. Also, within an epoch, π_V† is indexed by |κ| (ST:41) and π_V' by |κ'|; if |κ| ≠ |κ'| without an epoch change (RA:195 contemplates size changes), lengths diverge. Ask: write `[⟨0,0,0,0,0,0⟩]_{|κ'|}` and state when |κ| may change.

### Q-STA-4 — Domain of π_S' not stated [possible]
- ST:156 `∀s ∈ s: π_S'[s] ≡ …`. Category: ambiguity.
- Statistics are per-block (ST:84), so presumably K(π_S') = **s** exactly (entries for other services dropped). As written, entries outside **s** are unconstrained. State `π_S' ≡ {s ↦ … | s ∈ s}`.

### Q-STA-5 — Dependency list in overview omits inputs used here [possible, cross-section]
- overview.tex:64 `\activity' \prec \tup{\xtguarantees, \xtpreimages, \xtassurances, \xttickets, \thetime, \activeset', \activity, \theheader, \accumulationstatistics}`. Category: inconsistency.
- ST uses also κ (ST:41), **G** (reporters), **I**, **R** (justbecameavailable, ST:143), τ'. Mostly derivable from E_G, but **R** depends on ρ†. Check with the overview slice.

### Q-STA-6 — `\ss¬xferral` defined but unused; transfers folded into `a` [presentation]
- PA:656 `\ss¬xferral` (t); not used in any .tex. Category: undefined/unused symbol.
- Leftover from an older version with a separate transfer statistic; now `a` carries (digests, transfers, gas). Safe to drop; the explorer should not create a node for it.

### Q-STA-7 — Prose/formula order mismatch for S(s) components [presentation]
- AC:412 "the amount of gas used … and the number of work-items and transfers" vs AC:424 `⟨N(s), X(s), G(s)⟩` (items, transfers, gas). Category: presentation.
- The formula governs; also N(s) counts work-*digests*, which the prose calls work-items.

### Q-STA-8 — Digest variable glyph differs between sections [presentation]
- `\wdX` typesets as bold **d** (PA:536; used in RA and ST) while AC uses plain d for digests (AC:189, 218, 352). Category: presentation.
- Same concept, two glyphs; normalise in the explorer.
