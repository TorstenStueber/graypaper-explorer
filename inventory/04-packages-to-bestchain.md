# Inventory 04: Work Packages and Reports, Guaranteeing, Assurance, Auditing, Beefy, Best Chain

Source files: `text/work_packages_and_reports.tex` (WP), `text/guaranteeing.tex`,
`text/assurance.tex`, `text/auditing.tex`, `text/beefy.tex`, `text/best_chain.tex`.
Line numbers refer to those files at commit 561d3c5. Macros resolved via `preamble.tex`.

Section-local macros (WP:3-13, `\undef`'d at WP:342-349; note `\justifysegmentdata`,
`\segrootlookup` and `\allexports` are *not* undefined): `\newavailabilityspecifier`=A,
`\itemtodigest`=C, `\countupexports`=I, `\importsegmentdata`=S, `\justifysegmentdata`=J,
`\segrootlookup`=L, `\pagedproofs`=P, `\marshallrefine`=R (never used), `\extrinsicdata`=X,
`\segsX`=**b**, `\allexports`=**ē**. Auditing local macros (auditing.tex:35-37):
`\local¬reports`=**q**, `\local¬seed`=s, `\local¬tranche`=**a**. Best chain (best_chain.tex:5-6):
`\final`=♮, `\best`=♭.

## 14.1 Honest Behavior (WP:15-27)

Prose only. Introduces the notion of *honest behaviour* (off-chain activities expected of at least
2/3 of validators): guaranteeing, assuring, auditing, and submitting audit bookkeeping. No symbols.

## 14.2 Segments and the Manifest (WP:29-57)

### 𝕁 — `\segment`
- **Kind:** set
- **Defined:** WP:40-43, eq:segment
- **Type:** subset of 𝔹
- **Definition:** `\segment \equiv \blob[\Csegmentsize]`
- **Depends on:** 𝔹, W_G
- **Meaning:** An export/import segment: a fixed-size octet string, the smallest unit moved to/from the D³L.
- **Overloading:** 𝕁 only here; do not confuse with J (justification fn, WP), J_⊤/J_⊥ (auditing), 𝖩 (Cmaxreportdeps).

### W_G — `\Csegmentsize`
- **Kind:** constant
- **Defined:** WP:40 (prose "= 4104"); definitions.tex:289
- **Type:** ℕ
- **Definition:** `\Csegmentsize = 4104`
- **Depends on:** —
- **Meaning:** Segment size in octets (= 6 × 684, i.e. 12 octets per shard at 1023 validators, WP:297).
- **Overloading:** —

### D³L (Distributed, Decentralized, Data Lake)
- **Kind:** operator/notation (prose concept)
- **Defined:** WP:40, named WP:176
- **Type:** n/a
- **Definition:** prose: long-lived erasure-coded store of exported segments + paged proofs, kept ≥ 28 days (672 epochs).
- **Depends on:** —
- **Meaning:** Long-term availability store.
- **Overloading:** —

### Audit DA
- **Kind:** operator/notation (prose concept)
- **Defined:** WP:57, WP:176
- **Type:** n/a
- **Definition:** prose: short-term store holding the auditable bundle, kept until finality of the block in which availability is assured.
- **Meaning:** Short-term availability store used by auditors.
- **Overloading:** —
- **Notes:** "Auditable Work Package" (WP:57) = the bundle B(p,l).

## 14.3 Packages and Items (WP:59-171)

### ℙ — `\workpackage`
- **Kind:** record
- **Defined:** WP:61-72, eq:workpackage
- **Type:** tuple
- **Definition:** `\workpackage \equiv \tuple{ \isa{\mathbf{j}}{\blob}, \isa{h}{\serviceid}, \isa{u}{\hash}, \isa{\mathbf{f}}{\blob}, \isa{\mathbf{c}}{\workcontext}, \isa{\mathbf{w}}{\sequence[1:\Cmaxpackageitems]{\workitem}} }`
- **Depends on:** 𝔹, ℕ_S, ℍ, ℂ, 𝕎, 𝖨
- **Meaning:** A work-package: authorization data plus 1..I work items.
- **Overloading:** ℙ — check other slices (may be used for other sets elsewhere).
- **Notes:** Plus two derived fields a and **u** (below). Constraints: eq at WP:90, eq:limitworkpackagebandwidth, eq:checkextractsize, eq:wplimits.

### **j** — `\wp¬authtoken`
- **Kind:** field (of ℙ)
- **Defined:** WP:65
- **Type:** 𝔹
- **Definition:** component
- **Meaning:** Authorization token passed to Is-Authorized.
- **Overloading:** **j**_n = judgment set (auditing:135).

### h — `\wp¬authcodehost`
- **Kind:** field (of ℙ)
- **Defined:** WP:66
- **Type:** ℕ_S (service id)
- **Meaning:** Service whose preimage store hosts the authorization code.
- **Overloading:** h used as a bound hash variable throughout WP (WP:90, 214, 229, 243, 259); h is also a where-local `h = H(p)` at WP:229.

### u — `\wp¬authcodehash`
- **Kind:** field (of ℙ)
- **Defined:** WP:67
- **Type:** ℍ
- **Meaning:** Hash of the authorization code.
- **Overloading:** u = erasure root (`\as¬erasureshards`… no: `\as¬erasureroot`=u, WP:308); u = gas used (`\¬gasused`, WP:153, 218); **u** = auth code (bold).

### **f** — `\wp¬authconfig`
- **Kind:** field (of ℙ)
- **Defined:** WP:68
- **Type:** 𝔹
- **Meaning:** Authorizer configuration blob.
- **Overloading:** —

### **c** — `\wp¬context`
- **Kind:** field (of ℙ)
- **Defined:** WP:69
- **Type:** ℂ (work context, defined elsewhere)
- **Meaning:** Refinement context (anchor, lookup anchor, prerequisites…).
- **Overloading:** **c** = `\wr¬context` (same glyph, same type); c (italic) = core / code hash.

### **w** — `\wp¬workitems`
- **Kind:** field (of ℙ)
- **Defined:** WP:70
- **Type:** ⟦𝕎⟧_{1:I}
- **Meaning:** The work items.
- **Overloading:** **w** is also `\wiX` (a work-item variable) — `\wpX_\wp¬workitems` and `\wiX` share glyph **w** (e.g. "w ∈ p_w").

### a — `\wp¬authorizer` (derived)
- **Kind:** function (derived field of ℙ)
- **Defined:** WP:163-168
- **Type:** ℍ
- **Definition:** `\wpX_\wp¬authorizer \equiv \blake{\wpX_\wp¬authcodehash \concat \wpX_\wp¬authconfig}`
- **Depends on:** H, u, **f**
- **Meaning:** Authorizer hash implied by the package.
- **Overloading:** a = `\wi¬accgaslimit` (preamble:512 notes "O/L ¬authorizer"); a = work-report authorizer `\wr¬authorizer`; **a**_n = audit tranche; a_n predicate (auditing:106).

### **u** — `\wp¬authcode` (derived)
- **Kind:** function (derived field of ℙ)
- **Defined:** WP:167
- **Type:** 𝔹 ∪ {∅} (inferred: Λ can return ∅)
- **Definition:** `\wpX_\wp¬authcode \equiv \histlookup(\accounts\subb{\wpX_\wp¬authcodehost}, (\wpX_\wp¬context)_\wc¬lookupanchortime, \wpX_\wp¬authcodehash)`
- **Depends on:** Λ (eq:historicallookup), δ, h, **c**_t, u
- **Meaning:** The authorization code, retrieved by historical lookup at the lookup-anchor time.
- **Overloading:** see u.
- **Notes:** δ[h] partial (service may not exist). "require that it be available" stated in prose only.

### 𝕎 — `\workitem`
- **Kind:** record
- **Defined:** WP:74-86, eq:workitem
- **Type:** tuple
- **Definition:** `\workitem \equiv \tuple{ s∈\serviceid, c∈\hash, \mathbf{y}∈\blob, g∈\gas, a∈\gas, e∈\N, \mathbf{i}∈\sequence{\tuple{\hash \cup (\hash^\boxplus),\N}}, \mathbf{x}∈\sequence{\tuple{\hash, \N}} }`
- **Depends on:** ℕ_S, ℍ, ℍ^⊞, 𝔹, ℕ_G, ℕ
- **Meaning:** One unit of work for one service.
- **Overloading:** 𝕎 — check other slices.
- **Notes:** Prose order (WP:74) lists i before x before e; tuple order is s,c,y,g,a,e,i,x.

### s — `\wi¬serviceindex` (= `\¬serviceindex`)
- **Kind:** field (of 𝕎)
- **Defined:** WP:77
- **Type:** ℕ_S
- **Meaning:** Service the item belongs to.
- **Overloading:** s = signature (preamble:454), s_n VRF seed (auditing), s_v seed; **s** = avspec / segments sequence.

### c — `\wi¬codehash`
- **Kind:** field (of 𝕎)
- **Defined:** WP:78
- **Type:** ℍ
- **Meaning:** Service code hash at time of reporting; preimage must be available at the lookup anchor.
- **Overloading:** c = core (`\¬core`; preamble:438/440 "O/L"); c = `\cX` core variable.

### **y** — `\wi¬payload`
- **Kind:** field (of 𝕎)
- **Defined:** WP:79
- **Type:** 𝔹
- **Meaning:** Item payload for Refine.
- **Overloading:** y (italic) = payload hash in 𝔻.

### g — `\wi¬refgaslimit`
- **Kind:** field (of 𝕎)
- **Defined:** WP:80
- **Type:** ℕ_G
- **Meaning:** Refine gas limit.
- **Overloading:** g = `\wd¬gaslimit` (which is the *accumulate* gas limit a!); g = `\wr¬authgasused`.

### a — `\wi¬accgaslimit`
- **Kind:** field (of 𝕎)
- **Defined:** WP:81
- **Type:** ℕ_G
- **Meaning:** Accumulate gas limit.
- **Overloading:** a = authorizer (see above).

### e — `\wi¬exportcount`
- **Kind:** field (of 𝕎)
- **Defined:** WP:82
- **Type:** ℕ
- **Meaning:** Number of segments this item exports.
- **Overloading:** e = segment root `\as¬segroot`; **e** = exports from Ψ_R; e_n audit evaluation; κ[v]_e Ed25519 key.

### **i** — `\wi¬importsegments`
- **Kind:** field (of 𝕎)
- **Defined:** WP:83
- **Type:** ⟦⟨ℍ ∪ ℍ^⊞, ℕ⟩⟧
- **Meaning:** Imported segments: (segment root or tagged package hash, index).
- **Overloading:** i = guarantor index (guaranteeing:23); i = import count in 𝔻; i = paged-proof index (WP:188).

### **x** — `\wi¬extrinsics`
- **Kind:** field (of 𝕎)
- **Defined:** WP:84
- **Type:** ⟦⟨ℍ, ℕ⟩⟧
- **Meaning:** Extrinsic data references: (hash, length).
- **Overloading:** **x** in erasure-root where-clause (WP:317); **x**_n announcement payload (auditing:83); x = xt count in 𝔻.

### ℍ^⊞ (tagged hash)
- **Kind:** set / operator
- **Defined:** WP:83, 88
- **Type:** tagged copy of ℍ; h^⊞ is the tagging operator
- **Definition:** prose: "a tagged variant ℍ^⊞"; a value in ℍ^⊞ is a work-package hash, in ℍ a segment root.
- **Depends on:** ℍ
- **Meaning:** Distinguishes "import by package hash" from "import by segment root".
- **Overloading:** —
- **Notes:** Tagging is prose-only; the disjointness ℍ ∩ ℍ^⊞ = ∅ is implied.

### Dependency limit (unnamed constraint)
- **Kind:** predicate
- **Defined:** WP:89-91
- **Definition:** `\forall \wpX: \len{\set{h | \wiX \in \wpX_\mathbf{w}, \tup{h^\boxplus, n} \in \wiX_\mathbf{i}}} + \len{(\wpX_\mathbf{c})_\mathbf{p}} \le \Cmaxreportdeps`
- **Depends on:** ℙ, ℍ^⊞, **c**_p (prerequisites), J
- **Meaning:** Distinct package-hash imports plus prerequisites ≤ 8.

### 𝖩 — `\Cmaxreportdeps`
- **Kind:** constant
- **Defined:** WP:88
- **Definition:** `= 8`
- **Meaning:** Max dependencies of a package/report.
- **Overloading:** sans-serif J vs J (justify fn) and J_⊤/J_⊥.

### W_X — `\Cmaxpackageexports`
- **Kind:** constant · **Defined:** WP:93 · **Definition:** `= 3072` · **Meaning:** Max total exports per package. · **Overloading:** —

### W_M — `\Cmaxpackageimports`
- **Kind:** constant · **Defined:** WP:93 · **Definition:** `= 3072` · **Meaning:** Max total imports per package. · **Overloading:** —

### 𝖳 — `\Cmaxpackagexts`
- **Kind:** constant · **Defined:** WP:93 · **Definition:** `= 128` · **Meaning:** Max total extrinsics per package. · **Overloading:** 𝖳 vs T (header timeslot field H_T), 𝐓 (isticketed).

### Bandwidth limit — eq:limitworkpackagebandwidth
- **Kind:** predicate
- **Defined:** WP:94-103
- **Definition:** Σ_w w_e ≤ W_X ∧ Σ_w |w_i| ≤ W_M ∧ Σ_w |w_x| ≤ T
- **Depends on:** ℙ, 𝕎, W_X, W_M, T

### Input-size limit — eq:checkextractsize
- **Kind:** predicate
- **Defined:** WP:108-114
- **Definition:** `(|p_j| + |p_f| + Σ_{w∈p_w} S(w)) ≤ W_I`
- **Depends on:** ℙ, S (local), W_I

### S (local, size of item) — no macro
- **Kind:** local
- **Defined:** WP:113
- **Type:** 𝕎 → ℕ
- **Definition:** `S(\wiX \in \workitem) \equiv \len{\wiX_\mathbf{y}} + \len{\wiX_\mathbf{i}}\cdot\Csegmentfootprint + \sum_{\tup{h, l} \in \wiX_\mathbf{x}} l`
- **Meaning:** Input footprint of one item.
- **Overloading:** S = import-segment-data fn `\importsegmentdata` (WP:252); S = announcement set (auditing:82). Three different S in this slice.

### W_F — `\Csegmentfootprint`
- **Kind:** constant
- **Defined:** WP:115-116, eq:segmentfootprint
- **Definition:** `\Csegmentfootprint \equiv \Csegmentsize + 32\ceil{\log_2(\Cmaxpackageexports)}` (= 4488)
- **Meaning:** Size of one imported segment plus its justification.

### W_I — `\Cmaxinputsize`
- **Kind:** constant
- **Defined:** WP:117
- **Definition:** `\Cmaxpackageimports\cdot\Csegmentfootprint + 4096 + 64 + 64 = 13,791,360` (verified arithmetic)
- **Meaning:** Max input data size of a package.

### W_B — `\Cmaxbundlesize`
- **Kind:** constant
- **Defined:** WP:121-127, eq:maxbundlesize
- **Definition:** `\Cmaxinputsize + 214 + 32\Cmaxreportdeps + 62\Cmaxpackageitems + 35\Cmaxpackageimports + 36\Cmaxpackagexts = 13,904,950` (verified arithmetic)
- **Meaning:** Max encoded bundle length.
- **Notes:** 214 / 62 are claims about the codec; not cross-checked in this slice.

### Gas limits — eq:wplimits
- **Kind:** predicate
- **Defined:** WP:130-136
- **Definition:** `Σ_w w_a ≤ \Creportaccgas ∧ Σ_w w_g ≤ \Cpackagerefgas`
- **Depends on:** G_A, G_R (constants defined elsewhere)

### C — `\itemtodigest` (item-to-digest)
- **Kind:** function
- **Defined:** WP:140-161
- **Type:** ⟨𝕎, 𝔹 ∪ 𝔼, ℕ_G⟩ → 𝔻
- **Definition:** `\tup{\tup{s, c, \mathbf{y}, a, e, \mathbf{i}, \mathbf{x}}, \mathbf{l}, u} \mapsto \tup{s, c, \is{y}{\blake{\mathbf{y}}}, \is{g}{a}, \mathbf{l}, u, \is{i}{|\mathbf{i}|}, e, \is{x}{|\mathbf{x}|}, \is{z}{\sum_{(h,z)\in\mathbf{x}} z}}`
- **Depends on:** 𝕎, 𝔻 (eq:workdigest, reporting_assurance.tex:93), 𝔼 (workerror), H
- **Meaning:** Builds the work-digest for an item from its refine result and gas used.
- **Overloading:** C = candidate bundle C(r) (auditing:116); 𝒞 erasure code; ℂ work context.
- **Notes:** Pattern omits field g; output tuple order differs from 𝔻 (see Q-WP-1, Q-WP-2).

## 14.3.1 Exporting (WP:173-192)

### segments-root
- **Kind:** operator/notation
- **Defined:** WP:174
- **Meaning:** Constant-depth Merkle root (ℳ, eq:constantdepthmerkleroot) over all exported segments ordered by item; becomes `\as¬segroot` e.

### P — `\pagedproofs`
- **Kind:** function
- **Defined:** WP:178-192, eq:pagedproofs
- **Type:** ⟦𝕁⟧ → ⟦𝕁⟧
- **Definition:** `\mathbf{s} \mapsto \sq{ \zeropad{l}{\encode{\var{\merklejustsubpath{6}{\mathbf{s}, i}}, \var{\merklesubtreepage{6}{\mathbf{s}, i}}}} | i \orderedin \Nmax{\ceil{|\mathbf{s}|/64}} } \where l = \Csegmentsize`
- **Depends on:** 𝒥_6, ℒ_6 (Merkle appendix), ↕ (var-length encoding), 𝒫_l, ℰ, W_G
- **Meaning:** One segment per 64 exported segments, containing that page's 64 hashes and the Merkle path from root to the page subtree.
- **Overloading:** P vs 𝒫 (zero-pad) vs ℙ.
- **Notes:** Result is in 𝕁 only if encoded size ≤ W_G (implied, not stated). Prose restatement WP:324.

### l (local) — WP:190
- **Kind:** local · **Definition:** `l = \Csegmentsize` · **Overloading:** l = bundle length field; **l** = srlookup; l = guarantee payload; κ[v]_l BLS key; l in S(w) sum.

### i (local) — WP:188
- **Kind:** local · **Type:** ℕ · **Meaning:** page index.

## 14.4 Computation of Work-Report (WP:194-297)

### Ξ — `\computereport`
- **Kind:** function
- **Defined:** WP:196-208, eq:computereport, with where-clause WP:211-232
- **Type:** ⟨ℙ, ℕ_C, ⟨ℍ→ℍ⟩, 𝕍⟩ → ℝ ∪ {∇}
- **Definition:** `\tup{\wpX, c, \mathbf{l}, v} \mapsto ∇ \when E; \tup{\mathbf{s}, \is{\mathbf{c}}{\wpX_\mathbf{c}}, c, \is{a}{\wpX_a}, g, \mathbf{t}, \mathbf{l}, \mathbf{d}} \otherwise`
- **Depends on:** Ψ_I, Ψ_R (PVM invocations, elsewhere), I, C, S, A, B, E (local), ℝ (eq:workreport)
- **Meaning:** Deterministically computes the work-report of a package on a core, given segment-root dictionary and assurer-set size.
- **Overloading:** Ξ — check other slices.
- **Notes:** Prose says evaluable within eight epochs of a recently finalized block.

### ∇ — `\error`
- **Kind:** constant (sentinel) · **Defined:** preamble:105; used WP:199 · **Meaning:** "no report".

### 𝕍 — `\valcount`
- **Kind:** set · **Defined:** preamble:374 (elsewhere) · **Meaning:** set of validator-count values (assurer set size). Used WP:199, 304.

### (**t**, g) — authorization trace and gas (local)
- **Kind:** local
- **Defined:** WP:213
- **Definition:** `\tup{\mathbf{t}, g} = \Psi_I(\wpX, c)`
- **Depends on:** Ψ_I (Is-Authorized, elsewhere)
- **Meaning:** Is-Authorized output (trace or error) and gas used; become report fields `\wr¬authtrace`, `\wr¬authgasused`.
- **Overloading:** g as above.

### E (local error condition)
- **Kind:** local (predicate)
- **Defined:** WP:214
- **Definition:** `E = \mathbf{t} \not\in \blob[:\Cmaxreportvarsize] \vee \keys{\mathbf{l}} \ne \set{h | \wiX \in \wpX_\mathbf{w}, \tup{h^\boxplus, n} \in \wiX_\mathbf{i}}`
- **Meaning:** No valid report: authorization failed/oversize, or **l** has wrong key set.
- **Overloading:** E = ℰ codec (different font), E in accumulation (`E(...)` edit/filter function, accumulation.tex:42), E epoch length constant (sans-serif).

### (**d**, ē) — `\wr¬digests`, `\allexports` (local)
- **Kind:** local
- **Defined:** WP:215-220
- **Definition:** `\tup{\mathbf{d}, \allexports} = \transpose \sq{ (C(\wpX_\mathbf{w}[j], r, u), \mathbf{e}) | \tup{r, u, \mathbf{e}} = I(\wpX, j), j \orderedin \Nmax{|\wpX_\mathbf{w}|} }`
- **Depends on:** C, I, transpose
- **Meaning:** Per-item digests and per-item exported segment sequences.
- **Overloading:** **d** also a bound dict in WP:243 and an extrinsic blob in WP:255; ē only here.

### I — `\countupexports`
- **Kind:** local function
- **Defined:** WP:221-231
- **Type:** ⟨ℙ, ℕ⟩ → ⟨𝔹∪𝔼, ℕ_G, ⟦𝕁⟧⟩ (inferred)
- **Definition:** cases: `r ∉ 𝔹` → `(r, u, [𝕁_0,…]_{..m_e})`; `|r| + z > W_R` → `(⊚-dash oversize, u, zeros)`; `|\mathbf{e}| ≠ m_e` → `(badexports, u, zeros)`; else `(r, u, \mathbf{e})`, where `(r, \mathbf{e}, u) = \Psi_R(c, j, \wpX, \mathbf{t}, S^\#_\mathbf{l}(\wpX_\mathbf{w}), ℓ)`, `h = H(\wpX)`, `m = \wpX_\mathbf{w}[j]`, `ℓ = \sum_{k<j} \wpX_\mathbf{w}[k]_e`, `z = |\mathbf{t}| + \sum_{k<j, (r∈𝔹,…)=I(\wpX,k)} |r|`
- **Depends on:** Ψ_R, S, W_R, ⊖ (`\oversize`), ⊚ (`\badexports`), 𝕁_0
- **Meaning:** Runs Refine for item j, enforcing report size and export count; replaces failures by zero segments and an error.
- **Overloading:** I = 𝖨 (Cmaxpackageitems, sans-serif); Ψ_I.
- **Notes:** Recursive via z. Local h unused (Q-WP-4). Macro `\countupexports` is used except WP:230 writes literal `I`.

### m — `\local¬theitem` (local)
- **Kind:** local · **Defined:** WP:210, 229 · **Definition:** `m = \wpX_\mathbf{w}[j]` · **Overloading:** m in best chain (score).

### ℓ (local) — WP:229
- **Kind:** local · **Definition:** `ℓ = \sum_{k<j} \wpX_\mathbf{w}[k]_e` · **Meaning:** export offset passed to Refine.

### z (local) — WP:230
- **Kind:** local · **Definition:** as above · **Meaning:** report var-size consumed before item j. · **Overloading:** z = xt size in 𝔻; z = 2·𝒟(v) in A (WP:321).

### 𝕁_0 (zero segment)
- **Kind:** constant · **Defined:** used WP:222-224, not defined in this slice (inferred: segment of zeros, `\segment_0`). · **Notes:** subscript-0 convention for zero element; confirm source.

### ⊖ — `\oversize`, ⊚ — `\badexports`
- **Kind:** constant (work errors) · **Defined:** preamble:107-108, semantics reporting_assurance.tex:~120 · **Meaning:** digest-too-large, wrong export count.

### Segment-root correspondence constraint (guarantor obligation)
- **Kind:** predicate
- **Defined:** WP:241-246
- **Definition:** `\forall (h↦e) \in \mathbf{l}: \exists \wpX, c, \mathbf{d}, v: H(\wpX) = h \wedge (\Xi(\wpX, c, \mathbf{d}, v)_\mathbf{s})_e = e`
- **Meaning:** Every dictionary entry maps a package hash to that package's actual segment root.
- **Notes:** Not part of Ξ; an off-chain requirement. Ξ may return ∇ there (Q-WP-6).

### X — `\extrinsicdata`
- **Kind:** function
- **Defined:** WP:255
- **Type:** 𝕎 → ⟦𝔹⟧
- **Definition:** `X(\wiX) \equiv \sq{\mathbf{d} | (H(\mathbf{d}), |\mathbf{d}|) \orderedin \wiX_\mathbf{x}}`
- **Meaning:** The extrinsic blobs referenced by an item (by preimage).
- **Overloading:** X_G, X_U, X_I, X_B, X_⊤/⊥ signing contexts (sans-serif 𝖷); X(·) used in bundle.

### L_**l** — `\segrootlookup`
- **Kind:** function
- **Defined:** WP:256-260
- **Type:** ℍ ∪ ℍ^⊞ → ℍ (for each **l** ∈ ⟨ℍ→ℍ⟩)
- **Definition:** `r ↦ r \when r \in \hash; \mathbf{l}[h] \when r = h^\boxplus`
- **Meaning:** Resolves an import reference to a segment root.
- **Overloading:** L in eq:limitworkreportsize (reporting_assurance.tex:129); ℒ_6 subtree page; 𝖫 lookup anchor age constant.
- **Notes:** Partial: **l**[h] needs h ∈ keys(**l**) — guaranteed by ¬E.

### S_**l** — `\importsegmentdata`
- **Kind:** function
- **Defined:** WP:261
- **Type:** 𝕎 → ⟦𝕁⟧
- **Definition:** `\sq{ \mathbf{b}[n] | \mathcal{M}(\mathbf{b}) = L_\mathbf{l}(r), \tup{r, n} \orderedin \wiX_\mathbf{i} }`
- **Depends on:** ℳ, L
- **Meaning:** The imported segments' data.
- **Notes:** **b** is existentially chosen (preimage of a Merkle root); b[n] partial (Q-WP-7).

### J_**l** — `\justifysegmentdata`
- **Kind:** function
- **Defined:** WP:262
- **Type:** 𝕎 → ⟦⟦ℍ⟧⟧ (inferred)
- **Definition:** `\sq{ ↕\mathcal{J}_0(\mathbf{b}, n) | \mathcal{M}(\mathbf{b}) = L_\mathbf{l}(r), \tup{r, n} \orderedin \wiX_\mathbf{i} }`
- **Meaning:** Merkle justification for each imported segment.
- **Overloading:** J_⊤/J_⊥ judgments, 𝖩, 𝒥_x.

### **b** — `\segsX` (bound)
- **Kind:** local · **Defined:** WP:12, 261-262 · **Type:** ⟦𝕁⟧ · **Meaning:** all segments of the exporting package. · **Overloading:** **b** bundle blob in A (WP:305); **b**^♣.

### B — `\makebundle`
- **Kind:** function
- **Defined:** WP:269-279, eq:makebundle
- **Type:** ⟨ℙ, ⟨ℍ→ℍ⟩⟩ → 𝔹
- **Definition:** `\tup{\wpX, \mathbf{l}} \mapsto \encode{\wpX, X^\#(\wpX_\mathbf{w}), S^\#_\mathbf{l}(\wpX_\mathbf{w}), J^\#_\mathbf{l}(\wpX_\mathbf{w})}`
- **Meaning:** Audit bundle: package, extrinsics, imports, justifications (no length prefixes except Merkle paths).
- **Overloading:** B in header/other sections? (check); 𝖷_B; ℳ_B.

### **s** — `\wr¬avspec` (local def)
- **Kind:** local / field
- **Defined:** WP:283-291
- **Definition:** `\mathbf{s} = A(H(\wpX), B(\wpX, \mathbf{l}), \concatall{\allexports}, v)`
- **Meaning:** Availability specification of the report.
- **Overloading:** **s** = segment sequence argument in P and A.

### Ψ_I, Ψ_R
- **Kind:** external-to-slice function (defined in PVM invocations section)
- **Defined:** used WP:213, 226
- **Notes:** argument order of Ψ_R result `(r, e, u)`.

### 𝐬^♣ notation, fetch host-call
- Prose (WP:293-297): guarantor must know non-expired segment roots, fetch extrinsic preimages, reconstruct imports from ~1/3 of the *assuring* set.

## 14.4.1 Availability Specifier (WP:299-340)

### A — `\newavailabilityspecifier`
- **Kind:** function
- **Defined:** WP:300-322
- **Type:** ⟨ℍ, 𝔹, ⟦𝕁⟧, 𝕍⟩ → 𝕐
- **Definition:** `\tup{p, \mathbf{b}, \mathbf{s}, v} \mapsto \tup{p, \is{l}{|\mathbf{b}|}, u, v, \is{e}{\mathcal{M}(\mathbf{s})}, \is{n}{|\mathbf{s}|}}`
- **Depends on:** ℳ, ℳ_B, 𝒞, 𝒟, H^#, P, 𝒫, 𝕐 (avspec, elsewhere)
- **Meaning:** Builds the availability spec, committing to bundle and segment shards.
- **Overloading:** A = announcements A_n (auditing); 𝐀 ancestors; 𝖠 tranche seconds.

### u — erasure root (local, = `\as¬erasureroot`)
- **Kind:** local / field
- **Defined:** WP:316-318
- **Definition:** `u = \mathcal{M}_B(\sq{\concatall{\mathbf{x}} | \mathbf{x} \orderedin \transpose\sq{\mathbf{b}^\clubsuit, \mathbf{s}^\clubsuit}})`
- **Meaning:** Merkle root of per-validator (bundle-shard-hash, segment-shard-root) pairs.

### **b**^♣ (local)
- **Kind:** local · **Defined:** WP:319 · **Definition:** `H^\#(\mathcal{C}_{\lceil|\mathbf{b}|/z\rceil}^{v}(\mathcal{P}_z(\mathbf{b})))` · **Meaning:** hashes of the v bundle shards.

### **s**^♣ (local)
- **Kind:** local · **Defined:** WP:320 · **Definition:** `\mathcal{M}_B^\#({}^T_v \mathcal{C}^{v\#}_{W_G/z}(\mathbf{s} \concat P(\mathbf{s})))` · **Meaning:** per-validator Merkle root of its shards of all segments and proof pages. · **Notes:** WP:326: if no segments, each item is 𝟘_ℍ (Q-WP-9). Subscripted transpose `{}^T_v` not in notation section? (Q-WP-10).

### z (local) — WP:321
- **Kind:** local · **Definition:** `z = 2\cdot\mathcal{D}(v)` · **Meaning:** shard-group size in octets.

### p, l, v, e, n — fields of 𝕐 (`\as¬packagehash`, `\as¬bundlelen`, `\as¬erasureshards`, `\as¬segroot`, `\as¬segcount`)
- **Kind:** field (of 𝕐; record defined in reporting_assurance.tex) · **Defined here as:** WP:305-311 · **Overloading:** v = validator index (auditing/beefy), e = export count, n = tranche/index.

### 𝒫_n — `\fnzeropad`
- **Kind:** function
- **Defined:** WP:330-336, eq:zeropadding
- **Type:** n ∈ ℕ_{1:} ; 𝔹 → 𝔹_{k·n}
- **Definition:** `\mathbf{x} \mapsto \mathbf{x} \concat \sq{0,0,…}_{((|x| + n - 1) \bmod n) + 1 \dots n}`
- **Meaning:** Right-pad with zeros to a multiple of n.
- **Overloading:** P (paged proofs), ℙ.
- **Notes:** k unbound; `|x|` non-bold (Q-WP-11).

### external pointers
- ℳ (eq:constantdepthmerkleroot), ℳ_B (eq:simplemerkleroot), 𝒥_x, ℒ_x (Merkle appendix), 𝒞^v_k, 𝒟, ℛ (erasure coding appendix), Λ (eq:historicallookup), ℱ (shuffle appendix), Ψ_I/Ψ_R (PVM invocations). Paper-internal; inventoried by other slices.

## 15 Guaranteeing (guaranteeing.tex)

### **r** (guarantor's report)
- **Kind:** local · **Defined:** guaranteeing:18 · **Definition:** `\mathbf{r} = \Xi(\mathbf{p}, c, \mathbf{l}, v)` · **Meaning:** report to guarantee; c, **l**, v chosen by guarantor (typically own core, active set size, l from prior reports).

### ⟨s, i⟩ (guarantee payload)
- **Kind:** local · **Defined:** guaranteeing:23 · **Meaning:** signature s and guarantor index i distributed to peers.

### l (signing payload)
- **Kind:** local
- **Defined:** guaranteeing:24-26
- **Definition:** `l = \Xguarantee \concat \blake{\encode{\mathbf{r}}}`
- **Overloading:** l and **l** both used two lines earlier (Q-GUA-2).

### 𝖷_G — `\Xguarantee`
- **Kind:** constant · **Defined:** definitions.tex:388 = `$jam_guarantee`; used guaranteeing:25, reporting_assurance eq:guarantorsig.

Rest of section: prose rules (use latest state, pre-check before Ψ_R, share with co-guarantors, ≤ 2 reports/slot on average).

## 16 Availability Assurance (assurance.tex)

Prose only. Defines *assurance* (per-slot signed statement of shards held), two shard classes: bundle shard (keep until audited) and segment shards (keep 28 days), validity via erasure root + Merkle proof. No formal symbols.

## 17 Auditing and Judging (auditing.tex)

### 17.1 Overview / 17.2 Data Fetching (lines 7-28)
Prose. Terms: *tranche* (enlargement event), *audited* (report / block), *announcement*, *judgment*, *verdict*; auditors reconstruct bundle from chunks, verify package hash, extrinsic hashes, import justifications; recompute exports via Refine.

### **q** — `\local¬reports`
- **Kind:** local (per-block)
- **Defined:** auditing:39-50, eq:auditselection
- **Type:** ⟦ℝ?⟧_{|κ|/3}
- **Definition:** `\mathbf{q} \equiv \sq{ (ρ[c]_\mathbf{g})_\mathbf{r} \when (ρ[c]_\mathbf{g})_\mathbf{r} \in \mathbf{R}; ∅ \otherwise | c \orderedin \N_{|κ|/3} }`
- **Depends on:** ρ, **R** (eq:availableworkreports), κ
- **Meaning:** Core-indexed list of reports that just became available.
- **Overloading:** **q** in accumulation (accumulation.tex:91).

### v (our validator index)
- **Kind:** local (context) · **Defined:** auditing:33 · **Overloading:** v assurer count; V header field.

### block context B, ρ, κ, H
- **Kind:** notation · **Defined:** auditing:33 · **Meaning:** all terms are those of the block under audit; ρ = *prior* assignments, κ prior validator set.

### s_0 — `\local¬seed`_0
- **Kind:** local
- **Defined:** auditing:52-61, eq:initialaudit
- **Type:** Bandersnatch signature (inferred ∈ 𝔹_96)
- **Definition:** `s_0 \in \bssignature{κ[v]_b}{\Xaudit \concat Y(H_V)}{\sq{}}`
- **Depends on:** κ[v]_b, 𝖷_U, Y (banderout), H_V
- **Meaning:** VRF output used as entropy for tranche 0.

### 𝖷_U — `\Xaudit`
- **Kind:** constant · **Defined:** auditing:62 · **Definition:** `= $jam_audit`

### **a**_0 — `\local¬tranche`_0
- **Kind:** local
- **Defined:** auditing:65-68
- **Type:** ⟦ℝ⟧ as set (inferred ℘(ℝ))
- **Definition:** `\set{ \mathbf{r} | \mathbf{r} \in ℱ(\mathbf{q}, Y(s_0))_{\dots+10}, \mathbf{r} \ne ∅ }`
- **Meaning:** Reports among 10 randomly chosen cores we must audit.

### 𝖠 — `\Ctrancheseconds`
- **Kind:** constant · **Defined:** auditing:70 · **Definition:** `= 8` · **Meaning:** tranche period in seconds. · **Overloading:** A (avspec fn, A_n), 𝐀.

### n (current tranche)
- **Kind:** local
- **Defined:** auditing:71-73
- **Definition:** `n = \lfloor (\mathcal{T} - P\cdot H_T)/𝖠 \rfloor`
- **Depends on:** 𝒯 (wallclock), P (slot seconds), H_T
- **Meaning:** Index of current tranche.

### S (announcement set)
- **Kind:** set
- **Defined:** auditing:79-85, eq:announcement
- **Definition:** `S \equiv \edsignature{κ[v]_e}{\Xannounce \append n \concat \mathbf{x}_n \concat H(\mathbf{H})}`
- **Meaning:** Valid announcement signatures for tranche n.

### **x**_n (local)
- **Kind:** local · **Defined:** auditing:83 · **Definition:** `\encode{\set{\encode[2]{\mathbf{r}_c} \concat H(\mathbf{r}) | \mathbf{r} \in \mathbf{a}_n}}`

### 𝖷_I — `\Xannounce`
- **Kind:** constant · **Defined:** auditing:84 · **Definition:** `= $jam_announce`

### A_n
- **Kind:** state component (local view)
- **Defined:** auditing:87-92
- **Type:** ℝ → ℘(ℕ_{|κ|})
- **Meaning:** Validators we believe must audit each report at tranche n (from announcements).
- **Overloading:** A availability specifier fn.
- **Notes:** Defining equation is a TODO (#445), commented out.

### J_⊤, J_⊥ (J_bool)
- **Kind:** state component (local view)
- **Defined:** auditing:94-97
- **Type:** ℝ → ℘(ℕ_{|κ|})
- **Meaning:** Validators known to have judged a report valid / invalid.
- **Overloading:** J_**l**, 𝖩, 𝒥.

### s_n(**r**) (n > 0)
- **Kind:** local function
- **Defined:** auditing:103-105, eq:latertranches
- **Definition:** `s_n(\mathbf{r}) \in \bssignature{κ[v]_b}{\Xaudit \concat Y(H_V) \concat H(\mathbf{r}) \append n}{\sq{}}`
- **Meaning:** Per-report VRF for later tranches.

### a_n(**r**)
- **Kind:** predicate
- **Defined:** auditing:106
- **Definition:** `\frac{|κ|}{65536 𝖥} \decode[2]{Y(s_n(\mathbf{r}))_{0\dots+2}} < |A_{n-1}(\mathbf{r}) \setminus J_\top(\mathbf{r})|`
- **Meaning:** Whether we must audit **r** in tranche n given the number of no-shows.
- **Overloading:** italic a_n vs bold **a**_n.

### **a**_n (n > 0)
- **Kind:** local · **Defined:** auditing:107 · **Definition:** `\set{\mathbf{r} | \mathbf{r} \in \mathbf{q}, \mathbf{r} \ne ∅, a_n(\mathbf{r})}`

### 𝖥 — `\Cauditbiasfactor`
- **Kind:** constant · **Defined:** auditing:110 · **Definition:** `= 2` · **Meaning:** expected auditors per no-show.

### C(**r**) (candidate bundle)
- **Kind:** local function · **Defined:** auditing:116 · **Type:** ℝ → 𝔹 · **Meaning:** bundle reconstructed via ℛ_{|κ|}. · **Overloading:** C item-to-digest.

### e_n, M
- **Kind:** local function / predicate
- **Defined:** auditing:117-126
- **Definition:** `e_n(\mathbf{r}) \Leftrightarrow M(\mathbf{r}, \mathbf{p}) \when \exists \mathbf{p}\in ℙ: B(\mathbf{p}, \mathbf{r}_\mathbf{l}) = C(\mathbf{r}); ⊥ \otherwise`, `M(\mathbf{r}, \mathbf{p}) \equiv \mathbf{r} = \Xi(\mathbf{p}, \mathbf{r}_c, \mathbf{r}_\mathbf{l}, (\mathbf{r}_\mathbf{s})_v)`
- **Meaning:** Audit verdict: report is exactly reproduced from the bundle.

### **j**_n (judgments)
- **Kind:** local
- **Defined:** auditing:132-144, eq:judgments
- **Definition:** `\set{ \bar{\mathcal{S}}_{κ[v]_e}(\mathsf{X}_{e_n(\mathbf{r})} \concat H(\mathbf{r})) | \mathbf{r} \in \mathbf{a}_n }`
- **Depends on:** edsigndata, 𝖷_⊤/𝖷_⊥ (`$jam_valid`/`$jam_invalid`, definitions.tex)
- **Notes:** **j**_* (auditing:155) used without definition.

### U(**r**)
- **Kind:** predicate
- **Defined:** auditing:158-163
- **Definition:** `(J_\bot(\mathbf{r}) = ∅ \wedge \exists n: A_n(\mathbf{r}) \subseteq J_\top(\mathbf{r})) \vee |J_\top(\mathbf{r})| > \frac{2}{3}|κ|`
- **Meaning:** Report considered audited.
- **Overloading:** 𝐔 isaudited (bold).

### 𝐔 — `\isaudited`
- **Kind:** predicate
- **Defined:** auditing:165-168
- **Definition:** `\mathbf{U} \Leftrightarrow \forall \mathbf{r} \in \mathbf{R}: U(\mathbf{r})`
- **Meaning:** Block is audited; required before GRANDPA vote.

### Prose definitions (auditing:172-174)
- Disregarded chains (≥ 1/3 negative); *best block* informal definition; *verdict* construction. See best chain.

## 18 Beefy Distribution (beefy.tex)

### 𝐅_v — `\accoutcommitment`
- **Kind:** function (of validator index)
- **Defined:** beefy:6-10, eq:accoutsignedcommitment
- **Definition:** `\mathbf{F}_v \equiv \accentset{BLS}{\mathcal{S}}_{κ'[v]_l}(\Xbeefy \concat \text{last}(β_H)_b)`
- **Depends on:** κ', β_H (recent history), b (accumulation-output super-peak), BLS signing (external: BLS12-381, cryptoeprint 2022/1611)
- **Meaning:** Validator v's signed BEEFY commitment for a finalized block.

### 𝖷_B — `\Xbeefy`
- **Kind:** constant · **Defined:** beefy:9 · **Definition:** `= $jam_beefy`

### BLS12-381, BEEFY aggregation
- **Kind:** external · **Definition:** pointer: bls12-381 spec, cryptoeprint:2022/1611.

## 19 Grandpa and the Best Chain (best_chain.tex)

### GRANDPA
- **Kind:** external · **Definition:** stewart2020grandpa.

### ♮ — `\final`; B^♮, H^♮
- **Kind:** operator/notation · **Defined:** best_chain:5, 8 · **Meaning:** superscript for latest finalized block and its terms. · **Overloading:** —

### ♭ — `\best`; B^♭, H^♭
- **Kind:** operator/notation · **Defined:** best_chain:6, 8 · **Meaning:** superscript for the best block.

### Acceptability conditions
- **Kind:** predicate
- **Defined:** best_chain:17-26
- **Definition:** `\mathbf{A}(H^♭) \ni H^♮`, `\mathbf{U}^♭ \equiv \top`, `\nexists H^A, H^B: H^A \ne H^B \wedge H^A_T = H^B_T \wedge H^A \in \mathbf{A}(H^♭) \wedge H^A \notin \mathbf{A}(H^♮)`
- **Depends on:** 𝐀 (eq:ancestors), 𝐔
- **Meaning:** Descends from finalized, audited, no unfinalized equivocation.

### m (best-chain score)
- **Kind:** local
- **Defined:** best_chain:30-33
- **Definition:** `m = \sum_{H^A \in \mathbf{A}^♭} \mathbf{T}^A`
- **Depends on:** 𝐓 (isticketed, safrole.tex:165-171)
- **Meaning:** Number of ticket-sealed ancestors; maximize.

### GRANDPA vote payload
- **Kind:** notation (prose) · **Defined:** best_chain:35 · **Definition:** best header together with `\merklizestate{σ'}` (posterior state root).
