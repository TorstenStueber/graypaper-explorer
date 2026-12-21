# Appendix A — Polkadot Virtual Machine (text/pvm.tex)

Source: graypaper v0.8.0, commit 561d3c5. Per-instruction semantics are in `05b-pvm-instructions.md`.
Locally defined macros: pvm.tex:6-34 (`\instr \regs \reg \mem \memr \memwr \continue \instrlen \revbitsfunc \bitsfunc \bits \RA \SP \T \S \A \basicblocks \instructions \immed \deblob \smod \rtz \gascostforblock \startofbasicblock`), :89 `\Fskip`, :285 `\mrule`, :890-937 (gas model), :1192-1222 (gas table macros). Shared macros used here (preamble.tex): `\pvmreg`=ℕ_R, `\gas`=ℕ_G, `\ram`=𝕄, `\registers`=φ, `\memory`=μ, `\gascounter`=ϱ, `\gaschargedflag`=ϱ̃, `\context`=𝔵, `\contextmutator`=Ω⟨·⟩, `\halt`=■, `\panic`=☇, `\oog`=∞, `\fault`=rotated F, `\host`=ħ, `\error`=∇, `\none`=∅, `\cyclic`=·^↻, `\fnsext`=𝒳, `\fntosigned`=𝒵, `\fnoctetstobits`=ℬ, `\rnp`=P(·), `\rnq`=Z(·), `\Cpvm*`=𝖹_A,𝖹_C,𝖹_I,𝖹_J,𝖹_P,𝖹_Z.
Defined but never used anywhere in text/: `\instr`, `\RA`, `\SP`, `\T`, `\S` (a `\renewcommand` that clobbers LaTeX's §), `\A`, `\instrlen`, `\unbits` — see Q-PVM-20.

## A.1 Basic Definition

### Ψ — (no macro)
- **Kind:** function
- **Defined:** pvm.tex:37-48
- **Type:** ⟨𝔹, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄⟩ → ⟨{■,☇,∞} ∪ {F,ħ}×ℕ_R, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄⟩
- **Definition:** `\Psi(\pvm¬blob,ı,ϱ,ϱ̃,φ,μ) ↦ Ψ(p,ı',ϱ',ϱ̃',φ',μ') if ε=▸; (ε,0,ϱ',⊥,φ',μ') if ε∈{☇,■}; (ε,ı,ϱ',ϱ̃',φ,μ) otherwise`, where `(ε,ı',ϱ',ϱ̃',φ',μ') = Ψ_1(c,k,j,ı,ϱ,ϱ̃,φ,μ) if (c,k,j)=deblob(p,ı); (☇,ı,ϱ,ϱ̃,φ,μ) otherwise`
- **Depends on:** Ψ_1, deblob, ▸, ■, ☇, ∞, F, ħ, ℕ_R, ℕ_G, 𝕄
- **Meaning:** Full PVM run: iterate single steps until a non-continue exit; on halt/panic return ı=0, otherwise return the exiting instruction's counter and its prior regs/RAM.
- **Overloading:** Ψ with subscripts used for many invocations in pvm_invocations.tex (Ψ_I, Ψ_R, Ψ_A, …).
- **Notes:** deblob is re-run every step (ı changes). Returned gas ϱ' and flag ϱ̃' for fault/host/oog are post-step, but φ,μ are pre-step.

### p — `\pvm¬blob` (inferred macro name)
- **Kind:** local (argument)
- **Defined:** pvm.tex:39, :83
- **Type:** 𝔹 (octet blob)
- **Definition:** decoded by deblob (eq:deblob)
- **Depends on:** —
- **Meaning:** Raw PVM program blob: jump table, code, bitmask.
- **Overloading:** Ψ_1's first parameter is also typeset as p but semantically is c (Q-PVM-1).

### ı — `\imath`
- **Kind:** local / machine state component
- **Defined:** pvm.tex:39
- **Type:** ℕ_R
- **Definition:** argument; ı' / ı* / ı'' primed variants below
- **Depends on:** —
- **Meaning:** Instruction counter (octet index into c).
- **Overloading:** Also the gas-sim state field x_ı (ℕ_R ∪ {∅}), pvm.tex:945; ı used as validity index in 𝔳_blob/𝔳_inst; elsewhere in paper as service/index locals.

### ϱ — `\gascounter`; ϱ̃ — `\gaschargedflag`
- **Kind:** machine state component
- **Defined:** pvm.tex:39 (macros preamble.tex:868-869)
- **Type:** ℕ_G; 𝔹ool
- **Definition:** argument
- **Depends on:** —
- **Meaning:** Gas remaining; whether the current basic block's gas has already been charged.
- **Overloading:** ϱ' denotes two different things: Ψ's where-clause post-step gas (:44) and in Ψ_1 nothing; but ϱ̃' in Ψ_1 (:163) is the flag after the charging step, not the post-step flag (that is ϱ̃*). Q-PVM-3.

### φ — `\registers` (local alias `\reg`)
- **Kind:** machine state component
- **Defined:** pvm.tex:39; type `\regs`=⟦ℕ_R⟧₁₃ (pvm.tex:7)
- **Type:** ⟦ℕ_R⟧₁₃
- **Definition:** argument
- **Depends on:** ℕ_R
- **Meaning:** The 13 64-bit registers.
- **Overloading:** φ used elsewhere for other things? (registers only, per definitions.tex) —

### μ — `\memory` (local alias `\mem`)
- **Kind:** machine state component
- **Defined:** pvm.tex:39; 𝕄 at overview.tex:177
- **Type:** 𝕄
- **Definition:** argument
- **Depends on:** 𝕄, V(r) (readable), V*(w)
- **Meaning:** Pageable RAM.
- **Overloading:** μ also superscript in ε^μ.

### μ^↻ — `\memr`, μ'^↻ — `\memwr`
- **Kind:** operator/notation
- **Defined:** pvm.tex:10-11; ↻ = modulo subscription, notation.tex:118
- **Type:** cyclically-indexed view of μ value (inferred: index mod 2^32)
- **Definition:** `\cyclic{\mathbf{s}\subb{i}} \equiv \mathbf{s}[i \rem |\mathbf{s}|]`
- **Depends on:** μ, 𝕄
- **Meaning:** RAM read/write with address wrap-around.
- **Notes:** ↻ is defined only for single-index subscripts but used with ranges `…_{x…+n}` (Q-PVM-15). Value component assumed implicitly (overview.tex:183).

### ε — exit reason
- **Kind:** local / set
- **Defined:** pvm.tex:44, :77
- **Type:** {■,☇,∞} ∪ {F,ħ}×ℕ_R (Ψ), plus ▸ for Ψ_1
- **Definition:** prose :77
- **Depends on:** ■, ☇, ∞, F, ħ, ▸
- **Meaning:** Why execution stopped (or ▸ = continue).
- **Overloading:** ε elsewhere = ? (also ε^ϱ, ε^μ, ε*, ε', ε'' variants here).

### ■ `\halt`, ☇ `\panic`, ∞ `\oog`, F `\fault`, ħ `\host`, ▸ `\continue`
- **Kind:** constant
- **Defined:** pvm.tex:77 (prose); ▸ macro pvm.tex:12
- **Type:** atoms; F and ħ paired with ℕ_R (page address / host-call id)
- **Definition:** prose
- **Depends on:** —
- **Meaning:** halt, panic, out-of-gas, page-fault(addr), host-call(id), continue.
- **Overloading:** ∞ = out-of-gas glyph clashes with ordinary infinity; ħ; ▸.
- **Notes:** "F × a" pairs written with × (pvm.tex:178, :313).

### deblob — `\deblob`
- **Kind:** function
- **Defined:** pvm.tex:50-56, eq:deblob
- **Type:** (𝔹, ℕ_R) → ⟨𝔹, 𝕓 (bitstring), ⟦ℕ_R⟧⟩ ∪ ∇
- **Definition:** `(c,k,j) when ∃! c∈𝔹[:𝖹_C], k∈𝕓, j∈⟦ℕ_R⟧[:𝖹_J] : p = E(|j|) ⌢ E_1(z) ⌢ E(|c|) ⌢ E_z(j) ⌢ E(c) ⌢ E(k), z ≤ 4 ∧ 𝔳_blob(c,k,0) ∧ 𝔳_inst(c,k,ı); ∇ otherwise`
- **Depends on:** E, E_n, 𝖹_C, 𝖹_J, 𝔳_blob, 𝔳_inst, z
- **Meaning:** Split a program blob into code, opcode bitmask and jump table, validate it, and check ı is an instruction start.
- **Overloading:** ∇ `\error` used generally for error.
- **Notes:** z is bound under ∃ only implicitly (Q-PVM-2).

### z — local
- **Kind:** local
- **Defined:** pvm.tex:54, :85
- **Type:** ℕ, z ≤ 4
- **Definition:** octet width of each jump table entry
- **Depends on:** —
- **Meaning:** Jump-table entry width.
- **Overloading:** z also used in Y for heap pages (pvm.tex:806) — different meaning.

### 𝔳_blob — `\mathfrak{v}_{\text{blob}}`
- **Kind:** predicate (where-local of deblob)
- **Defined:** pvm.tex:59-67
- **Type:** ⟨𝔹, 𝕓, ℕ_R⟩ → 𝔹ool
- **Definition:** `⊤ when ı>0 ∧ ı=|k|; ⊥ when ı+1+skip(ı)=|k| ∧ c_ı∉T; 𝔳_blob(c,k,ı+1+skip(ı)) when 𝔳_inst(c,k,ı); ⊥ otherwise`
- **Depends on:** skip, T, 𝔳_inst
- **Meaning:** Walk all instructions: all must be valid opcodes and the last must be a terminator.
- **Notes:** skip uses a free k (Q-PVM-5); case 2 evaluated before 𝔳_inst, so c_ı may be indexed at ı≥|c|? No: ı+1+skip=|k| implies ı<|k|, but |k|=|c| not yet checked there (Q-PVM-5).

### 𝔳_inst — `\mathfrak{v}_{\text{inst}}`
- **Kind:** predicate
- **Defined:** pvm.tex:68-71
- **Type:** ⟨𝔹, 𝕓, ℕ_R⟩ → 𝔹ool
- **Definition:** `|k| = |c| ∧ ı < |k| ∧ k_ı = 1 ∧ c_ı ∈ U`
- **Depends on:** U
- **Meaning:** ı is an opcode position with a valid opcode.

## A.2 Instructions, Opcodes and Skip-distance

### c, k, j
- **Kind:** local
- **Defined:** pvm.tex:83-87 (prose), bound by deblob
- **Type:** c ∈ 𝔹[:𝖹_C]; k ∈ 𝕓 with |k|=|c|; j ∈ ⟦ℕ_R⟧[:𝖹_J]
- **Definition:** components of deblob output
- **Depends on:** deblob
- **Meaning:** instruction data, opcode bitmask, dynamic jump table.
- **Overloading:** **c** also the gas-sim cycle counter c and ROB field c (scalar, pvm.tex:891,897); **k** elsewhere keys; **j** index locals.

### skip — `\Fskip`
- **Kind:** function
- **Defined:** pvm.tex:92-97, eq:skip
- **Type:** ℕ → ℕ
- **Definition:** `i ↦ min(24, j ∈ ℕ : (k ⌢ [1,1,…])_{i+1+j} = 1)`
- **Depends on:** k (free)
- **Meaning:** octets after the opcode until the next opcode, capped at 24.
- **Notes:** implicitly parameterised by k. Prose at :101 says length ≤16 vs cap 24 (Q-PVM-7).

### ζ — `\instructions`
- **Kind:** operator/notation
- **Defined:** pvm.tex:104-106, eq:instructions
- **Type:** infinite octet sequence (inferred)
- **Definition:** `ζ ≡ c ⌢ [0,0,…]`
- **Depends on:** c
- **Meaning:** zero-padded code so decoding never reads out of bounds.
- **Overloading:** definitions.tex lists ζ only here.

## A.3 Basic Blocks and Termination Instructions

### T
- **Kind:** set
- **Defined:** pvm.tex:110-136 (itemized names)
- **Type:** ⊂ U (opcode indices)
- **Definition:** {trap, fallthrough, jump, jump_ind, load_imm_jump, load_imm_jump_ind, branch_* (14)} — 22 opcodes
- **Depends on:** instruction tables
- **Meaning:** basic-block terminators.
- **Overloading:** T used elsewhere (e.g. `\T` token macro pvm.tex:24 unused; general T elsewhere in paper — check other slices).

### U
- **Kind:** set
- **Defined:** pvm.tex:136 (prose only)
- **Type:** set of opcode indices (inferred ⊂ ℕ_256)
- **Definition:** "all valid opcode indices" — never enumerated; inferred = the 139 opcodes in A.5
- **Depends on:** instruction tables
- **Meaning:** valid opcodes.
- **Notes:** Q-PVM-8.

### ϖ — `\basicblocks`
- **Kind:** set
- **Defined:** pvm.tex:137-139
- **Type:** ⊂ ℕ (inferred)
- **Definition:** `({0} ∪ {n+1+skip(n) | n ∈ ℕ_{|c|} ∧ k_n=1 ∧ c_n ∈ T}) ∩ {n | k_n=1 ∧ c_n ∈ U}`
- **Depends on:** skip, c, k, T, U
- **Meaning:** opcode indices that start a basic block.
- **Notes:** definitions.tex:250 calls it a "sequence"; it is a set.

### 𝔏 — `\startofbasicblock`
- **Kind:** function
- **Defined:** pvm.tex:143-148
- **Type:** ℕ_R → ℕ_R
- **Definition:** `ı ↦ max(j ∈ ϖ : j ≤ ı)`
- **Depends on:** ϖ
- **Meaning:** start of the basic block containing ı.
- **Notes:** partial if ϖ has no element ≤ ı (empty ϖ) — Q-PVM-9.

## A.4 Single-Step State Transition

### Ψ_1
- **Kind:** function
- **Defined:** pvm.tex:153-158 (+ :162-204)
- **Type:** ⟨𝔹, 𝕓, ⟦ℕ_R⟧, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄⟩ → ⟨{☇,■,▸} ∪ {F,ħ}×ℕ_R, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄⟩
- **Definition:** `(p,k,j,ı,ϱ,ϱ̃,φ,μ) ↦ (ε*, ı*, ϱ*, ϱ̃*, φ*, μ*)` defined piecewise below
- **Depends on:** ε^ϱ, ε^μ, ε, ı', φ', μ', ϱ̃*, A.5 tables
- **Meaning:** execute one instruction.
- **Notes:** first parameter typeset p, used as c (Q-PVM-1). Codomain omits ∞ though ε^ϱ can be ∞ (Q-PVM-10).

### ε^ϱ, ϱ*, ϱ̃' (gas charging)
- **Kind:** intermediate state
- **Defined:** pvm.tex:162-168
- **Type:** ε^ϱ ∈ {▸, ∞}; ϱ* ∈ ℕ_G; ϱ̃' ∈ 𝔹ool
- **Definition:** `(▸,ϱ,⊤) if ϱ̃=⊤; (▸, ϱ − ϱ^Δ(c,k,𝔏(ı)), ⊤) if ϱ ≥ ϱ^Δ(c,k,𝔏(ı)); (∞, ϱ, ⊥) otherwise`
- **Depends on:** ϱ^Δ, 𝔏
- **Meaning:** charge the whole block's gas on block entry.

### r, w (bold)
- **Kind:** local
- **Defined:** pvm.tex:172 (prose)
- **Type:** sets of ℕ (inferred)
- **Definition:** "the set of indices by which μ must be subscripted for inspection and mutation"
- **Depends on:** A.5 mutations
- **Meaning:** addresses read / written by the instruction.
- **Overloading:** **r** = ROB sequence in gas model (pvm.tex:895); **w** = RW data in Y (pvm.tex:806).

### x (bold) — inaccessible addresses
- **Kind:** local
- **Defined:** pvm.tex:180
- **Type:** ⊂ ℕ
- **Definition:** `{x | x∈r ∧ x mod 2^32 ∉ V_μ ∨ x∈w ∧ x mod 2^32 ∉ V*_μ}`
- **Depends on:** r, w, V, V*
- **Overloading:** **x** = gas-sim state (pvm.tex:890).

### ε^μ
- **Kind:** intermediate state
- **Defined:** pvm.tex:173-182
- **Type:** {▸, ☇} ∪ {F}×ℕ_R
- **Definition:** `▸ if x=∅; ☇ if min(x) mod 2^32 < 2^16; F × 𝖹_P⌊min(x) mod 2^32 ÷ 𝖹_P⌋ otherwise`
- **Depends on:** x, 𝖹_P
- **Meaning:** memory exception.
- **Notes:** Q-PVM-11 (min before mod).

### ε*, ı*, φ*, μ*
- **Kind:** intermediate state (Ψ_1 outputs)
- **Defined:** pvm.tex:185-191
- **Definition:** `(ε^ϱ,ı,φ,μ) if ε^ϱ≠▸; (ε^μ,ı,φ,μ) if ε^μ≠▸; (ε,ı',φ',μ') otherwise`
- **Depends on:** ε^ϱ, ε^μ, ε, ı', φ', μ'

### ϱ̃*
- **Kind:** intermediate state
- **Defined:** pvm.tex:194-199
- **Definition:** `⊥ when ϱ̃'=⊥ ∨ (c_ı ∈ T ∧ ε* ∈ {▸} ∪ {ħ}×ℕ_R); ⊤ otherwise`
- **Depends on:** ϱ̃', T, ε*
- **Meaning:** force a recharge after a terminator.

### ε, ı', φ', μ' (instruction default)
- **Kind:** intermediate state
- **Defined:** pvm.tex:202-204
- **Definition:** `ε = ▸, ı' = ı + 1 + skip(ı), φ' = φ, μ' = μ  except as indicated`
- **Depends on:** skip; A.5 tables
- **Meaning:** default effect; each instruction overrides.

### 𝒵_n — `\signfunc` (`\fntosigned`); 𝒵_n^{-1} — `\unsignfunc`
- **Kind:** function
- **Defined:** pvm.tex:209-219, eq:signedfunc
- **Type:** ℕ_{2^{8n}} → ℤ_{−2^{8n−1}…2^{8n−1}} and inverse
- **Definition:** `a ↦ a if a<2^{8n−1}; a−2^{8n} otherwise`; inverse `a ↦ (2^{8n}+a) mod 2^{8n}`
- **Meaning:** two's-complement reinterpretation.
- **Overloading:** `\signed{x}`/`\unsigned{x}` default n=8 (preamble.tex:231-232). 𝒵 vs Z(x) (`\rnq`) vs 𝖹_* constants (glyph family clash).

### ℬ_n — `\bitsfunc`, ℬ_n^{-1}; ←ℬ_n — `\revbitsfunc`, ←ℬ_n^{-1}
- **Kind:** function
- **Defined:** pvm.tex:220-237, eq:bitsfunc, eq:revbitsfunc
- **Type:** ℕ_{2^{8n}} ↔ 𝕓[8n]
- **Definition:** `x ↦ y: ∀i∈ℕ_{8n}: y_i ⇔ ⌊x/2^i⌋ mod 2`; reversed puts bit i at 8n−1−i
- **Meaning:** little-endian / big-endian bit decomposition.
- **Overloading:** ℬ elsewhere = octets-to-bits on blobs (`\fnoctetstobits`, serialization appendix) — same glyph, different domain (number vs blob). `\bits{x}` = ℬ_8(x).
- **Notes:** ℬ^{-1} defined as "y: Σ…" — the `y:` is stray (it's an equation, not a predicate).

### 𝒳_n — `\fnsext`
- **Kind:** function
- **Defined:** pvm.tex:241-246, eq:signedextension
- **Type:** n∈{0,1,2,3,4,8}: ℕ_{2^{8n}} → ℕ_R
- **Definition:** `x ↦ x + ⌊x/2^{8n−1}⌋(2^64 − 2^{8n})`
- **Meaning:** sign-extend n-octet value to 64 bits.
- **Notes:** n=0 gives 2^{-1} in denominator (harmless, x=0) — Q-PVM-16.

### sjump(b) — `\token{sjump}`
- **Kind:** operator/notation
- **Defined:** pvm.tex:249-254
- **Definition:** `(ε,ı') = (☇,ı) if b∉ϖ; (▸,b) otherwise`
- **Depends on:** ϖ

### branch(b, C)
- **Kind:** operator/notation
- **Defined:** pvm.tex:257-263
- **Definition:** `(☇,ı) if b∉ϖ ∨ ı+1+skip(ı)∉ϖ; (▸, ı+1+skip(ı)) if ¬C; (▸,b) otherwise`
- **Depends on:** ϖ, skip

### 𝖹_A — `\Cpvmdynaddralign`
- **Kind:** constant
- **Defined:** pvm.tex:265 (value 2), definitions.tex:298
- **Type:** ℕ
- **Meaning:** dynamic jump alignment.

### djump(a)
- **Kind:** operator/notation
- **Defined:** pvm.tex:268-274, eq:jumptablealignment
- **Definition:** `(■,ı) if a = 2^32−2^16; (☇,ı) if a=0 ∨ a > |j|·𝖹_A ∨ a mod 𝖹_A ≠ 0 ∨ j_{a/𝖹_A − 1} ∉ ϖ; (▸, j_{a/𝖹_A−1}) otherwise`
- **Depends on:** j, 𝖹_A, ϖ
- **Meaning:** indirect jump via jump table; magic address halts.
- **Notes:** short-circuit evaluation of ∨ needed to avoid out-of-range j index (implicit).

## A.5 Instruction Tables (general definitions only)

### ℓ — `\instrlen` (macro unused; literal ℓ)
- **Kind:** local
- **Defined:** pvm.tex:278-281
- **Definition:** `ℓ ≡ skip(ı)`

### Decoder locals r_A, r_B, r_D, φ_A, φ_B, φ_D, φ'_A, φ'_B, φ'_D, l_X, l_Y, ν_X, ν_Y — `\immed`=ν
- **Kind:** local (redefined per subsubsection)
- **Defined:** pvm.tex:300-305, 318-322, 335-342, 358-363, 376-384, 409-419, 435-445, 468-477, 501-512, 573-584, 603-616, 632-644
- **Type:** r_* ∈ ℕ_13; l_* ∈ ℕ_5; ν ∈ ℕ_R (immediates) or ℤ (offsets, inferred)
- **Definition (pattern):** `r_A = min(12, ζ_{ı+1} mod 16)`, `r_B = min(12, ⌊ζ_{ı+1}/16⌋)`; `l_X = min(4, ℓ)` / `min(4, ζ_{ı+1} mod 8)` / `min(4, ⌊ζ_{ı+1}/16⌋ mod 8)` / `min(4, ζ_{ı+2} mod 8)`; `l_Y = min(4, max(0, ℓ − l_X − 1))` (−2 in A.5.12); `ν_X = 𝒳_{l_X}(E^{-1}_{l_X}(ζ_{ı+…⋯+l_X}))`; offsets `ν = ı + 𝒵_{l}(E^{-1}_l(…))`; A.5.3 `ν_X = E^{-1}_8(ζ_{ı+2⋯+8})`
- **Meaning:** operand decoding for each argument category; see 05b.
- **Overloading:** r_A/r_D roles swap between categories (two-reg A.5.9: r_D = low nibble, r_A = high nibble; A.5.10: r_A low, r_B high). ν_X is ≡ in some blocks and = in others (presentation). φ'_B defined but never used.
- **Notes:** offset ν can be negative (no type), feeding sjump/branch → panic since ∉ϖ.

### smod — `\smod`
- **Kind:** function
- **Defined:** pvm.tex:733-741
- **Type:** ⟨ℤ, ℤ⟩ → ℤ
- **Definition:** `a if b=0; sgn(a)·(|a| mod |b|) otherwise`
- **Depends on:** sgn (undefined in paper — standard), |·| as absolute value
- **Overloading:** |·| normally sequence length in this paper.

### rtz — `\rtz`
- **Kind:** function
- **Defined:** pvm.tex:744-752
- **Type:** ℤ → ℤ (stated); applied to rationals (Q-PVM-17)
- **Definition:** `⌈x⌉ if x<0; ⌊x⌋ otherwise`

## A.6 Host Call Definition

### Ψ_H^*
- **Kind:** function
- **Defined:** pvm.tex:758-782
- **Type:** ⟨𝔹, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄, Ω⟨X⟩, X⟩ → ⟨{☇,∞,■} ∪ {F}×ℕ_R, ℕ_R, ℕ_G, 𝔹ool, ⟦ℕ_R⟧₁₃, 𝕄, X⟩
- **Definition:** let `(ε',ı',ϱ',ϱ̃',φ',μ') = Ψ(p,ı,ϱ,ϱ̃,φ,μ)`: return it with 𝔵 if ε' terminal/fault; recurse `Ψ_H^*(p, ı'', ϱ'', ϱ̃', φ'', μ'', f, 𝔵'')`, ı''=ı'+1+skip(ı'), if ε'=ħ×h and f(h,ϱ',φ',μ',𝔵)=(▸,ϱ'',φ'',μ'',𝔵''); return `(ε'',ı',ϱ'',ϱ̃',φ'',μ'',𝔵'')` if f's ε''∈{☇,∞}
- **Depends on:** Ψ, skip, Ω
- **Meaning:** run the PVM, servicing host calls via f.
- **Notes:** skip here needs k of the program, unavailable (only p) — Q-PVM-5.

### Ψ_H
- **Kind:** function
- **Defined:** pvm.tex:783
- **Definition:** `Ψ_H(p,ı,ϱ,φ,μ,f,𝔵) ≡ Ψ_H^*(p,ı,ϱ,⊥,φ,μ,f,𝔵)`
- **Type:** (inferred) as Ψ_H^* minus the flag input
- **Meaning:** host-call loop starting with block gas not yet charged.

### Ω⟨X⟩ — `\contextmutator`
- **Kind:** set
- **Defined:** pvm.tex:784
- **Definition:** `⟨ℕ, ℕ_G, ⟦ℕ_R⟧₁₃, 𝕄, X⟩ → ⟨{▸,☇,∞}, ℕ_G, ⟦ℕ_R⟧₁₃, 𝕄, X⟩`
- **Meaning:** host-call handler type.
- **Overloading:** Ω used for host functions Ω_G etc. in pvm_invocations.tex.

### f, 𝔵 (`\context`), h, ε', ε'', ı'', ϱ'', φ'', μ'', 𝔵''
- **Kind:** local
- **Defined:** pvm.tex:765-779
- **Meaning:** handler, context, host-call id, results of Ψ and of f.
- **Overloading:** 𝔵 vs bold x (different glyphs but visually close).

## A.7 Standard Program Initialization

### q — `\jam¬blob` (inferred)
- **Kind:** local
- **Defined:** pvm.tex:794
- **Type:** 𝔹
- **Meaning:** standard JAM program blob (metadata, RO data, RW data, sizes, code).

### a (bold)
- **Kind:** local
- **Type:** 𝔹[:𝖹_I]
- **Meaning:** argument data.

### Y
- **Kind:** function
- **Defined:** pvm.tex:796-803
- **Type:** ⟨𝔹, 𝔹[:𝖹_I]⟩ → ⟨𝔹, ⟦ℕ_R⟧₁₃, 𝕄⟩?
- **Definition:** `(p,φ,μ) when ∃!(p,o,w,z,s) satisfying eq:jamblobformat and eq:ramlayoutfits; ∅ otherwise` with μ per eq:memlayout, φ per eq:registers
- **Depends on:** E, E_n, 𝖹_Z, 𝖹_I, 𝖹_P, P, Z
- **Meaning:** decode program blob and build initial registers/RAM.
- **Overloading:** Y used elsewhere? (check other slices).
- **Notes:** m not in the ∃! tuple (Q-PVM-18).

### m, o, w, z, s
- **Kind:** local
- **Defined:** pvm.tex:806, :855
- **Type:** blobs m, o, w; z ∈ ℕ_{2^16}, s ∈ ℕ_{2^24} (from E_2, E_3)
- **Definition:** `E(↕m) ⌢ E_3(|o|) ⌢ E_3(|w|) ⌢ E_2(z) ⌢ E_3(s) ⌢ o ⌢ w ⌢ E_4(|p|) ⌢ p = q`
- **Meaning:** metadata, read-only data, read-write data, extra heap pages, stack size.

### 𝖹_Z — `\Cpvminitzonesize`, 𝖹_I — `\Cpvminitinputsize`
- **Kind:** constant
- **Defined:** pvm.tex:807
- **Definition:** `𝖹_Z = 2^16, 𝖹_I = 2^24`

### P(x) — `\rnp`, Z(x) — `\rnq`
- **Kind:** function
- **Defined:** pvm.tex:808
- **Definition:** `P(x) ≡ 𝖹_P⌈x/𝖹_P⌉`, `Z(x) ≡ 𝖹_Z⌈x/𝖹_Z⌉`
- **Overloading:** P and Z are heavily reused glyphs (e.g. 𝔓; 𝒵; 𝖹 constants); also used in pvm_invocations.tex:337.

### eq:ramlayoutfits
- **Kind:** predicate
- **Defined:** pvm.tex:810
- **Definition:** `5𝖹_Z + Z(|o|) + Z(|w| + z𝖹_P) + Z(s) + 𝖹_I ≤ 2^32`

### μ (initial layout), eq:memlayout
- **Kind:** intermediate state
- **Defined:** pvm.tex:813-845
- **Definition:** zones: o at 𝖹_Z (R), w at 2𝖹_Z+Z(|o|) (W) plus heap up to P(|w|)+z𝖹_P, stack ending at 2^32−2𝖹_Z−𝖹_I (W, size P(s)), args at 2^32−𝖹_Z−𝖹_I (R), else (0, ∅). Full text pvm.tex:814-844.
- **Notes:** R, W here are access values from overview.tex:177 (typeset `\text{R}` there vs math R here).

### φ (initial), eq:registers
- **Kind:** intermediate state
- **Defined:** pvm.tex:846-854
- **Definition:** `φ_0 = 2^32−2^16, φ_1 = 2^32−2𝖹_Z−𝖹_I, φ_7 = 2^32−𝖹_Z−𝖹_I, φ_8 = |a|, else 0`
- **Meaning:** return address = halt magic, stack pointer, argument pointer/length.

## A.8 Argument Invocation Definition

### Ψ_M
- **Kind:** function
- **Defined:** pvm.tex:860-883
- **Type:** ⟨𝔹, ℕ_R, ℕ_G, 𝔹[:𝖹_I], Ω⟨X⟩, X⟩ → ⟨ℕ_G, 𝔹 ∪ {☇,∞}, X⟩
- **Definition:** `(0,☇,𝔵) if Y(q,a)=∅; R(ϱ, Ψ_H(p,ı,ϱ,φ,μ,f,𝔵)) if Y(q,a)=(p,φ,μ)`
- **Depends on:** Y, Ψ_H, R
- **Meaning:** run a standard program with arguments, return gas used and output.

### R (Ψ_M where-local), u
- **Kind:** local
- **Defined:** pvm.tex:869-879
- **Definition:** `(u,∞,𝔵') if ε=∞; (u, μ'_{φ'_7…+φ'_8}, 𝔵') if ε=■ ∧ ℕ_{φ'_7…+φ'_8} ⊆ V_μ'; (u,[],𝔵') if ε=■ otherwise; (u,☇,𝔵') otherwise`, `u = ϱ − ϱ'`
- **Overloading:** R = read-only access value in eq:memlayout (same appendix); 𝕣 / ℝ elsewhere.
- **Notes:** pattern has 6 components but Ψ_H returns 7 (Q-PVM-19).

## A.9 Gas Cost Model

### 𝕊 — `\gas¬sim¬ty`
- **Kind:** record
- **Defined:** pvm.tex:943-952
- **Definition:** `⟨ı: ℕ_R ∪ {∅}, c: ℕ, d: ℕ, e: ℕ, t: 𝔼, r: ⟦ℝ⟧⟩`
- **Meaning:** gas simulation state.
- **Overloading:** 𝕊 = partial state `\partialstate` (preamble.tex:632). Cross-section clash.

### Fields ı, c (cycles), d (decode slots), e (starts left), t (exec units), r (ROB)
- **Kind:** field
- **Defined:** pvm.tex:941-951
- **Overloading:** c also code blob/ROB c; t also ROB t; r also ROB regs field r and read-index set r.

### ℝ — `\rob¬entry¬ty`
- **Kind:** record
- **Defined:** pvm.tex:956-964
- **Definition:** `⟨s: {DEC, WAIT, EXE, FIN, ∅}, c: ℕ, p ⊆ ℕ, r ⊆ ℕ_13, t: 𝔼⟩`
- **Overloading:** ℝ = work-report set `\workreport` (preamble.tex:517) and conventionally the reals. Cross-section clash.
- **Notes:** p and r written as "p ⊆ ℕ" not "p ∈ 𝒫(ℕ)" field syntax.

### Fields s (state), c (cycles left), p (deps), r (clobbered regs), t (units)
- **Kind:** field
- **Defined:** pvm.tex:954-963
- **Overloading:** s also stack size in Y; p also program blob.

### DEC, WAIT, EXE, FIN
- **Kind:** constant
- **Defined:** pvm.tex:921-927

### 𝔼 — `\execunits¬ty`
- **Kind:** record
- **Defined:** pvm.tex:968-976
- **Definition:** `⟨A: ℕ, L: ℕ, S: ℕ, M: ℕ, D: ℕ⟩`
- **Overloading:** 𝔼 = work-error set `\workerror` (preamble.tex:367). Cross-section clash.

### A, L, S, M, D (fields)
- **Kind:** field
- **Meaning:** ALU, load, store, multiply, divide units.
- **Overloading:** single capitals reused widely; `\S`, `\A` tokens in pvm.tex:25-26 (unused); S also subscript of 𝔓_S.

### +, − on 𝔼; <, >, ≤, ≥ on 𝔼
- **Kind:** operator/notation
- **Defined:** pvm.tex:980-994
- **Definition:** memberwise; comparisons are conjunctions over members
- **Notes:** ⊕ reused as a metavariable for an operator while ⊕ is XOR in A.5. Subtraction on ℕ may go negative (not in this use: guarded by 𝔖 check).

### š (r̆) — `\inst¬srcregs`, ř — `\inst¬dstregs`
- **Kind:** function
- **Defined:** pvm.tex:996 (prose)
- **Type:** (𝔹, 𝕓, ℕ_R) → 𝒫(ℕ_13) (inferred)
- **Definition:** prose: registers read/written per the A.5 equations; ecalli ∅; cmov* destination also a source.
- **Notes:** prose-only; needs a hand-written table per instruction (Q-PVM-21).

### č — `\cost¬cycles`, ď — `\cost¬decodeslots`, x̌ — `\cost¬execunits`
- **Kind:** function
- **Defined:** pvm.tex:998, values in gas table pvm.tex:1227-1399
- **Type:** (𝔹, 𝕓, ℕ_R) → ℕ; x̌ → 𝔼 (inferred)

### ϱ^Δ — `\gascostforblock`
- **Kind:** function
- **Defined:** pvm.tex:1002-1010, eq:gascostforblock
- **Type:** ⟨𝔹, 𝕓, ℕ_R⟩ → ℕ
- **Definition:** `max(x^final_c − 3, 1)`, `x^final = 𝔛(c,k,x^init)`, `x^init = (ı, 0, 4, 5, (4,4,4,1,1), [])`
- **Meaning:** block gas cost = simulated cycles − 3, min 1.

### x^init, x^final
- **Kind:** local

### 𝔛 — `\gas¬sim`
- **Kind:** function
- **Defined:** pvm.tex:1014-1025
- **Type:** ⟨𝔹, 𝕓, 𝕊⟩ → 𝕊
- **Definition:** `𝔛(c,k,𝔛'(c,k,x)) when x_ı≠∅ ∧ ď(c,k,x_ı) ≤ x_d ∧ l<32; 𝔛(c,k,𝔛''(x)) when 𝔖(x)≠∅ ∧ x_e>0; x when x_ı=∅ ∧ l=0; 𝔛(c,k,𝔛'''(x)) otherwise`; `l = |[r | r ∈ x_r, r_s ≠ ∅]|`
- **Depends on:** 𝔛', 𝔛'', 𝔛''', 𝔖, ď
- **Notes:** `\orderedin` notation for ordered membership. 32 = ROB capacity (unnamed constant).

### l — local of 𝔛
- **Kind:** local — live ROB entries.

### 𝔛', 𝔛^mov, 𝔛^dec, 𝔛'', 𝔛'''
- **Kind:** function
- **Defined:** :1030-1037, :1042-1057, :1062-1080, :1085-1095, :1115-1136
- **Definition (key parts):** 𝔛' dispatches on `ı<|c| ∧ c_ı = move_reg`. 𝔛^mov: advance ı, d−1, propagate clobber sets through move. 𝔛^dec: `x'_ı = ∅ if ζ_ı ∈ T else ı+1+skip(ı)`; `d −= ď`; clear clobbers of r from older entries; append `(DEC, č, p, ř, x̌)` with p = older entries whose clobbers intersect sources. 𝔛'': `e−1`, `t −= x_r[n]_t`, state[n]=EXE for n=𝔖(x). 𝔛''': d=4, e=5, c+1, return units of entries finishing (EXE ∧ c=1), state transitions DEC→WAIT, EXE∧c=0→FIN, prefix-all-done→∅, decrement c for EXE.
- **Notes:** in 𝔛' and 𝔛^dec "ı" means x_ı (unbound) and `c_ı = move_reg` compares an octet to a mnemonic. 𝔛^dec's locals r, c, t, p, r shadow field names. 𝔛^dec rebinds c ↦ ζ. 𝔛'' and 𝔛''' are typed 𝕊→𝕊 though 𝔛''' not needing c,k is fine.

### 𝔖 — `\find¬readytostart`, s (local)
- **Kind:** function
- **Defined:** pvm.tex:1100-1110
- **Type:** 𝕊 → ℕ ∪ {∅}
- **Definition:** `∅ if s=∅; min(s)`, `s = {j | state=WAIT ∧ t_j ≤ x_t ∧ ∀k∈p_j: c_k = 0}`
- **Notes:** "s = ∅" compares a set to `\none` (∅ is both empty set and none).

### 4, 5 — `\const¬maxdecodepercycle`, `\const¬maxstartpercycle`
- **Kind:** constant (macros only; typeset as literals)
- **Defined:** pvm.tex:928-929

## A.10 Gas Cost Tables

### 𝔓
- **Kind:** function
- **Defined:** pvm.tex:1143-1150
- **Type:** (ℕ, ℕ, 𝔹, 𝕓, ℕ_R) → ℕ
- **Definition:** `a if š(c,k,ı) ∩ ř(c,k,ı) ≠ ∅; b otherwise`
- **Overloading:** 𝔓 vs P(x).

### 𝔓_S
- **Kind:** function
- **Defined:** pvm.tex:1155-1165
- **Definition:** `a if φ_A = φ_D; b otherwise`, where (c,k,ı) ↦ (φ_A, φ_D) by decoding
- **Notes:** compares register *values*, should be indices (Q-PVM-4).

### 𝔪
- **Kind:** constant
- **Defined:** pvm.tex:1172-1174
- **Definition:** `𝔪 ≡ 25`
- **Meaning:** load cycle cost (stores use literal 25).

### 𝔟, ı_target
- **Kind:** function, local
- **Defined:** pvm.tex:1178-1190
- **Type:** (𝔹, ℕ_R) → ℕ
- **Definition:** `1 if ı_target < 0 ∨ {ζ_{ı+1+skip(ı)}, ζ_{ı_target}} ∩ {unlikely, trap} ≠ ∅; 20 otherwise`
- **Notes:** ı_target prose-defined; ζ indexed with possibly negative index guarded by ∨; skip needs k not in signature.

### Gas cost table
- **Kind:** table (č, ď, x̌_A…x̌_D per instruction)
- **Defined:** pvm.tex:1227-1399; macros :1192-1222
- **Notes:** see 05b for per-row values.
