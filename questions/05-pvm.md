# Questions — Appendix A, PVM (text/pvm.tex)

Graypaper v0.8.0, commit 561d3c5. "Definitely wrong" = the formula as written does not typecheck or contradicts itself; "possibly wrong" = likely intent differs, or ambiguity.

## Q-PVM-1 — Ψ_1's first parameter is named p but used as c
- **Location:** pvm.tex:155-156 vs :45, :165, :196
- **Category:** inconsistency (definitely wrong, presentational)
- **Text:** `\tup{\pvm¬blob, \mathbf{k}, \mathbf{j}, \imath, …}` while Ψ calls `\Psi_1(\mathbf{c}, \mathbf{k}, \mathbf{j}, …)` and the body uses c.
- **Issue:** The program blob glyph is reused for the instruction data. 
- **Proposal:** rename the parameter to c ("Corrected:").

## Q-PVM-2 — z not bound in deblob's ∃!
- **Location:** pvm.tex:53-54
- **Category:** ambiguity (possibly wrong)
- **Text:** `\exists!\,\mathbf{c} …, \mathbf{k} …, \mathbf{j} … : p = … \encode[1]{z} … \encode[z]{\mathbf{j}} …, z \le 4`
- **Issue:** z is free; uniqueness is quantified over (c,k,j) only. Encoding fixes z, so harmless, but z should be existentially bound (also z = 0 with |j|>0 makes E_0 entries all zero; allowed?).
- **Proposal:** add z to the quantifier; ask whether z=0 is legal with non-empty j.

## Q-PVM-3 — ϱ̃' means different things in Ψ and Ψ_1
- **Location:** pvm.tex:44 vs :163
- **Category:** overloading hazard
- **Issue:** In Ψ, ϱ̃' is Ψ_1's output (=ϱ̃*); inside Ψ_1, ϱ̃' is the flag after charging (before the terminator adjustment). Also ϱ* in Ψ_1 is gas after charging only — instructions never change gas, fine, but the naming collides with Ψ's ϱ'.
- **Proposal:** "Name ours" distinct names (e.g. chargedAfterCharge vs chargedOut).

## Q-PVM-4 — 𝔓_S compares register values, not register indices
- **Location:** pvm.tex:1155-1164
- **Category:** suspected error (definitely wrong as written, if the intent is a static cost)
- **Text:** `a \when \reg_A = \reg_D`
- **Issue:** φ_A, φ_D are register *contents*; gas cost ϱ^Δ is computed statically from (c,k,ı) with no register file available, so φ_A is undefined there. Intent is surely r_A = r_D. Also 𝔓_S is applied only to the three-register shifts/rotates (A.5.13), where r_A = low nibble of ζ_{ı+1}, r_D = low nibble of ζ_{ı+2}.
- **Proposal:** "Corrected:" use r_A = r_D.

## Q-PVM-5 — skip depends on a free k; callers lacking k
- **Location:** pvm.tex:95 (skip), :63, :770 (Ψ_H^*), :1047/:1069 (gas sim), :1182 (𝔟)
- **Category:** undefined symbol / ambiguity (possibly wrong)
- **Issue:** skip: ℕ→ℕ reads k from context. In Ψ_H^* only p is in scope (k must be obtained by deblob(p, ·)); in 𝔟 the signature is (𝔹, ℕ_R) without k. Also in 𝔳_blob case 2, c_ı is read before |k|=|c| is established by 𝔳_inst (if |k|>|c| this indexes c out of range).
- **Proposal:** make skip take k explicitly (skip_k); give 𝔟 a k parameter; in Ψ_H^* define k via deblob. Reorder 𝔳_blob guard.

## Q-PVM-6 — ℬ_4 applied to unreduced 64-bit values in 32-bit rotates
- **Location:** pvm.tex:567 (rot_r_32_imm, ℬ_4(φ_B)), :568 (rot_r_32_imm_alt, ℬ_4(ν_X)), :719 (rot_l_32, ℬ_4(φ_A)), :721 (rot_r_32, ℬ_4(φ_A))
- **Category:** type mismatch (definitely wrong as typed)
- **Issue:** ℬ_4 : ℕ_{2^32} → 𝕓[32], but arguments are in ℕ_{2^64}. Elsewhere (count_set_bits_32 :487, leading/trailing_zero_bits_32) the paper writes `φ_A mod 2^32`.
- **Proposal:** "Type tightened:"/"Corrected:" insert `mod 2^32` (sweep: all four rows). Add a check that every ℬ_n/←ℬ_n argument is reduced to 8n bits.

## Q-PVM-7 — skip cap 24 vs "length at most 16"
- **Location:** pvm.tex:95 vs :101
- **Category:** inconsistency (possibly wrong)
- **Issue:** prose says instruction length ≤ 16; skip caps at 24 (length ≤ 25). Max encodable instruction (A.5.12: 1+1+1+4+4 = 11; A.5.3: 10) is below both.
- **Proposal:** ask which is authoritative; encode the formula (24), note prose.

## Q-PVM-8 — U (valid opcodes) never enumerated
- **Location:** pvm.tex:136
- **Category:** undefined symbol (definition only implicit)
- **Proposal:** define U = set of opcodes in A.5 tables (139 values) — "Name ours / made explicit".

## Q-PVM-9 — 𝔏 partial
- **Location:** pvm.tex:143-148, used :165
- **Category:** partial function out of domain (possibly wrong)
- **Issue:** max over empty set if no j∈ϖ with j≤ı (e.g. c_0 ∉ U so 0∉ϖ). deblob's 𝔳_blob(c,k,0) ensures c_0 ∈ U and k_0=1, so 0 ∈ ϖ whenever deblob succeeds; fine in practice but should be stated.
- **Proposal:** note the invariant.

## Q-PVM-10 — Ψ_1 codomain omits ∞
- **Location:** pvm.tex:155 vs :166, :187
- **Category:** type mismatch (definitely wrong)
- **Text:** `\set{\panic, \halt, \continue} \cup \set{\fault, \host} \times \pvmreg`
- **Issue:** ε* can be ε^ϱ = ∞.
- **Proposal:** add ∞ ("Type corrected:").

## Q-PVM-11 — page-fault address: min taken before mod 2^32
- **Location:** pvm.tex:177-180
- **Category:** possibly wrong
- **Text:** `\min(\mathbf{x}) \bmod 2^{32}`
- **Issue:** x holds unreduced addresses (e.g. φ_B+ν_X can exceed 2^32, ranges x…+8 can straddle 2^32). The lowest *raw* address mod 2^32 is not necessarily the lowest inaccessible *wrapped* address the prose describes ("lowest inaccessible page address"); e.g. range 2^32−2…2^32+5 with 0..5 wrapped below 2^16: min(x)=2^32−2 → maybe fault rather than panic. Also: are addresses even unreduced? r,w are prose-defined ("indices by which μ must be subscripted") while μ^↻ reduces.
- **Proposal:** ask whether intent is min{x mod 2^32}. Define r, w formally.

## Q-PVM-12 — neg_add_imm_32 does not reduce φ_B
- **Location:** pvm.tex:541 vs sub_32 :653
- **Category:** inconsistency (possibly wrong; value same if mod is mathematical)
- **Text:** `(\immed_X + 2^{32} - \reg_B) \bmod 2^{32}`
- **Issue:** intermediate may be negative; sub_32 carefully writes `(φ_B mod 2^32)`. With Euclidean mod the result is identical, so only presentation.
- **Proposal:** note; confirm mod is Euclidean (notation.tex).

## Q-PVM-13 — inconsistent sign-extension forms
- **Location:** :395,:397,:399 (𝒳_n) vs :525,:527,:529 and :492-493 (𝒵_8^{-1}(𝒵_n(·)))
- **Category:** presentation
- **Issue:** equivalent but different forms for the same operation; generator must handle both.

## Q-PVM-14 — 𝒳_8 no-ops
- **Location:** pvm.tex:557-559 (shlo_l_imm_64, shlo_r_imm_64)
- **Category:** presentation (source comment says so)
- **Issue:** 𝒳_8 on a value < 2^64 is identity. Also 𝒳 is not defined for n=8 input domain issue: fine.

## Q-PVM-15 — modulo-subscript ↻ used with ranges and on a record
- **Location:** pvm.tex:10-11, all load/store rows
- **Category:** ambiguity
- **Issue:** notation.tex:118 defines s^↻[i] for a single index on a sequence; here applied to μ ∈ 𝕄 (a record; value component implied by overview.tex:183) and to ranges `…_{x…+n}`. Intended: each octet index reduced mod 2^32.
- **Proposal:** state explicitly in the explorer.

## Q-PVM-16 — 𝒳_0 divides by 2^{-1}
- **Location:** pvm.tex:242-244
- **Category:** possibly wrong (harmless)
- **Issue:** n=0 → ⌊x/2^{-1}⌋ with x ∈ ℕ_1 = {0} gives 0. OK but odd; ℕ_{2^0} = {0}.

## Q-PVM-17 — rtz typed ℤ→ℤ applied to rationals
- **Location:** pvm.tex:745-746 vs :662, :688
- **Category:** type mismatch (definitely, mild)
- **Proposal:** "Type corrected:" ℚ → ℤ.

## Q-PVM-18 — Y: metadata m not bound
- **Location:** pvm.tex:799, :806
- **Category:** ambiguity
- **Issue:** ∃!(p,o,w,z,s) excludes m; m is determined by the variable-length prefix, so uniqueness holds, but m is free.
- **Proposal:** add m to the quantifier.

## Q-PVM-19 — Ψ_M's R destructures 6 components; Ψ_H returns 7
- **Location:** pvm.tex:869-872 vs :764, :783
- **Category:** type mismatch (definitely wrong)
- **Text:** `R \colon \tup{\gascounter, \tup{\varepsilon, \imath', \gascounter', \registers', \mem', \context'}}`
- **Issue:** Ψ_H (via Ψ_H^*) returns (ε, ı, ϱ, ϱ̃, φ, μ, 𝔵) — the gas-charged flag ϱ̃ is missing in the pattern (likely left over from introducing ϱ̃). Sweep other destructurings of Ψ/Ψ_H results in pvm_invocations.tex (not in this slice; recommend the owner of that slice check).
- **Proposal:** "Corrected:" add ϱ̃' to the pattern.

## Q-PVM-20 — unused macros, `\S` redefinition
- **Location:** pvm.tex:6, :13, :19, :22-26
- **Category:** presentation
- **Issue:** `\instr, \instrlen, \RA, \SP, \T, \S, \A, \unbits` unused; `\renewcommand{\S}` clobbers §.

## Q-PVM-21 — š, ř (source/destination registers) prose-only
- **Location:** pvm.tex:996
- **Category:** ambiguity
- **Issue:** must be derived by reading each mutation. Unclear cases: store_* (φ_A source; no dst), branch_* (sources), load_imm_jump_ind (sources {r_B}, dst {r_A}), reverse_bytes ∀-form, rot_* "where x" forms, ecalli (∅, stated). Whether ř of load_imm_jump/load_imm_jump_ind includes r_A — presumably yes.
- **Proposal:** we hand-write a table, flagged "Name ours/derived".

## Q-PVM-22 — 𝔛' / 𝔛^dec: unbound ı and opcode-vs-mnemonic comparison
- **Location:** pvm.tex:1033, :1067-1071
- **Category:** presentation / undefined symbol
- **Issue:** `ı < |c| ∧ c_ı = move_reg` — ı should be x_ı; compares an octet to a mnemonic (opcode 100). 𝔛^dec uses ζ_ı where ı means x_ı, and locals r, c, t, p shadow field names; `c ↦ ζ` rebinds c. 𝔛^mov and 𝔛^dec are called with x_ı possibly ≥ |c| (𝔛^dec decodes padding zero = trap, fine; 𝔛^mov guarded).
- **Proposal:** rename locals ("Name ours").

## Q-PVM-23 — 𝔛''' retirement uses pre-update states
- **Location:** pvm.tex:1124-1129
- **Category:** ambiguity (possibly wrong)
- **Issue:** case 1 checks `∀k ∈ ℕ_{j+1}: x_r[k]_s ∈ {FIN, ∅}` on the *old* states, so an entry becomes FIN in one cycle and ∅ the next; plausible but should confirm. Also cases are not marked "otherwhen", so overlapping conditions (case 1 vs case 3 when s=FIN... disjoint) rely on order.

## Q-PVM-24 — gas table storecost literal vs 𝔪
- **Location:** pvm.tex:1172-1174, :1194-1195
- **Category:** presentation
- **Issue:** loads use 𝔪, stores literal 25. Same value.

## Q-PVM-25 — Ψ returns post-step gas but pre-step regs/RAM on host/fault
- **Location:** pvm.tex:42, :79
- **Category:** ambiguity
- **Issue:** "machine state represents the prior state" — for fault/oog, Ψ_1 already returns φ, μ unchanged and gas after block charge (charge is kept on fault). Ψ returns `(ε, ı, ϱ', ϱ̃', φ, μ)`: using unprimed φ, μ ignores Ψ_1's φ*, μ*; for host-call ε, Ψ_1 returns φ', μ' (ecalli changes nothing else) — equal anyway. Confirm intended: on page fault the block charge is not refunded, and ϱ̃'=⊤ so re-execution doesn't recharge.

## Q-PVM-26 — djump index evaluated on invalid a
- **Location:** pvm.tex:271
- **Category:** partial function (relies on short-circuit ∨)
- **Issue:** `j_{(a/𝖹_A)−1}` is out of domain when a=0, a odd, or a>|j|𝖹_A; disjunction order makes it fine only with left-to-right short-circuit.

## Q-PVM-27 — ϖ called a "sequence"; Ψ halt condition overlaps φ_0 initial
- **Location:** definitions.tex:250; pvm.tex:270, :848
- **Category:** presentation
- **Issue:** ϖ is a set. The magic halt address 2^32−2^16 appears as a literal twice (djump and φ_0); worth a named constant ("Name ours").

## Q-PVM-28 — `|·|` as absolute value in smod
- **Location:** pvm.tex:738
- **Category:** overloading hazard
- **Issue:** |a| normally sequence length; sgn undefined in paper (standard).

## Q-PVM-29 — branch_* with offsets outside ℕ_R
- **Location:** pvm.tex:361, :443, :582
- **Category:** type ambiguity
- **Issue:** ν = ı + 𝒵_l(…) can be negative; sjump/branch only test ∉ ϖ (→ panic). 𝔟 explicitly handles ı_target < 0. Type of ν for offsets is ℤ, unstated.

## Q-PVM-30 — load_imm_jump_ind with r_A = r_B
- **Location:** pvm.tex:625-626
- **Category:** ambiguity
- **Issue:** both mutations listed side-by-side; φ_B is the pre-state value (unprimed), so djump uses the old φ_B. Consistent with the default reading, but worth flagging for implementers.

## Q-PVM-31 — glyph overloads crossing sections
- **Category:** overloading hazard
- 𝕊 (gas-sim state) vs `\partialstate` 𝕊 (accumulation).
- 𝔼 (exec units) vs `\workerror` 𝔼.
- ℝ (ROB entry) vs `\workreport` ℝ.
- ℬ_n (number→bits, pvm.tex:220) vs ℬ (blob→bits, serialization, same macro `\fnoctetstobits`).
- R: Ψ_M local function vs read-only access value (same appendix, :815 vs :869).
- **x** (inaccessible-address set) vs **x** (gas-sim state) vs 𝔵 (context).
- **r** (read-index set) vs **r** (ROB) vs r (ROB clobber field); **c** (code) vs c (cycles); s (stack size in Y) vs s (ROB state) vs s (𝔖 local); z (jump-table width) vs z (heap pages).
- P(x), Z(x) vs 𝔓, 𝒵_n, 𝖹_*.
