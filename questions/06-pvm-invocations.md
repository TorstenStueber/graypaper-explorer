# Questions — Appendix B, Virtual Machine Invocations (text/pvm_invocations.tex)

Source: graypaper v0.8.0, commit 561d3c5. Inventory: `inventory/06-pvm-invocations.md`.
Q-INV-*: constants and invocations (Ψ_I, Ψ_R, Ψ_A, I, C, check, conventions). Q-HOST-*: individual host functions.
Severity labels: **definitely wrong**, **possibly wrong**, **ambiguity**, **presentation**.

Checked and found consistent (no question): host-call ids 0–29 are unique and contiguous, and all 30 are listed in definitions.tex:92-123; every 𝖬_* gas constant used is defined in definitions.tex:308-378 (fetch cases 0–15 match the table); D = L + 4,800 = 19,200 matches definitions.tex:262/273; Ψ_R and Ψ_I argument orders match their callers (work_packages_and_reports.tex:213, :226); Ψ_A matches its caller (accumulation.tex:346); Ψ's 6-tuple order in Ω_K matches pvm.tex:37; the privileges tuple order in Ω_B matches accumulation.tex:215; the 𝕥 field order in Ω_T matches accumulation.tex:120; effective supervisor d[s]_e (domain s ∈ K(d), accounts.tex:186) is only evaluated after the WHO check in every host call; every memory read or write is guarded by a 𝕍_μ / 𝕍*_μ check, except the cases in Q-HOST-6; the 112-octet invoke block = 8 + 13·8; the 60-octet new-service block = 32 + 4 + 3·8; the check/I/Ω_N moduli agree (2^32 − S − 2^8); the grow_heap bounds agree with eq:memlayout and eq:ramlayoutfits. Looking up a missing dictionary key gives ∅ (notation.tex:83), and |∅| = 0 (notation.tex:47), so the NONE paths are well-defined.

---

## Q-INV-1 — "host-call-request exit" return-code range
- **Location:** pvm_invocations.tex:29 · **Category:** ambiguity / possibly wrong
- **Paper:** "return codes for a host-call-request exit are any non-zero value less than 2^64 − 13"
- **Issue:** The lowest error constant is HUH = 2^64 − 9, so the reason for 13 is unclear. It is also unclear what "non-zero" refers to, because OK = 0 is a valid result, and so are lengths or ids of 0. The phrase "host-call-request exit" is not defined anywhere. Is this a reservation of 2^64−12 … 2^64−10 for future codes? Or is it about the inner PVM's ħ exit in Ω_K?
- **Ask:** What does this sentence mean? Should it say "values ≥ 2^64 − 13 are reserved for error codes"?

## Q-INV-2 — Result codes collide with legitimate values
- **Location:** :8-26 · **Category:** ambiguity (by design?)
- **Paper:** `OK = 0`, `HALT = 0`
- **Issue:** Ω_W returns the previous length l, which may be 0 and so equals OK. Ω_M and Ω_Γ return the new id or handle, which may be 0 and so equals OK or HALT. This is harmless only because each call has its own success shape. We plan to note per host call which result interpretation applies.
- **Ask:** Just confirm.

## Q-INV-3 — Provisions initialised as a sequence, typed as a set
- **Location:** :159, :194 (and `\emset` at :155) · **Category:** type mismatch, **definitely wrong (minor)**
- **Paper:** `\is{\ao¬provisions}{\sq{}}`. The type is `\protoset{\tuple{\serviceid, \blob}}` (eq:implications :132, eq:acconeout).
- **Issue:** [] is a sequence. The field is a set, so it should be ∅. **w** at :155 correctly uses ∅.
- **Proposed:** Mark "Corrected: [] → ∅" in the app.

## Q-INV-4 — decode[4] applied to a 32-octet hash
- **Location:** :196 · **Category:** type mismatch, **possibly wrong**
- **Paper:** `\decode[4]{\blake{\encode{\im¬id, \entropyaccumulator', \H_\¬timeslot}}}`
- **Issue:** E_4^{-1} is defined on 𝔹_4, but H(·) ∈ 𝔹_32. Other places in the paper slice explicitly: safrole.tex:239 uses `…_{\dots 4}` and utilities.tex:19 uses `\sub{4i…+4}`. The intended meaning is presumably the first 4 octets.
- **Proposed:** "Corrected: E_4^{-1}(H(…)_{…4})". Confirm that it should be the first 4 octets.

## Q-INV-5 — Timeslot source: t vs H_t vs τ'
- **Location:** :152, :171, :196, :210, :214, :216, :217 · **Category:** ambiguity
- **Paper:** Ψ_A takes the timeslot `t` (it is called with τ'), but I and F use `\H_\¬timeslot` for new, eject, solicit and forget.
- **Issue:** Two names are used for (presumably) the same value. Ψ_A's parameter t is only used for the argument encoding.
- **Ask:** Is H_t ≡ τ' intended here? If so, could Ψ_A pass t through and make I and F closures over t? Our proposal: model it as t (Name ours), with a note.

## Q-INV-6 — The gas-charged flag has two glyphs
- **Location:** :68, :605, :613 vs pvm.tex (`\gaschargedflag` = ϱ̃) · **Category:** presentation / overloading hazard
- **Issue:** The 𝕀 field is g̃ (`\pg¬gaschargedflag`), while Ψ and Ψ_H call the same concept ϱ̃.
- **Proposed:** Use one camelCase name for both and link them.

## Q-INV-7 — `check` refers to a variable that is out of scope
- **Location:** :260-266, :270, :877 · **Category:** ambiguity
- **Paper:** `\text{check}(i) ≡ i \when i ∉ \keys{\local¬basestate_\ps¬accounts}` and then `\undef{\local¬basestate}`. check is reused inside Ω_N.
- **Issue:** check is a top-level function, but it reads Ψ_A's input state e. Inside Ω_N, the current state x_e (which may contain services created earlier in this invocation) is not consulted. Neither are other services' concurrent creations; the nb at :268 covers those by invalidating the block. The question is whether ignoring x_e is intended or whether check should take the dictionary as a parameter.
- **Proposed:** Encode check(e_d, i) with an explicit dictionary parameter: "Type tightened / Name ours". Ask which dictionary is intended.

## Q-INV-8 — Hash of a non-blob
- **Location:** :82 (`\blake{p}`, p ∈ ℙ) · **Category:** presentation
- **Issue:** H is defined on 𝔹 (notation.tex:157). Hashing a work-package presumes an implicit E(p). The same idiom appears at work_packages_and_reports.tex:229.
- **Proposed:** A paper-wide convention "H(x) ≡ H(E(x)) for non-blob x". Ask whether that is intended, and sweep for all occurrences.

## Q-INV-9 — Refine fetch "entropy" is the zero hash
- **Location:** :94 · **Category:** ambiguity
- **Paper:** `\Omega_Y(…, p, \zerohash, …)`
- **Issue:** Selector 1 ("entropy", definitions.tex:347) returns 32 zero octets in Refine. In Is-Authorized it returns NONE (n = ∅). The difference looks deliberate, but it is not explained.
- **Ask:** Confirm that this is intended, as opposed to ∅.

## Q-INV-10 — Where do the extrinsic blobs x̄ come from?
- **Location:** :107-115 · **Category:** ambiguity
- **Paper:** `\sq{\build{\mathbf{x}}{\tup{\blake{\mathbf{x}}, \len{\mathbf{x}}} \orderedin \wiX_\wi¬extrinsics}}`
- **Issue:** The comprehension binds x through a pattern on its hash, i.e. it inverts H. Read literally it is not computable. It implicitly means "the extrinsic data supplied with the package". Ψ_R does not receive this data as a parameter, unlike the imports ī.
- **Ask:** Should x̄ be an explicit parameter of Ψ_R, like ī? Our proposal: model it as an input with a note.

## Q-INV-11 — Balance overflow is never checked
- **Location:** :176-177 (Ψ_A), :1004-1005 (Ω_T, o = 0), :1041 (Ω_J) · **Category:** **possibly wrong**
- **Issue:** Balances are `\balance` (ℕ_B, presumably ℕ_{2^64}), but these credits can exceed that range. Debits are checked against < 0 (an implicit ℤ), but credits are never checked against the upper bound.
- **Ask:** Is overflow prevented by total issuance, and so impossible? If so, state the invariant. Otherwise add a check.

## Q-INV-12 — Ψ_A credits every transfer in **i** to s
- **Location:** :176-183 · **Category:** ambiguity
- **Issue:** x = all 𝕥 in **i**, and Ψ_A never checks r_d = s. This is correct only if the caller passes only transfers addressed to s (accumulation.tex does filter). This is an unstated precondition.
- **Proposed:** Note it as a precondition in the app.

## Q-INV-13 — Gas-constant naming convention violated
- **Location:** :815, :852 with definitions.tex:308, :314, :317 · **Category:** **definitely wrong (presentation)**
- **Paper:** definitions.tex:308: "the octet-linear term … 𝖬_{□,ℓ} … specifies gas per 1024 octets; the page-linear term … 𝖬_{□,p}"
- **Issue:** 𝖬_{B,ℓ} is "gas per record" and is used as n·𝖬_{B,ℓ}. 𝖬_{D,ℓ} is "gas per validator" and is used as z·𝖬_{D,ℓ}. Neither is per 1024 octets, and neither goes through 𝒢.
- **Proposed:** Either rename them (e.g. 𝖬_{B,n}) or extend the convention. Add a check: every ℓ-subscripted constant must appear only inside 𝒢(…).

## Q-INV-14 — The glyph 𝕍 has two meanings
- **Location:** :849 (`z \not\in \valcount`) vs `\readable{μ}` = 𝕍_μ (preamble.tex:374, :387) · **Category:** overloading hazard, **definite**
- **Issue:** Ω_D uses 𝕍 as the set of validator-set sizes one line after 𝕍_μ is used as the set of readable addresses.
- **Proposed:** Keep distinct ids in the app (validatorCountSet vs readableAddresses). Sweep the other slices for 𝕍.

## Q-INV-15 — Mixed memory macros
- **Location:** :472, :536-541, :599-621 use `\mem`; the rest uses `\memory` · **Category:** presentation
- **Issue:** Both macros typeset μ (pvm.tex:9), so this is harmless in print. It matters for macro-based symbol extraction.
- **Proposed:** Treat `\mem` as an alias in our extractor.

## Q-INV-16 — "cases" used for non-exclusive updates
- **Location:** :900-904 (Ω_N "always" + conditional), :1001-1006 (Ω_T, four conditional updates, several of which can hold at once) · **Category:** presentation / ambiguity
- **Issue:** Elsewhere a cases environment means first-match. In these `except` clauses it means "apply all that hold". The meaning is clear from context, but it is a different reading of the same notation.
- **Proposed:** Render these as conditional updates, not as a case split.

## Q-INV-17 — Field order in prose vs tuple for 𝕀
- **Location:** :66 vs :68 · **Category:** presentation
- **Issue:** The prose lists "blob, instruction counter, RAM, flag, handle", but the tuple order is blob, RAM, counter, flag, handle. Ω_M (:526) follows the tuple.

## Q-INV-18 — The pair notation X² is defined only in prose
- **Location:** :123, :171 (`I(…)^2`) · **Category:** presentation
- **Issue:** The superscript ² means the pair (X, X). It is stated only in parentheses in prose, so a reader could take it for a square or a product.

## Q-INV-19 — Macro hygiene
- **Location:** :144 · **Category:** presentation
- **Issue:** `\local¬postxferstate` is never `\undef`'d, unlike `\local¬basestate` (:270) and `\local¬desiredid` (:1195). It leaks into later sections.

---

## Q-HOST-1 — invoke: inner gas is burned on WHO
- **Location:** :624-628 · **Category:** **possibly wrong**
- **Paper:** `g ≡ M_K + g_R`; `ϱ* ≡ max(ϱ − g, 0) + 0 when w = ∇ ∨ n ∉ K(m) ∨ ϱ < g`
- **Issue:** When n ∉ K(m), the result is WHO, but the caller is still charged M_K + g_R with no refund, although the inner machine never ran. In the w = ∇ case, g_R = 0, so only the WHO path loses gas. Is this a deliberate penalty?
- **Ask:** Should the refund term for n ∉ K(m) be g_R instead of 0?

## Q-HOST-2 — query: z is shadowed
- **Location:** :1060, :1074 · **Category:** **definitely wrong (presentation)**
- **Paper:** `\sq{o, z} = \registers_{8, 9}` … `\tup{\continue, 3 + 2^{32}x, y + 2^{32}z} \when \mathbf{a} = \sq{x, y, z}`
- **Issue:** z is both the preimage length (φ_9) and the third timeslot in the pattern.
- **Proposed:** "Name ours: rename the pattern variable to [x, y, w]" (cf. Ω_F, which uses w).

## Q-HOST-3 — Inconsistent ordering of panic vs HUH
- **Location:** :1067-1068 (query), :1100-1101 (solicit), :1139-1140 (forget), :1183-1184 (provide) vs all other host calls · **Category:** ambiguity (observable behaviour)
- **Issue:** These four check z ∉ ℕ_P (HUH) **before** the memory-readability panic. So with an invalid length and an unreadable pointer, the result is HUH rather than a panic. Every other host call panics first. compile's FULL check also comes before its panic (Q-HOST-4).
- **Ask:** Is the ordering intentional? Implementations must match it exactly.

## Q-HOST-4 — compile: FULL before panic
- **Location:** :502-503 · **Category:** ambiguity
- **Issue:** With |H| ≥ 128, compile returns FULL even if the memory range is invalid. Elsewhere memory faults take precedence.

## Q-HOST-5 — Unnamed magic numbers in the refine host calls
- **Location:** :502 (128), :523 (63), :583 (p < 16) · **Category:** presentation
- **Issue:** These are protocol limits without named constants and without entries in definitions.tex. 16 is presumably Z_Z / Z_P (= 2^16 / 2^12, inferred). Also, the limit on handles (128) differs from the limit on machines (63).
- **Proposed:** Name them in the app ("Name ours") and ask whether the paper should define constants for them.

## Q-HOST-6 — Pattern bindings that read memory before the readability guard
- **Location:** :601 (invoke, guarded in the same case), :795 (bless **z***), :874 (new: `\encode{c, …} = μ_{o…+60}` as an unconditional `\using`) · **Category:** partial function out of domain (presentation)
- **Issue:** In Ω_N, the binding of c, l, g, m, f reads μ_{o…+60} unconditionally. Readability is only checked later, in the result's first case. Lazily this is fine. A strict reading evaluates an inaccessible read. **z*** in Ω_B is likewise unguarded, though only used in the guarded case.
- **Proposed:** Encode these as guarded (∇ when unreadable), with a note.

## Q-HOST-7 — assign: out-of-range index in the unchanged branches
- **Location:** :829-832 · **Category:** partial function out of domain, **definitely (presentation)**
- **Paper:** `\tup{\continue, \mathtt{CORE}, (\imX_\im¬state)_\ps¬authqueue\subb{c}, \mathbf{a}\subb{c}} \otherwhen c \ge \Ccorecount`
- **Issue:** The left-hand side updates q[c] and a[c] for c ≥ C, which are sequences of length C. Out-of-range sequence indexing is undefined. The same applies to the panic branch.
- **Proposed:** "Corrected: in the non-OK branches the state is unchanged" (drop the indexed lhs).

## Q-HOST-8 — designate: blob vs key type and the set of allowed sizes
- **Location:** :844, :849-850 · **Category:** type mismatch (implicit) / ambiguity
- **Issue:** **v** ∈ ⟦𝔹_336⟧, but `\ps¬stagingset` ∈ ⟦𝕂⟧_𝕍. This needs 𝕂 ≅ 𝔹_336, which other slices should confirm. Also, z ∈ 𝕍 = {3c : c ∈ ℕ_{2…C+1}} (safrole.tex:101) allows the delegator to change the validator-set size. Is that intended?

## Q-HOST-9 — bless: gas and set-vs-dictionary
- **Location:** :795-799, :811, :815 · **Category:** ambiguity
- **Issue:** (a) Gas n·𝖬_{B,ℓ} is charged even when o = 2^64−1, where n is otherwise ignored, so an arbitrary n can force OOG. (b) **z*** is built as a set of pairs, while 𝕏_z is 𝔻⟨ℕ_S→ℕ_G⟩. The duplicate-key check |{s}| ≠ n makes it a valid dictionary. That works, but the type coercion is implicit.

## Q-HOST-10 — new: semantics to confirm
- **Location:** :864-920 · **Category:** ambiguity
- (a) The new account's supervisor is the caller x_s, not the funding service s, even when they differ (:884). Is that intended?
- (b) On the non-registrar path, nothing checks i' ∉ K(**d**) against the *current* state. It relies on check over e and on the nb at :268 (see Q-INV-7).
- (c) Mode x and the account field x (`\sa¬supervisorbalance`) appear in the same tuple, so `\is{x}{a_t − b}` reads ambiguously next to "x ∈ {0,1}".
- (d) `\sa¬supervisorbalance` = **a**_t − b refers to the record being defined. a_t depends on the items and octets of **a**, which are known from the requests, so this is well-founded but self-referential.

## Q-HOST-11 — transfer: mixed result variable and gas defined after the fact
- **Location:** :1016-1030 · **Category:** presentation
- **Issue:** The local c ranges over {☇} ∪ result codes, mixing an exit reason with a register value. g ≡ M_T + t depends on the outcome t, which is computed from state. This is well-defined, but differs from the usual "g first" pattern. The glyphs t (gas term), **t** (transfer) and timeslot t are all in scope.

## Q-HOST-12 — eject: preconditions
- **Location:** :1045-1046 · **Category:** ambiguity
- **Issue:** It requires d[d]_i = 0, i.e. no storage items and no preimage requests, including the code preimage request. The service must therefore forget its own code request before it can be ejected. Is that intended? Also, d[d]_r = t forbids ejecting in the creation slot (consistent with Ω_N setting r = t).

## Q-HOST-13 — supervisor: no cycle or self check
- **Location:** :935-942 · **Category:** ambiguity
- **Issue:** u = d (self-supervision) is allowed, and so are cycles. The effective-supervisor definition tolerates both. Confirm that this is intended.

## Q-HOST-14 — grow_heap: unusual notation and an assumption
- **Location:** :335, :341-343 · **Category:** presentation / ambiguity
- **Issue:** `(\mathbf{o}, s) \mapsto \jam¬blob` uses ↦ as a pattern-destructuring binder (a one-off notation). h = a + c assumes the W pages in [a, b) are contiguous from a. That holds because only grow_heap creates them, but it is not stated.

## Q-HOST-15 — Host functions listed out of numeric order
- **Location:** :922-945 · **Category:** presentation
- **Issue:** supervisor = 29 sits between new = 20 and upgrade = 21. The ids themselves are unique (see the table in the inventory).

## Q-HOST-16 — invoke: register-pair notation
- **Location:** :599, :635, :1060, :1087, :1119, :1168 · **Category:** presentation
- **Issue:** `\registers_{7, 8}` is used alongside `\registers\subrange{7}{2}` for the same thing. Both forms mean a slice. Normalize them in the app.
