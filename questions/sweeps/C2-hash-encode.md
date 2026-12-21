# Sweep C2: arguments of hash, codec, decode and signature functions

Paper: graypaper v0.8.0, `text/*.tex`. Class definition: 00-cross-cutting.md §C2.

## 1. Method and coverage

Functions in scope, from preamble.tex: `\blake`/`\fnblake` (𝓗, :183/:210), `\blakemany` (𝓗^#, :211),
`\keccak`/`\fnkeccak` (𝓗_K, :184/:212), `\encode`/`\fnencode` (ℰ, ℰ_n, :179/:206), `\decode`/`\fndecode`
(ℰ⁻¹, ℰ⁻¹_n, :180/:207), `\mmrencode` (ℰ_M, :208), `\seqfromhash` (𝒬_l, :223), signature/VRF sets
`\edsignature` V̄, `\bssignature` Ṽ, `\bsringproof` V°, `\blssignature` V^BLS (:400–403), signing functions
`\edsigndata`, `\blssigndata` (:410–411), context tokens `\X…` (:351–361), and `\concat` (⌢) / `\append` (⫺) where
they build a hashed or signed message.

Enumeration (grep over all `text/*.tex`, macro followed by `{` or `[`):

```
grep -noE '\\(blake|blakemany|keccak|fnkeccak|seqfromhash|edsignature|bssignature|bsringproof|blssignature|edsigndata|blssigndata)\{' text/*.tex
grep -noE '\\(encode|decode)\[[^]]*\]\{'   text/*.tex       # fixed-width ℰ_n / ℰ⁻¹_n
grep -noE '\\(encode|decode|fnencode|fndecode|mmrencode)\b' text/*.tex   # all codec uses
```

Counts (applications, excluding pure glossary mentions in definitions.tex/notation.tex):

| group | sites | inspected |
|---|---|---|
| 𝓗 / 𝓗^# / 𝓗_K applications | 41 | all, individually |
| signature / VRF / signing applications (incl. message construction) | 19 | all, individually |
| fixed-width ℰ_n | 128 | all; argument bound checked against declared type |
| fixed-width ℰ⁻¹_n | 36 | all; slice length checked |
| variable-length ℰ(·), ℰ⁻¹ (no subscript) | ~240 | classified only: ℰ is total on every term (serialization.tex:5–120), so a bare ℰ(x) cannot be a C2 defect; only whether its *result* feeds a blob consumer matters, which is covered by the rows above |

Convention question: grep of notation.tex and serialization.tex for any statement "𝓗(x) means 𝓗(ℰ(x))" or an
implicit-serialization rule: **none found**. notation.tex:147 states only octet ↔ ℕ_{<256} coercion
("we may implicitly coerce between octet form and natural number form"); notation.tex:157 types 𝓗 on 𝔹.
So every 𝓗(non-blob) is, as written, a type error.

## 2. Sites checked

### 2a. Hash applications

| file:line | expression | arg type | verdict |
|---|---|---|---|
| accounts:85 | 𝓗(𝐩) | 𝔹 | OK |
| accounts:99 | 𝓗(𝐝) | 𝔹 | OK |
| accumulation:309,310,315 | 𝓗(𝐢) | 𝔹 | OK |
| auditing:82 | 𝓗(H) | header record | DEFECT C2-1 |
| auditing:83 | 𝓗(𝐰) | work-report | DEFECT C2-2 |
| auditing:105 | 𝓗(𝐰) ⫺ n | report; n ∈ ℕ | DEFECT C2-2, C2-5 |
| auditing:139 | 𝓗(𝐰) | work-report | DEFECT C2-2 |
| guaranteeing:25 | 𝓗(ℰ(𝐫)) | 𝔹 | OK (reference form) |
| header:15 | 𝓗(ℰ(P(H))) | 𝔹 | OK (reference form) |
| header:28 | 𝓗(ℰ(𝓗^#(𝐚))) | 𝔹 | OK |
| header:37 | 𝓗(𝐝) preimage data | 𝔹 | OK |
| header:42 | 𝓗(g_r) | work-report | DEFECT C2-2 |
| judgments:123 | 𝓗((ρ[c]_g)_r)… | work-report | DEFECT C2-2 |
| merklization:15 | 𝓗(h) | 𝔹 | OK |
| merklization:156 | 𝓗(v) | 𝔹 | OK |
| merklization:166,167 | 𝓗(bits⁻¹(…)) | 𝔹 (bitstring of length 512 → 64 octets) | OK |
| merklization:321 | 𝓗_K($peak ⌢ … ⌢ h) | 𝔹 | OK |
| recent_history:32 | 𝓜_B(𝐬, 𝓗_K), 𝓐(…, 𝓗_K) | 𝐬 ⊂ 𝔹 | OK |
| recent_history:40 | 𝓗(H) | header record | DEFECT C2-1 |
| reporting_assurance:167 | 𝓗(ℰ(H_P, a_f)) | 𝔹 | OK |
| reporting_assurance:294 | 𝓗(g_r) | work-report | DEFECT C2-2 |
| reporting_assurance:387,388 | 𝓗(h), h ∈ ancestors 𝐀 | header record | DEFECT C2-1 |
| pvm_invocations:82 | 𝓗(p) | work-package | DEFECT C2-3 (= Q-INV-8) |
| pvm_invocations:111 | 𝓗(𝐱) | 𝔹 | OK |
| pvm_invocations:196 | ℰ⁻¹_4(𝓗(ℰ(…))) | 𝔹_32 into ℰ⁻¹_4 | DEFECT C2-4 (= Q-INV-4) |
| pvm_invocations:1186 | 𝓗(𝐢) | 𝔹 | OK |
| safrole:190 | 𝓗(η_0 ⌢ Y(H_V)) | 𝔹 | OK |
| safrole:239 | ℰ⁻¹_4(𝓗(r ⌢ ℰ_4(i))_{…4}) | 𝔹_4 | OK |
| utilities:19 | ℰ⁻¹_4(𝓗(h ⌢ ℰ_4(⌊i/8⌋))_{4i mod 32…+4}) | 𝔹_4 | OK |
| work_packages_and_reports:151 | 𝓗(payload) | 𝔹 | OK |
| work_packages_and_reports:166 | 𝓗(p_u ⌢ p_f) | 𝔹 | OK |
| work_packages_and_reports:229,244,286 | 𝓗(𝐩) | work-package | DEFECT C2-3 |
| work_packages_and_reports:255 | 𝓗(𝐝) | 𝔹 | OK |
| work_packages_and_reports:319 | 𝓗^#(𝒞(…)) | ⟦𝔹⟧ | OK |

### 2b. Signature / VRF message and context construction

| file:line | context ⌢ message | verdict |
|---|---|---|
| auditing:55 | Ṽ(X_U ⌢ Y(H_V), []) | OK |
| auditing:82 | V̄(X_I ⫺ n ⌢ 𝐱_n ⌢ 𝓗(H)) | DEFECT C2-1, C2-5 |
| auditing:83 | 𝐱_n = ℰ({ℰ_2(w_c) ⌢ 𝓗(𝐰)}) | DEFECT C2-2; also C2-7 (set ordering) |
| auditing:105 | Ṽ(X_U ⌢ Y(H_V) ⌢ 𝓗(𝐰) ⫺ n, []) | DEFECT C2-2, C2-5 |
| auditing:106 | ℰ⁻¹_2(Y(s_n)_{0…2}) | OK |
| auditing:136–139 | 𝒮̄(X_{e_n(w)} ⌢ 𝓗(𝐰)) | DEFECT C2-2 |
| beefy:8 | 𝒮^BLS(X_B ⌢ last(β)_b) | OK |
| judgments:55 | V̄(X_v ⌢ r) | OK (r ∈ ℍ) — consistency depends on C2-2 |
| judgments:67 | V̄(X_G ⌢ r) | OK as typed; must equal guarantor message, see C2-2 (= Q-DIS-9) |
| judgments:72 | V̄(X_v ⌢ r) | OK as typed |
| reporting_assurance:167 | V̄(X_A ⌢ 𝓗(ℰ(H_P, a_f))) | OK |
| reporting_assurance:294 | V̄(X_G ⌢ 𝓗(g_r)) | DEFECT C2-2 |
| guaranteeing:25 | X_G ⌢ 𝓗(ℰ(𝐫)) | OK |
| safrole:164 | Ṽ(X_T ⌢ η'_3 ⫺ i_e, ℰ_U(H)) | UNSURE C2-6 |
| safrole:170 | Ṽ(X_F ⌢ η'_3, ℰ_U(H)) | OK |
| safrole:174 | Ṽ(X_E ⌢ Y(H_S), []) | OK |
| safrole:309 | V°(X_T ⌢ η'_2 ⫺ x_e, []) | UNSURE C2-6 |
| bandersnatch:8,9,16,17 | definitions, c, m ∈ 𝔹 | OK |

### 2c. Fixed-width ℰ_n / ℰ⁻¹_n

| file:line(s) | argument | bound source | verdict |
|---|---|---|---|
| auditing:83 | ℰ_2(w_c) | ℕ_C, C = 341 | OK |
| header:37, serialization:151 | ℰ_4(service id) | ℕ_S = ℕ_{2^32} | OK |
| header:42, serialization:190,250 | ℰ_4(timeslot) | ℕ_T = ℕ_{2^32} | OK |
| merklization:14,15,26,54,59,60,63,73,93,98 | ℰ_4 of service ids / timeslots | ℕ_S, ℕ_T | OK |
| merklization:63 | ℰ_8(gas) | ℕ_G = ℕ_{2^64} | OK |
| merklization:99 | ℰ_8(a_b, a_f, a_g, a_m, **a_o**, a_f) | a_o ∈ ℕ (dependent, accounts:147) | UNSURE C2-8 |
| merklization:108 | ℰ_4(**a_i**, a_r, a_a, a_p) | a_i ∈ ℕ (accounts:145) | UNSURE C2-8 |
| merklization:115,117 | ℰ_4(2^32−1), ℰ_4(2^32−2) | constants | OK |
| merklization:119 | ℰ_4(l), l preimage length | ℕ_L = ℕ_{2^32} (accounts:16) | OK |
| merklization:120 | ℰ_4(x), x timeslot | ℕ_T | OK |
| merklization:155 | ℰ_1(|v|), |v| ≤ 32 | case guard | OK |
| pvm:54 | ℰ_1(z), ℰ_z(𝐣) | program blob: z ∈ ℕ_{<256} by typing of blob layout | OK |
| pvm:303–614 (25 ℰ⁻¹ sites) | ℰ⁻¹_{l_X}, ℰ⁻¹_{l_Y}, ℰ⁻¹_{2,4,8}(slice of length l) | slices are written with matching length | OK |
| pvm:351–353, 402–404, 428–430, 495, 521–523 | ℰ_n(x mod 2^{8n}), ℰ_8(register) | registers ∈ ℕ_{2^64} | OK |
| pvm_invocations:42 | ℰ_2(c) | core index | OK |
| pvm_invocations:196 | ℰ⁻¹_4 on 𝔹_32 | — | DEFECT C2-4 |
| pvm_invocations:362–390 | ℰ_n(constants) | numeric constants all fit (checked: max W_C, B_S, etc.) | OK |
| pvm_invocations:405 | ℰ_2(w_e, |w_𝐢|, |w_𝐱|) | w_e ∈ ℕ (work_packages:82), |·| ∈ ℕ | UNSURE C2-9 (= Q-SER-5) |
| pvm_invocations:405 | ℰ_4(|w_𝐲|), ℰ_4(service), ℰ_8(gas) | ℕ / ℕ_S / ℕ_G | OK (length bounded by W_B via package size) |
| pvm_invocations:601–606 | ℰ_8(g_R), ℰ_8(𝐰), registers | ℕ_G, ℕ_{2^64} | OK |
| pvm_invocations:762–767 | info: ℰ_8(… a_o …), ℰ_4(a_i) | as merklization:99/108 | UNSURE C2-8 |
| pvm_invocations:792 | ℰ⁻¹_4(μ_{a+4c…4}) | slice length 4 | OK |
| pvm_invocations:795, 874 | ℰ_4(s), ℰ_8(g), ℰ_4(l) | ℕ_S, ℕ_G, ℕ_L | OK |
| recent_history:30 | ℰ_4(s) | ℕ_S | OK |
| safrole:239, utilities:19 | ℰ_4(i), ℰ_4(⌊i/8⌋) | i < E / l small | OK |
| serialization:39,40,111,118–120 | definitions of ℰ_l | — | OK (definition; domain ℕ_{2^{8l}}) |
| serialization:144, 284 | ℰ_1(entry index) | ℕ_N (ticket entries) | OK if N ≤ 256; see Q-SER-5 |
| serialization:160,169,193,255 | ℰ_2(validator index) | ℕ_V, V = 1023 | OK |
| serialization:167 | ℰ_4(epoch index) | ℕ_T | OK |
| serialization:204,208 | ℰ_4(anchor times) | ℕ_T | OK |
| serialization:215,217,219 | ℰ_4(bundle len), ℰ_2(erasure shards), ℰ_2(segment count) | ℕ_L / ℕ / ℕ | UNSURE C2-9 (= Q-SER-5) |
| serialization:223,226,259,268,270,271,289–294 | service ids, gas, balance | ℕ_S, ℕ_G, ℕ_B | OK |
| serialization:272 | ℰ_2(w_e) | ℕ | UNSURE C2-9 (= Q-SER-5) |
| serialization:276, 323, 324 | ℰ_4(i)/ℰ_2(i), ℰ_2(i+2^15) | import index ℕ vs ℕ_{2^15} | UNSURE C2-9 (= Q-SER-5) |

## 3. Findings

**C2-1 — Header hash: three spellings.** *definitely wrong (inconsistent)*. Known: Q-HDR-2 (extends it).
- header.tex:15 `H_P ≡ \blake{\encode{\getparent{\header}}}` → 𝓗(ℰ(H)).
- recent_history.tex:40 `\blake{\theheader}`; auditing.tex:82 `\blake{\H}`; reporting_assurance.tex:387–388
  `\blake{h} = x_l`, `h'_P = \blake{h}` (h a header from 𝐀) → 𝓗(H).
- Why: 𝓗 is on 𝔹; and :388 equates H'_P (defined as 𝓗(ℰ(·))) with 𝓗(h), so the reading must be the same.
- Resolution: "Corrected: 𝓗(ℰ(H))" at all four sites; better, introduce one named derived function
  headerHash(H) ≡ 𝓗(ℰ(H)) ("Name ours") and reference it everywhere.

**C2-2 — Work-report hash: 𝓗(ℰ(𝐫)) once, 𝓗(𝐫) seven times.** *definitely wrong (inconsistent)*.
Known: Q-HDR-2, Q-DIS-9 (extends to auditing).
- guaranteeing.tex:25 `\blake{\encode{\mathbf{r}}}`; header.tex:42, judgments.tex:123, reporting_assurance.tex:294,
  auditing.tex:83, :105, :139 use `\blake{\g¬workreport}` / `\blake{\wrX}`.
- Why: the judgment target r (judgments:55,67,72), the ρ† removal test (judgments:123), the guarantee signature
  (reporting:294 vs guaranteeing:25) and audit announcements must all agree on one value; culprit verification
  (judgments:67) re-checks the guarantor's signature, so a mismatch makes culprits unprovable.
- Resolution: "Corrected:" to 𝓗(ℰ(𝐫)) and a named reportHash ("Name ours").

**C2-3 — Work-package hash 𝓗(𝐩), 𝐩 ∈ ℙ.** *possibly wrong (presentation; no 𝓗(ℰ(𝐩)) site exists to contradict)*.
Known: Q-INV-8 (adds work_packages:244, :286).
- pvm_invocations:82, work_packages_and_reports:229, :244, :286.
- Resolution: "Corrected: 𝓗(ℰ(𝐩))", named packageHash. Ask the authors: is the intended preimage ℰ(𝐩) or the
  bundle? (work_packages:286 passes 𝓗(𝐩) as the availability spec's package hash, which other validators must
  recompute from the bundle; the bundle's first component should then be ℰ(𝐩) — check in Q-review.)

**C2-4 — ℰ⁻¹_4 of a 32-octet hash.** *definitely wrong (domain)*. Known: Q-INV-4.
- pvm_invocations:196 `\decode[4]{\blake{\encode{…}}}`. Siblings safrole:239 and utilities:19 slice `_{…4}`.
- Resolution: "Corrected: ℰ⁻¹_4(𝓗(ℰ(…))_{…4})".

**C2-5 — Tranche number appended to a blob.** *definitely wrong (type)*. Known: Q-AUD-4.
- auditing:82 `\Xannounce \append n \concat …`, auditing:105 `\blake{\wrX}\append n`.
- n ∈ ℕ unbounded; ⫺ appends one element; ℕ→octet coercion only for n < 256 (notation:147).
- Resolution: "Corrected: ⌢ ℰ_1(n)" (or ℰ_4 — ask), plus a bound on n.

**C2-6 — Ticket entry index appended to a blob.** *possibly wrong*. **new** (same pattern as C2-5).
- safrole:164 `\Xticket \concat \entropy'_3 \append i_\st¬entryindex`, safrole:309 `… \append \xt¬entryindex`.
- Entry index ∈ ℕ_N with N small (ticket entries constant), so the octet coercion of notation:147 applies and the
  value is well-defined; but the paper's serialization of the same field uses ℰ_1 (serialization:144, 284). Fine
  only while N ≤ 256.
- Resolution: keep, mark "Type tightened: entry index as octet (N ≤ 256)" or write ⌢ ℰ_1(i). Low priority.

**C2-7 — ℰ of a set in the announcement.** *possibly wrong*. Related to Q-SER-6 (set/dictionary ordering), **new
site**.
- auditing:83 `\encode{\set{…}}`: a set of blobs; ℰ's ordering of set elements is unspecified (Q-SER-6), so the
  signed message is not unique.
- Resolution: same as Q-SER-6 (order by octet value), or encode the ordered sequence over a_n.

**C2-8 — Unbounded dependent fields in ℰ_4/ℰ_8.** *possibly wrong*. **new** (Q-SER-5 lists other fields).
- a_i (accounts:145, ℕ) encoded ℰ_4 at merklization:108 and pvm_invocations:765; a_o (accounts:147, ℕ) encoded
  ℰ_8 at merklization:99 and pvm_invocations:763.
- Bounded in practice by the threshold-balance rule (a_t ≤ a_b ∈ ℕ_{2^64}), but gratis storage a_f can offset the
  threshold, so no stated bound follows.
- Resolution: "Type tightened: a_i ∈ ℕ_{2^32}, a_o ∈ ℕ_{2^64}" with a pointer, or ask authors which constraint
  bounds them.

**C2-9 — ℰ_n on ℕ-typed work-item/availability fields.** *possibly wrong*. Known: Q-SER-5; adds
pvm_invocations:405 (ℰ_2 of w_e, |w_𝐢|, |w_𝐱| in the fetch encoding), same bounds as Q-SER-5 (W_X, W_M constants).

Not a defect, recorded for completeness: no site applies a signature function to a non-blob message; all context
tokens X_* are blobs (𝔹_$) and are prefixed with ⌢; judgments X_v with v ∈ {⊤,⊥} selects X_⊤/X_⊥ (preamble:359–361).

Summary: 9 findings; definitely wrong 4 (C2-1, C2-2, C2-4, C2-5); possibly wrong 5. New: C2-6, C2-7, C2-8, plus new
sites for C2-1 (reporting:387–388), C2-2 (auditing:83/105/139, reporting:294), C2-3 (work_packages:244/286),
C2-9 (pvm_invocations:405).

## 4. Automated check spec (`check:hash-codec-args`)

Data needed from encoded definitions: every expression node carries a type; types distinguish 𝔹, 𝔹_n, ℍ (= 𝔹_32),
ℕ_{k} (bounded naturals with k), ℕ (unbounded), records, sequences, sets. Function nodes for 𝓗, 𝓗_K, 𝓗^#, ℰ, ℰ_n,
ℰ⁻¹, ℰ⁻¹_n, V̄/Ṽ/V°/V^BLS, 𝒮̄/𝒮^BLS, ⌢, ⫺ are tagged with their parameter types.

Rules:
1. **Blob consumers**: the argument of 𝓗, 𝓗_K, each element of 𝓗^#, the context and message arguments of every
   signature/VRF set or signing function must have type ⊆ 𝔹. A record/sequence/number argument fails; the fix is
   always an explicit ℰ node (no implicit-encoding convention exists in the paper).
2. **ℰ_n domain**: each argument of ℰ_n (tuple arguments elementwise) must have a type bound ℕ_k with
   k ≤ 2^{8n}, or be syntactically `x mod 2^{8n}`, or be a constant ≤ 2^{8n}−1, or carry an explicit
   `guard` annotation pointing to a constraint (marked "Type tightened:"). Unbounded ℕ fails.
3. **ℰ⁻¹_n domain**: argument type must be 𝔹_n (statically: a slice node `_{a…+n}` / `_{…n}`, or an expression
   typed 𝔹_n). ℍ = 𝔹_32 into ℰ⁻¹_4 fails.
4. **⫺ onto blobs**: if the left operand is ⊆ 𝔹, the right operand must be an octet or ℕ_k with k ≤ 256;
   otherwise fail (require ⌢ ℰ_n).
5. **Canonical derived hashes**: header hash, work-report hash, work-package hash are named definitions
   (headerHash, reportHash, packageHash); the check fails on any 𝓗 node whose argument type is Header,
   WorkReport or WorkPackage (or ℰ thereof) that is not the body of the named definition. This enforces
   that every site uses the same computation.
6. **ℰ of sets/dictionaries** in a message that is hashed or signed requires an ordering annotation (C2-7/Q-SER-6).
