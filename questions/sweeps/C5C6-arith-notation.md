# Sweep C5 (arithmetic leaving its type) and C6 (notation undefined / misused)

Paper: graypaper v0.8.0, `text/*.tex` + `preamble.tex`. Narrative-only files (abstract, intro, overview, previous_work, discussion, conclusion, ack) were excluded from C5 after confirming they contain no normative equations.

## 1. Method and coverage

**C5 enumeration.** One regex over the normative files:
`\frac|\nicefrac|\div|\bmod|\rem|\mod|\pmod|\floor|\ceil|\lfloor|\lceil|<ident> / <ident>`,
comment lines and URLs dropped → **160 candidate lines** (table in §2; a few are prose "a/b" lines and are marked OK/N/A).
In addition: every `- ` on ℕ inside those lines and in `pvm_invocations.tex` memory/sbrk formulas was inspected; all derived constants in `definitions.tex` (`\item[$\C... = ...$]` with an expression) were recomputed:
W_F = 4104 + 32·⌈log2 3072⌉ = 4488 ✓; W_B = 3072·4488 + 4096 + 64 + 64 = 13,791,360 ✓;
bundle = W_B + 214 + 32·8 + 62·16 + 35·3072 + 36·128 = 13,904,950 ✓; 𝒟(1023) = 342 → W_G/(2·342) = 6 ✓; 341·3 = 1023 ✓;
sbrk page bounds a, b are integers (all terms multiples of 2^12) ✓; 2^32/Z_P = 2^20 ✓.

**C6 enumeration.** List of 70 operator/notation macros and glyph patterns (from `preamble.tex` lines 85–425 and the patterns in the brief); for each: total uses in `text/*.tex` and uses in `notation.tex`, then for every pattern with zero hits in notation.tex, located its definition elsewhere (grep for `newcommand` + defining prose). Patterns with 0 uses anywhere (`\leftarrow`, `\uparrow`, `\updownarrow`, `\overset`, `\llbracket`, `\minus`) are recorded as not used. Also checked every `X \in \set/\sequence/...` at equation start (19 sites) for the Q-REP-1 "∈ for ≡" pattern.

| pattern | uses | defined where | verdict |
|---|---|---|---|
| `\Nmax` ℕ_n | 57 | notation:53 | OK |
| `\Nbits` ℕ_{2^n} | 35 | notation:57 | OK |
| `\Nclamp` ℕ_{a…b} | 3 (safrole:101, pvm_inv:341, wp:332 open-ended `ℕ_{1…}`) | nowhere | DEFECT C6-1 (Q-SAF-1) |
| `\Nrange` ℕ_{a…+b} | 33 | notation:55 (offset/len form) | OK |
| `\interval` _{a…b} | 17 | notation:55 (ℤ), notation:116 (seq ranges) | OK |
| `\subrange`, `\sub`, `\subb` | 108/95/138 | notation:116 | OK |
| `\cyclic` | 8 | notation:118 | OK |
| `\transpose`, `{}^T`, `{}^T_m` | 2 + 6 | notation:136, erasure_coding:33–36 (incl. `_m` and empty case) | OK — Q-WP-9's "`{}^T_v` undefined" is now answered by erasure_coding.tex:36 |
| `\concat`, `\concatall` | 69/6 | notation | OK |
| `\exc` "except" | 20 | nowhere | DEFECT C6-5 |
| `\setminus`, `\seqminusl` | 13 | notation:138 + std | OK |
| `\cup` on dictionaries | 71 | notation (dict union) | OK |
| `\rem` (%) | 3 | notation:59 | OK |
| `\bmod` (mod) | 98 | nowhere | DEFECT C6-2 |
| `\div`, `\remainder` | 21/3 | notation:59 (as quotient-R-remainder) | DEFECT C6-3 (use contradicts) |
| `\floor`, `\ceil`, `\ffrac` | 28/19/19 | standard; `\ffrac` = ⌊a/b⌋ (preamble:148) | OK (standard) |
| `\fold`, `\kv`, `\dict`, `\keys`, `\values` | | notation | OK |
| `\maybe` ¿x | 5 | serialization:61 | OK |
| `\optional`, `\none`, `\error` | | notation:47 / std | OK |
| `\sq`, `\seq`, `\sequence`, `\sequence[:n]` | | notation:114 | OK |
| `\set`/`\build`, `\orderedin`, `\sqorderby` | | notation:121–127 | OK |
| `\len` |x| | 163 | notation:38 (cardinality/length only) | DEFECT C6-4 (used as abs. value) |
| `\when`, `\otherwhen`, `\mapsto`, `\where`, `\using` | | prose macros | OK |
| `\zeropad` | 4 | wp:331 | OK (but domain uses `\Nclamp{1}{}`, see C6-1) |
| `\rtz`, `\smod`, `\signed/\unsigned/\sext`, `\bitsfunc/\revbitsfunc` | | pvm.tex | OK (Q-PVM-17 for rtz typing) |
| `sgn` | 1 (pvm:738) | nowhere (standard) | OK (point to standard) |
| `bits`, `bits^{-1}` | 2 | notation:141, merklization | known Q-NOT-16 |
| `\zerohash`, `[0]_32` | 11 | notation:157 by undefined `[x]_n` | known Q-NOT-13 |
| `\in` used for `\equiv` | 19 candidates | — | only reporting_assurance:117 (known Q-REP-1); the other 18 are type declarations of state/extrinsic components, OK |

## 2. C5 site table (all 160 candidates)

| # | site | verdict |
|---|---|---|
| 1 | accounts.tex:70 | N/A (prose slash) |
| 2 | accumulation.tex:33 | N/A (prose slash) |
| 3 | accumulation.tex:89 | OK |
| 4 | accumulation.tex:186 | N/A (prose slash) |
| 5 | accumulation.tex:302 | N/A (prose slash) |
| 6 | auditing.tex:41 | DEFECT C5-1 |
| 7 | auditing.tex:48 | DEFECT C5-1 |
| 8 | auditing.tex:106 | OK |
| 9 | best_chain.tex:35 | OK |
| 10 | definitions.tex:157 | N/A (prose slash) |
| 11 | definitions.tex:290 | OK |
| 12 | erasure_coding.tex:9 | UNSURE C5-2 |
| 13 | erasure_coding.tex:12 | OK |
| 14 | erasure_coding.tex:70 | UNSURE C5-3 |
| 15 | erasure_coding.tex:81 | OK |
| 16 | erasure_coding.tex:84 | OK |
| 17 | erasure_coding.tex:135 | OK |
| 18 | judgments.tex:53 | OK |
| 19 | judgments.tex:104 | OK |
| 20 | judgments.tex:106 | OK |
| 21 | merklization.tex:188 | OK |
| 22 | merklization.tex:205 | OK |
| 23 | merklization.tex:206 | OK |
| 24 | merklization.tex:209 | OK |
| 25 | merklization.tex:210 | OK |
| 26 | merklization.tex:248 | OK |
| 27 | merklization.tex:266 | OK |
| 28 | notation.tex:55 | OK |
| 29 | notation.tex:59 | DEFECT C6-2/C6-3 |
| 30 | notation.tex:118 | OK |
| 31 | pvm.tex:177 | OK |
| 32 | pvm.tex:178 | OK |
| 33 | pvm.tex:180 | OK |
| 34 | pvm.tex:206 | OK |
| 35 | pvm.tex:218 | OK |
| 36 | pvm.tex:223 | OK |
| 37 | pvm.tex:232 | OK |
| 38 | pvm.tex:271 | OK |
| 39 | pvm.tex:272 | OK |
| 40 | pvm.tex:319 | OK |
| 41 | pvm.tex:337 | OK |
| 42 | pvm.tex:350 | OK |
| 43 | pvm.tex:351 | OK |
| 44 | pvm.tex:352 | OK |
| 45 | pvm.tex:378 | OK |
| 46 | pvm.tex:392 | OK |
| 47 | pvm.tex:401 | OK |
| 48 | pvm.tex:402 | OK |
| 49 | pvm.tex:403 | OK |
| 50 | pvm.tex:411 | OK |
| 51 | pvm.tex:414 | OK |
| 52 | pvm.tex:427 | OK |
| 53 | pvm.tex:428 | OK |
| 54 | pvm.tex:429 | OK |
| 55 | pvm.tex:437 | OK |
| 56 | pvm.tex:440 | OK |
| 57 | pvm.tex:470 | OK |
| 58 | pvm.tex:487 | OK |
| 59 | pvm.tex:489 | OK |
| 60 | pvm.tex:491 | OK |
| 61 | pvm.tex:492 | OK |
| 62 | pvm.tex:493 | OK |
| 63 | pvm.tex:494 | OK |
| 64 | pvm.tex:503 | OK |
| 65 | pvm.tex:520 | OK |
| 66 | pvm.tex:521 | OK |
| 67 | pvm.tex:522 | OK |
| 68 | pvm.tex:531 | OK |
| 69 | pvm.tex:535 | OK |
| 70 | pvm.tex:538 | OK |
| 71 | pvm.tex:539 | OK (div used as rational; see C6-3) |
| 72 | pvm.tex:540 | OK |
| 73 | pvm.tex:541 | UNSURE C5-5 |
| 74 | pvm.tex:544 | OK |
| 75 | pvm.tex:545 | OK |
| 76 | pvm.tex:546 | OK |
| 77 | pvm.tex:555 | OK |
| 78 | pvm.tex:556 | OK |
| 79 | pvm.tex:558 | OK |
| 80 | pvm.tex:559 | OK |
| 81 | pvm.tex:560 | OK |
| 82 | pvm.tex:561 | OK |
| 83 | pvm.tex:562 | OK |
| 84 | pvm.tex:563 | OK |
| 85 | pvm.tex:564 | OK |
| 86 | pvm.tex:565 | OK |
| 87 | pvm.tex:566 | OK |
| 88 | pvm.tex:567 | DEFECT C5-6 |
| 89 | pvm.tex:568 | DEFECT C5-6 |
| 90 | pvm.tex:575 | OK |
| 91 | pvm.tex:605 | OK |
| 92 | pvm.tex:611 | OK |
| 93 | pvm.tex:625 | OK |
| 94 | pvm.tex:634 | OK |
| 95 | pvm.tex:640 | OK |
| 96 | pvm.tex:652 | OK |
| 97 | pvm.tex:653 | OK |
| 98 | pvm.tex:654 | OK |
| 99 | pvm.tex:656 | OK |
| 100 | pvm.tex:657 | OK |
| 101 | pvm.tex:662 | DEFECT C5-4 |
| 102 | pvm.tex:663 | OK |
| 103 | pvm.tex:666 | OK |
| 104 | pvm.tex:667 | OK |
| 105 | pvm.tex:672 | OK |
| 106 | pvm.tex:674 | OK |
| 107 | pvm.tex:675 | OK |
| 108 | pvm.tex:676 | OK |
| 109 | pvm.tex:678 | OK |
| 110 | pvm.tex:679 | OK |
| 111 | pvm.tex:680 | OK |
| 112 | pvm.tex:683 | OK |
| 113 | pvm.tex:688 | DEFECT C5-4 |
| 114 | pvm.tex:692 | OK |
| 115 | pvm.tex:698 | OK |
| 116 | pvm.tex:699 | OK |
| 117 | pvm.tex:700 | OK |
| 118 | pvm.tex:705 | OK |
| 119 | pvm.tex:706 | OK |
| 120 | pvm.tex:707 | OK |
| 121 | pvm.tex:718 | OK |
| 122 | pvm.tex:719 | DEFECT C5-6 |
| 123 | pvm.tex:720 | OK |
| 124 | pvm.tex:721 | DEFECT C5-6 |
| 125 | pvm.tex:738 | DEFECT C6-4 |
| 126 | pvm.tex:748 | DEFECT C5-4 |
| 127 | pvm.tex:749 | OK |
| 128 | pvm.tex:808 | OK |
| 129 | pvm.tex:814 | OK |
| 130 | pvm_invocations.tex:10 | OK |
| 131 | pvm_invocations.tex:196 | OK |
| 132 | pvm_invocations.tex:264 | OK |
| 133 | pvm_invocations.tex:293 | OK |
| 134 | pvm_invocations.tex:337 | OK |
| 135 | pvm_invocations.tex:339 | UNSURE C5-7 |
| 136 | pvm_invocations.tex:583 | OK |
| 137 | pvm_invocations.tex:877 | OK |
| 138 | reporting_assurance.tex:215 | OK |
| 139 | reporting_assurance.tex:226 | DEFECT C5-1 |
| 140 | reporting_assurance.tex:229 | OK |
| 141 | reporting_assurance.tex:293 | DEFECT C5-1 |
| 142 | reporting_assurance.tex:295 | OK |
| 143 | reporting_assurance.tex:463 | DEFECT C5-1 |
| 144 | safrole.tex:4 | OK |
| 145 | safrole.tex:33 | OK |
| 146 | safrole.tex:34 | OK |
| 147 | safrole.tex:311 | OK |
| 148 | serialization.tex:39 | OK |
| 149 | serialization.tex:111 | OK |
| 150 | statistics.tex:146 | OK |
| 151 | utilities.tex:8 | OK |
| 152 | utilities.tex:19 | OK |
| 153 | utilities.tex:20 | OK |
| 154 | work_packages_and_reports.tex:107 | OK |
| 155 | work_packages_and_reports.tex:116 | OK |
| 156 | work_packages_and_reports.tex:188 | OK |
| 157 | work_packages_and_reports.tex:319 | OK |
| 158 | work_packages_and_reports.tex:320 | UNSURE C5-3 |
| 159 | work_packages_and_reports.tex:324 | OK |
| 160 | work_packages_and_reports.tex:334 | OK (|x| for bold x, typo-level) |

## 3. Findings

**C5-1** (definitely wrong in general, right for V=1023) — `\frac{\len{\activeset}}{3}` as a sequence length / modulus / bound: auditing:41, :48; reporting_assurance:226 (`(x+n) \bmod \frac{|c|}{3}`), :293, :463. 𝕍 = {3c} (safrole:101) so |κ|/3 *is* an integer whenever |κ| ∈ 𝕍 — so the only real issue is that the paper never states it. Known: **Q-REP-2**. Resolution: note "|κ| ∈ 𝕍 ⇒ 3 divides it"; app check: division needs a divisibility proof link.

**C5-2** (possibly wrong) — erasure_coding:9 `d \in \Nmax{\nicefrac{v}{3} + 2}`: v ∈ 𝕍 makes v/3 integral, OK; but also `\Csegmentsize \rem 2d` requires d ≥ 1, and d = 0 is in ℕ_{v/3+2} (4104 % 0 undefined). The max is still well-defined only if one treats 0 as excluded. **new**. Resolution: range ℕ_{1…v/3+2}.

**C5-3** (possibly wrong) — erasure_coding:70 and wp:320 `W_G/(2𝒟(v))`. Text claims "the definition of 𝒟 ensures this" — true by construction (2d | 4104). Known **Q-WP-10**; verdict: actually OK, the definition guarantees divisibility; recommend closing Q-WP-10 with that argument.

**C5-4** (definitely wrong, mild) — `rtz` typed ℤ→ℤ (pvm:745) but applied to a÷b ∈ ℚ (pvm:662, :688). Known **Q-PVM-17**.

**C5-5** (possibly wrong) — pvm:541 neg_add_imm_32 `(ν_X + 2^32 − φ_B) \bmod 2^32`: φ_B ∈ ℕ_{2^64}, so the intermediate can be negative, and `\bmod` on negative left operand is never defined (C6-2). Compare sub_32 (pvm:653) which reduces φ_B first. **new**. Resolution: reduce φ_B mod 2^32 as in sub_32 (result identical under Euclidean mod) and define mod as Euclidean.

**C5-6** (definitely wrong as typed) — 32-bit rotates feed ℬ_4 64-bit values (pvm:567, 568, 719, 721). Known **Q-PVM-6**.

**C5-7** (possibly wrong) — pvm_invocations:339 sbrk bound `b = (2^32 − 3Z_Z − Z_I − ⌈s⌉_Q)/Z_P` may be negative for a large stack s; ℕ subtraction never guarded here (it is only guarded at program init, pvm.tex:808ff). **new**. Resolution: state b ∈ ℕ follows from the init check, or clamp.

**C5-8** (possibly wrong) — balance credits can overflow ℕ_B. Known **Q-INV-11** (not re-derived; no arithmetic candidate line, outside the regex).

**C6-1** (definitely wrong: undefined) — `\Nclamp` ℕ_{a…b} undefined, inclusivity unknown; third use `ℕ_{1…}` (wp:332) open-ended. Known **Q-SAF-1** (add wp:332 and pvm_inv:341 sites).

**C6-2** (definitely wrong: undefined) — `\bmod` (98 uses) is never defined; notation:59 defines only `\rem` (%). Two glyphs for one operation, and the negative-operand semantics (needed in C5-5, utilities:8 not affected) unspecified. **new** (cross-cutting names it, no Q-id). Resolution: "Name ours/Corrected": unify to one `mod`, define as Euclidean (result in ℕ_b).

**C6-3** (definitely inconsistent) — notation:59 defines `÷` only through `5 ÷ 3 = 1 R 2` (quotient+remainder pair), yet pvm uses `⌊a ÷ b⌋` and `rtz(a ÷ b)` (rational division, 21 uses), and safrole:33 uses `\frac` for the R-form. **new**. Resolution: define ÷ as rational division; R-form as separate notation.

**C6-4** (definitely wrong, mild) — pvm:738 `sgn(a)·(|a| mod |b|)`: |·| is defined only as cardinality/length (notation:38); absolute value never defined, `sgn` not defined. **new**. Resolution: mark "abs/sgn: standard".

**C6-5** (definitely wrong: undefined) — `\exc` ("x except x'_i = v", functional update of sequences, tuples, dictionaries) used 20× (e.g. merklization:301, accumulation:444, pvm_invocations:52), never defined. **new**. Resolution: define update notation in our notation chapter, typed per container kind.

Already-known items confirmed and not repeated: Q-NOT-13 ([x]_n), Q-NOT-16 (bits / bits⁻¹), Q-REP-1 (∈ for ≡, unique site). Q-WP-9 partially resolved by erasure_coding:36.

## 4. Automated checks

1. **Division integrality (C5).** Every encoded expression node `div(a,b)` is tagged `exact` | `floor` | `ceil` | `rational`. For `exact` the encoder must attach a `divisibilityWitness` (reference to a definition or constraint, e.g. 𝕍 ⊆ 3ℕ), and the check evaluates it for every constant configuration we ship (full, tiny). Untagged division ⇒ fail.
2. **Constant recomputation.** For every constant whose paper definition is an expression, evaluate it and compare with the stated literal (W_F, W_B, W_B-bundle, sum constraints such as G_T ≥ G_A·C).
3. **ℕ subtraction.** Every `sub` whose result type is ℕ_* requires either a guard predicate in scope or a `nonNegWitness`; otherwise listed as warning.
4. **Width discipline.** Every function with a parameter typed ℕ_{2^k} (ℬ_n, ℰ_n, 𝒵_n, ...) checks the argument's inferred type ⊆ that range; mismatches fail (catches Q-PVM-6).
5. **Mod operand sign.** `mod` nodes whose left operand's inferred range includes negatives are flagged unless the mod is declared Euclidean.
6. **Notation coverage (C6).** Each operator id used in any encoded definition must resolve to an entry in our notation chapter (or a `standard` whitelist: floor, ceil, sgn, abs, log2, max, min); each notation entry records arity/argument kinds, and uses with a different arity/kind (e.g. |·| on an integer, ÷ inside ⌊⌋) fail. Data needed: operator id per AST node, argument types, notation table with signatures.
