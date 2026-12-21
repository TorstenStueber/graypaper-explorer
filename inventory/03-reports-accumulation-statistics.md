# 03 — Reporting & Assurance, Accumulation, Statistics

Sources: `text/reporting_assurance.tex` (RA), `text/accumulation.tex` (AC), `text/statistics.tex` (ST); macros from `preamble.tex` (PA).
Glyphs are given as typeset (macro expansion checked in PA). "(inferred)" marks our inference.

---

## 11 Reporting and Assurance (intro) — RA:1–6

### ρ‡ (forward reference) — see §11.2 below
(Intro mentions ρ‡ and eq:reportcoresareunused; no new symbols.)

## 11.1 State — RA:14–28

### ρ — `\availassignments`
- **Kind:** state component
- **Defined:** RA:18, eq:reportingstate
- **Type:** ⟦?⟨g ∈ 𝔾, t ∈ ℕ_T⟩⟧_C
- **Definition:** `\availassignments \in \sequence[\Ccorecount]{\optional{\tuple{\isa{\aa¬guarantee}{\guarantee}, \isa{\aa¬timestamp}{\timeslot}}}}`
- **Depends on:** 𝔾, ℕ_T, C
- **Meaning:** Per core, the guaranteed work-report currently waiting to become available (if any), with the slot at which it was reported.
- **Overloading:** —
- **Notes:** The record type has no name of its own; name ours: "AvailabilityAssignment".

### g (of availability assignment) — `\aa¬guarantee`
- **Kind:** field
- **Defined:** RA:20; PA:672
- **Type:** 𝔾
- **Definition:** component of ρ entry
- **Depends on:** 𝔾
- **Meaning:** The guarantee (work-report + credential) pending availability.
- **Overloading:** bold **g** is also the bound guarantee variable in RA:458 (written with the same macro), the "ready" list **g** in Q (AC:72); plain g is gas everywhere; `\wr¬authgasused` g; `\sa¬minaccgas` g.

### t (of availability assignment) — `\aa¬timestamp`
- **Kind:** field
- **Defined:** RA:21; PA:673
- **Type:** ℕ_T
- **Definition:** component of ρ entry
- **Depends on:** ℕ_T
- **Meaning:** Timeslot at which the report was placed on-chain (used for timeout).
- **Overloading:** t = `\g¬timeslot`, `\wc¬lookupanchortime`, `\rh¬timeslot`, `\vs¬tickets`, `\ss¬xferral`, generic transfer variable t, time arg of P.

### ρ† — `\availassignmentspostjudgment`
- **Kind:** intermediate state
- **Defined:** RA:26 (type); value defined in disputes section (not this slice)
- **Type:** same as ρ
- **Definition:** pointer: judgments/disputes section
- **Depends on:** ρ
- **Meaning:** ρ after removal of reports invalidated by judgments.
- **Overloading:** † suffix used on δ†, β†, π_V†, ψ (none) with different meanings per base.

### ρ‡ — `\availassignmentspostassurances`
- **Kind:** intermediate state
- **Defined:** RA:191–200, eq:availassignmentspostassurancesdef
- **Type:** same as ρ
- **Definition:** `∀c ∈ ℕ_C: ρ‡[c] ≡ ∅ when p = ∅ ∨ (p_g)_r ∈ R ∨ H_T ≥ p_t + U ∨ |κ| ≠ |κ'|; p otherwise; where p = ρ†[c]`
- **Depends on:** ρ†, R (just-available), H_T, U, κ, κ'
- **Meaning:** ρ† with available, timed-out, or validator-set-size-changed entries cleared.
- **Overloading:** —

### ρ' — `\availassignmentspostguarantees`
- **Kind:** state component (posterior)
- **Defined:** RA:457–461
- **Type:** same as ρ
- **Definition:** `ρ'[c] ≡ ⟨g, t: τ'⟩ when ∃g ∈ E_G, (g_r)_c = c; ρ‡[c] otherwise`
- **Depends on:** ρ‡, E_G, τ'
- **Meaning:** Assignments after placing newly guaranteed reports on their cores.
- **Notes:** RA:463 claims ρ'[c] = ∅ for c ≥ |κ'|/3 (follows from guarantor constraint + clearing rule).

### 𝔾 (forward) — see §11.4.

## 11.1.1 Work Report — RA:30–53

### ℝ — `\workreport`
- **Kind:** record
- **Defined:** RA:35, eq:workreport
- **Type:** set of tuples
- **Definition:** `ℝ ≡ ⟨s ∈ 𝕐, c ∈ ℂ, c ∈ ℕ_C, a ∈ ℍ, g ∈ ℕ_G, t ∈ 𝔹, l ∈ ⟨ℍ→ℍ⟩, d ∈ ⟦𝔻⟧_{1:I}⟩` (bold s, c, t, l, d)
- **Depends on:** 𝕐, ℂ, ℕ_C, ℍ, ℕ_G, 𝔹, 𝔻, I
- **Meaning:** The on-chain summary of a refined work-package.
- **Overloading:** ℝ (blackboard) vs **R** (just-available reports) vs 𝖱 (rotation period) vs R(·) functions (rotation, privilege select, statistics).

### **s** (report) — `\wr¬avspec`
- **Kind:** field · **Defined:** RA:37; PA:520 · **Type:** 𝕐 · **Definition:** component · **Depends on:** 𝕐
- **Meaning:** Availability specification of the package.
- **Overloading:** **s** = service-set locals (AC:190, AC:217, ST:171), `\sa¬storage`.

### **c** (report) — `\wr¬context`
- **Kind:** field · **Defined:** RA:38 · **Type:** ℂ · **Definition:** component · **Depends on:** ℂ
- **Meaning:** Refinement context. · **Overloading:** **c** = core sequence in R(**c**, n) and ⟨**c**, **k**⟩ (RA:226, 298); `\sa¬code`.

### c (report) — `\wr¬core`
- **Kind:** field · **Defined:** RA:39 · **Type:** ℕ_C · **Definition:** component · **Depends on:** C
- **Meaning:** Core index on which the work was done. · **Overloading:** c = `\wd¬codehash`, `\sa¬codehash`, generic core variable `\cX`/c (PA notes "O/L codehash").

### a (report) — `\wr¬authorizer`
- **Kind:** field · **Defined:** RA:40 · **Type:** ℍ · **Definition:** component
- **Meaning:** Authorizer hash (must be in core's pool α). · **Overloading:** a = `\g¬credential`, `\wc¬anchorhash`, `\dx¬amount`, `\sa¬lastacc`, `\vs¬assurances`, `\ss¬accumulation`, assurance variable a.

### g (report) — `\wr¬authgasused`
- **Kind:** field · **Defined:** RA:41 · **Type:** ℕ_G · **Definition:** component
- **Meaning:** Gas consumed by Is-Authorized. · **Overloading:** g everywhere (gas limit, `\wd¬gaslimit`, `\dx¬gas`, `\vs¬guarantees`, local g).

### **t** (report) — `\wr¬authtrace`
- **Kind:** field · **Defined:** RA:42 · **Type:** 𝔹 · **Definition:** component
- **Meaning:** Authorizer trace (output of Is-Authorized). · **Overloading:** **t** = transfer sequences in AC, `\ao¬defxfers`, `\local¬processedtransfers`.

### **l** (report) — `\wr¬srlookup`
- **Kind:** field · **Defined:** RA:43 · **Type:** ⟨ℍ→ℍ⟩ · **Definition:** component
- **Meaning:** Segment-root lookup: work-package hash → segment root, for imports by hash. · **Overloading:** **l** = `\wd¬result` (`\¬result`), `\sa¬requests`.

### **d** (report) — `\wr¬digests`
- **Kind:** field · **Defined:** RA:44 · **Type:** ⟦𝔻⟧_{1:I} · **Definition:** component
- **Meaning:** Work-digests, one per item. · **Overloading:** **d** = `\ps¬accounts`, `\xp¬data`, accounts dictionary locals, dependency sets in ω entries.

### J — `\Cmaxreportdeps`
- **Kind:** constant · **Defined:** RA:49 (value 8), eq:limitreportdeps · **Type:** ℕ · **Definition:** `J = 8`
- **Meaning:** Max |segment-root lookup| + |prerequisites|. · **Overloading:** —

### (constraint) eq:limitreportdeps
- **Kind:** predicate · **Defined:** RA:52 · **Type:** constraint on ℝ
- **Definition:** `∀r ∈ ℝ: |r_l| + |(r_c)_p| ≤ J`
- **Depends on:** ℝ, ℂ, J · **Meaning:** Bounds total dependencies of a report. · **Overloading:** —

## 11.1.2 Refinement Context — RA:55–70

### ℂ — `\workcontext`
- **Kind:** record · **Defined:** RA:60, eq:workcontext
- **Type:** tuple
- **Definition:** `ℂ ≡ ⟨a ∈ ℍ, n ∈ ℕ_T, s ∈ ℍ, b ∈ ℍ, l ∈ ℍ, t ∈ ℕ_T, r ∈ ℍ, p ∈ {ℍ}⟩`
- **Depends on:** ℍ, ℕ_T
- **Meaning:** Chain context at which a package was refined: anchor and lookup-anchor blocks plus prerequisites.
- **Overloading:** ℂ blackboard vs 𝖢 (core count) vs **c**.

### a (context) — `\wc¬anchorhash` · field · RA:61 · ℍ · anchor header hash. Overloading: see a above.
### n (context) — `\wc¬anchortime` · field · RA:62 · ℕ_T · anchor timeslot. Overloading: n = `\as¬segcount`, local n (counts, rotation offset), `\local¬numberofreportsaccumulated`, `\local¬counter`.
### s (context) — `\wc¬anchorpoststate` · field · RA:63 · ℍ · anchor posterior state root. Overloading: s = service index/`\¬serviceindex`, `\¬signature`, `\dx¬source`, `\rh¬stateroot`, signature local s.
### b (context) — `\wc¬anchoraccoutlog` · field · RA:64 · ℍ · anchor accumulation-output-log super-peak. Overloading: b = `\rh¬accoutlogsuperpeak`, `\sa¬balance`, `\vs¬blocks`, yield var b.
### l (context) — `\wc¬lookupanchorhash` · field · RA:65 · ℍ · lookup-anchor header hash. Overloading: l = `\¬bundlelen`.
### t (context) — `\wc¬lookupanchortime` · field · RA:66 · ℕ_T · lookup-anchor timeslot.
### r (context) — `\wc¬lookupanchorpoststate` · field · RA:67 · ℍ · lookup-anchor posterior state root. Overloading: r = report variable, `\pr¬registrar`, `\sa¬created`.
### **p** (context) — `\wc¬prerequisites` · field · RA:68 · {ℍ} · prerequisite work-package hashes. Overloading: **p** = incoming package hashes local, `\rh¬reportedpackagehashes`, `\sa¬preimages`, `\ao¬provisions`, preimage pair variable **p** (ST:69).

(Each of the eight above: **Kind:** field; **Definition:** component of ℂ; **Depends on:** listed type.)

## 11.1.3 Availability — RA:72–88

### 𝕐 — `\avspec`
- **Kind:** record · **Defined:** RA:76, eq:avspec
- **Type:** tuple
- **Definition:** `𝕐 ≡ ⟨p ∈ ℍ, l ∈ ℕ_L, u ∈ ℍ, v ∈ 𝕍, e ∈ ℍ, n ∈ ℕ⟩`
- **Depends on:** ℍ, ℕ_L, 𝕍 (`\valcount`)
- **Meaning:** Availability specification: commitments enabling reconstruction/audit.
- **Overloading:** 𝕐 vs Y (`\local¬fnprovidable`).
- **Notes:** Construction defined in sec:availabiltyspecifier (other slice).

### p (avspec) — `\as¬packagehash` · field · RA:77 · ℍ · work-package hash. Overloading: p = `\vs¬preimagecount`, `\cs¬popularity`, `\ss¬provision`, local p (ρ† entry, package hash var), `\sa¬parent`.
### l (avspec) — `\as¬bundlelen` · field · RA:78 · ℕ_L · audit bundle length (octets).
### u (avspec) — `\as¬erasureroot` · field · RA:79 · ℍ · erasure root (Merkle root of the chunks; RA:86). Overloading: u = `\¬gasused`, `\sa¬supervisor`, `\dx¬destsupervisor`.
### v (avspec) — `\as¬erasureshards` · field · RA:80 · 𝕍 · number of erasure-coded chunks (= |κ'|, RA:318). Overloading: v = validator index, `\xa¬assurer`, `\pr¬delegator`, P's arg v.
### e (avspec) — `\as¬segroot` · field · RA:81 · ℍ · segment root (RA:88). Overloading: e = `\¬exportcount`, `\¬entryindex`, effective-supervisor subscript `_e`, `\vk¬ed`, entropy arg e of P, epoch e (ST:51).
### n (avspec) — `\as¬segcount` · field · RA:82 · ℕ · number of exported segments.

## 11.1.4 Work Digest — RA:90–134

### 𝔻 — `\workdigest`
- **Kind:** record · **Defined:** RA:94, eq:workdigest
- **Type:** tuple
- **Definition:** `𝔻 ≡ ⟨s ∈ ℕ_S, c ∈ ℍ, y ∈ ℍ, g ∈ ℕ_G, l ∈ 𝔹 ∪ 𝔼, u ∈ ℕ_G, i ∈ ℕ, x ∈ ℕ, z ∈ ℕ, e ∈ ℕ⟩` (**l** bold)
- **Depends on:** ℕ_S, ℍ, ℕ_G, 𝔹, 𝔼
- **Meaning:** Per-item result of refinement, carried into accumulation.
- **Overloading:** 𝔻 vs D(r) (AC:47), D(c) (ST:141), 𝖣 constants elsewhere.

### s (digest) — `\wd¬serviceindex` · field · RA:96 · ℕ_S · service whose state is altered.
### c (digest) — `\wd¬codehash` · field · RA:97 · ℍ · predicted code hash (checked eq:reportcodesarecorrect).
### y (digest) — `\wd¬payloadhash` · field · RA:98 · ℍ · hash of the work-item payload. Overloading: y = `\ao¬yield`, bold **y** = supervisor's Δ₁ result (AC:235), `\¬payload`.
### g (digest) — `\wd¬gaslimit` · field · RA:99 · ℕ_G · gas limit for accumulating this item.
### **l** (digest) — `\wd¬result` · field · RA:100 · 𝔹 ∪ 𝔼 · refine output or error.
### u (digest) — `\wd¬gasused` · field · RA:101 · ℕ_G · refine gas used.
### i (digest) — `\wd¬importcount` · field · RA:102 · ℕ · segments imported. Overloading: i = index var; bold **i** = `\ps¬stagingset`, preimage blob var, set **i** in T*.
### x (digest) — `\wd¬xtcount` · field · RA:103 · ℕ · number of extrinsics. Overloading: bold **x** = contexts set local, `\ps¬privileges`, set param of E.
### z (digest) — `\wd¬xtsize` · field · RA:104 · ℕ · total extrinsic octets. Overloading: bold **z** = `\pr¬alwaysaccers`.
### e (digest) — `\wd¬exportcount` · field · RA:105 · ℕ · segments exported.

(Each: **Kind:** field; **Definition:** component of 𝔻.)

### 𝔼 — `\workerror`
- **Kind:** set
- **Defined:** RA:117, eq:workerror
- **Type:** finite set of tokens
- **Definition:** `\workerror \in \set{\oog, \panic, \badexports, \oversize, \token{BAD}, \token{BIG}}` (sic: "∈", see Q-REP-1)
- **Depends on:** ∞, ↯, ⊚, ⊖, BAD, BIG
- **Meaning:** Possible refinement failure outcomes.
- **Overloading:** 𝔼 vs 𝖤 (epoch length) vs E (queue edit fn) vs ℰ (encode).

### ∞ — `\oog` · constant (token) · RA:117,120 · ∈ 𝔼 · out-of-gas. Overloading: ∞ also used in PVM sections for out-of-gas exit (same meaning).
### ↯ — `\panic` · constant · RA:117,120 · ∈ 𝔼 · unexpected termination (panic). Overloading: also PVM exit reason ↯.
### ⊚ — `\badexports` · constant · RA:117,120 · ∈ 𝔼 · export count misreported.
### ⊖ — `\oversize` · constant · RA:117,120 · ∈ 𝔼 · digest/output too large.
### BAD — `\token{BAD}` · constant · RA:117,120 · ∈ 𝔼 · code not available at lookup-anchor state.
### BIG — `\token{BIG}` · constant · RA:117,120 · ∈ 𝔼 · code larger than W_C.

### L (result length) — local
- **Kind:** function (local)
- **Defined:** RA:129–132
- **Type:** 𝔹 ∪ 𝔼 → ℕ
- **Definition:** `L(l) ≡ |l| when l ∈ 𝔹; 0 otherwise`
- **Meaning:** Octet length of a successful result, 0 for errors.
- **Overloading:** L(c) in ST:136 (bundle length per core); 𝖫 (`\Cmaxlookupanchorage`).

### W_R — `\Cmaxreportvarsize`
- **Kind:** constant · **Defined:** RA:133 (also definitions.tex:293) · **Type:** ℕ · **Definition:** `48·2^10`
- **Meaning:** Max total size of trace + successful outputs in a report.

### (constraint) eq:limitworkreportsize
- **Kind:** predicate · **Defined:** RA:127–128 · **Definition:** `∀r ∈ ℝ: |r_t| + Σ_{i<|r_d|} L(r_d[i]_l) ≤ W_R`
- **Depends on:** ℝ, L, W_R · **Meaning:** Bounds variable-size part of a report.

### W_C — `\Cmaxservicecodesize` (referenced, defined elsewhere) · constant · RA:120 · pointer: definitions.tex.

## 11.2 Package Availability Assurances — RA:144–202

### E_A — `\xtassurances`
- **Kind:** state component (extrinsic)
- **Defined:** RA:152, eq:xtassurances
- **Type:** ⟦⟨f ∈ 𝕓_C, v ∈ ℕ_{|κ|}, s ∈ 𝕍̄_E (Ed25519 sig)⟩⟧
- **Definition:** `\xtassurances \in \sequence{\tuple{\isa{\xa¬availabilities}{\bitstring[\Ccorecount]}, \isa{\xa¬assurer}{\Nmax{\len{\activeset}}}, \isa{\xa¬signature}{\edsignaturebase}}}`
- **Depends on:** C, κ, Ed25519 signature set
- **Meaning:** Assurances: per validator, a bitfield of cores whose data it holds.
- **Notes:** Constraints: ordered unique by v (RA:161); signature (RA:167); bits only for occupied cores (RA:173–174).

### f — `\xa¬availabilities` · field · RA:153 · 𝕓_C · per-core availability bits. Overloading: f = `\sa¬gratis`, `\¬offenderindex`; bold **f** = free-accumulation dictionary (AC).
### v — `\xa¬assurer` · field · RA:154 · ℕ_{|κ|} · assuring validator index.
### s — `\xa¬signature` · field · RA:155 · Ed25519 signature.

### X_A — `\Xavailable`
- **Kind:** constant · **Defined:** RA:168 · **Type:** 𝔹 (token string) · **Definition:** `X_A ≡ "$jam_available"`
- **Meaning:** Signing-context prefix for assurances. · **Overloading:** X_G (guarantee); X(s) functions (AC:257, ST:432).

### (constraint) assurance signature — RA:167
- **Kind:** predicate · **Definition:** `∀a ∈ E_A: a_s ∈ 𝕍̄_{κ[a_v]_e}⟨X_A ⌢ H(E(H_P, a_f))⟩`
- **Depends on:** κ, X_A, H (Blake2b), E (codec), H_P

### (constraint) bit only on engaged core — RA:173–174
- **Definition:** `∀a ∈ E_A, c ∈ ℕ_C: a_f[c] ⇒ ρ†[c] ≠ ∅`

### **R** — `\justbecameavailable`
- **Kind:** intermediate state (derived value)
- **Defined:** RA:181–186, eq:availableworkreports
- **Type:** ⟦ℝ⟧ (inferred)
- **Definition:** `R ≡ [(ρ†[c]_g)_r | c <- ℕ_C, Σ_{a∈E_A} a_f[c] > 2/3·|κ|]`
- **Depends on:** ρ†, E_A, κ
- **Meaning:** Reports that became available in this block, in core order.
- **Overloading:** see ℝ.

### p (local) — RA:198 · local · `p = ρ†[c]` in ρ‡ definition.
### U — `\Cassurancetimeoutperiod` (referenced) · constant · RA:195 · pointer: definitions.tex · slots before an unavailable report times out. Overloading: U (`\local¬fngasused` set) in AC:148; 𝓤 substitute-if-none.

## 11.3 Guarantor Assignments — RA:213–247

### C — `\Ccorecount` · constant · RA:215 (= 341; also definitions.tex:261) · number of cores. Overloading: ℂ, **c**, c.
### (prose) active cores: first ⌊|κ'|/3⌋ cores (RA:215; not floored in text).

### **M** — `\guarantorassignments`
- **Kind:** intermediate state (derived)
- **Defined:** RA:219 (type), RA:231 (def)
- **Type:** ⟨⟦ℕ_C⟧_{|κ'|}, ⟦𝕂⟧_{|κ'|}⟩
- **Definition:** `M ≡ ⟨P(|κ'|, η'_2, τ'), Φ(κ')⟩`
- **Depends on:** P, κ', η'_2, τ', Φ
- **Meaning:** Current core assignment per validator, plus (nullified) validator keys.
- **Overloading:** M(s) in AC:283; bold **m** in AC:287.

### R (rotation) — local function
- **Kind:** function
- **Defined:** RA:226
- **Type:** ⟦ℕ⟧ × ℕ → ⟦ℕ⟧ (inferred)
- **Definition:** `R(c, n) ≡ [(x + n) mod (|c|/3) | x <- c]`
- **Meaning:** Rotate every core assignment by n modulo the number of active cores.
- **Overloading:** R in AC:295 (privilege owner selection), R(c)/R(s) in ST; **R**, ℝ, 𝖱.

### P (permute) — local function
- **Kind:** function
- **Defined:** RA:227–230
- **Type:** ℕ × ℍ × ℕ_T → ⟦ℕ_C⟧ (inferred)
- **Definition:** `P(v, e, t) ≡ R(F([⌊i/3⌋ | i <- ℕ_v], e), ⌊(t mod E)/R⌋)`
- **Depends on:** R, F (Fisher–Yates shuffle, `\fyshuffle`, defined elsewhere), E, 𝖱
- **Meaning:** Shuffle validators into groups of three per core and rotate by elapsed rotations in the epoch.
- **Overloading:** P = `\local¬fnsrmap` (AC:1, 77); H_P (parent).

### 𝖱 — `\Crotationperiod` (referenced) · constant · RA:229 · pointer definitions.tex · slots per guarantor rotation.
### 𝖤 — `\Cepochlen` (referenced) · constant · epoch length.
### F — `\fyshuffle` (referenced) · function · shuffle appendix (other slice).
### Φ — (referenced) key-nullifying (offender-key) function · safrole section (other slice).
### η'_2, η'_3 — `\entropy` (referenced) · state · entropy section.

### **M*** — `\guarantorassignmentsunderlastrotation`
- **Kind:** intermediate state
- **Defined:** RA:237–247, eq:priorassignments
- **Type:** as **M**
- **Definition:** `let ⟨k, e⟩ = ⟨κ', η'_2⟩ when ⌊(τ'−R)/E⌋ = ⌊τ'/E⌋; ⟨λ', η'_3⟩ otherwise; M* ≡ ⟨P(|k|, e, τ'−R), Φ(k)⟩`
- **Depends on:** P, Φ, κ', λ', η'_2, η'_3, τ', 𝖱, 𝖤
- **Meaning:** Assignments as of the previous rotation (crossing an epoch boundary if needed).

### **k**, e (locals) — RA:238 · local · validator key sequence and entropy chosen for M*.

## 11.4 Work Report Guarantees — RA:262–346

### 𝔾 — `\guarantee`
- **Kind:** record
- **Defined:** RA:267, eq:guarantee
- **Type:** tuple
- **Definition:** `𝔾 ≡ ⟨r ∈ ℝ, t ∈ ℕ_T, a ∈ ⟦⟨ℕ, 𝕍̄_E⟩⟧_{2:3}⟩` (**r** bold)
- **Depends on:** ℝ, ℕ_T, Ed25519 signatures
- **Meaning:** A signed attestation by 2–3 guarantors of a work-report.
- **Overloading:** 𝔾 vs **G** (reporters) vs G(s) (AC:437) vs 𝖦_* constants.

### **r** — `\g¬workreport` · field · RA:268 · ℝ · the report. Overloading: **r** = report sequences in AC (Q, E, Δ₊ args).
### t — `\g¬timeslot` · field · RA:269 · ℕ_T · slot of guarantee (selects rotation).
### a — `\g¬credential` · field · RA:270 · ⟦⟨ℕ, 𝕍̄_E⟩⟧_{2:3} · (validator index, signature) pairs.

### E_G — `\xtguarantees`
- **Kind:** state component (extrinsic)
- **Defined:** RA:276–277, eq:guaranteesextrinsic
- **Type:** ⟦𝔾⟧_{:C}
- **Definition:** `E_G ∈ ⟦𝔾⟧_{:C}; E_G = [g ∈ E_G ^^ (g_r)_c]` (ordered, unique by core)
- **Meaning:** Guarantees extrinsic.
- **Notes:** credential ordering RA:282.

### X_G — `\Xguarantee` · constant · RA:303 · `"$jam_guarantee"` · signing context for guarantees.

### (constraint) eq:guarantorsig — RA:287–302
- **Kind:** predicate
- **Definition:** `∀⟨r,t,a⟩ ∈ E_G, ∀⟨v,s⟩ ∈ a: v < |k| ∧ c_v = r_c < |κ'|/3; s ∈ 𝕍̄_{(k_v)_e}⟨X_G ⌢ H(r)⟩; R(⌊τ'/R⌋ − 1) ≤ t ≤ τ'` where `⟨c, k⟩ = M when ⌊τ'/R⌋ = ⌊t/R⌋; M* otherwise`
- **Depends on:** E_G, M, M*, κ', X_G, τ', 𝖱
- **Meaning:** Guarantor validity: assigned to the core in the guarantee's rotation, correct signature, recent slot.

### **c**, **k** (locals) — RA:298 · locals · core-assignment sequence and key sequence from M or M*.

### **G** — `\reporters`
- **Kind:** intermediate state (derived set)
- **Defined:** RA:297
- **Type:** {𝕂_e / Ed25519 key} (inferred)
- **Definition:** `k ∈ G ⇔ ∃⟨r,t,a⟩ ∈ E_G, ∃⟨v,s⟩ ∈ a: k = (k_v)_e`
- **Meaning:** Ed25519 keys of all guarantors in this block; used by statistics.

### **I** — `\incomingreports`
- **Kind:** local (block-wide intermediate)
- **Defined:** RA:313, eq:incomingworkreports
- **Type:** {ℝ} (written as set; called "sequence" at RA:367)
- **Definition:** `I = {g_r | g ∈ E_G}`
- **Meaning:** Work-reports in this block's guarantees.
- **Overloading:** **I** vs `\local¬fnprovide` I (AC:5) vs 𝖨 (`\Cmaxpackageitems`) vs H_I (author index).

### (constraints on I) — RA:318, 323–324, 329–331, 337–345, eq:reportcoresareunused, eq:reportrefineload
- **Kind:** predicate
- **Definition (abridged):** `(r_s)_v = |κ'|`; `ρ‡[r_c] = ∅ ∧ r_a ∈ α[r_c]`; `Σ_d d_g ≤ G_A ∧ ∀d: d_g ≥ δ[d_s]_g`; `Σ d_u ≤ G_R; Σ d_i ≤ W_M; (r_s)_n = Σ d_e ≤ W_X; Σ d_x ≤ T; Σ(d_z + d_i·W_F) ≤ W_I; (r_s)_l ≤ W_B; r_g ≤ G_I`
- **Depends on:** I, κ', ρ‡, α, δ, constants G_A, G_R, W_M, W_X, T, W_I, W_F, W_B, G_I (defined in definitions.tex)
- **Meaning:** Static plausibility checks of incoming reports.

### Constants referenced (defined elsewhere): G_A `\Creportaccgas`, G_R `\Cpackagerefgas`, W_M `\Cmaxpackageimports`, W_X `\Cmaxpackageexports`, T `\Cmaxpackagexts`, W_I `\Cmaxinputsize`, W_F `\Csegmentfootprint`, W_B `\Cmaxbundlesize`, G_I `\Cpackageauthgas`, H `\Crecenthistorylen`, L `\Cmaxlookupanchorage`. Kind: constant; pointer: text/definitions.tex. Overloading: 𝖳 vs T (partition fn, AC); 𝖫 vs L fns; 𝖧 vs H (hash fn, header).

## 11.4.1 Contextual Validity — RA:359–443

### **x** — `\local¬incomingcontexts`
- **Kind:** local · **Defined:** RA:363 · **Type:** {ℂ} · **Definition:** `x ≡ {r_c | r ∈ I}` · **Meaning:** contexts of incoming reports.

### **p** (set) — `\local¬incomingpackagehashes`
- **Kind:** local · **Defined:** RA:364 · **Type:** {ℍ} · **Definition:** `p ≡ {(r_s)_p | r ∈ I}` · **Meaning:** incoming package hashes; |p| = |I| (no duplicates, RA:369).
- **Overloading:** redefined at RA:426 as a dictionary (Q-REP-3).

### **p** (dict) — `\local¬incomingpackagehashes` (re-bound)
- **Kind:** local · **Defined:** RA:426–434 · **Type:** ⟨ℍ→ℍ⟩ (inferred) · **Definition:** `p = {(g_r)_s)_p ↦ ((g_r)_s)_e | g ∈ E_G}` · **Meaning:** package hash → segment root for this block's reports.

### β†_H — `\recenthistorypostparentstaterootupdate` (referenced) · intermediate state · recent_history.tex · recent blocks with corrected last state root. Used RA:374. Fields h, s, b, t (`\rh¬…`), **p** (reported package hashes).
### β_H — `\recenthistory` (referenced) · state component · recent_history.tex. Used RA:406, 420, 435.

### (constraint) anchor recent — RA:374 · `∀x ∈ x: ∃y ∈ β†_H: x_a = y_h ∧ x_s = y_s ∧ x_b = y_b ∧ x_n = y_t`
### (constraint) lookup-anchor age — RA:380, eq:limitlookupanchorage · `x_t ≥ H_T − L`
### **A** — `\ancestors` (referenced/introduced) · state (off-chain) · RA:383 · set of last L headers (type inferred ⟦ℍeader⟧) · used RA:385: `∃h,h' ∈ A: h_T = x_t ∧ H(h) = x_l ∧ h'_P = H(h) ∧ h'_R = x_r`.
- **Overloading:** **A** vs 𝔸 (service account set).

### **q** — local · RA:395–398 · {ℍ} · `q = {(r_s)_p | ⟨r, d⟩ ∈ ⌢ω}` · package hashes in ready queue. Overloading: **q** = `\ps¬authqueue`, Q's arg q (AC:91).
### **a** — local · RA:400–404 · {ℍ} · `a = {((a_g)_r)_s)_p | a ∈ ρ, a ≠ ∅}` · package hashes pending availability. Overloading: **a** = `\pr¬assigners`.
### (constraint) no re-report — RA:405–410 · `∀p ∈ p: p ∉ ⋃_{x∈β_H} K(x_p) ∪ ⋃_{x∈ξ} x ∪ q ∪ a`
### (constraint) deps known — RA:415–421 · `∀r ∈ I, p ∈ (r_c)_p ∪ K(r_l): p ∈ p ∪ {x | x ∈ K(b_p), b ∈ β_H}`
### (constraint) segment roots correct — RA:435 · `∀r ∈ I: r_l ⊆ p ∪ ⋃_{b∈β_H} b_p`
### (constraint) eq:reportcodesarecorrect — RA:441–443 · `∀r ∈ I, d ∈ r_d: d_c = δ[d_s]_c`

## 11.5 Transitioning for Reports — RA:453–465
(ρ' — see 11.1.)

---

## 12 Accumulation — AC:11–16

### δ' — `\accountspostpreimage` (= `\accounts'`) · state component (posterior) · AC:480 · see §12.4.

## 12.1 History and Queuing — AC:24–92

### ξ — `\accumulated`
- **Kind:** state component
- **Defined:** AC:29, eq:accumulatedspec
- **Type:** ⟦{ℍ}⟧_E
- **Definition:** `ξ ∈ ⟦{ℍ}⟧_E`
- **Meaning:** Per slot over the last epoch, package hashes accumulated in that block.
- **Notes:** Posterior AC:451–452.

### ξ̂ (overbrace ξ) — `\accumulatedcup`
- **Kind:** operator/notation (derived value) · **Defined:** AC:30 · **Type:** {ℍ}
- **Definition:** `ξ̂ ≡ ⋃_{x∈ξ} x` · **Meaning:** all recently accumulated package hashes.
- **Notes:** RA:408 writes the union inline instead of using this macro.

### ω — `\ready`
- **Kind:** state component · **Defined:** AC:36, eq:readyspec
- **Type:** ⟦⟦⟨ℝ, {ℍ}⟩⟧⟧_E
- **Meaning:** Per slot, available reports awaiting dependencies, with remaining unaccumulated deps.

### **R**^! — local/intermediate · AC:41 · ⟦ℝ⟧ · `[r | r <- R, |(r_c)_p| = 0 ∧ r_l = {}]` · dependency-free just-available reports.
### **R**^Q — intermediate · AC:42–46 · ⟦⟨ℝ, {ℍ}⟩⟧ · `E([D(r) | r <- R, |(r_c)_p| > 0 ∨ r_l ≠ {}], ξ̂)` · reports needing queueing.
### D (local) — AC:47 · function ℝ → ⟨ℝ, {ℍ}⟩ · `D(r) ≡ (r, (r_c)_p ∪ K(r_l))`. Overloading: D(c) in ST:141; 𝔻.

### E (queue edit)
- **Kind:** function · **Defined:** AC:52–63
- **Type:** ⟨⟦⟨ℝ, {ℍ}⟩⟧, {ℍ}⟩ → ⟦⟨ℝ, {ℍ}⟩⟧
- **Definition:** `E(r, x) ↦ [⟨r, d ∖ x⟩ | ⟨r, d⟩ <- r, (r_s)_p ∉ x]`
- **Meaning:** Drop accumulated reports and strike satisfied deps.
- **Overloading:** 𝖤 (epoch length), 𝔼, E_* extrinsics, ℰ (encode).

### Q (priority queue)
- **Kind:** function · **Defined:** AC:67–75
- **Type:** ⟦⟨ℝ, {ℍ}⟩⟧ → ⟦ℝ⟧
- **Definition:** `Q(r) = [] when g = []; g ⌢ Q(E(r, P(g))) otherwise; where g = [r | ⟨r, {}⟩ <- r]`
- **Meaning:** Repeatedly release dependency-free reports (topological release).
- **Overloading:** 𝖰 (`\Cauthqueuesize`).

### **g** (local in Q) — AC:72 · ⟦ℝ⟧ · currently releasable reports.

### P — `\local¬fnsrmap`
- **Kind:** function · **Defined:** AC:79–85 · **Type:** {ℝ} → {ℍ}
- **Definition:** `P(r) ≡ {(r_s)_p | r ∈ r}` · **Meaning:** package hashes of reports. Name ours: "packageHashes".
- **Overloading:** P(v,e,t) permute (RA:227); H_P.
- **Notes:** applied to sequences (AC:71, 91, 451) though typed on sets (Q-ACM-6).

### m — local · AC:89 · ℕ · `m = H_T mod E` · current slot-in-epoch; reused AC:453. Overloading: m = `\pr¬manager`, `\dx¬memo`, `\sa¬minmemogas`, `\vk¬metadata`.
### **R*** — intermediate · AC:90–91 · ⟦ℝ⟧ · `R* ≡ R^! ⌢ Q(q)`, `q = E(⌢ω[m…] ⌢ ⌢ω[…m] ⌢ R^Q, P(R^!))` · accumulatable reports this block in order.
### **q** (local) — AC:91 · ⟦⟨ℝ,{ℍ}⟩⟧ · edited combined queue.

## 12.2 Execution — AC:94–378

### 𝕌 — `\operandtuple`
- **Kind:** record · **Defined:** AC:108–118, eq:operandtuple
- **Type:** tuple
- **Definition:** `𝕌 ≡ ⟨p ∈ ℍ, e ∈ ℍ, a ∈ ℍ, y ∈ ℍ, g ∈ ℕ_G, t ∈ 𝔹, l ∈ 𝔹 ∪ 𝔼⟩` (**t**, **l** bold)
- **Meaning:** Per-digest input to Accumulate, enriched with report data.
- **Overloading:** U (gas-usage set), 𝖴.
### p — `\ot¬packagehash` · field · ℍ · package hash.
### e — `\ot¬segroot` · field · ℍ · segment root.
### a — `\ot¬authorizer` · field · ℍ · authorizer hash.
### y — `\ot¬payloadhash` · field · ℍ · payload hash.
### g — `\ot¬gaslimit` · field · ℕ_G · digest gas limit.
### **t** — `\ot¬authtrace` · field · 𝔹 · authorizer trace.
### **l** — `\ot¬result` · field · 𝔹 ∪ 𝔼 · refine result.

### 𝕥 — `\defxfer`
- **Kind:** record · **Defined:** AC:120–129, eq:defxfer
- **Definition:** `𝕥 ≡ ⟨s ∈ ℕ_S, d ∈ ℕ_S, u ∈ 𝔹ool, a ∈ ℕ_B, m ∈ 𝔹_{W_T}, g ∈ ℕ_G⟩`
- **Meaning:** Deferred transfer between services.
### s — `\dx¬source` · field · ℕ_S · sender.
### d — `\dx¬dest` · field · ℕ_S · receiver. Overloading: d = `\cs¬daload`, `\vs¬preimagesize`, `\sa¬supervisorcreated`, digest var d.
### u — `\dx¬destsupervisor` · field · bool · credit supervisor balance (⊤) or regular (⊥).
### a — `\dx¬amount` · field · ℕ_B · amount.
### m — `\dx¬memo` · field · 𝔹_{W_T} · memo.
### g — `\dx¬gas` · field · ℕ_G · gas limit for processing.
### ⟦𝕥⟧ — `\defxfers` · notation · PA · sequence of transfers.
### W_T — `\Cmemosize` · constant · AC:105 · `= 128` · memo length. 
### 𝔹_{W_T} — `\memo` · set · PA · memo blobs.

### 𝕊 — `\partialstate`
- **Kind:** record · **Defined:** AC:137–143, eq:partialstate
- **Definition:** `𝕊 ≡ ⟨d ∈ ⟨ℕ_S→𝔸⟩, i ∈ ⟦𝕂⟧_𝕍, q ∈ ⟦⟦ℍ⟧_Q⟧_C, x ∈ 𝕏⟩` (all bold)
- **Meaning:** The state portion accumulation may read/write.
- **Overloading:** **S** (accumulation statistics), S(s).
### **d** — `\ps¬accounts` · field · service accounts.
### **i** — `\ps¬stagingset` · field · staging validator keys ι.
### **q** — `\ps¬authqueue` · field · authorizer queue φ.
### **x** — `\ps¬privileges` · field · privileges χ (type 𝕏, defined in accounts/privileges section).
### Privilege fields used (defined elsewhere, PA:626–630): m manager, v delegator, r registrar, **a** assigners, **z** always-accumulate.

### B — `\local¬fnservouts` · set · AC:147 · `B ≡ {⟨ℕ_S, ℍ⟩}` · service-indexed accumulation outputs. Overloading: 𝔹 blobs.
### U — `\local¬fngasused` · set · AC:148 · `U ≡ ⟦⟨ℕ_S, ℕ_G⟩⟧` · service-indexed gas usage.

### T — `\local¬fnpartitionxfers`
- **Kind:** function · **Defined:** AC:156
- **Definition:** `T(t, s, d) ≡ T*(t, s, ∅, d)`
- **Meaning:** Split transfers into those safe to run now vs. deferred to a later round (avoid running transfer to a service in parallel with its supervisor).
### T* — local recursive function
- **Defined:** AC:157–171 · **Type:** ⟨⟦𝕥⟧, {ℕ_S}, {ℕ_S}, ⟨ℕ_S→𝔸⟩⟩ → ⟨⟦𝕥⟧, ⟦𝕥⟧⟩
- **Definition:** base `⟨[],…⟩ ↦ ⟨[],[]⟩`; step: `q = (t_d ∈ K(d) ∧ d[t_d]_e ∈ (s ∪ i) ∖ {t_d}) ∨ ∃s ∈ i ∖ {t_d}: d[s]_e = t_d`; deferred if q; `i' = i` if q or t_d ∉ K(d), else `i ∪ {t_d}`.
### q, **i**, **i'**, **t**^!, **t**^Q — locals of T* (AC:164–170).

### Δ₊ — `\accseq`
- **Kind:** function · **Defined:** AC:180–197, eq:accseq
- **Type:** ⟨ℕ_G, ⟦𝕥⟧, ⟦ℝ⟧, 𝕊, ⟨ℕ_S→ℕ_G⟩⟩ → ⟨ℕ, 𝕊, B, U, ⟦𝕥⟧⟩
- **Definition:** `⟨0, e, {}, [], []⟩ when n = 0; ⟨i + j, e', b* ∪ b, u* ⌢ u, t^! ⌢ t†⟩ otherwise` with locals below
- **Meaning:** Sequential accumulation in rounds within the gas budget.
- **Overloading:** Δ (`\accumulate`) family; Δ₁, Δ*.
### Locals of Δ₊ (AC:188–195):
- i: `max(ℕ_{|r|+1})` s.t. `Σ_{r∈r[…i], d∈r_d} d_g + Σ_{t∈t} t_g + Σ_{x∈V(f)} x ≤ g` — number of reports this round
- **s**: `{d_s | r ∈ r[…i], d ∈ r_d} ∪ K(f)` — services in this round
- ⟨t^!, t^Q⟩ = T(t, s, e_d)
- n = i + |t^!| + |f| — round emptiness test
- ⟨e*, t*, b*, u*⟩ = Δ*(e, t^!, r[…i], f)
- ⟨j, e', b, u, t†⟩ = Δ₊(g*, t^Q ⌢ t*, r[i…], e*, {})
- g* = g + Σ_{t∈t*} t_g − Σ_{⟨s,u⟩∈u*} u
(Partial-state variable `\psX` typesets as bold **e**, PA:633 — same glyph as `\ao¬poststate`.)

### Δ* — `\accpar`
- **Kind:** function · **Defined:** AC:205–299, eq:accpar
- **Type:** ⟨𝕊, ⟦𝕥⟧, ⟦ℝ⟧, ⟨ℕ_S→ℕ_G⟩⟩ → ⟨𝕊, ⟦𝕥⟧, B, U⟩
- **Definition:** `⟨e, t, r, f⟩ ↦ ⟨⟨d', i', q', x'⟩, ⌢t', b, u⟩` with locals (AC:214–292); full text AC:205–299.
- **Meaning:** One parallel round: run Δ₁ per service, merge results with conflict rules.
### Locals of Δ*:
- destructure `⟨d, i, q, x = ⟨m, v, r, a, z⟩⟩ = e` (AC:214)
- **s** = `{d_s | r ∈ r, d ∈ r_d} ∪ K(f) ∪ {t_d | t ∈ t}` (AC:217)
- N(o) ∈ 𝕆 ≡ `⟨e, w = {}, t = [], y = ∅, u = o_u, p = o_p⟩` (AC:222) — nullified output (note: e left as bound/free? see Q-ACM-3). Overloading: N(s) at AC:426; ℕ. The first component is written with the field macro `\ao¬poststate`, which typesets as **e** — the same glyph as Δ*'s input partial state, so it reads as "unchanged state e".
- Δ(s) (`\local¬acc`) ≡ `N(o) when s ∈ o_w ∧ s ∈ y_w ∖ {d[s]_e}; o otherwise`, o = Δ₁(e,t,r,f,s), y = Δ₁(e,t,r,f,d[s]_e) (AC:230–235)
- **u** = `[⟨s, Δ(s)_u⟩ | s <- s]` (AC:236)
- **b** = `{⟨s, b⟩ | s ∈ s, b = Δ(s)_y, b ≠ ∅}` (AC:241)
- **t'** = `[Δ(s)_t | s <- s]` (AC:248)
- d' = `I(m ∪ n, ⋃_{s∈s} Δ(s)_p)` (AC:253)
- X(s) ≡ `(Δ(s)_e)_x` (AC:257) — privileges as left by s. Overloading: X(s) at AC:432 (transfer count); X_A, X_G.
- x'_{⟨m,z⟩} = X(m)_{⟨m,z⟩}; x'_v = R(v, X(m)_v, X(v)_v); x'_r = R(r, X(m)_r, X(r)_r); x'_a[c] = R(a_c, (X(m)_a)_c, (X(a_c)_a)_c) (AC:258–275)
- i' = `(Δ(v)_e)_i` (AC:276); q'_c = `((Δ(a_c)_e)_q)_c` (AC:280)
- M(s) ≡ `(Δ(s)_e)_d[s] when s ∈ Δ(s)_w; (Δ(d[s]_e)_e)_d[s] otherwise` (AC:283)
- **m** = `{s ↦ M(s) | s ∈ K(d), M(s) ≠ ∅}`; **n** = `⋃_{s∈s}((Δ(s)_e)_d ∖ K(d))` (AC:287–292)
### R (privilege owner) — function · AC:295 · `R(o, a, b) ≡ b when a = o; a otherwise` · manager's change wins; else the holder's own change.

### I — `\local¬fnprovide`
- **Kind:** function · **Defined:** AC:304–311
- **Type:** ⟨⟨ℕ_S→𝔸⟩, {⟨ℕ_S, 𝔹⟩}⟩ → ⟨ℕ_S→𝔸⟩
- **Definition:** `d' = d except ∀⟨s, i⟩ ∈ p, Y(d, s, i): d'[s]_l[⟨H(i), |i|⟩] = [τ'], d'[s]_p[H(i)] = i`
- **Meaning:** Integrate provided preimages into still-soliciting services. Name ours: "integratePreimages".
### Y — `\local¬fnprovidable`
- **Kind:** predicate · **Defined:** AC:312–318
- **Definition:** `Y(d, s, i) = (d[s]_l[⟨H(i), |i|⟩] = []) when s ∈ K(d); ⊥ otherwise`
- **Meaning:** Preimage is requested and not yet supplied.

### 𝕆 — `\acconeout`
- **Kind:** record · **Defined:** AC:326–336, eq:acconeout
- **Definition:** `𝕆 ≡ ⟨e ∈ 𝕊, w ∈ {ℕ_S}, t ∈ ⟦𝕥⟧, y ∈ ℍ?, u ∈ ℕ_G, p ∈ {⟨ℕ_S, 𝔹⟩}⟩` (e, w, t, p bold)
- **Meaning:** Output of single-service accumulation.
### **e** — `\ao¬poststate` · field · 𝕊 · post-state.
### **w** — `\ao¬modifiedaccounts` · field · {ℕ_S} · services modified.
### **t** — `\ao¬defxfers` · field · ⟦𝕥⟧ · emitted transfers.
### y — `\ao¬yield` · field · ℍ? · accumulation output (yield).
### u — `\ao¬gasused` · field · ℕ_G · gas used.
### **p** — `\ao¬provisions` · field · {⟨ℕ_S, 𝔹⟩} · preimages provided.

### Δ₁ — `\accone`
- **Kind:** function · **Defined:** AC:338–376, eq:accone
- **Type:** ⟨𝕊, ⟦𝕥⟧, ⟦ℝ⟧, ⟨ℕ_S→ℕ_G⟩, ℕ_S⟩ → 𝕆
- **Definition:** `⟨e, t, r, f, s⟩ ↦ Ψ_A(e, τ', s, g, i^T ⌢ i^U)`; `g = 𝓤(f_s, 0) + Σ_{t∈t, t_d=s} t_g + Σ_{r∈r, d∈r_d, d_s=s} d_g`; `i^T = [t | t <- t, t_d = s]`; `i^U = [⟨l: d_l, g: d_g, y: d_y, t: r_t, e: (r_s)_e, p: (r_s)_p, a: r_a⟩ | r <- r, d <- r_d, d_s = s]`
- **Depends on:** Ψ_A (pvm_invocations.tex, eq:accinvocation), 𝓤 (notation.tex)
- **Meaning:** Gather a service's inputs and gas, run its Accumulate.
### g, **i**^T, **i**^U — locals of Δ₁.

## 12.3 Final State Integration — AC:380–459

### g (local) — AC:386 · ℕ_G · `max(G_T, G_A·C + Σ_{x∈V(χ_z)} x)` · block accumulation gas. G_T `\Cblockaccgas` constant (definitions.tex).
### e (local initial partial state) — AC:390 · 𝕊 · `⟨d: δ, i: ι, q: φ, x: χ⟩`.
### n — `\local¬numberofreportsaccumulated` · intermediate · AC:399 · ℕ · reports accumulated.
### e' — AC:399 · 𝕊 · post partial state.
### **b** — AC:399 · B · accumulation outputs.
### **u** — `\local¬servicegasused` · intermediate · AC:399 · U · per-service gas.
### **t** — `\local¬processedtransfers` · intermediate · AC:399 · ⟦𝕥⟧ · processed transfers.
### (eq:finalstateaccumulation) `⟨n, e', b, u, t⟩ ≡ Δ₊(g, [], R*, e, χ_z)` — AC:398–400.
### θ' — `\lastaccout'` · state component (posterior) · AC:401 · ⟦⟨ℕ_S, ℍ⟩⟧ (recent_history.tex:18) · `θ' ≡ [⟨s, h⟩ ∈ b]` · last block's accumulation outputs. (Order: Q-ACM-1.)
### δ†, ι', φ', χ' — `\accountspostacc`, `\stagingset'`, `\authqueue'`, `\privileges'` · intermediate/posterior · AC:403–408, eq:accountspostaccdef · `⟨d: δ†, i: ι', q: φ', x: χ'⟩ ≡ e'`.

### **S** — `\accumulationstatistics`
- **Kind:** intermediate state · **Defined:** AC:415–438, eq:accumulationstatisticsspec/def
- **Type:** ⟨ℕ_S → ⟨ℕ, ℕ, ℕ_G⟩⟩
- **Definition:** `S ≡ {s ↦ S(s) | S(s) ≠ ⟨0,0,0⟩}`, `S(s) ≡ ⟨N(s), X(s), G(s)⟩`, `N(s) ≡ |[d | r <- R*[…n], d <- r_d, d_s = s]|`, `X(s) ≡ |[t | t <- t, t_d = s]|`, `G(s) ≡ Σ_{⟨s,u⟩∈u} u`
- **Meaning:** Per service: digests accumulated, transfers received, gas used.
### S(s), N(s), X(s), G(s) — local functions of **S** (AC:424–437). Overloading: N(o) and X(s) in Δ*; 𝕊; 𝔾/**G**.

### δ‡ — `\accountspostxfer`
- **Kind:** intermediate state · **Defined:** AC:442–447
- **Definition:** `δ‡ ≡ {s ↦ a' | s ↦ a ∈ δ†}`, `a' = a except a'_a = τ' when s ∈ K(S); a otherwise`
- **Meaning:** δ† with last-accumulation slot stamped.

### ξ' — posterior · AC:451–452 · `ξ'_{E−1} = P(R*[…n])`; `∀i ∈ ℕ_{E−1}: ξ'_i ≡ ξ_{i+1}`.
### ω' — posterior · AC:453–457 · `∀i ∈ ℕ_E: ω'↺[m−i] ≡ E(R^Q, ξ'_{E−1}) when i=0; [] when 1 ≤ i < τ'−τ; E(ω↺[m−i], ξ'_{E−1}) when i ≥ τ'−τ`.
### ↺ — `\cyclic` · operator/notation · PA:155 · cyclic indexing (defined in notation.tex).

## 12.4 Preimage Integration — AC:468–481

### E_P — `\xtpreimages`
- **Kind:** state component (extrinsic) · **Defined:** AC:472–475, eq:xtpreimages
- **Type:** ⟦⟨ℕ_S, 𝔹⟩⟧_{:N_P}
- **Definition:** ordered unique (AC:473); `∀⟨s, d⟩ ∈ E_P: Y(δ, s, d)`; `Σ|d| ≤ N_D`
- **Meaning:** Preimages supplied by the block author.
### s — `\xp¬serviceindex` · field · ℕ_S. ### **d** — `\xp¬data` · field · 𝔹.
### N_P — `\Cmaxxtpreimageslen`, N_D — `\Cmaxxtpreimagesdatasize` · constants · definitions.tex.
### δ' — `\accountspostpreimage` · posterior · AC:480 · `δ' = I(δ‡, E_P)`.

---

## 13 Statistics — ST

## 13.1 Validator Activity — ST:3–77

### π — `\activity`
- **Kind:** state component · **Defined:** ST:11, eq:activityspec
- **Definition:** `π ≡ ⟨π_V, π_L, π_C, π_S⟩`
- **Meaning:** Activity statistics.
### π_V, π_L — `\valstatsaccumulator`, `\valstatsprevious`
- **Kind:** state component · **Defined:** ST:12–22
- **Type:** `⟨π_V, π_L⟩ ∈ ⟦⟨b,t,p,d,g,a ∈ ℕ⟩⟧²`; `|π_V| = |κ|`, `|π_L| = |λ|`
- **Meaning:** This epoch's per-validator counters, and last epoch's.
### b — `\vs¬blocks` · field · ℕ · blocks produced.
### t — `\vs¬tickets` · field · ℕ · tickets introduced.
### p — `\vs¬preimagecount` · field · ℕ · preimages introduced.
### d — `\vs¬preimagesize` · field · ℕ · preimage octets introduced.
### g — `\vs¬guarantees` · field · ℕ · reports guaranteed.
### a — `\vs¬assurances` · field · ℕ · assurances made.
### π_V† — intermediate · ST:41–44 · `π_V except ∀v ∈ ℕ_{|κ|}: π_V†[v]_a = π_V[v]_a + (∃a ∈ E_A: a_v = v)`.
### π_V‡, π_L' — intermediate/posterior · ST:47–51 · `⟨π_V†, π_L⟩ when e' = e; ⟨[⟨0,…⟩,…], π_V†⟩ otherwise`; e = ⌊τ/E⌋, e' = ⌊τ'/E⌋ (locals).
### π_V' — posterior · ST:54–74 · `π_V‡ except ∀v ∈ ℕ_{|κ'|}`: b += (v = H_I); t += |E_T| if v = H_I; p += |E_P| if author; d += Σ_{p∈E_P}|p_d| if author; g += (κ'[v]_e ∈ G).
### e, e' — locals · ST:51 · epochs of τ, τ'.

## 13.2 Cores and Services — ST:82–193

### π_C — `\corestats`
- **Kind:** state component · **Defined:** ST:86–97
- **Type:** `⟦⟨d, p, i, x, z, e, l ∈ ℕ, u ∈ ℕ_G⟩⟧_C`
- **Meaning:** Per-core activity for this block.
### d — `\cs¬daload` · DA load (octets). ### p — `\cs¬popularity` · assurance count. ### i, x, z, e — `\cs¬importcount/xtcount/xtsize/exportcount` · import segs, extrinsic count, extrinsic octets, export segs. ### l — `\cs¬bundlelen` · bundle octets. ### u — `\cs¬gasused` · refine gas. (all fields)
### π_C' — posterior · ST:113–124 · `π_C'[c] ≡ ⟨i: R(c)_i, x: R(c)_x, z: R(c)_z, e: R(c)_e, u: R(c)_u, l: L(c), d: D(c), p: Σ_{a∈E_A} a_f[c]⟩`.
### R(c) — local fn · ST:125–135 · `Σ_{d ∈ r_d, r ∈ I, r_c = c} ⟨d_i, d_x, d_z, d_e, d_u⟩`.
### L(c) — local fn · ST:136–140 · `Σ_{r∈I, r_c = c} (r_s)_l`.
### D(c) — local fn · ST:141–146 · `Σ_{r∈R, r_c=c} (r_s)_l + W_G⌈(r_s)_n·65/64⌉`. W_G `\Csegmentsize` (definitions.tex).

### π_S — `\servicestats`
- **Kind:** state component · **Defined:** ST:98–108
- **Type:** `⟨ℕ_S → ⟨p ∈ ⟨ℕ,ℕ⟩, r ∈ ⟨ℕ, ℕ_G⟩, i, x, z, e ∈ ℕ, a ∈ ⟨ℕ, ℕ, ℕ_G⟩⟩⟩`
- **Meaning:** Per-service activity for this block.
### p — `\ss¬provision` · (count, octets) of preimages provided. ### r — `\ss¬refinement` · (digest count, refine gas). ### i, x, z, e — `\ss¬importcount/xtcount/xtsize/exportcount`. ### a — `\ss¬accumulation` · (digests, transfers, gas) = S[s].
### t — `\ss¬xferral` · field macro defined PA:656 but **unused** in the paper (Q-STA-6).
### π_S' — posterior · ST:156–170 · `∀s ∈ s: π_S'[s] ≡ ⟨i,x,z,e from R(s), r: ⟨R(s)_n, R(s)_u⟩, p: Σ_{p∈E_P, p_s=s}⟨1, |p_d|⟩, a: 𝓤(S[s], ⟨0,0,0⟩)⟩`.
### **s** — `\local¬servicesactive` · local · ST:171 · `s^R ∪ s^P ∪ K(S)`.
### **s**^R — `\local¬servicesreported` · local · ST:175 · `{d_s | d ∈ r_d, r ∈ I}`.
### **s**^P — `\local¬servicesprovided` · local · ST:178 · `{s | ∃x: ⟨s, x⟩ ∈ E_P}`.
### R(s) — local fn · ST:181–192 · `Σ_{d∈r_d, r∈I, d_s=s} ⟨n: 1, d_u, d_i, d_x, d_z, d_e⟩`.
### n — `\local¬counter` · local field name · ST:152,186 · digest count component of R(s).
