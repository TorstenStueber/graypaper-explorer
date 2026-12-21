# Sweep C3/C4 — partial operations applied possibly outside their domain

Paper: graypaper v0.8.0, all `text/*.tex` (appendices included) plus `preamble.tex`.
Classes as defined in `../00-cross-cutting.md`: C3 = projection/arithmetic on a
possibly-∅ lookup result; C4 = partial sequence/number operation out of domain.

## 0. Conventions the sweep is judged against (stated in notation.tex)

- Dictionary lookup `d[k]` is total, ∅ for a missing key (notation.tex:84); `|∅| = 0` (notation.tex:47).
  So `|v|`, `v = ∅` on a lookup result are fine; `d[k]_field` on ∅ is not defined.
- Sequences are *partial* maps ℕ→T (notation.tex:114). `s[i]` for `i ≥ |s|` is undefined.
- Slices `s_{a…b}`, `s_{a…+n}` (notation.tex:116) are defined **by example only**; nothing says
  whether a slice past the end is clipped, padded or undefined. Same for `→s^n` / `←s^n`
  (notation.tex:134) when `n > |s|`. (Already Q-NOT-11.) Below, a site is OK only if it is in range
  *without* assuming a clipping convention; sites that are fine only under "clip" are UNSURE(conv).
- `s^↺[i] ≡ s[i mod |s|]` (notation.tex:118): undefined for `|s| = 0`. `last(s)`: undefined for `[]`.
- `case` chains and `using`/`where` bindings: the paper evaluates bindings that are only *used* in
  later branches lazily (e.g. `d'` in solicit is built from `d[d]` before the `d ∉ K(d)` WHO test).
  We judge such sites OK when every branch that *uses* the binding is preceded by a guard
  (lazy semantics); the convention itself is Q-HOST-6.

## 1. Method and candidate enumeration

Mechanical greps over `text/*.tex` (scratch scripts only), then each hit read in context:

| # | Pattern (regex, ugrep) | Raw hits | Real sites after dropping prose/definitions.tex/macro-name false positives |
|---|---|---|---|
| E1 | `\text{last}` / `last}(` | 2 | 1 (beefy:8) |
| E2 | `\cyclic` (s^↺) incl. `\memr`,`\memwr` | 8 (+~30 via macros) | 5 sequence sites + PVM memory class |
| E3 | `\overrightarrow`/`\overleftarrow` (prefix/suffix) | 5 | 3 (+1 macro `\revbitsfunc` = bit order, not a prefix) |
| E4 | slice `_{…\dots…}`, `\sub{…\dots…}` | 24 | 17 |
| E5 | `\subrange` (`s_{a…+n}`) | 108 | 105 (35 PVM, 64 host calls, 4 safrole, 2 auditing, 1 EC) |
| E6 | `\Nrange` guards | 39 | used to discharge E5 |
| E7 | `\min`/`\max` | 71 | 54 (rest are table rows/macro defs/definitions.tex) |
| E8 | division/mod with non-literal divisor (`\frac`,`\nicefrac`,`\ffrac`,`\div`,`\rem`,`\bmod`) | 112 | 14 |
| E9 | `unique` / `such that` (implicit definitions) | 23 | 3 (pvm:812, pvm_inv:874 pattern-decodes, EC:9 via max) |
| E10 | ρ / ρ† / ρ‡ / ρ' subscripted (`\availassignments…\subb`) | 33 | 11 |
| E11 | account/dict lookup followed by field projection `X\subb{k}_\field`, `X[k]_\field` | 60 | 60 |

Total distinct sites inspected: **≈ 300** (E5 PVM-instruction and memory-instruction rows counted
individually; E11 every line). Not covered: plain integer indexing `s[i]`/`s_i` with a literal or
loop-bound index (thousands of hits; the loop bound `i ∈ ℕ_{|s|}` makes them OK by construction).
That residual is exactly what the automated check in §4 must cover.

## 2. Site table

Verdicts: OK, DEFECT, UNSURE. "conv" = depends on the unstated slice/prefix convention.

### E1 last
| Site | Expression | Verdict | Reason |
|---|---|---|---|
| beefy.tex:8 | `last(β_H)_b` | DEFECT (known Q-BEE-1, Q-HIS-1) | β_H empty at genesis; also prior vs posterior |

### E2 modulo subscript s^↺
| Site | Expr | Verdict | Reason |
|---|---|---|---|
| accumulation.tex:453,456 | `ω'^↺[m−i]`, `ω^↺[m−i]` | OK | ω ∈ ⟦·⟧_E, E>0; m−i may be negative: mod of a negative integer is unstated (see C3C4-6) |
| authorization.tex:26 | `φ'[c]^↺[H_T]` | OK | φ ∈ ⟦⟦H⟧_Q⟧_C, Q>0 |
| safrole.tex:160 | `γ_S'^↺[H_T]` | OK | γ_S' ∈ ⟦·⟧_E |
| safrole.tex:239 | `k^↺[…]` in F | UNSURE | k typed ⟦K⟧ (any length); OK only because callers pass κ'/γ_P' of length V>0 |
| pvm.tex μ^↺ (all load/store rows) | `\memr`,`\memwr` | OK | memory is a fixed 2^32 sequence |

### E3 prefix/suffix
| Site | Verdict | Reason |
|---|---|---|
| authorization.tex:26 `←(F(c) ⌢ x)^O` | UNSURE(conv) | pool typed ⟦H⟧_{:O}; if |F(c)|+1 < O the suffix of length O is past the start |
| recent_history.tex:39 `←(β_H† ⌢ x)^H` | UNSURE(conv) | |β_H| < H during the first H blocks |
| safrole.tex:341 `→[…]^E` (ticket accumulator) | UNSURE(conv) | accumulator usually shorter than E |

### E4 slices
| Site | Verdict | Reason |
|---|---|---|
| accumulation.tex:189,190,193 `r_{…i}` | OK | i ∈ ℕ_{|r|+1} |
| accumulation.tex:194 `r_{i…}` | OK | same |
| accumulation.tex:188 `i = max(ℕ_{|r|+1}: …)` | DEFECT (known Q-ACM-5) | set empty when Σt_g+Σf > g; argued below that it cannot happen at the top level, but the recursive call relies on per-service gas used ≤ gas given, which is not stated |
| accumulation.tex:427,451 `R*_{…n}` | OK | n = first component of Δ₊ = number of reports ≤ |R*| |
| merklization.tex:188 `v_{…⌈|v|/2⌉}`, `v_{⌈|v|/2⌉…}` | OK | in range; branch taken only for |v|>1 |
| merklization.tex:205 | OK | same |
| merklization.tex:248 `T(…)_{…max(0,…)}` | DEFECT (known Q-MRK-5) | |
| merklization.tex:253 `v_{2^x i … min(…,|v|)}` | UNSURE (known Q-MRK-5) | upper end clipped, lower end 2^x i may exceed |v| for large i |
| merklization.tex:321 `h_{…|h|−1}`, `h_{|h|−1}` | OK | branch only when |h|>1 |
| utilities.tex:8 `s'_{…l−1}`, `r_{1…}`, `s_{r_0 mod l}` | OK | s ≠ [] ⇒ l ≥ 1; r ∈ ⟦ℕ⟧_{l:} so r_{1…} ∈ ⟦ℕ⟧_{l−1:} |
| utilities.tex:20 `… _{4i mod 32 …+4}` | OK | within 32-octet hash |
| safrole.tex:239 `H(…)_{…4}` | OK | 32-octet hash |
| auditing.tex:67 `shuffle(Q,…)_{…+10}` (`\subrange{}{10}`) | UNSURE(conv) | |Q| = |κ|/3 = 341 at full size, but < 10 for V < 30 (tiny test configs) |
| pvm.tex:875 `μ'_{φ'_7…+φ'_8}` | OK | guarded by ℕ_{φ7…+φ8} ⊆ V_μ' |
| pvm_invocations.tex:521 `[0,0,…]` | OK | infinite literal |
| pvm_invocations.tex:571,573 page byte slices | OK | guarded by line 583 (p+c < 2^32/Z_P) — but see C3C4-8 off-by-one |

### E5 `\subrange`
| Sites | Verdict | Reason |
|---|---|---|
| pvm.tex:303,321,338,340,361,382,415,417,441,443,510,582,612,614 `ζ_{ı+k…+l}` | OK | ζ ≡ c ⌢ [0,0,…] (pvm.tex:105) — infinite padding |
| pvm.tex 351–353, 396–404, 428–430, 521–530 memory loads/stores | OK | μ^↺ over 2^32; inaccessibility handled by ε^μ (pvm.tex:174–180) |
| pvm_invocations.tex 411,448,487,519,535,550,565,670,695,720,785,822,842,872,955,987 `φ_{k…+n}` | OK | φ ∈ ⟦ℕ_R⟧_13, k+n ≤ 13 in every case (checked) |
| pvm_invocations.tex 414–417, 457–460, 679–682, 704–707, 773–776 `μ'_{o…+l}`, `v_{f…+l}` | OK | Nrange guard first; f = min(f0,|v|), l = min(z,|v|−f); v = ∅ branch precedes |
| pvm_invocations.tex 453,472,493–496,541,556,584,601,606,675,700,722,726,792,795,798,824,844,874,957,995,1062,1089,1121,1154,1175 memory reads | OK (lazy) | each has an `\Nrange … ⊆ V_μ` guard in an earlier/same branch; bindings that read before the guard are Q-HOST-6 |
| safrole.tex:109–112 `k_{0…+32}` etc. | OK | k ∈ 𝕂 = 𝔹_336; 208+128 = 336 |
| auditing.tex:106 `Y(s_n)_{0…+2}` | OK | 32-octet output |
| erasure_coding.tex:28 split | OK | d ∈ 𝔹_{kn} |

### E7 min / max
| Site | Verdict | Reason |
|---|---|---|
| erasure_coding.tex:9 `max{d ∈ ℕ_{v/3+2} : W_G rem 2d = 0}` | DEFECT (known Q-EC-2) | d = 0 ⇒ `rem 0` undefined; set nonempty (d=1) |
| accumulation.tex:188 | DEFECT (Q-ACM-5) | see E4 |
| accumulation.tex:386, accounts.tex:152, pvm_inv:284,625 | OK | binary max with a constant |
| merklization.tex:248,253,266 | OK | binary, guarded with max(1,·) |
| pvm.tex:95 `min(24, j ∈ ℕ : (k ⌢ [1,1,…])_{i+1+j} = 1)` | OK | padding guarantees a solution |
| pvm.tex:146 `𝔏(ı) = max(j ∈ ϖ : j ≤ ı)` | UNSURE (known Q-PVM-9) | empty if 0 ∉ ϖ; deblob makes 0 ∈ ϖ |
| pvm.tex:177,178 `min(x)` | OK | x = ∅ branch first (Q-PVM-11 is a different issue) |
| pvm.tex:302…640 (24 `min(4,·)`, `min(12,·)`, `max(0,·)`) | OK | binary |
| pvm.tex:488–491 `max(n ∈ ℕ_65 : Σ… = 0)` | OK | n = 0 always qualifies |
| pvm.tex:725–728 | OK | binary |
| pvm.tex:1005 | OK | binary |
| pvm.tex:1104 `min(s)` when `s ≠ ∅` | UNSURE | s is a set; "s = ∅" compares a set with the none-value ∅, not with {} — glyph collision of ∅/{} (C3C4-7) |
| pvm_invocations.tex:412,413,455,456,470,496,677,678,702,703,771,772 | OK | binary; |∅| = 0 |
| pvm_invocations.tex:500,520 `min(n ∈ ℕ : n ∉ H)` | OK | complement of a finite set is nonempty |
| serialization.tex:75 | OK | binary |

### E8 division / modulo by a non-literal
| Site | Verdict | Reason |
|---|---|---|
| notation.tex:118 `i rem |s|` | DEFECT-def (Q-NOT-11) | |s| = 0 |
| erasure_coding.tex:9 `W_G rem 2d` | DEFECT (Q-EC-2) | d = 0 |
| erasure_coding.tex:70, work_packages:320 `W_G/(2R(v))`, `W_G/z` | OK for zero; non-integrality is C5/Q-WP-10 | R(v) ≥ 1 |
| work_packages:316 `⌈|b|/z⌉` | OK | z ≥ 2 |
| work_packages:334 `… mod n` (zero-pad) | OK | n ∈ ℕ_{1:} |
| pvm.tex:657–692 div/rem rows | OK | divisor = 0 branch first |
| pvm.tex:738 smod | OK | b = 0 branch |
| pvm_invocations.tex:196,264,877 | OK | constant divisors > 0 |
| reporting_assurance.tex:226 `mod |c|/3` | OK for zero (|c| = V); integrality is Q-REP-2 |
| safrole.tex:311 `2E/|γ_P'|` | OK | |γ_P'| = V |
| utilities.tex:8 `mod l` | OK | l ≥ 1 in that branch |
| pvm.tex:223,232,244, serialization.tex:39 | OK | powers of 2 |

### E9 implicit/unique definitions
| Site | Verdict | Reason |
|---|---|---|
| pvm.tex:812 (Y program-init) | OK | "if … cannot be satisfied with unique values, then the result is ∅" — total |
| pvm_invocations.tex:874 `E(c, E_4(l), E_8(…)) = μ_{o…+60}` | UNSURE | decoding a pattern from memory: any 60 octets decode uniquely (fixed widths), so OK once Nrange guard (910) holds; order is Q-HOST-6 |
| pvm_invocations.tex:601 | OK | same, guarded |

### E10 ρ projections (C3)
| Site | Verdict | Reason |
|---|---|---|
| judgments.tex:123 `(ρ[c]_r)_r` | DEFECT (known Q-DIS-2) | ρ[c] = ∅ for an idle core |
| judgments.tex:121,125 | OK | no projection |
| reporting_assurance.tex:174 | OK | is the guard |
| reporting_assurance.tex:182 `(ρ†[c]_r)_r` | OK | comprehension filters Σ a_f[c] > 2/3 V ≥ 1 ⇒ some a with bit set ⇒ ρ†[c] ≠ ∅ by 174 |
| reporting_assurance.tex:194–198 `p_r`, `p_t` | OK (lazy ∨) | `p = ∅` is the first disjunct; relies on short-circuit ∨ — state it |
| reporting_assurance.tex:324 | OK | compares to ∅ |
| reporting_assurance.tex:457,459 | OK | |
| reporting_assurance.tex:463 prose | OK | |
| auditing.tex:44 `(ρ[c]_r)_r` (twice) | DEFECT (known Q-AUD-3) | idle core; also uses prior ρ, not ρ† |

### E11 account/dictionary lookups followed by a projection (C3)
| Site | Verdict | Reason |
|---|---|---|
| accounts.tex:32,92 | OK | prose |
| accounts.tex:192 `d[u]_created` | OK | u ∈ K(d) conjunct first |
| accounts.tex:195,196 `d[s]_supervisor`, `d[s]_supervisorcreated` | DEFECT (known Q-ACM-2) | effective supervisor defined only for s ∈ K(d); callers (accumulation.tex:235, transfer p_s/p_d, upgrade, solicit, bless, eject) pass s possibly ∉ K(d) |
| accumulation.tex:235 `𝒮(d, s)` | DEFECT (Q-ACM-2) | s ranges over digests/f/transfer dests; may be missing |
| accumulation.tex:309,310,315 | UNSURE (known Q-ACM-7) | `d[s]_l[…] = []` with s ∈ K(d) conjunct only on 315 |
| judgments.tex:55 `k[j]_e` | OK | `j < |k|` conjunct first |
| pvm_invocations.tex:174 `Δ_ps(s)_c` | OK | `s ∉ K(…)` branch first (line 161) |
| pvm_invocations.tex:176,177 | OK | same guard |
| pvm_invocations.tex:499 `m[n]_handle` | OK | n ∈ K(m) |
| pvm_invocations.tex:539,541,554,556 | OK (lazy) | WHO branch precedes OOB/OK |
| pvm_invocations.tex:567,585 | OK | n ∈ K(m) case |
| pvm_invocations.tex:605 `Ψ(m[n]_code, …)` | OK (lazy) | WHO at 617 precedes use |
| pvm_invocations.tex:638 | OK | |
| pvm_invocations.tex:731–743 (write) | OK | d is the caller service, in K(d) by Ψ_A guard |
| pvm_invocations.tex:902–915 (new) | OK | s = caller |
| pvm_invocations.tex:936,937 (bless/designate supervisor) | OK (lazy) | `d ∉ K ∨ u ∉ K` WHO first |
| pvm_invocations.tex:962–964 (upgrade) | OK (lazy) | WHO first; HUH then applies 𝒮(d,d) with d ∈ K but supervisor may be missing → Q-ACM-2 |
| pvm_invocations.tex:1002–1005, 1020, 1021 (transfer) | OK (lazy) | WHO on source/dest precedes; p_s/p_d use 𝒮 → Q-ACM-2 |
| pvm_invocations.tex:1041,1046 (eject) | OK (lazy) | WHO first |
| pvm_invocations.tex:1095–1105 (solicit), 1127–1135 (forget) | OK (lazy) | WHO first; `d[d]_l[(h,z)] = [x,y]` compares ∅ with a pattern — false, fine |
| reporting_assurance.tex:331 `δ[d_s]_g` | DEFECT (known Q-REP-4) | |
| reporting_assurance.tex:442 `δ[d_s]_c` | DEFECT (known Q-REP-4) | |
| remaining E11 hits (accumulation.tex privilege/storage updates on the *own* service id) | OK | own id is in K(d) inside Ψ_A |

## 3. Findings

**C3C4-1 [possibly wrong, known Q-ACM-5]** accumulation.tex:188 `i = max(ℕ_{|r|+1} : Σ_{r_{…i}} gaslimit + Σ t_g + Σ f ≤ g)`.
The set is empty if Σ t_g + Σ f > g. Top level: t = [], f = χ_Z, g ≥ G_A·C + Σ χ_Z, so fine.
Recursive call: g* = g + Σ t*_g − Σ u*, t = t^Q ⌢ t*; non-emptiness needs Σ u* ≤ g − Σ t^Q_g, i.e. "each
service uses at most the gas it was given", which is true of Ψ but never stated as a lemma.
*Resolution:* state the invariant, or write `max({0} ∪ …)` with an explicit "0 if none".

**C3C4-2 [definitely wrong at genesis, known Q-BEE-1/Q-HIS-1]** beefy.tex:8 `last(β_H)`. Use β'_H (never empty).

**C3C4-3 [possibly wrong, convention, new as a site list; definition-level is Q-NOT-11]** Suffix/prefix/slice of
length n applied to shorter sequences: authorization.tex:26 (`←^O`), recent_history.tex:39 (`←^H`),
safrole.tex:341 (`→^E`), auditing.tex:67 (`_{…+10}` on |Q| = V/3). All are *intended* as "at most n",
i.e. clipping. *Resolution:* adopt "clip" in notation (Q-NOT-11) and mark the four sites "Type tightened".

**C3C4-4 [definitely wrong, known Q-DIS-2 / Q-AUD-3]** judgments.tex:123, auditing.tex:44 project `ρ[c]_r` for idle cores.
*Resolution:* add `ρ[c] ≠ ∅ ∧` (judgments) and `ρ†[c] ≠ ∅ ∧` (auditing, also ρ→ρ†).

**C3C4-5 [definitely wrong, known Q-ACM-2]** Effective supervisor 𝒮(d,s) (accounts.tex:190–197) used with s ∉ K(d) or
with d[s]_supervisor ∉ K(d): accumulation.tex:235, and inside upgrade/solicit/transfer/eject HUH tests.

**C3C4-6 [possibly wrong, new]** accumulation.tex:453–456 `ω'^↺[m − i]` with i up to E−1 > m: the index is negative.
notation.tex:118 defines `rem` but not for negative left operands (floor vs truncation). Intended: floor-mod
(result in ℕ_E). *Resolution:* "Corrected: `(m − i) mod E` with mod ∈ ℕ_E".

**C3C4-7 [possibly wrong, new]** pvm.tex:1104 (gas simulation `ready-to-start`) `none when s = ∅, min(s) otherwise`:
s is a set; ∅ in this paper is the *none* value (notation.tex:47) and the empty set is `{}`. As written, s = {}
falls through to `min({})`. *Resolution:* "Corrected: s = {}". Same glyph confusion should be swept (C-class for ∅ vs {}).

**C3C4-8 [possibly wrong, new]** pvm_invocations.tex:583 (pages) rejects `p + c ≥ 2^32/Z_P`; the range
`p…+c` stays inside memory iff `p + c ≤ 2^32/Z_P`. The final page cannot be touched. Either intended
(last page reserved) or an off-by-one; not a domain violation, but found by this sweep. Ask authors.

**C3C4-9 [possibly wrong, known Q-EC-2]** erasure_coding.tex:9 d = 0 makes `W_G rem 0` undefined. Use ℕ_{1…v/3+2}.

**C3C4-10 [possibly wrong, known Q-REP-4]** reporting_assurance.tex:331, 442 `δ[d_s]_g`, `δ[d_s]_c` with no
`d_s ∈ K(δ)` guard; 442's equality with ∅_c is false, so it acts as a guard, 331's `≥` on ∅ is undefined.

**C3C4-11 [possibly wrong, known Q-ACM-7]** accumulation.tex:309–315 request lookup on possibly-missing service.

**C3C4-12 [presentation, known Q-PVM-9]** pvm.tex:146 𝔏 is total only because deblob guarantees 0 ∈ ϖ; state it.

**C3C4-13 [presentation, new]** safrole.tex:239 F typed on ⟦K⟧ (any length) but uses k^↺; type tighten to ⟦K⟧_{1:} (or ⟦K⟧_V).

**C3C4-14 [presentation, known Q-HOST-6]** Lazy evaluation of `using`/`where` bindings and short-circuit ∨ (reporting_assurance.tex:195,
all accumulate host calls) is relied on ~25 times and never stated. State once in notation: "bindings are evaluated
only where used; case conditions are tested in order and ∨/∧ short-circuit".

Not defects: all 105 `\subrange` sites, all division-by-register PVM rows, all host-call memory reads (guarded).

Summary: ~300 sites; 14 findings; new: C3C4-6, -7, -8, -13 (and -3 as an explicit site list); the rest map to
Q-BEE-1, Q-HIS-1, Q-DIS-2, Q-AUD-3, Q-ACM-2, Q-ACM-5, Q-ACM-7, Q-REP-4, Q-EC-2, Q-PVM-9, Q-NOT-11, Q-MRK-5, Q-HOST-6.

## 4. Automated check spec (`partiality` check in scripts/check.ts)

Data needed in the encoded definitions:
1. Every operator node carries `partial: {requires: Predicate}`: `index(s,i)`: `i < len(s)`; `last(s)`, `cyclic(s,i)`:
   `len(s) > 0`; `slice/prefix/suffix(s,a,n)`: `a+n ≤ len(s)` (or flag `clip: true` if we adopt clipping);
   `div/rem/mod(a,b)`: `b ≠ 0` (+ `a ≥ 0` for rem unless floor-mod declared); `min/max(S)`: `S ≠ {}`;
   `field(x, f)`: `x ≠ ∅` when x's type is `Optional<T>` (lookup results are typed `Optional<V>`);
   function application `f(x)`: `x ∈ dom(f)` where `dom` is the declared domain (e.g. 𝒮 requires `s ∈ K(d)`).
2. Every use site of a partial node must have a `domain` annotation of one of three kinds:
   `guard` (pointer to the case condition / conjunct / comprehension filter that implies it, in the same
   definition, evaluated earlier in case order), `invariant` (pointer to an invariant node, e.g. "|ω| = E",
   "|κ| = V > 0", "0 ∈ ϖ after deblob"), or `type` (the argument's declared type implies it, e.g. ⟦T⟧_E with E>0,
   ℕ_{|r|+1}). Unannotated → check fails.
3. Types must distinguish `Optional<T>` from `T`, and fixed-length sequence types `⟦T⟧_n` from `⟦T⟧`, so the
   `type` discharge is mechanical: the checker verifies `cyclic(s)` on `⟦T⟧_n` with constant n > 0 automatically,
   `field(lookup(d,k))` only with a `guard` mentioning `k ∈ K(d)` or `lookup ≠ ∅`.
4. Lazy-binding rule: a `using` binding inherits the partiality requirements of its body; the check propagates
   them to each branch that references the binding and requires the guard to appear in an earlier branch condition.
5. Report: list of all partial uses with their discharge kind (so a reviewer can audit `invariant` discharges),
   and a hard failure for missing ones. The UI marks every partial operator with a "partial" badge and shows the
   discharge on hover; sites we corrected get "Corrected:" notes.
