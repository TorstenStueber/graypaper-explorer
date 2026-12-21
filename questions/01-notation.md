# Questions — Notation, preamble, overview, Index of Notation (Q-NOT-)

Source: graypaper 0.8.0 (commit 561d3c5). Each entry: location, category, quoted text, issue, proposal. **Verdict** is either *definitely wrong* (the text as written is false or contradicts another part of the paper) or *possibly wrong / ambiguity* (needs the author's intent).

---

### Q-NOT-1 — Dictionaries called a "partial bijection"
- **Location:** definitions.tex:25 (vs notation.tex:61–104)
- **Category:** inconsistency
- **Quote:** "The set of dictionaries making a partial bijection of domain $k$ to range $v$."
- **Issue:** notation.tex only requires each key to map to at most one value; nothing requires injectivity, and notation.tex:99 explicitly discusses "different keys with equal values". Also lower-case k, v vs the K, V of the macro.
- **Verdict:** definitely wrong.
- **Proposal:** "partial function (finite map) from K to V". In the app: Corrected: note on the index entry.

### Q-NOT-2 — ℕ_{a…b} and ℕ_{a…+b} are never defined
- **Location:** preamble.tex:422–423 (`\Nclamp`, `\Nrange`); used e.g. safrole.tex:101 `\Nclamp{2}{\Ccorecount+1}`; notation.tex:55 defines only ℤ_{a…b}, ℤ_{a…+b}
- **Category:** undefined symbol
- **Issue:** ℕ with a range subscript is used but only the ℤ form is defined. By analogy ℕ_{a…b} = ℤ_{a…b} ∩ ℕ, but notation.tex:53 says the ℕ subscript means "one greater than the maximum", so ℕ_{2…342} could be misread.
- **Verdict:** possibly wrong (gap).
- **Proposal:** Add "ℕ_{a…b} ≡ ℤ_{a…b} for a ≥ 0" to §3.4; app entry "Defined by analogy (ours)".

### Q-NOT-3 — ℕ subscripts mix names and bounds
- **Location:** notation.tex:53, overview.tex:106,167,228, accounts.tex:7, preamble.tex:415–426
- **Category:** overloading hazard
- **Issue:** ℕ_T, ℕ_B, ℕ_G, ℕ_S, ℕ_L, ℕ_P, ℕ_R are *named* sets (roman letter subscripts), while ℕ_n is {0..n−1}, and ℕ_C, ℕ_E (`\coreindex`, `\epochindex`) use the **sans-serif constants** 𝖢, 𝖤 as bounds. ℕ_T (timeslots, < 2^32) and ℕ_𝖳 (< 128) differ only by font; ℕ_R (registers) vs ℕ_𝖱 (< 10) likewise.
- **Verdict:** possibly wrong / hazard (correct as typeset, fragile when rendered or read aloud).
- **Proposal:** App must give each named ℕ_X its own node and render ℕ_𝖢-style bounds with a tooltip "ℕ below constant 𝖢". Consider an automated check that no ℕ_X is used where X is both a named set letter and a constant letter.

### Q-NOT-4 — ∅ denotes both "none" and the empty set
- **Location:** notation.tex:44 (`A \cap B = \none`), 47 (none), overview.tex:177 (page access ∅), preamble.tex:295, 301 (𝖬_∅, 𝖬_{Y,∅})
- **Category:** overloading hazard
- **Quote:** "We commonly use ∅ to indicate that some term is validly left without a specific value. Its cardinality is defined as zero."
- **Issue:** The disjointness definition uses ∅ as the empty set while the same glyph (`\none`) is the None element, and `\emset` {} also exists. "Its cardinality is zero" makes ∅ behave as both. With X? = X ∪ {∅}, a set-valued optional (e.g. {[ℍ]}?) cannot distinguish "none" from "empty set".
- **Verdict:** possibly wrong (ambiguity).
- **Proposal:** Ask whether any optional of a set/sequence type exists where the distinction matters (other groups: flag {[·]}? and ⟦·⟧? types). In the app render None as ∅ with a "none" tooltip and use {} for empty sets where the paper means the empty set.

### Q-NOT-5 — Typeface conventions are broken in many places
- **Location:** notation.tex:10 vs preamble.tex:174–234, 243
- **Category:** presentation
- **Quote:** "Imported functions, used by the present work but not specifically introduced by it, are written in calligraphic typeface"
- **Issue:** Most calligraphic functions are introduced by the paper (𝒰 notation.tex:31, ℱ utilities.tex, 𝒬, 𝒫, ℳ, 𝒥, ℒ, 𝒜, 𝒟, ℬ, 𝒳, 𝒵, 𝒢, ℰ). B (`\makebundle`) is a global function in italic capital, which notation.tex:8 reserves for local functions. Constants (sans-serif) are not mentioned in §3.1.
- **Verdict:** definitely wrong (as a description of the paper), harmless for semantics.
- **Proposal:** App classifies by actual definition site, not by glyph class. Do not use font as a "paper-defined vs external" signal.

### Q-NOT-6 — Italic B for "a valid block"
- **Location:** overview.tex:8
- **Category:** presentation
- **Quote:** "Where $\thestate$ is the prior state, $\thestate'$ is the posterior state, $B$ is some valid block"
- **Issue:** The equation above uses 𝐁 (`\block`, bold); prose uses italic B, which is the bundle function `\makebundle` (definitions.tex:79) and a local function in accumulation.tex:2.
- **Verdict:** definitely wrong (typo).
- **Proposal:** `$\block$`. App: render as 𝐁 with "Corrected:".

### Q-NOT-7 — Modulo: `\rem` defined, `\bmod` used; negative operands
- **Location:** notation.tex:59; ~100 uses of `\bmod` (pvm.tex 87×, accumulation.tex:88, pvm_invocations.tex:264, …), `\rem` ~10×
- **Category:** inconsistency / ambiguity
- **Issue:** The defined operator (%) is rarely used; the common one ("mod") is never defined. Neither definition says what happens for negative left operands or zero right operand (relevant to PVM signed arithmetic and cyclic indexing).
- **Verdict:** possibly wrong (gap).
- **Proposal:** Treat `\bmod` ≡ `\rem` with Euclidean (non-negative) result; ask authors to confirm and to state it. Add a check listing every `\bmod`/`\rem` whose left operand can be negative (PVM group).

### Q-NOT-8 — Quantifier typos in the dictionary definitions
- **Location:** notation.tex:83–84 and 103
- **Category:** suspected error (notation)
- **Quote:** `\mathbf{d}\subb{k} \equiv … v & \text{if}\ \exists k : \kv{k}{v} \in \mathbf{d}` and `\forall \mathbf{d} \in \mathrm{K}, \mathrm{V}, \tup{\mathbf{d}, \mathbf{e}} \in \dictionary{\mathrm{K}}{\mathrm{V}}^2 : …`
- **Issue:** (a) d[k] binds k existentially though k is the argument — should be ∃v. (b) Union: "∀ d ∈ K, V" is garbled; should be ∀K, V, (d, e) ∈ ⟨K→V⟩². Also notation.tex:88 `\mathbf{s} \subseteq K` uses italic K vs roman K.
- **Verdict:** definitely wrong (typos; intent is clear).
- **Proposal:** App shows the corrected formulas with "Corrected:".

### Q-NOT-9 — Cross-section glyph overloads introduced by macros
- **Location:** erasure_coding.tex:84, 86 (`\authpool`); pvm.tex:918–920 (𝕊, 𝔼, ℝ); preamble.tex:374, 387–398 (𝕍)
- **Category:** overloading hazard
- **Quote:** erasure_coding.tex:84 "We name the generator of … the root of the above polynomial, $\authpool$"
- **Issue:** (a) The field generator α is written with the *state-component macro* `\authpool`, so it is semantically tied to the authorizer pool in the source. (b) pvm.tex's gas-cost simulator redefines 𝕊 (`\gas¬sim¬ty`), 𝔼 (`\execunits¬ty`), ℝ (`\rob¬entry¬ty`) — globally these are the partial-state set, the work-error set and the work-report set. (c) 𝕍 is the validator-count set, the readable-memory set 𝕍_μ, and (accented) all signature sets.
- **Verdict:** (a) definitely wrong macro use (harmless to semantics); (b)(c) possibly wrong (hazard).
- **Proposal:** Separate nodes, "Name ours" ids (e.g. `gf16Generator`, `gasSimState`, `execUnits`, `robEntry`). Add a check: a macro whose meaning is a state component must not appear in erasure_coding.tex/pvm.tex gas model; and a check listing all blackboard letters defined in more than one place.

### Q-NOT-10 — Σ over 𝒱(χ_Z) loses duplicate gas allowances
- **Location:** accumulation.tex:189 (`\sum_{x \in \values{\mathbf{f}}}(x)`), accumulation.tex:388 (`\sum_{x \in \values{\alwaysaccers}}(x)`), definitions.tex:268
- **Category:** suspected error (type/semantics)
- **Quote:** notation.tex:99 "Note that since the co-domain of 𝒱 is a set, should different keys with equal values appear in the dictionary, the set will only contain one such value."
- **Issue:** χ_Z ∈ ⟨ℕ_S → ℕ_G⟩ (accounts.tex:175). If two always-accumulate services both have gas g, Σ_{x∈𝒱(χ_Z)} x counts g once. At :189 this is the gas reserved for free accumulations in Δ_+; at :388 it sets the block gas budget. Both under-count.
- **Verdict:** definitely wrong under the paper's own definition of 𝒱 (unless authors intend set semantics, which seems implausible).
- **Proposal:** Σ_{(s↦x) ∈ f} x, or Σ_{s ∈ 𝒦(f)} f[s]. App: "Corrected:". Add a check: flag every Σ/∑ or max/min ranging over `\values{…}`.

### Q-NOT-11 — Partial sequence operations without stated domain
- **Location:** notation.tex:116 (slices), 118 (s^↺, last), 134 (→s^n, ←s^n), 138 (⥼); overview.tex:184–186 (𝕍_μ)
- **Category:** partial function out of domain (definition-level)
- **Issue:** s[i] for i ≥ |s|, slices beyond |s|, s^↺ on an empty sequence (i % 0), last([]), →s^n with n > |s|, s ⥼ {v} with v ∉ s are all unspecified. Unlike dictionary lookup (total, returns ∅), sequence indexing has no fallback. 𝕍_μ quantifies over unbounded i, so i ≥ 2^32 indexes μ_𝐚 beyond its length p.
- **Verdict:** possibly wrong (gaps). The use sites must each be checked by the owning groups.
- **Proposal:** State: slices clip to the sequence; s^↺ requires |s| > 0; last requires |s| > 0; ⥼ leaves s unchanged if v ∉ s; 𝕍_μ ⊆ ℕ_{2^32}. In the app, mark these operators "partial" and add a check that lists every application of last(·), s^↺, →^n, ←^n with a note of why the argument is non-empty/long enough.

### Q-NOT-12 — Comprehension and ordering semantics
- **Location:** notation.tex:121, 125–127
- **Category:** ambiguity
- **Issue:** (a) Multiple ⇠ generators **zip** (`[i·j | i⇠[1,2,3], j⇠[2,3,4]] = [2,6,12]`), unlike the nested reading usual for comprehensions; unequal lengths unspecified. (b) Sorting by f(i): tie order (stable? by i?) unspecified — matters where keys can collide. (c) The uniq variant "excludes any duplicate values of i" — duplicates of i or of f(i)? (d) `\order{…}` typesets as plain [ … ], indistinguishable from a one-element sequence literal and from `\subb` indexing.
- **Verdict:** possibly wrong (ambiguity).
- **Proposal:** Ask authors; app shows ordering brackets with a distinct style/tooltip. A check: every `\sqorderby` whose key may tie should be listed for review.

### Q-NOT-13 — "[0]_32" notation undefined
- **Location:** notation.tex:157 (`\zerohash` "equal to \sq{0}_{32}"); similar `[0, 0, …]` forms elsewhere
- **Category:** undefined symbol
- **Issue:** notation.tex:121 defines `[x_0, x_1, …]_{…n}` (indexed family), not "[x]_n = n copies of x". Read literally, [0]_{32} subscripts a one-element sequence by 32 (out of range).
- **Verdict:** possibly wrong (notation gap).
- **Proposal:** Define [x]_n ≡ [x | i ⇠ ℕ_n]. App: "Defined (ours)". Check: grep `\sq{…}_{…}` with a non-range subscript across the paper.

### Q-NOT-14 — Dead macro `\ss¬xferral` (service statistics field t)
- **Location:** preamble.tex:656
- **Category:** presentation
- **Issue:** Field "transfers" of service statistics exists as a macro but is used nowhere; together with the macro name `\accountspostxfer` (δ‡ is no longer "post-transfer") it suggests an older transfer model. Other unused macros: `\seqminusr`, `\fnfrac`, `\suchthat`, `\Ie`, `\B`, `\theancestors`, `\availassignmentspre`, `\superimpose`, `\fold` (comments only).
- **Verdict:** possibly wrong (stale).
- **Proposal:** Confirm the statistics group sees no transfer statistics in statistics.tex; ignore the dead macros.

### Q-NOT-15 — Defined but unused notation
- **Location:** notation.tex:147 (𝔹_$), 59 (R), definitions.tex:10 (ℕ⁺), 19 (ℚ)
- **Category:** presentation
- **Issue:** 𝔹_$ (ASCII strings) is defined but never used; ℕ⁺ is indexed but neither defined nor used in the body; ℚ is indexed as "Unused".
- **Verdict:** possibly wrong (dead notation).
- **Proposal:** Encode 𝔹_$ as a notation node with "unused in the paper"; omit ℕ⁺ and ℚ, or keep as index-only nodes.

### Q-NOT-16 — Two different "bits" functions
- **Location:** notation.tex:141 (`\text{bits}(\blob)`, MSB first), pvm.tex:220 (ℬ_n, eq:bitsfunc), merklization.tex:150–167 (`bits`, `bits^{-1}`)
- **Category:** inconsistency / overloading hazard
- **Quote:** "We use the function bits(𝔹) ∈ 𝕓 to denote the sequence of bits, ordered with the most significant first"
- **Issue:** The index lists only ℬ_n ("octets-to-bits function"); `bits` is not indexed, `bits^{-1}` (merklization.tex:166–167) is never defined, and bit order may differ from ℬ_n (PVM group to confirm ℬ's order). Also notation.tex:141 writes the argument as the set 𝔹 itself: bits(𝔹).
- **Verdict:** possibly wrong (two notions, one undefined inverse).
- **Proposal:** Keep both as separate nodes; `bitsMsbFirst` (Name ours) vs ℬ_n; define bits^{-1} as the inverse on lengths divisible by 8 (ours). Ask whether merklization should use ℬ.

### Q-NOT-17 — ℕ⁺ indexed but not defined
- See Q-NOT-15; kept separate for the index cross-check. **Verdict:** definitely wrong (index entry with no body counterpart). **Proposal:** drop from index.

### Q-NOT-18 — 𝒴 applied to a set of signatures
- **Location:** notation.tex:169
- **Category:** type mismatch
- **Quote:** "formally denoted \banderout{\bsringproof{r}{x}{m}} ∈ ℍ and \banderout{\bssignature{k}{x}{m}} ∈ ℍ"
- **Issue:** 𝕍°_r^m⟨x⟩ and 𝕍̃_k^m⟨x⟩ are *sets* of valid proofs/signatures; 𝒴 is meant to take one proof/signature. The same pattern (writing the set where an element is meant) may recur in safrole.tex (e.g. H_V ∈ 𝕍̃…, 𝒴(H_V)) — owner should check.
- **Verdict:** possibly wrong (abuse of notation; intent clear: 𝒴 is constant on the set since the output depends only on key/ring and x).
- **Proposal:** 𝒴: 𝔹_96 ∪ 𝔹_784 → ℍ (type tightened), with the remark that it is well-defined on each set. App: "Type tightened:".

### Q-NOT-19 — Signing functions and key roles
- **Location:** notation.tex:163, 171, 173
- **Category:** type mismatch / ambiguity
- **Issue:** (a) 𝕍̄_k⟨m⟩ takes the **public** key k ∈ ℍ; 𝒮̄_k(m) uses the same k but needs the **secret** key ("relies on knowledge of a secret key"). (b) No size for BLS signatures (𝕍^BLS_k⟨m⟩ ⊂ 𝔹_? — Ed25519 says 𝔹_64, Bandersnatch 𝔹_96/𝔹_784). (c) No Bandersnatch signing function is defined although blocks must be sealed (safrole.tex uses only membership in 𝕍̃).
- **Verdict:** possibly wrong (gaps).
- **Proposal:** In the app state "k denotes the key pair; signing uses its secret half" and give BLS signature size from the referenced spec (external pointer) — confirm with the Beefy group whether the size is fixed by serialization.

### Q-NOT-20 — Dependency graph (eq:transitionfunctioncomposition) vs body
- **Location:** overview.tex:48–67
- **Category:** inconsistency
- **Issue:** (a) β_B′ (`\accoutbelt'`, recent_history.tex:32) has no edge; β_H′ is listed but depends on θ′ only through β_B′/β_H′ jointly. (b) 𝐑* ≺ (𝐄_A, ρ†) but its definition (accumulation.tex:87–91) also uses ω (ready queue), ξ (through E/P) and H_T. (c) overview.tex:67 says the listed equations are "superscripted with a dagger", but eq:rhoprime and eq:betaprime are primed values. (d) "The latter two mark a merge and join" — the latter two labels are eq:betaprime and eq:accountspostpreimage; unclear.
- **Verdict:** (b) definitely incomplete (graph claims fewer dependencies than the definition uses); others presentation.
- **Proposal:** The app should *derive* the dependency graph from encoded definitions and display the paper's eq. 4.x side-by-side, flagging differences. Add a check: every ≺ fact must be a superset of the computed dependency set.

### Q-NOT-21 — Small presentation issues in §3–§4
- **Location:** notation.tex:38 (`\protoset{s}` for bold 𝐬), 141 (bits(𝔹)), overview.tex:43 ("validator statistics are tracked in π" — also core/service stats), overview.tex:147 (Ψ prose omits program, PC, gas-charged flag), overview.tex:244 ("three stages called guaranteeing, assuring, auditing and, potentially, judging" — four listed), overview.tex:71 uses `\theheader^0` instead of `\genesisheader`, `\label{eq:prices}` on a description list (unreferenced).
- **Category:** presentation
- **Verdict:** definitely wrong (minor typos/wording).
- **Proposal:** No semantic action; note in app where relevant.

### Q-NOT-22 — Deposit constants: "to be determined" vs fixed values
- **Location:** overview.tex:115–120 vs definitions.tex:258–260
- **Category:** inconsistency
- **Quote:** "However we leave the specific values to be determined in following work"
- **Issue:** The index fixes 𝖡_I = 10, 𝖡_L = 1, 𝖡_S = 100.
- **Verdict:** definitely inconsistent (one of the two texts is stale).
- **Proposal:** Treat the index values as normative; mark overview prose as stale.

### Q-NOT-23 — ℕ_P (preimage lengths) defined only in the index
- **Location:** definitions.tex:14; uses accounts.tex:16, pvm_invocations.tex:911, 1067, 1100, 1139, 1183
- **Category:** undefined symbol
- **Quote:** "A subset of ℕ_L, equivalent to ℕ_{2^32 − 2}. See equation \ref{eq:serviceaccount}."
- **Issue:** eq:serviceaccount only uses ℕ_P. The bound 2^32 − 2 is load-bearing (host calls return HUH for z ∉ ℕ_P; merklization.tex:117 uses ℰ_4(2^32 − 2) as a key prefix — perhaps the reason for the bound).
- **Verdict:** definitely a gap (definition only in the non-normative index).
- **Proposal:** Encode ℕ_P ≡ ℕ_{2^32−2} with "Defined in index only". Add a check: every set/constant must have a body definition or be explicitly marked index-only.

### Q-NOT-24 — Index typos and wrong reference kinds
- **Location:** definitions.tex:49 ("*Note* used for the set of real numbers" → Not), 50 ("representating"), 16 ("See section \ref{eq:serviceaccounts}"), 83, 183, 184, 280, 300 ("See equation \ref{sec:…}"), 268 ("allocated across for all"), 135 (label `eq:suffle`)
- **Category:** presentation
- **Verdict:** definitely wrong (typos).
- **Proposal:** Cosmetic; no app impact beyond link labels.

### Q-NOT-25 — 𝖫 = "24 hours" vs 14,400 timeslots
- **Location:** header.tex:23 vs definitions.tex:273, reporting_assurance.tex:377–383
- **Category:** inconsistency (units)
- **Quote:** "authored in the previous $\Cmaxlookupanchorage = 24$ hours"
- **Issue:** 𝖫 is a slot count (used as `x_t ≥ H_T − 𝖫`); 14,400 × 6 s = 24 h, so the prose equates a slot count with "24 hours".
- **Verdict:** definitely wrong as typeset (meaning consistent).
- **Proposal:** "previous 𝖫 = 14,400 timeslots (24 hours)". App: "Corrected:". Header group owns the location.

### Q-NOT-26 — Gas-constant subscript convention not followed
- **Location:** definitions.tex:308 vs 314, 317 (and preamble.tex:300–348)
- **Category:** inconsistency
- **Quote:** "The octet-linear term … is denoted 𝖬_{□,ℓ} and specifies gas per 1024 octets. The page-linear term … 𝖬_{□,p}"
- **Issue:** 𝖬_{B,ℓ} is "gas per record" and 𝖬_{D,ℓ} "gas per validator" — neither octet- nor page-linear — yet use ℓ. Also 𝖬_{Y,n,c} uses c for constant even when there is only one term… consistent with rule. And the rule says "𝖬_□ if there are no other terms" but 𝖬_{Γ,m,c}/𝖬_{Γ,d,c} add a third index level not covered.
- **Verdict:** definitely inconsistent with the stated convention, semantics fine: pvm_invocations.tex:815 `g \equiv \CgasBconst + n \cdot \CgasBlinear` and :852 `\CgasDconst + z \cdot \CgasDlinear` multiply per record/validator (not through 𝒢).
- **Proposal:** App: describe 𝖬_{B,ℓ}, 𝖬_{D,ℓ} as per-item rates; extend the convention text. Check: every 𝖬_{·,ℓ} must appear as 𝒢(𝖬_{·,ℓ}, ·), every 𝖬_{·,p} as a per-page multiplier.
