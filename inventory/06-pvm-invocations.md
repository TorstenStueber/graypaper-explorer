# Appendix B — Virtual Machine Invocations (text/pvm_invocations.tex)

Source: graypaper v0.8.0, commit 561d3c5. Questions: `questions/06-pvm-invocations.md` (Q-INV-*, Q-HOST-*).

Locally defined macros: `\local¬basestate` = `\ao¬poststate` (typesets as the partial-state glyph, written **e** below; :143, undefined at :270), `\local¬postxferstate` = **s** (:144, never undefined), `\local¬desiredid` = i (:654, undefined at :1195).
Shared macros used (preamble.tex): `\registers`=φ, `\memory`=μ, `\mem`=μ (pvm.tex:9, same glyph, other macro), `\gascounter`=ϱ, `\context`=𝔵, `\execst`=ε, `\contextmutator`=Ω⟨·⟩, `\fnmemgas`=𝒢, `\segoff`=ς, `\pvm¬instance`=𝕀, `\pvm¬module`=𝔹, `\pvm¬module¬map`=**c**, `\implications`=𝕃, `\imX`=**x**, `\imY`=**y**, `\jam¬blob`=𝔧, `\histlookup`=Λ, `\none`=∅, `\error`=∇, `\oog`=∞, `\panic`=☇, `\host`=ħ, `\halt`=■, `\fault`=ꟻ, `\continue`=▸, `\readable{μ}`=𝕍_μ, `\writable{μ}`=𝕍*_μ, `\valcount`=𝕍, `\Nrange{a}{b}`=ℕ_{a…+b}, `\Nclamp{a}{b}`=ℕ_{a…b}, `\subrange{a}{b}`=_{a…+b}, `\interval{a}{b}`=_{a…b}, `\effectivesupervisor{d}{s}`=d[s]_e, `\zerohash`=ℍ_0, `\serviceid`=ℕ_S, `\preimagelen`=ℕ_P, `\gas`=ℕ_G, `\pvmreg`=ℕ_R, `\coreindex`=ℕ_C.
Register-memory pattern used throughout: "read" = ℕ_{o…+l} ⊆ 𝕍_μ, "write" = ℕ_{o…+l} ⊆ 𝕍*_μ; |∅| = 0 by notation.tex:47.

## B.1 Host-Call Result Constants (pvm_invocations.tex:5-29)

### NONE — `\mathtt{NONE}`
- **Kind:** constant
- **Defined:** pvm_invocations.tex:8
- **Type:** ℕ_R (2^64−1) (inferred: register value)
- **Definition:** `\mathtt{NONE} = 2^{64} - 1`
- **Depends on:** —
- **Meaning:** Host-call result: the requested item does not exist.
- **Overloading:** Same numeric value as the "self" sentinel 2^64−1 used in φ_7 of many host calls (Ω_L, Ω_R, Ω_W, Ω_I, Ω_N, Ω_V, Ω_U, Ω_T, Ω_Q, Ω_S, Ω_F, Ω_Aries, Ω_H, Ω_Γ "i", Ω_B "D") — not named there.
- **Notes:** Also returned as l by Ω_W when no previous value.

### WHAT — `\mathtt{WHAT}`
- **Kind:** constant
- **Defined:** :9
- **Type:** ℕ_R
- **Definition:** `2^{64} - 2`
- **Depends on:** —
- **Meaning:** Unknown host-call identifier (returned by the fall-through branch of every F).
- **Overloading:** —

### OOB — `\mathtt{OOB}`
- **Kind:** constant
- **Defined:** :10
- **Type:** ℕ_R
- **Definition:** `2^{64} - 3`
- **Meaning:** Inner-PVM memory range inaccessible (used only by Ω_P, Ω_O).
- **Depends on:** —
- **Overloading:** —

### WHO — `\mathtt{WHO}`
- **Kind:** constant
- **Defined:** :11
- **Type:** ℕ_R
- **Definition:** `2^{64} - 4`
- **Depends on:** —
- **Meaning:** Index unknown (service id, inner-machine id, module handle).
- **Overloading:** —

### FULL — `\mathtt{FULL}`
- **Kind:** constant
- **Defined:** :12
- **Type:** ℕ_R
- **Definition:** `2^{64} - 5`
- **Depends on:** —
- **Meaning:** Storage/threshold full, or resource already allocated (Ω_W, Ω_S, Ω_E, Ω_Γ, Ω_M, Ω_N).
- **Overloading:** —

### CORE — `\mathtt{CORE}`
- **Kind:** constant
- **Defined:** :13
- **Type:** ℕ_R
- **Definition:** `2^{64} - 6`
- **Depends on:** —
- **Meaning:** Core index unknown (Ω_A only).
- **Overloading:** —

### CASH — `\mathtt{CASH}`
- **Kind:** constant
- **Defined:** :14
- **Type:** ℕ_R
- **Definition:** `2^{64} - 7`
- **Depends on:** —
- **Meaning:** Insufficient funds (Ω_N, Ω_T).
- **Overloading:** —

### LOW — `\mathtt{LOW}`
- **Kind:** constant
- **Defined:** :15
- **Type:** ℕ_R
- **Definition:** `2^{64} - 8`
- **Depends on:** —
- **Meaning:** Gas limit too low (Ω_T only).
- **Overloading:** —

### HUH — `\mathtt{HUH}`
- **Kind:** constant
- **Defined:** :16
- **Type:** ℕ_R
- **Definition:** `2^{64} - 9`
- **Depends on:** —
- **Meaning:** Operation invalid / insufficiently privileged.
- **Overloading:** —

### OK — `\mathtt{OK}`
- **Kind:** constant
- **Defined:** :17
- **Type:** ℕ_R
- **Definition:** `\mathtt{OK} = 0`
- **Depends on:** —
- **Meaning:** General success.
- **Overloading:** Numerically equal to HALT = 0 and to legitimate returned lengths/ids 0 (Q-INV-2).

### HALT, PANIC, FAULT, HOST, OOG — `\mathtt{HALT}` … `\mathtt{OOG}`
- **Kind:** constant (five)
- **Defined:** :22-26
- **Type:** ℕ_R
- **Definition:** `HALT = 0, PANIC = 1, FAULT = 2, HOST = 3, OOG = 4`
- **Depends on:** —
- **Meaning:** Inner-PVM exit codes returned in φ'_7 by Ω_K (invoke).
- **Overloading:** Textual twins of exit-reason glyphs ■, ☇, ꟻ, ħ, ∞ (pvm.tex). OOG/`\oog` vs `OOG` mnemonic; HALT=OK=0.
- **Notes:** :29 "return codes for a host-call-request exit are any non-zero value less than 2^64−13" — unclear (Q-INV-1).

## B.2 Is-Authorized Invocation (:31-54)

### Ψ_I — (no macro)
- **Kind:** function
- **Defined:** :34-44, eq:isauthinvocation
- **Type:** ⟨ℙ, ℕ_C⟩ → ⟨𝔹 ∪ 𝔼, ℕ_G⟩
- **Definition:** `(p, c) ↦ (BAD, 0) if p_u = ∅; (BIG, 0) if |p_u| > W_A; (r, u) otherwise, where (u, r, ∅) = Ψ_M(p_u, 0, G_I, E_2(c), F, ∅)`
- **Depends on:** ℙ, ℕ_C, 𝔼, Ψ_M, p_u (`\wp¬authcode`), W_A, G_I, E_2, F (Is-Authorized), BAD, BIG
- **Meaning:** Runs the work-package's authorizer code on the core index; returns authorizer trace (or error) and gas used.
- **Overloading:** p here is `\wpX` (work-package); c = core (c also = `\pvm¬module¬map` bold c, code hash c, page count c, exit reason c in Ω_K).
- **Notes:** Called at work_packages_and_reports.tex:213. 𝔼 ⊇ {∞, ☇} so Ψ_M's result fits.

### u, r (in Ψ_I) — locals
- **Kind:** local
- **Defined:** :42
- **Type:** ℕ_G; 𝔹 ∪ {☇, ∞}
- **Definition:** `(u, r, ∅) = Ψ_M(…)`
- **Depends on:** Ψ_M
- **Meaning:** Gas used; authorizer output/trace.
- **Overloading:** u also `\sa¬supervisor`, `\dx¬destsupervisor`; r also `\pr¬registrar`, `\sa¬created`, Ω_B register r, Ω_Z mode r.

### F (Is-Authorized) — (no macro)
- **Kind:** function (context mutator)
- **Defined:** :45-53, eq:isauthorizedmutator
- **Type:** Ω⟨{∅}⟩ = ⟨ℕ, ℕ_G, ⟦ℕ_R⟧₁₃, 𝕄, {∅}⟩ → ⟨{▸,☇,∞}, ℕ_G, ⟦ℕ_R⟧₁₃, 𝕄, {∅}⟩
- **Definition:** `(n, ϱ, φ, μ, ∅) ↦ Ω_G(ϱ,φ,μ,∅) if n=gas; Ω_♊(ϱ,φ,μ,∅, p_u) if n=grow_heap; Ω_Y(ϱ,φ,μ,∅, p, ∅,∅,∅,∅,∅,∅) if n=fetch; (∞, 0, φ', μ, ∅) if ϱ < M_∅; (▸, ϱ−M_∅, φ', μ, ∅) otherwise, where φ' = φ except φ'_7 = WHAT`
- **Depends on:** Ω_G, Ω_♊, Ω_Y, M_∅ (`\Cgasunknown`), WHAT, p (free, from Ψ_I)
- **Meaning:** Host-call dispatcher for Is-Authorized: only gas, grow_heap, fetch.
- **Overloading:** F is redefined three times (Ψ_I, Ψ_R, Ψ_A) with different context types; n here = host-call index (n also fetch "entropy" param, Ω_M new-id, Ω_B register, Ω_P/Ω_O/Ω_Z/Ω_K/Ω_X machine id).
- **Notes:** F closes over p from Ψ_I. Host-call names `gas` etc. denote the numeric identifiers from the tables (gas=0, grow_heap=1, fetch=2).

### φ' (fall-through) — local
- **Kind:** local
- **Defined:** :52 (also :106, :222)
- **Type:** ⟦ℕ_R⟧₁₃
- **Definition:** `φ' = φ except φ'_7 = WHAT`
- **Depends on:** WHAT
- **Meaning:** Registers after an unknown host call.
- **Overloading:** φ' is also the generic post-state registers of every host function (:287).

## B.3 Refine Invocation (:56-117)

### D — `\Cexpungeperiod`
- **Kind:** constant
- **Defined:** :61-63 (value also definitions.tex:262)
- **Type:** ℕ (timeslots)
- **Definition:** `D ≡ L + 4,800 = 19,200`
- **Depends on:** L (`\Cmaxlookupanchorage` = 14,400, definitions.tex:273)
- **Meaning:** Preimage expunge period: min age before a forgotten preimage may be dropped; 4,800 slots = 8 h margin.
- **Overloading:** 𝖣 — sans-serif; distinct from italic d/D locals (D in Ω_B).
- **Notes:** Consistent with definitions.tex (14,400+4,800=19,200). Used in Ω_F, Ω_Y constants.

### 𝕀 — `\pvm¬instance`
- **Kind:** record
- **Defined:** :67-69, eq:innerpvm
- **Type:** ⟨𝔭 ∈ 𝔹, **u** ∈ 𝕄, i ∈ ℕ_R, g̃ ∈ 𝔹ool, h ∈ ℕ⟩
- **Definition:** `\pvm¬instance \equiv \tuple{\isa{\pg¬code}{\blob}, \isa{\pg¬ram}{\ram}, \isa{\pg¬pc}{\pvmreg}, \isa{\pg¬gaschargedflag}{\bool}, \isa{\pg¬handle}{\N}}`
- **Depends on:** 𝔹, 𝕄, ℕ_R, 𝔹ool
- **Meaning:** An inner PVM instance in Refine: code, RAM, PC, gas-charged-for-block flag, module handle it came from.
- **Overloading:** 𝕀 vs `\workitem`? (check other slices); fields 𝔭/**u**/i/g̃/h heavily overloaded (see below).
- **Notes:** Prose order (blob, counter, RAM, flag, handle) differs from tuple order (blob, RAM, counter, flag, handle) — tuple order is what Ω_M uses.

### 𝔭 — `\pg¬code` (= `\pvm¬blob`)
- **Kind:** field of 𝕀
- **Defined:** :68
- **Type:** 𝔹
- **Definition:** field
- **Depends on:** —
- **Meaning:** PVM program blob (as accepted by deblob, not a JAM blob).
- **Overloading:** Same glyph as Ψ's program blob argument (pvm.tex).

### **u** — `\pg¬ram`
- **Kind:** field of 𝕀
- **Defined:** :68
- **Type:** 𝕄
- **Definition:** field
- **Depends on:** —
- **Meaning:** Inner instance RAM.
- **Overloading:** **u** also local initial RAM in Ω_M, local RAM in Ω_Z (and **u**' result), Ψ's **u**' in Ω_K; `\wp¬authcode` is also **u**; u (non-bold) `\sa¬supervisor`.

### i — `\pg¬pc`
- **Kind:** field of 𝕀
- **Defined:** :68
- **Type:** ℕ_R
- **Definition:** field
- **Depends on:** —
- **Meaning:** Inner instance instruction counter.
- **Overloading:** i is also: work-item index in Ψ_R / Ω_Y, `\im¬nextfreeid`, `\sa¬items`, `\local¬desiredid`, Ω_M register i, Ω_Γ register i, check's argument, Ψ_A's comprehension variable.

### g̃ — `\pg¬gaschargedflag`
- **Kind:** field of 𝕀
- **Defined:** :68
- **Type:** 𝔹ool
- **Definition:** field
- **Depends on:** —
- **Meaning:** Whether gas for the current basic block was already charged.
- **Overloading:** pvm.tex uses `\gaschargedflag` (ϱ̃) for the same concept — different glyph (g̃ vs ϱ̃) (Q-INV-6).

### h — `\pg¬handle`
- **Kind:** field of 𝕀
- **Defined:** :68
- **Type:** ℕ
- **Definition:** field
- **Depends on:** —
- **Meaning:** Handle (key in **c**) of the compiled module the instance came from.
- **Overloading:** h also: Ω_M register (handle arg), hash pointer h in Ω_H/Ω_L, hash h in Ω_Q/Ω_S/Ω_F/Ω_♉, heap pointer h in Ω_♊, host-call id h in Ω_K (c = ħ × h).

### Ψ_R — (no macro)
- **Kind:** function
- **Defined:** :74-88, eq:refinvocation
- **Type:** ⟨ℕ_C, ℕ, ℙ, 𝔹, ⟦⟦𝕁⟧⟧, ℕ⟩ → ⟨𝔹 ∪ 𝔼, ⟦𝕁⟧, ℕ_G⟩
- **Definition:** `(c, i, p, r, ī, ς) ↦ (BAD, [], 0) if w_s ∉ K(δ) ∨ 𝔧 = ∅; (BIG, [], 0) if |𝔧| > W_C; otherwise let a = E(c, i, w_s, ↕w_y, H(p)), (u, o, (m, c, e)) = Ψ_M(𝔧, 0, w_g, a, F, (∅, ∅, [])): (o, [], u) if o ∈ {∞, ☇}; (o, e, u) otherwise; where w = p_w[i], 𝔧 = Λ(δ[w_s], (p_x)_t, w_c)`
- **Depends on:** δ (`\accounts`, implicit "recent" state), Λ, Ψ_M, F (Refine), E, ↕, H (Blake2b), W_C, p_w, p_x (`\wp¬context`), w_s, w_c, w_y, w_g, BAD, BIG
- **Meaning:** Runs a work-item's Refine code, returning output/error, exported segments and gas used.
- **Overloading:** c (core) vs bold **c** (module map) in the same formula; i (item index) vs ī (imports).
- **Notes:** Called at work_packages_and_reports.tex:226 with matching arg order. δ is not a parameter — "some recent state" (prose :73). H(p) hashes a non-blob (Q-INV-8).

### c, i, p, r, ī, ς (Ψ_R parameters)
- **Kind:** local (parameters)
- **Defined:** :78
- **Type:** ℕ_C; ℕ; ℙ; 𝔹; ⟦⟦𝕁⟧⟧; ℕ
- **Definition:** arguments
- **Depends on:** —
- **Meaning:** core; work-item index; work-package; authorizer trace; imports of all items; export segment offset (number of segments exported by earlier items).
- **Overloading:** ς = `\segoff` (only here and Ω_E); r also many (see Ψ_I).

### a, u, o, w, 𝔧 (Ψ_R where-locals); (m, c, e)
- **Kind:** local
- **Defined:** :82-86
- **Type:** a ∈ 𝔹; u ∈ ℕ_G; o ∈ 𝔹 ∪ {☇, ∞}; w ∈ 𝕎 (work item, inferred); 𝔧 ∈ 𝔹? ; refine context
- **Definition:** as in Ψ_R
- **Depends on:** see Ψ_R
- **Meaning:** argument blob; gas used; output; the work item; the (historically looked-up) JAM code blob.
- **Overloading:** 𝔧 `\jam¬blob` also the Accumulate code blob and grow_heap parameter; w also `\im¬modifiedaccounts` bold **w** and Ω_K register vector **w**.

### F (Refine) — (no macro)
- **Kind:** function (context mutator)
- **Defined:** :89-116, eq:refinemutator
- **Type:** Ω⟨⟨𝔻⟨ℕ→𝕀⟩, 𝔻⟨ℕ→𝔹⟩, ⟦𝕁⟧⟩⟩
- **Definition:** dispatch on n: gas→Ω_G; grow_heap→Ω_♊(…, 𝔧); fetch→Ω_Y(…, p, ℍ_0, r, i, ī, x̄, ∅); historical_lookup→Ω_H(…, w_s, δ, (p_x)_t); export→Ω_E(…, ς); compile→Ω_Γ(…, w_s, δ, (p_x)_t); machine→Ω_M; peek→Ω_P; poke→Ω_O; pages→Ω_Z; invoke→Ω_K; expunge→Ω_X; else WHAT with M_∅ charge (as Is-Authorized).
- **Depends on:** all Refine/general host functions, ℍ_0 (zero hash), x̄, w, 𝔧, δ
- **Meaning:** Host-call dispatcher for Refine.
- **Overloading:** see F (Is-Authorized).
- **Notes:** passes ℍ_0 as "entropy" n to fetch (Q-INV-9).

### x̄ — (no macro)
- **Kind:** local
- **Defined:** :107-115
- **Type:** ⟦⟦𝔹⟧⟧
- **Definition:** `x̄ = [[x | (H(x), |x|) <- w_x] | w <- p_w]`
- **Depends on:** p_w, w_x (`\wi¬extrinsics`), H
- **Meaning:** For each work item, its extrinsic blobs — the blob x whose hash/length matches each extrinsic reference.
- **Overloading:** x̄ notation vs bold **x** (= `\imX`, `\wi¬extrinsics`).
- **Notes:** Comprehension "binds" x by its hash — implicitly needs the preimage (available off-chain); paper doesn't say where x comes from (Q-INV-10).

## B.4 Accumulate Invocation (:119-270)

### 𝕃 — `\implications`
- **Kind:** record
- **Defined:** :124-133, eq:implications
- **Type:** ⟨s ∈ ℕ_S, e ∈ 𝕊, **w** ∈ ⟅ℕ_S⟆, i ∈ ℕ_S, **t** ∈ ⟦𝕥⟧, y ∈ ℍ?, **p** ∈ ⟅⟨ℕ_S, 𝔹⟩⟆⟩
- **Definition:** `\implications \equiv \tuple{\isa{\im¬id}{\serviceid}, \isa{\im¬state}{\partialstate}, \isa{\im¬modifiedaccounts}{\protoset{\serviceid}}, \isa{\im¬nextfreeid}{\serviceid}, \isa{\im¬xfers}{\defxfers}, \isa{\im¬yield}{\optional{\hash}}, \isa{\im¬provisions}{\protoset{\tuple{\serviceid, \blob}}}}`
- **Depends on:** ℕ_S, 𝕊 (partial state, accumulation.tex:137), 𝕥 (defxfer), ℍ, 𝔹
- **Meaning:** Accumulation context ("implications"): accumulating service id, partial state, modified-service set, next free service id, deferred transfers, yield hash, provided preimages.
- **Overloading:** 𝕃 — check other slices.
- **Notes:** Context of Ψ_A is the pair 𝕃×𝕃 written (**x**, **y**) (`\implicationspair`, `\imXY`); X² notation defined only in prose :123.

### s — `\im¬id`; e — `\im¬state`; **w** — `\im¬modifiedaccounts`; i — `\im¬nextfreeid`; **t** — `\im¬xfers`; y — `\im¬yield`; **p** — `\im¬provisions`
- **Kind:** field (7 fields of 𝕃)
- **Defined:** :126-132
- **Type:** as in 𝕃
- **Definition:** fields
- **Depends on:** —
- **Meaning:** see 𝕃.
- **Overloading:** Same glyphs as 𝕆 (`\acconeout`) fields e, **w**, **t**, y, **p** (by design). s: also service-id locals everywhere, `\dx¬source`, Ψ_A param s, Ω_N/Ω_♈ local s, Ω_P/Ω_O source offset s; **w**: also Ω_K register vector, work items `\wp¬workitems`; i: see `\pg¬pc`; **t**: also Ω_T transfer seq **t**; **p**: also privileges local **p** in Ω_B/Ω_N, `\sa¬preimages`, `\wc¬prerequisites`, Ω_Γ code **p**.

### **x**, **y** — `\imX`, `\imY`
- **Kind:** notation (context dimensions)
- **Defined:** :123, preamble.tex:471-472
- **Type:** 𝕃
- **Definition:** prose: regular dimension **x**, exceptional dimension **y**
- **Depends on:** 𝕃
- **Meaning:** Regular (committed on halt) and exceptional (committed on panic/OOG, set by checkpoint) contexts.
- **Overloading:** **x** also: `\ps¬privileges` (bold x, accumulation.tex), Ω_T/Ω_N mode x (italic), `\sa¬supervisorbalance` (italic x), `\wi¬extrinsics`, Ψ_A transfers seq **x**, Ω_E segment **x**. **y** also query pattern y.

### **x**_**s** — `\im¬self`
- **Kind:** operator/notation (derived field)
- **Defined:** :134-135
- **Type:** 𝔸 (service account)
- **Definition:** `x_s ≡ (x_e)_d[x_s]`
- **Depends on:** 𝕃, 𝕊_d
- **Meaning:** The accumulating service's own account.
- **Overloading:** `\im¬self` = bold **s** but `\im¬id` = italic s; bold **s** also `\local¬postxferstate`, `\sa¬storage`, Ω_Q local **s**.
- **Notes:** Partial: ∅ if the service has been removed from x_e — cannot happen (eject forbids self), but not stated.

### Ψ_A — (no macro)
- **Kind:** function
- **Defined:** :145-184, eq:accinvocation
- **Type:** ⟨𝕊, ℕ_T, ℕ_S, ℕ_G, ⟦𝕌 ∪ 𝕥⟧⟩ → 𝕆
- **Definition:** `(e, t, s, g, i) ↦ (e, w=∅, t=[], y=∅, u=0, p=[]) if s ∉ K(e_d); (e=s, w, [], ∅, 0, []) if 𝔧 = ∅ ∨ |𝔧| > W_C; C(Ψ_M(𝔧, 5, g, E(t, s, |i|), F, I(s, w, s)²)) otherwise`; where `𝔧 = e_d[s]_c`, `s = e except s_d[s]_b = e_d[s]_b + Σ_{r∈x, r_u=⊥} r_a, s_d[s]_x = e_d[s]_x + Σ_{r∈x, r_u=⊤} r_a`, `w = {s | r ∈ x}`, `x = [i | i <- i, i ∈ 𝕥]`
- **Depends on:** 𝕊, 𝕆 (accumulation.tex:326), 𝕌, 𝕥, Ψ_M, C, I, F (Accumulate), E, W_C, `\sa¬code` (accounts.tex:45), `\sa¬balance`, `\sa¬supervisorbalance`, `\dx¬destsupervisor`, `\dx¬amount`
- **Meaning:** Accumulate one service: credit incoming deferred transfers to it, then run its Accumulate code at PC 5 with (t, s, |items|), collapsing the context pair.
- **Overloading:** e is both input state and output field name; bold **s** (post-transfer state) vs italic s (service id) in the same lines; **i** (items) vs `\ps¬stagingset` **i**; t = timeslot vs `\ao¬defxfers` **t**.
- **Notes:** Called at accumulation.tex:346 as Ψ_A(e, τ', s, g, i^T ⧺ i^U). Provisions given as [] although typed as a set (Q-INV-12). Balance sums can overflow ℕ_B (Q-INV-13).

### e (Ψ_A input) — `\local¬basestate`
- **Kind:** local (parameter)
- **Defined:** :143, :152
- **Type:** 𝕊
- **Definition:** parameter
- **Depends on:** —
- **Meaning:** Partial state before this service's accumulation.
- **Overloading:** same macro/glyph as output field `\ao¬poststate`; also referenced free inside `check` (:263) (Q-INV-14).

### t, s, g, **i** (Ψ_A parameters)
- **Kind:** local (parameters)
- **Defined:** :152
- **Type:** ℕ_T; ℕ_S; ℕ_G; ⟦𝕌 ∪ 𝕥⟧
- **Definition:** arguments
- **Depends on:** —
- **Meaning:** timeslot; service id; gas limit; accumulation inputs (operand tuples and deferred transfers).
- **Overloading:** g also generic host-call gas cost g, `\dx¬gas`, `\sa¬minaccgas`, Ω_B local g; **i** see above.

### **s** — `\local¬postxferstate`; **w** (`\ao¬modifiedaccounts`, local); **x**; 𝔧 (Ψ_A)
- **Kind:** local
- **Defined:** :174-183
- **Type:** 𝕊; ⟅ℕ_S⟆; ⟦𝕥⟧; 𝔹?
- **Definition:** see Ψ_A
- **Depends on:** e, **x**, 𝕥 fields
- **Meaning:** State after crediting incoming transfers; {s} iff there are transfers; the transfers in **i**; the service's code.
- **Overloading:** as above. `\local¬postxferstate` never `\undef`'d.

### I — (no macro)
- **Kind:** function
- **Defined:** :185-197
- **Type:** ⟨𝕊, ⟅ℕ_S⟆, ℕ_S⟩ → 𝕃
- **Definition:** `(e, w, s) ↦ (s, e, w, i, t=[], y=∅, p=[])` where `i = check((E_4^{-1}(H(E(s, η'_0, H_t))) mod (2^32 − S − 2^8)) + S)`
- **Depends on:** check, E_4^{-1} (`\decode[4]`), H, η'_0 (`\entropyaccumulator'`), H_t (header timeslot), S (`\Cminpublicindex`)
- **Meaning:** Initial context; seeds the next-free service id pseudo-randomly.
- **Overloading:** I glyph vs `\Cmaxpackageitems` 𝖨 (sans), Ψ_I subscript.
- **Notes:** decode[4] applied to a 32-octet hash without slice (Q-INV-15); uses H_t whereas Ψ_A received t (Q-INV-16).

### F (Accumulate) — (no macro)
- **Kind:** function (context mutator)
- **Defined:** :198-223
- **Type:** Ω⟨⟨𝕃, 𝕃⟩⟩
- **Definition:** dispatch: gas→Ω_G, grow_heap→Ω_♊(…, 𝔧), fetch→Ω_Y(…, ∅, η'_0, ∅, ∅, ∅, ∅, **i**), read→Ω_R, write→Ω_W, lookup→Ω_L, info→Ω_I, bless→Ω_B, assign→Ω_A, designate→Ω_D, checkpoint→Ω_C, new→Ω_N(…, H_t), supervisor→Ω_V, upgrade→Ω_U, transfer→Ω_T, eject→Ω_J(…, H_t), query→Ω_Q, solicit→Ω_S(…, H_t), forget→Ω_F(…, H_t), yield→Ω_♉, provide→Ω_♈; else WHAT/M_∅.
- **Depends on:** all accumulate & general host functions, η'_0, H_t, 𝔧, **i**
- **Meaning:** Host-call dispatcher for Accumulate.
- **Overloading:** see above.

### C — (no macro)
- **Kind:** function
- **Defined:** :224-252
- **Type:** ⟨ℕ_G, 𝔹 ∪ {∞, ☇}, ⟨𝕃, 𝕃⟩⟩ → 𝕆
- **Definition:** `(u, o, (x, y)) ↦ (y_e, y_w, y_t, y_y, u, y_p) if o ∈ {∞, ☇}; (x_e, x_w, x_t, o, u, x_p) if o ∈ ℍ; (x_e, x_w, x_t, x_y, u, x_p) otherwise`
- **Depends on:** 𝕆, 𝕃, ℍ
- **Meaning:** Collapse: exceptional dimension on panic/OOG; regular otherwise; a 32-octet output overrides the yield.
- **Overloading:** C also `\Ccorecount` 𝖢 (sans).

### check — `\text{check}`
- **Kind:** function
- **Defined:** :260-266, eq:newserviceindex
- **Type:** ℕ_S → ℕ_S
- **Definition:** `check(i) ≡ i if i ∉ K(e_d); check((i − S + 1) mod (2^32 − 2^8 − S) + S) otherwise`
- **Depends on:** e (Ψ_A input — free variable), S
- **Meaning:** First id at or after i (cyclically within [S, 2^32−2^8)) not already a service.
- **Overloading:** —
- **Notes:** Non-terminating if all ids are taken (theoretical). Used in I and Ω_N.

## B.5 Host functions — common conventions (:278-300)

### Ω_□ form; ε*, ϱ*, φ*, μ*, 𝔵*
- **Kind:** operator/notation
- **Defined:** :282-289
- **Type:** `(ε* ∈ {▸,☇,∞}, ϱ* ∈ ℕ_G, φ* ∈ ⟦ℕ_R⟧₁₃, μ* ∈ 𝕄, 𝔵*) = Ω_□(ϱ ∈ ℕ_G, φ ∈ ⟦ℕ_R⟧₁₃, μ ∈ 𝕄, 𝔵, …)`
- **Definition:** `ϱ* ≡ max(ϱ − g, 0)` unless redefined; `(ε*, φ*, μ*, 𝔵*) ≡ (∞, φ, μ, 𝔵) if ϱ < g; (ε', φ', μ', 𝔵') otherwise`
- **Depends on:** g (per-function gas)
- **Meaning:** Final host-call result: OOG check wraps each function's ε', φ', μ', 𝔵'.
- **Overloading:** starred ϱ* etc. vs starred locals (**z***, **m***, μ*, f*, l*, i*) inside host functions.
- **Notes:** `\regs` writes ⟦ℕ_R⟧₁₃ (from pvm.tex). g may depend on the outcome (Ω_T, Ω_K) — circular-looking but well-founded.

### ε', φ', μ', 𝔵' defaults
- **Kind:** operator/notation
- **Defined:** :297-300
- **Type:** —
- **Definition:** `ε' ≡ ▸, φ' ≡ φ, μ' ≡ μ, 𝔵' ≡ 𝔵 except as indicated`
- **Depends on:** —
- **Meaning:** Frame rule: unspecified outputs unchanged.
- **Overloading:** —

### g (host-call gas)
- **Kind:** local (per host function)
- **Defined:** :282, per table
- **Type:** ℕ (inferred)
- **Definition:** per table
- **Depends on:** 𝖬_* constants (definitions.tex:308-378)
- **Meaning:** Gas cost of the host call.
- **Overloading:** g also Ψ_A gas param, `\dx¬gas`, `\sa¬minaccgas`, g_R in Ω_K, Ω_B pair (s, g).

### 𝒢 — `\fnmemgas`
- **Kind:** function
- **Defined:** :291-295, eq:fnmemgas
- **Type:** ⟨ℕ, ℕ⟩ → ℕ (inferred)
- **Definition:** `𝒢(L, ℓ) ≡ ⌈L·ℓ / 1024⌉`
- **Depends on:** —
- **Meaning:** Memory-size-proportional gas (L gas per KiB).
- **Overloading:** L also `\Cmaxlookupanchorage` 𝖫 (sans) and Ω_L subscript.

### Context of general / refine / accumulate tables
- **Kind:** notation
- **Defined:** :304 (general: 𝔵' = 𝔵); :429-432 refine: `𝔵 ≡ (m, c, e), 𝔵' ≡ (m', c', e')`, all initially empty; :649-652 accumulate: `𝔵 ≡ (x, y), 𝔵' ≡ (x', y')`
- **Type:** refine: ⟨𝔻⟨ℕ→𝕀⟩, 𝔻⟨ℕ→𝔹⟩, ⟦𝕁⟧⟩; accumulate: 𝕃²
- **Definition:** as stated
- **Depends on:** 𝕀, 𝕁, 𝕃
- **Meaning:** Shape of 𝔵 per table.
- **Overloading:** —

### **m** — (no macro); **c** — `\pvm¬module¬map`; **e** — (no macro)
- **Kind:** state component (refine context)
- **Defined:** :90, :429
- **Type:** 𝔻⟨ℕ→𝕀⟩; 𝔻⟨ℕ→𝔹⟩ (`\pvm¬module` = 𝔹); ⟦𝕁⟧
- **Definition:** initially (∅, ∅, [])
- **Depends on:** 𝕀
- **Meaning:** Inner machines by id; compiled modules by handle; exported segments so far.
- **Overloading:** **m** also `\sa¬minmemogas` (italic m), Ω_Γ/Ω_X mode m, Ω_U/Ω_B register m, Ψ_M metadata **m** (pvm.tex). **c** also `\sa¬code`, Ω_Y constants blob **c**, Ψ deblob code **c**. **e** also `\ps`-free; e also the effective-supervisor subscript.

## B.6 General Functions (:302-425)

### Ω_G — `gas` = 0
- **Kind:** function (host call)
- **Defined:** :314-320
- **Type:** Ω_□ form, context any
- **Definition:** `φ'_7 ≡ ϱ*; g ≡ M_G`
- **Depends on:** ϱ*, M_G (=48)
- **Meaning:** Returns remaining gas (after charging this call). Available: I, R, A.
- **Overloading:** G subscript vs G_I/G_A gas constants.
- **Notes:** Inputs: none. Writes φ_7 only.

### Ω_♊ — `\Omega_\Gemini`, `grow_heap` = 1
- **Kind:** function (host call)
- **Defined:** :322-352
- **Type:** Ω_□(ϱ, φ, μ, 𝔵, 𝔧)
- **Definition:** locals: `(o, s) ↦ 𝔧 per eq:jamblobformat` (RO data **o**, stack size s); `a = (2Z_Z + Z(|o|)) / Z_P`; `b = (2^32 − 3Z_Z − Z_I − Z(s)) / Z_P`; `c = |{p ∈ ℕ_{a…b} | μ_a[p] = W}|`; `h = a + c`; `φ'_7 ≡ h if φ_7 ≤ h ∨ φ_7 > b; φ_7 otherwise`; `(μ'_a)_{a…φ'_7} ≡ [W, …]`; `g ≡ M_{♊,c} + (φ'_7 − h)·M_{♊,p}`
- **Depends on:** eq:jamblobformat (pvm.tex), Z(·) `\rnq`, Z_Z, Z_I, Z_P, μ_a (`\ram¬access`), W
- **Meaning:** Query/extend the RW heap to page φ_7 (exclusive); returns new heap end page. Available: I, R, A.
- **Overloading:** a, b, c, h, s, **o** all reused elsewhere (a = account, b = balance glyph, c = core/code, h = hash, s = service, **o** = output).
- **Notes:** Inputs φ_7. Writes φ_7, μ access. No panic case. Consistent with ramlayoutfits (one zone gap below zone-rounded stack). Assumes heap pages contiguous from a (h = a + count).

### Ω_Y — `fetch` = 2
- **Kind:** function (host call)
- **Defined:** :354-423
- **Type:** Ω_□(ϱ, φ, μ, 𝔵, p, n, **r**, i, ī, x̄, **i**) with p ∈ ℙ?, n ∈ ℍ?, **r** ∈ 𝔹?, i ∈ ℕ?, ī ∈ ⟦⟦𝕁⟧⟧?, x̄ ∈ ⟦⟦𝔹⟧⟧?, **i** ∈ ⟦𝕌∪𝕥⟧? (inferred)
- **Definition:** `v` = by selector φ_10: 0 → **c** (encoded protocol constants, :360-391: E_8(B_I), E_8(B_L), E_8(B_S), E_2(C), E_4(D), E_4(E), E_8(G_A), E_8(G_I), E_8(G_R), E_8(G_T), E_2(H), E_2(I), E_2(J), E_2(K), E_4(L), E_2(O), E_2(P), E_2(Q), E_2(R), E_2(T), E_2(U), E_4(W_A), E_4(W_I), E_4(W_C), E_4(W_M), E_4(W_R), E_4(W_T), E_4(W_X), E_4(Y)); 1 → n; 2 → **r**; 3 → x̄[φ_11]_{φ_12}; 4 → x̄[i]_{φ_11}; 5 → ī[φ_11]_{φ_12}; 6 → ī[i]_{φ_11}; 7 → E(p); 8 → p_f; 9 → p_j; 10 → E(p_x); 11 → E(↕[S(w) | w <- p_w]); 12 → S(p_w[φ_11]); 13 → p_w[φ_11]_y; 14 → E(↕**i**); 15 → E(**i**[φ_11]); each guarded by the argument ≠ ∅ and index bounds; else ∅. `S(w) ≡ E(E_4(w_s), w_c, E_8(w_g, w_a), E_2(w_e, |w_i|, |w_x|), E_4(|w_y|))`. `[o, f_0, z] = φ_{7…+3}`; `f = min(f_0, |v|)`; `l = min(z, |v| − f)`; `(ε', φ'_7, μ'_{o…+l}) ≡ (☇, φ_7, μ_{o…+l}) if ℕ_{o…+l} ⊄ 𝕍*_μ; (▸, NONE, μ_{o…+l}) if v = ∅; (▸, |v|, v_{f…+l}) otherwise`; `g ≡ M_{Y,φ_10,c} + 𝒢(M_{Y,φ_10,ℓ}, z) if φ_10 < 16; M_{Y,∅} otherwise`
- **Depends on:** all listed constants (definitions.tex), E, E_n, ↕, ℙ fields p_f (`\wp¬authconfig`), p_j (`\wp¬authtoken`), p_x, p_w; work-item fields w_s, w_c, w_g, w_a, w_e, w_i, w_x, w_y; 𝒢; M_Y table (definitions.tex:346-362)
- **Meaning:** Read-only access to invocation data (constants, entropy, auth trace, extrinsics, imports, package parts, accumulate inputs). Available: I, R, A.
- **Overloading:** **c** (constants blob) vs `\pvm¬module¬map`; S here is a local function vs `\Cminpublicindex` 𝖲; n is "entropy" vs host-call n; i (work-item index) vs **i** (accumulate items) vs ī (imports) in one signature; o, f, l, z reused in every reader.
- **Notes:** Locals: **v**, **c**, S, o, f_0, z, f, l. Writes φ_7, μ. Gas uses requested z, not l. Write check precedes data-availability check, so a NONE result still requires a writable (possibly empty) range; with v = ∅, l = 0 so range is empty and never panics.

## B.7 Refine Functions (:427-645)

### Ω_H — `historical_lookup` = 7
- **Kind:** function (host call)
- **Defined:** :440-463
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e), s, **d**, t)
- **Definition:** `a = d[s] if φ_7 = 2^64−1; d[φ_7] otherwise`; `[h, o] = φ_{8…+2}`; `z = φ_11`; `v = ∇ if ℕ_{h…+32} ⊄ 𝕍_μ; ∅ if a = ∅; Λ(a, t, μ_{h…+32}) otherwise`; `f = min(φ_10, |v|)`; `l = min(z, |v| − f)`; `(ε', φ'_7, μ'_{o…+l}) ≡ (☇, φ_7, μ_{o…+l}) if v = ∇ ∨ ℕ_{o…+l} ⊄ 𝕍*_μ; (▸, NONE, …) if v = ∅; (▸, |v|, v_{f…+l})`; `g ≡ M_{H,c} + 𝒢(M_{H,ℓ}, z)`
- **Depends on:** Λ (accounts.tex:83/116), δ (passed as **d**), lookup-anchor time (p_x)_t, NONE
- **Meaning:** Historical preimage lookup in a service as of the lookup anchor. Available: R.
- **Overloading:** **d** (accounts dict param), s, t, h, o, z, f, l, **a**, **v**.
- **Notes:** Locals **a**, h, o, z, **v**, f, l. Reads μ[h..+32], writes μ[o..+l], φ_7.

### Ω_E — `export` = 8
- **Kind:** function (host call)
- **Defined:** :465-481
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e), ς)
- **Definition:** `p = φ_7`; `z = min(φ_8, W_G)`; `x = P_{W_G}(μ_{p…+z}) if ℕ_{p…+z} ⊆ 𝕍_μ; ∇ otherwise`; `(ε', φ'_7, e') ≡ (☇, φ_7, e) if x = ∇; (▸, FULL, e) if ς + |e| ≥ W_X; (▸, ς + |e|, e ++ x) otherwise`; `g ≡ M_E`
- **Depends on:** W_G (`\Csegmentsize`), W_X (`\Cmaxpackageexports`), zero-pad `\zeropad`, ς
- **Meaning:** Append a zero-padded segment to the export list; returns its global export index. Available: R.
- **Overloading:** p (pointer) vs work-package p; **x** (segment) vs `\imX`.
- **Notes:** Locals p, z, **x**. Uses `\mem` macro (pvm.tex) instead of `\memory`.

### Ω_Γ — `compile` = 9
- **Kind:** function (host call)
- **Defined:** :483-513
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e), s, **d**, t)
- **Definition:** `[m, p, l, f, i] = φ_{7…+5}`; `a = d[s] if i = 2^64−1; d[i] otherwise`; `p = μ_{p…+l} if m = 0 ∧ readable; ∇ if m = 0 ∨ (m = 1 ∧ ℕ_{p…+32} ⊄ 𝕍_μ); h_{f*…+l*} if m = 1 ∧ a ≠ ∅ ∧ h ≠ ∅; ∅ otherwise`, `where h = Λ(a, t, μ_{p…+32}), f* = min(f, |h|), l* = min(l, |h| − f*)`; `H = K(c) ∪ {m[n]_h : n ∈ K(m)}`; `k = min(n ∈ ℕ : n ∉ H)`; `(ε', φ'_7, c') ≡ (▸, FULL, c) if |H| ≥ 128; (☇, φ_7, c) if p = ∇; (▸, NONE, c) if m = 1 ∧ p = ∅; (▸, HUH, c) if p = ∅ ∨ deblob(p, 0) = ∇; (▸, k, c ∪ {k ↦ p})`; `g ≡ M_{Γ,m,c} + 𝒢(M_{Γ,m,ℓ}, l) if m = 0; M_{Γ,d,c} + 𝒢(M_{Γ,d,ℓ}, l) if m = 1; M_{Γ,m,c} otherwise`
- **Depends on:** Λ, deblob (pvm.tex:49), K(·), 𝕀 handle field
- **Meaning:** Compile (validate and store) a PVM program blob from memory (m=0) or from a (historical) preimage slice (m=1) as a module; returns handle. Available: R.
- **Overloading:** italic p (pointer) and bold **p** (program) in one definition; m (mode) vs **m** (machines); **h** (bold, preimage) vs h (handle field); H (handle set) vs H (Blake2b) vs `\Crecenthistorylen` 𝖧.
- **Notes:** Locals m, p, l, f, i, **a**, **p**, **h**, f*, l*, **H**, k. FULL checked before panic (Q-HOST-5).

### Ω_M — `machine` = 10
- **Kind:** function (host call)
- **Defined:** :515-529
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[h, i] = φ_{7…+2}`; `n = min(n ∈ ℕ : n ∉ K(m))`; `u = (v = [0, 0, …], a = [∅, ∅, …])`; `(ε', φ'_7, m') ≡ (▸, FULL, m) if |m| ≥ 63; (▸, WHO, m) if h ∉ K(c); (▸, HUH, m) if deblob(c[h], i) = ∇; (▸, n, m ∪ {n ↦ (c[h], u, i, ⊥, h)})`; `g ≡ M_M`
- **Depends on:** deblob, 𝕀, `\ram¬value`, `\ram¬access`
- **Meaning:** Instantiate an inner machine from module h at PC i with empty (inaccessible) RAM. Available: R.
- **Overloading:** n defined via min over n (self-shadowing).
- **Notes:** Locals h, i, n, **u**. Limit 63 machines vs 128 for H (handles) in Ω_Γ.

### Ω_P — `peek` = 11
- **Kind:** function (host call)
- **Defined:** :531-544
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[n, o, s, z] = φ_{7…+4}`; `(ε', φ'_7, μ') ≡ (☇, φ_7, μ) if ℕ_{o…+z} ⊄ 𝕍*_μ; (▸, WHO, μ) if n ∉ K(m); (▸, OOB, μ) if ℕ_{s…+z} ⊄ 𝕍_{m[n]_u}; (▸, OK, μ') where μ' = μ except μ_{o…+z} = (m[n]_u)_{s…+z}`; `g ≡ M_{P,c} + 𝒢(M_{P,ℓ}, z)`
- **Depends on:** 𝕀 RAM field, OOB
- **Meaning:** Copy inner RAM → outer RAM. Available: R.
- **Overloading:** s = source offset.
- **Notes:** Locals n, o, s, z. Inner readability check excludes pages with W? (𝕍 = readable includes writable — inferred).

### Ω_O — `poke` = 12
- **Kind:** function (host call)
- **Defined:** :546-559
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[n, s, o, z] = φ_{7…+4}`; `(☇, φ_7, m) if ℕ_{s…+z} ⊄ 𝕍_μ; (▸, WHO, m) if n ∉ K(m); (▸, OOB, m) if ℕ_{o…+z} ⊄ 𝕍*_{m[n]_u}; (▸, OK, m') where m' = m except (m'[n]_u)_{o…+z} = μ_{s…+z}`; `g ≡ M_{O,c} + 𝒢(M_{O,ℓ}, z)`
- **Depends on:** 𝕀
- **Meaning:** Copy outer RAM → inner RAM. Available: R.
- **Overloading:** register order (n, s, o, z) differs from peek (n, o, s, z) — o is always the destination.
- **Notes:** Locals n, s, o, z.

### Ω_Z — `pages` = 13
- **Kind:** function (host call)
- **Defined:** :561-593
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[n, p, c, r] = φ_{7…+4}`; `u = m[n]_u if n ∈ K(m); ∇ otherwise`; `u' = u except (u'_v)_{pZ_P…+cZ_P} = [0,0,…] if r < 3, unchanged otherwise; (u'_a)_{p…+c} = [∅,…] if r = 0; [R,…] if r ∈ {1,3}; [W,…] if r ∈ {2,4}`; `(φ'_7, m') ≡ (WHO, m) if u = ∇; (HUH, m) if r > 4 ∨ p < 16 ∨ p + c ≥ 2^32/Z_P; (HUH, m) if r > 2 ∧ (u_a)_{p…+c} ∋ ∅; (OK, m') where m' = m except m'[n]_u = u'`; `g ≡ M_{Z,f,c} + c·M_{Z,f,p} if r = 0; M_{Z,a,c} + c·M_{Z,a,p} if r ∈ {1,2}; M_{Z,s,c} + c·M_{Z,s,p} if r ∈ {3,4}; M_{Z,i} otherwise`
- **Depends on:** Z_P, 𝕀, R, W access modes
- **Meaning:** Set inner page access: 0 free, 1/2 zero+R/W, 3/4 change mode keeping data (requires already mapped). Available: R.
- **Overloading:** c = page count; p = page index; r = mode.
- **Notes:** Locals n, p, c, r, **u**, **u**'. Magic 16 = Z_Z/Z_P (inferred) (Q-HOST-7). No panic case.

### Ω_K — `invoke` = 14
- **Kind:** function (host call)
- **Defined:** :595-629
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[n, o] = φ_{7,8}`; `(g_R, w) = (g_R, w) : E_8(g_R) ⧺ E_8(w) = μ_{o…+112} if ℕ_{o…+112} ⊆ 𝕍*_μ; (0, ∇) otherwise`; `(c, i', g_R', g̃', w', u') = Ψ(m[n]_𝔭, m[n]_i, g_R, m[n]_g̃, w, m[n]_u)`; `μ* = μ except μ*_{o…+112} = E_8(g_R') ⧺ E_8(w')`; `m* = m except m*[n]_u = u', m*[n]_i = i' + skip(i') + 1 if c ∈ {ħ} × ℕ_R else i', m*[n]_g̃ = g̃'`; `(ε', φ'_7, φ'_8, μ', m') ≡ (☇, φ_7, φ_8, μ, m) if w = ∇; (▸, WHO, φ_8, μ, m) if n ∉ K(m); (▸, HOST, h, μ*, m*) if c = ħ × h; (▸, FAULT, x, …) if c = ꟻ × x; (▸, OOG, φ_8, …) if c = ∞; (▸, PANIC, φ_8, …) if c = ☇; (▸, HALT, φ_8, …) if c = ■`; `g ≡ M_K + g_R`; `ϱ* ≡ max(ϱ − g, 0) + (0 if w = ∇ ∨ n ∉ K(m) ∨ ϱ < g; g_R' otherwise)`
- **Depends on:** Ψ (pvm.tex:37), skip (`\Fskip`, pvm.tex:89), 𝕀, HOST/FAULT/OOG/PANIC/HALT
- **Meaning:** Run inner machine n with gas g_R and registers w read from outer memory; write back remaining gas and registers; report exit reason. Available: R.
- **Overloading:** c = exit reason; h = host-call index; x = fault address; **w** registers vs **w** modified-accounts; i' vs `\pg¬pc` i.
- **Notes:** Locals n, o, g_R, **w**, c, i', g_R', g̃', **w**', **u**', μ*, **m***, h, x. Redefines ϱ*. 112 = 8 + 13·8 ✓. Commented-out alternative at :602. WHO case burns g_R (Q-HOST-1).

### Ω_X — `expunge` = 15
- **Kind:** function (host call)
- **Defined:** :631-643
- **Type:** Ω_□(ϱ, φ, μ, (m,c,e))
- **Definition:** `[m, n] = φ_{7,8}`; `(φ'_7, m', c') ≡ (WHO, m, c) if (m = 0 ∧ n ∉ K(m)) ∨ (m = 1 ∧ n ∉ K(c)); (m[n]_i, m ∖ {n}, c) if m = 0; (OK, m, c ∖ {n}) if m = 1; (HUH, m, c) otherwise`; `g ≡ M_X`
- **Depends on:** 𝕀
- **Meaning:** Delete an inner machine (returns its PC) or a compiled module. Available: R.
- **Overloading:** italic m (mode) vs bold **m** (machines) in the same condition.
- **Notes:** Locals m, n. Deleting a module whose handle is still referenced by machines is allowed; handle not reused while referenced (H includes instance handles).

## B.8 Accumulate Functions (:647-1195)
All take context (**x**, **y**) ∈ 𝕃²; all write only **x** except Ω_C. "Self" sentinel 2^64−1 = **x**_s / x_s.

### Ω_L — `lookup` = 3
- **Kind:** function (host call)
- **Defined:** :662-685
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `a = x_s if φ_7 = 2^64−1; (x_e)_d[φ_7] otherwise`; `[h, o] = φ_{8…+2}`; `z = φ_11`; `v = ∇ if ℕ_{h…+32} ⊄ 𝕍_μ; ∅ if a = ∅; a_p[μ_{h…+32}] otherwise`; `f = min(φ_10, |v|)`; `l = min(z, |v| − f)`; result as Ω_H; `g ≡ M_{L,c} + 𝒢(M_{L,ℓ}, z)`
- **Depends on:** `\sa¬preimages`, **x**_s
- **Meaning:** Read a preimage from any service's current preimage store. Available: A.
- **Overloading:** as Ω_H.
- **Notes:** Locals **a**, h, o, z, **v**, f, l.

### Ω_R — `read` = 4
- **Kind:** function (host call)
- **Defined:** :687-710
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `a` as Ω_L; `[k_O, k_Z, o] = φ_{8…+3}`; `v_Z = φ_12`; `v = ∇ if key range unreadable; ∅ if a = ∅; a_s[μ_{k_O…+k_Z}]`; `f = min(φ_11, |v|)`; `l = min(v_Z, |v| − f)`; result as Ω_H; `g ≡ M_{R,c} + 𝒢(M_{R,k,ℓ}, k_Z) + 𝒢(M_{R,v,ℓ}, v_Z)`
- **Depends on:** `\sa¬storage`
- **Meaning:** Read a storage value of any service. Available: A.
- **Overloading:** subscripted locals k_O, k_Z, v_Z vs constants.
- **Notes:** Locals **a**, k_O, k_Z, o, v_Z, **v**, f, l.

### Ω_W — `write` = 5
- **Kind:** function (host call)
- **Defined:** :712-747
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `d = x_s if φ_7 = 2^64−1; φ_7 otherwise`; `[k_O, k_Z, v_O, v_Z] = φ_{8…+4}`; `k = μ_{k_O…+k_Z} if readable; ∇`; `v = μ_{v_O…+v_Z} if readable; ∇`; `d = (x_e)_d`; `d' = d except k ∉ K(d'[d]_s) if |v| = 0; d'[d]_s[k] = v otherwise`; `l = |d[d]_s[k]| if k ∈ K(d[d]_s); NONE`; `(ε', φ'_7, (x'_e)_d, x'_w) ≡ (☇, …) if k = ∇ ∨ v = ∇; (▸, WHO, …) if d ∉ K(d); (▸, HUH, …) if x_s ∉ {d, d[d]_e}; (▸, FULL, …) if d'[d]_t > d'[d]_b + d'[d]_x ∨ d'[d]_i ∉ ℕ_{2^32} ∨ d'[d]_o ∉ ℕ_{2^64}; (▸, l, d', x_w ∪ {d})`; `g ≡ M_{W,c} + 𝒢(M_{W,k,ℓ}, k_Z) + 𝒢(M_{W,v,ℓ}, v_Z)`
- **Depends on:** `\sa¬storage`, derived `\sa¬minbalance` t, `\sa¬items` i, `\sa¬octets` o (accounts.tex), effective supervisor (accounts.tex eq:effectivesupervisor)
- **Meaning:** Write/delete a storage entry of self or a supervised service, subject to deposit threshold; returns previous length. Available: A.
- **Overloading:** italic d (service id) and bold **d** (accounts) and d[d] — d also `\sa¬supervisorcreated`.
- **Notes:** Locals d, k_O, k_Z, v_O, v_Z, **k**, **v**, **d**, **d**', l.

### Ω_I — `info` = 6
- **Kind:** function (host call)
- **Defined:** :749-779
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `a` as Ω_L; `o = φ_8`; `v = E(a_c, E_4(a_u, a_d), E_8(a_b, a_x, a_t, a_g, a_m, a_o), E_4(a_i), E_8(a_f), E_4(a_r, a_a, a_p)) if a ≠ ∅; ∅`; `f = min(φ_9, |v|)`; `l = min(φ_10, |v| − f)`; `(☇, …) if ℕ_{o…+l} ⊄ 𝕍*_μ; (▸, NONE, …) if v = ∅; (▸, |v|, v_{f…+l})`; `g ≡ M_I`
- **Depends on:** all `\sa¬*` fields incl. derived t, i, o
- **Meaning:** Encoded service-account summary. Available: A.
- **Overloading:** field glyphs a_a (lastacc) vs **a** (account).
- **Notes:** Locals **a**, o, **v**, f, l. Fixed 32+8+48+4+8+12 = 112-octet record (inferred).

### Ω_B — `bless` = 16
- **Kind:** function (host call)
- **Defined:** :781-816
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `[m, a, v, r, o, n] = φ_{7…+6}`; `p = (x_e)_x`; `D(x, y) ≡ y if x = 2^64−1; x`; `D_32(x, y) ≡ y if x = 2^32−1; x`; `(m', v', r') = (D(m, p_m), D(v, p_v), D(r, p_r))`; `a = p_a if a = 2^64−1; [D_32(E_4^{-1}(μ_{a+4c…+4}), p_a[c]) | c <- ℕ_C] if ℕ_{a…+4C} ⊆ 𝕍_μ; ∇`; `z* = {(s, g) where E_4(s) ⧺ E_8(g) = μ_{o+12i…+12} | i ∈ ℕ_n}`; `z = p_z if o = 2^64−1; z* if ℕ_{o…+12n} ⊆ 𝕍_μ; ∇`; `p = (x_s = p_m) ∨ ⋀{m' = p_m; ∀c: a[c] = p_a[c] ∨ x_s = p_a[c]; v' = p_v ∨ x_s = p_v; r' = p_r ∨ x_s = p_r; z = p_z}`; `p' = (m', v', r', a, z)`; `(ε', φ'_7, (x'_e)_x) ≡ (☇, …) if {a, z} ∋ ∇; (▸, HUH, p) if ¬p ∨ (o ≠ 2^64−1 ∧ |{s | (s,g) ∈ z}| ≠ n); (▸, WHO, p) if (m', v', r') ∉ ℕ_S³; (▸, OK, p')`; `g ≡ M_{B,c} + n·M_{B,ℓ}`
- **Depends on:** 𝕏 privileges (accounts.tex:170; fields m manager, v delegator, r registrar, **a** assigners, **z** always-accumulate), ℕ_S, ℕ_C, E_4^{-1}
- **Meaning:** Set privileged services; non-managers may only change the entries they themselves hold. Available: A.
- **Overloading:** bold **p** (privileges) vs italic p (permission predicate) vs **p**' ; local bold **a**/**z** reuse the field macros `\pr¬assigners`/`\pr¬alwaysaccers`; italic a/v/r/m registers vs field glyphs; D vs 𝖣.
- **Notes:** Locals m, a, v, r, o, n, **p**, D, D_32, m', v', r', **a**, **z***, s, g, i, **z**, p, **p**'. Writes (x_e)_x.

### Ω_A — `assign` = 17
- **Kind:** function (host call)
- **Defined:** :818-836
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `[c, o, a] = φ_{7…+3}`; `q = [μ_{o+32i…+32} | i <- ℕ_Q] if ℕ_{o…+32Q} ⊆ 𝕍_μ; ∇`; `a = ((x_e)_x)_a`; `(ε', φ'_7, (x'_e)_q[c], ((x'_e)_x)_a[c]) ≡ (☇, …) if q = ∇; (▸, CORE, …) if c ≥ C; (▸, HUH, …) if x_s ≠ a[c]; (▸, WHO, …) if a ∉ ℕ_S; (▸, OK, q, a)`; `g ≡ M_A`
- **Depends on:** `\ps¬authqueue` **q**, assigners, Q (`\Cauthqueuesize`), C
- **Meaning:** Core's assigner sets that core's authorizer queue and next assigner. Available: A.
- **Overloading:** italic a (new assigner) vs bold **a** (assigners) in the same line; **q** local vs `\ps¬authqueue` **q**.
- **Notes:** Locals c, o, a, **q**, **a**. Unchanged-value tuple indexes [c] even when c ≥ C (Q-HOST-9).

### Ω_D — `designate` = 18
- **Kind:** function (host call)
- **Defined:** :838-853
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `[o, z] = φ_{7…+2}`; `v = [μ_{o+336i…+336} | i <- ℕ_z] if ℕ_{o…+336z} ⊆ 𝕍_μ; ∇`; `(☇, …) if v = ∇; (▸, HUH, …) if z ∉ 𝕍 ∨ x_s ≠ ((x_e)_x)_v; (▸, OK, v)`; `g ≡ M_{D,c} + z·M_{D,ℓ}`
- **Depends on:** 𝕍 = `\valcount` (safrole.tex:101, allowed validator-set sizes), `\ps¬stagingset` **i**, delegator
- **Meaning:** Delegator sets the staging validator key set (z keys of 336 octets). Available: A.
- **Overloading:** 𝕍 (`\valcount`) is the same glyph as readable-set 𝕍_μ (`\ramaccess`) used one line above.
- **Notes:** Locals o, z, **v**. Writes (x_e)_i; blob-to-𝕂 typing implicit (Q-HOST-10).

### Ω_C — `checkpoint` = 19
- **Kind:** function (host call)
- **Defined:** :855-862
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `y' ≡ x; φ'_7 ≡ ϱ*; g ≡ M_C`
- **Depends on:** ϱ*
- **Meaning:** Commit current regular context as the exceptional fallback; return remaining gas. Available: A.
- **Overloading:** —

### Ω_N — `new` = 20
- **Kind:** function (host call)
- **Defined:** :864-920
- **Type:** Ω_□(ϱ, φ, μ, (x, y), t)
- **Definition:** `s = x_s if φ_7 = 2^64−1; φ_7`; `[i, x, o] = φ_{8…+3}` (i = desired id `\local¬desiredid`); `p = (x_e)_x`; `E(c, E_4(l), E_8(g, m, f)) = μ_{o…+60}`; `(i', i*) = (i, x_i) if x_s = p_r ∧ i < S; (x_i, check(S + (x_i − S + 42) mod (2^32 − S − 2^8))) otherwise`; `a ∈ 𝔸 = (c, s=∅, l={(c, l) ↦ []}, b, u=x_s, d=(x_s)_r, x=a_t − b, g, m, p=∅, r=t, f, a=0, p=x_s) where b = a_t if x ∈ {0,1}; 0 otherwise`; `d = (x_e)_d`; `d' = d except d'[i'] = a always; d'[s]_b = d[s]_b − a_t if x ∈ {0,2}; d'[s]_x = d[s]_x − a_t otherwise`; `p = x_s ∈ {s, d[s]_e} if x ∈ {0,2}; x_s = d[s]_e otherwise`; result `(ε', φ'_7, x'_i, (x'_e)_d, x'_w) ≡ (☇, …) if ℕ_{o…+60} ⊄ 𝕍_μ; (▸, HUH, …) if l ∉ ℕ_P; (▸, WHO, …) if s ∉ K(d); (▸, HUH, …) if x > 3 ∨ ¬p ∨ (f ≠ 0 ∧ x_s ≠ p_m); (▸, CASH, …) if d'[s]_b < 0 ∨ d'[s]_x < 0 ∨ d'[s]_b + d'[s]_x < d'[s]_t; (▸, FULL, …) if x_s = p_r ∧ i < S ∧ i ∈ K(d); (▸, i', i*, d', x_w ∪ {s})`; `g ≡ M_N`
- **Depends on:** 𝔸 (service account, accounts.tex) and all its fields, check, S, ℕ_P, effective supervisor, registrar/manager privileges, t (= H_t from F)
- **Meaning:** Create a new service funded from s's balance or supervisor balance; registrar may pick a reserved id < S. Available: A.
- **Overloading:** Very heavy: x (mode) vs field x (`\sa¬supervisorbalance`) inside the same tuple; italic p (permission) vs bold **p** (privileges) vs field p (`\sa¬parent`) vs bold **p** (`\sa¬preimages`); a field (`\sa¬lastacc`) vs bold **a** (account); i (desired id) vs field i (`\sa¬items`, derived) vs x_i (`\im¬nextfreeid`); the new account's p is set twice-named (preimages **p**=∅ and parent p=x_s).
- **Notes:** Locals s, i, x, o, **p**, c, l, g, m, f, i', i*, **a**, b, **d**, **d**', p. New account's supervisor is the caller x_s, not s (inferred intent). check here refers to e (Ψ_A input), not current x_e (Q-INV-14).

### Ω_V — `supervisor` = 29
- **Kind:** function (host call)
- **Defined:** :922-945
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `d = x_s if φ_7 = 2^64−1; φ_7`; `u = x_s if φ_8 = 2^64−1; φ_8`; `d = (x_e)_d`; `d' = d except d'[d]_u = u, d'[d]_d = d[u]_r`; `(φ'_7, (x'_e)_d, x'_w) ≡ (WHO, …) if d ∉ K(d) ∨ u ∉ K(d); (HUH, …) if x_s ≠ d[d]_e; (OK, d', x_w ∪ {d})`; `g ≡ M_V`
- **Depends on:** effective supervisor, `\sa¬supervisor` u, `\sa¬supervisorcreated` d, `\sa¬created` r
- **Meaning:** Effective supervisor of d reassigns d's supervisor to u (records u's creation slot). Available: A.
- **Overloading:** local u = field glyph u; field d (supervisorcreated) vs local d vs **d**.
- **Notes:** Locals d, u, **d**, **d**'. Listed out of numeric order (29 between 20 and 21).

### Ω_U — `upgrade` = 21
- **Kind:** function (host call)
- **Defined:** :947-973
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `d` (self-sentinel φ_7); `[o, a, m] = φ_{8…+3}`; `c = μ_{o…+32} if readable; ∇`; `d' = d except d'[d]_c = c, d'[d]_g = a, d'[d]_m = m`; `(☇, …) if c = ∇; (▸, WHO, …) if d ∉ K(d); (▸, HUH, …) if x_s ∉ {d, d[d]_e}; (▸, OK, d', x_w ∪ {d})`; `g ≡ M_U`
- **Depends on:** `\sa¬codehash` c, `\sa¬minaccgas` g, `\sa¬minmemogas` m
- **Meaning:** Change code hash and min gas limits of self or supervised service. Available: A.
- **Overloading:** local a sets field g; local m sets field m; c local = field glyph.
- **Notes:** Locals d, o, a, m, c, **d**, **d**'.

### Ω_T — `transfer` = 22
- **Kind:** function (host call)
- **Defined:** :975-1031
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `s` (`\dx¬source`) = x_s or φ_7; `d` (`\dx¬dest`) = x_s or φ_8; `[x, a, l, o] = φ_{9…+4}`; `t ∈ ⟦𝕥⟧ ∪ {∇} = [] if o = 0; [(s, d, u = x ∈ {2,3}, a, m = μ_{o…+W_T}, g = l)] if ℕ_{o…+W_T} ⊆ 𝕍_μ; ∇`; `d = (x_e)_d`; `d' = d except d'[s]_b −= a if x ∈ {0,2}; d'[s]_x −= a if x ∈ {1,3}; d'[d]_b += a if o = 0 ∧ x ∈ {0,1}; d'[d]_x += a if o = 0 ∧ x ∈ {2,3}`; `w = {s, d} if o = 0; {s}`; `p_s = x_s ∈ {s, d[s]_e} if x ∈ {0,2}; x_s = d[s]_e`; `p_d = o ≠ 0 ∨ (x_s ∈ {d, d[d]_e} ∧ (x ∈ {1,2} ∨ s ≠ d))`; `(c, t) = (☇, 0) if t = ∇; (WHO, 0) if s ∉ K(d) ∨ d ∉ K(d); (HUH, 0) if x > 3 ∨ ¬p_s ∨ ¬p_d; (LOW, 0) if o ≠ 0 ∧ l < d[d]_m; (CASH, 0) if d'[s]_b < 0 ∨ d'[s]_x < 0 ∨ d'[s]_b + d'[s]_x < d'[s]_t; (OK, 0) if o = 0; (OK, l)`; `(ε', φ'_7, x'_t, (x'_e)_d, x'_w) ≡ (☇, …) if c = ☇; (▸, c, …) if c ≠ OK; (▸, OK, x_t ++ t, d', x_w ∪ w)`; `g ≡ M_T + t`
- **Depends on:** 𝕥 fields (accumulation.tex:120), W_T (`\Cmemosize`), `\sa¬minmemogas`, derived t, effective supervisor
- **Meaning:** Move funds between (balance/supervisor-balance of) source and destination: immediately if o = 0, else as a deferred transfer with memo and gas l (charged to caller). Available: A.
- **Overloading:** locals reuse 𝕥 field macros s, d, a, u, m, g; t (gas term) vs **t** (transfer seq) vs timeslot t; c (result code incl. ☇) vs c code hash; x mode vs field x.
- **Notes:** Locals s, d, x, a, l, o, **t**, **d**, **d**', **w**, p_s, p_d, c, t. ⟨c, t⟩ mixes an exit-reason (☇) and register values in one variable.

### Ω_J — `eject` = 23
- **Kind:** function (host call)
- **Defined:** :1033-1050
- **Type:** Ω_□(ϱ, φ, μ, (x, y), t)
- **Definition:** `d = φ_7`; `d = (x_e)_d`; `d' = d except d ∉ K(d'), d'[x_s]_b = (x_s)_b + d[d]_b + d[d]_x`; `(φ'_7, …) ≡ (WHO, …) if d ∉ K(d); (HUH, …) if d = x_s ∨ x_s ≠ d[d]_e ∨ d[d]_r = t ∨ d[d]_i ≠ 0; (OK, d', x_w ∪ {d, x_s})`; `g ≡ M_J`
- **Depends on:** effective supervisor, `\sa¬created` r, derived `\sa¬items` i, t = H_t
- **Meaning:** Effective supervisor removes an empty service (no items) not created this slot, absorbing both its balances. Available: A.
- **Overloading:** d/**d**.
- **Notes:** Locals d, **d**, **d**'. No self-sentinel for φ_7 (deliberate: self forbidden).

### Ω_Q — `query` = 24
- **Kind:** function (host call)
- **Defined:** :1052-1077
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `s = x_s if φ_7 = 2^64−1; (x_e)_d[φ_7]`; `[o, z] = φ_{8,9}`; `h = μ_{o…+32} if readable; ∇`; `a = s_l[(h, z)]`; `(ε', φ'_7, φ'_8) ≡ (▸, HUH, φ_8) if z ∉ ℕ_P; (☇, φ_7, φ_8) if h = ∇; (▸, WHO, φ_8) if s = ∅; (▸, NONE, 0) if a = ∅; (▸, 0, 0) if a = []; (▸, 1 + 2^32 x, 0) if a = [x]; (▸, 2 + 2^32 x, y) if a = [x, y]; (▸, 3 + 2^32 x, y + 2^32 z) if a = [x, y, z]`; `g ≡ M_Q`
- **Depends on:** `\sa¬requests` **l**, ℕ_P
- **Meaning:** Report a preimage request's status (timeslot history) packed into φ_7, φ_8. Available: A.
- **Overloading:** pattern variable z shadows register z (Q-HOST-2).
- **Notes:** Locals **s**, o, z, h, **a**, x, y, z(pattern).

### Ω_S — `solicit` = 25
- **Kind:** function (host call)
- **Defined:** :1079-1109
- **Type:** Ω_□(ϱ, φ, μ, (x, y), t)
- **Definition:** `d` (self-sentinel); `[o, z] = φ_{8,9}`; `h` as Ω_Q; `d = (x_e)_d`; `d' = d except d'[d]_l[(h,z)] = [] if (h,z) ∉ K(d[d]_l); = [x, y, t] if d[d]_l[(h,z)] = [x, y]; ∇ otherwise`; `(▸, HUH, …) if z ∉ ℕ_P; (☇, …) if h = ∇; (▸, WHO, …) if d ∉ K(d); (▸, HUH, …) if x_s ∉ {d, d[d]_e} ∨ d' = ∇; (▸, FULL, …) if d'[d]_b + d'[d]_x < d'[d]_t ∨ d'[d]_i ∉ ℕ_{2^32} ∨ d'[d]_o ∉ ℕ_{2^64}; (▸, OK, d', x_w ∪ {d})`; `g ≡ M_S`
- **Depends on:** `\sa¬requests`, derived t, i, o, effective supervisor
- **Meaning:** Request (or re-request after forget) a preimage of hash h and length z. Available: A.
- **Overloading:** x, y pattern vars vs **x**, **y** context.
- **Notes:** Locals d, o, z, h, **d**, **d**', x, y.

### Ω_F — `forget` = 26
- **Kind:** function (host call)
- **Defined:** :1111-1146
- **Type:** Ω_□(ϱ, φ, μ, (x, y), t)
- **Definition:** `d`, `[o, z]`, `h`, `d` as Ω_S; `d' = d except: remove (h,z) if d[d]_l[(h,z)] = []; remove (h,z) and h from preimages if = [x, y] with y < t − D; set [x, t] if = [x]; set [w, t] if = [x, y, w] with y < t − D; ∇ otherwise`; results as Ω_S without FULL; `g ≡ M_F`
- **Depends on:** D (`\Cexpungeperiod`), `\sa¬requests`, `\sa¬preimages`
- **Meaning:** Withdraw a preimage request; expunge the preimage only once unavailable for longer than D. Available: A.
- **Overloading:** w (pattern) vs **w**; D vs Ω_B D.
- **Notes:** Locals d, o, z, h, **d**, **d**', x, y, w.

### Ω_♉ — `\Omega_\Taurus`, `yield` = 27
- **Kind:** function (host call)
- **Defined:** :1148-1162
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `o = φ_7`; `h = μ_{o…+32} if readable; ∇`; `(☇, φ_7, x_y) if h = ∇; (▸, OK, h)`; `g ≡ M_♉`
- **Depends on:** `\im¬yield`
- **Meaning:** Set the accumulation output hash. Available: A.
- **Overloading:** —
- **Notes:** Locals o, h.

### Ω_♈ — `\Omega_\Aries`, `provide` = 28
- **Kind:** function (host call)
- **Defined:** :1164-1191
- **Type:** Ω_□(ϱ, φ, μ, (x, y))
- **Definition:** `[o, z] = φ_{8,9}`; `d = (x_e)_d`; `s` (self-sentinel φ_7); `i = μ_{o…+z} if readable; ∇`; `a = d[s] if s ∈ K(d); ∅`; `(▸, HUH, …) if z ∉ ℕ_P; (☇, …) if i = ∇; (▸, WHO, …) if a = ∅; (▸, HUH, …) if a_l[(H(i), z)] ≠ []; (▸, HUH, …) if (s, i) ∈ x_p; (▸, OK, x_p ∪ {(s, i)})`; `g ≡ M_{♈,c} + 𝒢(M_{♈,ℓ}, z)`
- **Depends on:** `\sa¬requests`, `\im¬provisions`, H, ℕ_P
- **Meaning:** Supply a preimage that service s has requested (and not yet received); applied after accumulation. Available: A.
- **Overloading:** **i** (preimage) vs Ψ_A items **i** vs `\ps¬stagingset`.
- **Notes:** Locals o, z, **d**, s, **i**, **a**.

## B.9 Host-call index table (derived)

| id | name | Ω | I | R | A |
|---|---|---|---|---|---|
| 0 | gas | Ω_G | ✓ | ✓ | ✓ |
| 1 | grow_heap | Ω_♊ | ✓ | ✓ | ✓ |
| 2 | fetch | Ω_Y | ✓ | ✓ | ✓ |
| 3 | lookup | Ω_L | | | ✓ |
| 4 | read | Ω_R | | | ✓ |
| 5 | write | Ω_W | | | ✓ |
| 6 | info | Ω_I | | | ✓ |
| 7 | historical_lookup | Ω_H | | ✓ | |
| 8 | export | Ω_E | | ✓ | |
| 9 | compile | Ω_Γ | | ✓ | |
| 10 | machine | Ω_M | | ✓ | |
| 11 | peek | Ω_P | | ✓ | |
| 12 | poke | Ω_O | | ✓ | |
| 13 | pages | Ω_Z | | ✓ | |
| 14 | invoke | Ω_K | | ✓ | |
| 15 | expunge | Ω_X | | ✓ | |
| 16 | bless | Ω_B | | | ✓ |
| 17 | assign | Ω_A | | | ✓ |
| 18 | designate | Ω_D | | | ✓ |
| 19 | checkpoint | Ω_C | | | ✓ |
| 20 | new | Ω_N | | | ✓ |
| 21 | upgrade | Ω_U | | | ✓ |
| 22 | transfer | Ω_T | | | ✓ |
| 23 | eject | Ω_J | | | ✓ |
| 24 | query | Ω_Q | | | ✓ |
| 25 | solicit | Ω_S | | | ✓ |
| 26 | forget | Ω_F | | | ✓ |
| 27 | yield | Ω_♉ | | | ✓ |
| 28 | provide | Ω_♈ | | | ✓ |
| 29 | supervisor | Ω_V | | | ✓ |

Indices 0–29 unique and contiguous. All 30 appear in definitions.tex:92-123 and every 𝖬_* gas constant used here is defined in definitions.tex:308-378.
