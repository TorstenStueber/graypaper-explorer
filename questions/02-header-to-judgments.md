# Questions 02: Header, Safrole, Recent History, Authorization, Accounts, Disputes

"Definitely wrong" = the formula, read literally, does not say what the prose and other sections need. "Possibly wrong" = ambiguous, sloppy, or depends on a convention the paper doesn't state.

## Header

### Q-HDR-1 — Offender pattern binds the wrong tuple component (definitely wrong, read literally)
- **Location:** judgments.tex:167–171 (H_O), also :155–160 (ψ_O')
- **Category:** suspected error
- **Text:** `\H_\¬offendersmark \equiv \sq{\build{\¬offenderindex}{\tup{\¬offenderindex,\dots} \orderedin \xtculprits}} …`
- **Issue:** Culprits are ⟨r, f, s⟩ and faults are ⟨r, v, f, s⟩ (judgments.tex:40–41). Read by position, the pattern ⟨f, …⟩ binds the report hash r, not the key f. The intent is clearly the key (H_O ∈ ⟦ℍ̄⟧). The same defect is in ψ_O'.
- **Proposal:** Write ⟨r, f, s⟩ ∈ E_C and ⟨r, v, f, s⟩ ∈ E_F, or ⟨_, f, …⟩. Add a check that every tuple pattern's arity and positions match the declared tuple type.

### Q-HDR-2 — 𝓗 applied to non-octet values (possibly wrong; a class)
- **Location:** header.tex:42 `\blake{\g¬workreport}`; recent_history.tex:40 `\blake{\theheader}`; judgments.tex:123 `\blake{(\availassignments[c]_\aa¬guarantee)_\g¬workreport}`; also auditing.tex:82 `\blake{\H}`
- **Category:** type mismatch
- **Issue:** Blake2b takes 𝔹. Other places encode first: header.tex:15 𝓗(E(P(H))), guaranteeing.tex:25 𝓗(E(𝐫)). Is implicit encoding a convention? If so, where is it stated? Either way the paper is inconsistent.
- **Proposal:** Write 𝓗(E(·)) everywhere, or state the convention in notation. Add a check: argument of `\blake` must be of octet type or be wrapped in `\encode`.

### Q-HDR-3 — Header prose says "two Bandersnatch signatures", but H_S's type is only implied
- **Location:** header.tex:3, 5
- **Category:** presentation
- **Issue:** The header has no type line for H_V or H_S. Their types only appear as membership constraints in safrole.tex:164,170,174.
- **Proposal:** Encode types from safrole; mark "Type from constraint".

### Q-HDR-4 — 𝖫 given as "24 hours"
- **Location:** header.tex:23 vs definitions.tex:273
- **Category:** presentation
- **Text:** `$\Cmaxlookupanchorage = 24$ hours`
- **Issue:** 𝖫 = 14 400 slots everywhere else. "= 24 hours" reads as 𝖫 = 24.
- **Proposal:** Say "𝖫 = 14 400 slots (24 hours)".

### Q-HDR-5 — P is partial and implicitly defined
- **Location:** header.tex:10–21
- **Category:** partial function out of domain
- **Issue:** P is defined only through H_P = 𝓗(E(P(H))). The paper uses P(H)_T > … (header.tex:51) with no carve-out for genesis. The H⁻ notation (`\parentheader`) is introduced but not used here.
- **Proposal:** Note "undefined for 𝐇⁰". Check whether H⁻ is used anywhere; if not, drop it.

### Q-HDR-6 — Epoch marker validator list typed ⟦…⟧_𝕍
- **Location:** header.tex:72
- **Category:** ambiguity
- **Issue:** 𝕍 is a set of allowed sizes, so ⟦X⟧_𝕍 means "length in 𝕍". This use of a set as a length subscript isn't defined in notation.tex. It is also used for `\allvalkeys` and in erasure coding.
- **Proposal:** Add a notation line, or ask the authors.

## Safrole

### Q-SAF-1 — ℕ_{a…b} (`\Nclamp`) undefined; endpoint inclusion decides 𝕍 (possibly wrong)
- **Location:** safrole.tex:101; also accounts.tex:84 (`\Nmax{(H_T − D) … H_T}`)
- **Category:** undefined symbol
- **Issue:** notation.tex defines only ℕ_n. If c ∈ ℕ_{2…𝖢+1} is inclusive, the largest size is 3𝖢+3. If it is half-open (like subranges), it is 3𝖢, which matches the prose "between 6 and 3𝖢" (safrole.tex:93).
- **Proposal:** Define ℕ_{a…b} = {a, …, b−1} in notation.

### Q-SAF-2 — Ticket accumulator merge unions a sequence with ∅
- **Location:** safrole.tex:341
- **Category:** type mismatch (presentation)
- **Issue:** `x ∈ 𝐧 ∪ {∅ if e'>e; γ_A}`. ∅ is the "none" symbol, used here as the empty sequence, and ∪ is applied to sequences.
- **Proposal:** Encode as "sort (𝐧 ⧺ (e'>e ? [] : γ_A)) by y, take 𝖤". Mark it "Type tightened".

### Q-SAF-3 — Same glyph n / 𝐧 in one subsection
- **Location:** safrole.tex:311 (n = max entries) and :322 (𝐧 = new tickets)
- **Category:** overloading hazard
- **Proposal:** Use our own names (maxTicketEntries, newTickets).

### Q-SAF-4 — Z defined by example
- **Location:** safrole.tex:229
- **Category:** presentation
- **Issue:** ⟨s_0, s_{|s|−1}, s_1, …⟩ has no closed form. One reading is Z(s)_{2i} = s_i, Z(s)_{2i+1} = s_{|s|−1−i}, which needs |s| even (𝖤 = 600 is even).
- **Proposal:** State the closed form as "Name ours/Clarified".

### Q-SAF-5 — F's sequence builder uses ∈ instead of the ordered ⟵
- **Location:** safrole.tex:241 `i \in \epochindex`
- **Category:** presentation (ordering)
- **Issue:** notation.tex:121 says ordered iteration must use ⟵. Here the order is obviously ascending.
- **Proposal:** Sweep for sequence builders that use `\in` and add a check.

### Q-SAF-6 — 𝕂_0 glyph vs non-zero Ed25519 component
- **Location:** preamble.tex:617, safrole.tex:115–127
- **Category:** presentation
- **Issue:** The subscript-0 convention (ℍ_0 = zeros) suggests the null key is all zeros, but k_e = [2,0,…].
- **Proposal:** Keep the paper's glyph and add a note.

### Q-SAF-7 — Seal condition indexes γ_S' by H_T; prose says m'
- **Location:** safrole.tex:81 vs :160
- **Category:** inconsistency (benign)
- **Issue:** These are equal because of ↺ and |γ_S'| = 𝖤. Just note the equivalence.

### Q-SAF-8 — γ_S' ticket-mode condition only checks e' = e+1
- **Location:** safrole.tex:219
- **Category:** ambiguity
- **Issue:** If one or more whole epochs are skipped (e' > e+1), the paper falls back to F. The prose ("signals the next epoch") agrees. Not a defect, but the explorer should note it explicitly.

### Q-SAF-9 — e, m reused far from their definition
- **Location:** safrole.tex:33–34; also used in safrole.tex:131–343 and probably in later sections
- **Category:** overloading hazard
- **Issue:** e is also the Ed25519 component k_e and the ticket entry index e (both in safrole.tex). m is also k_m, a_m and χ_m.
- **Proposal:** Give these globally named derived values (priorEpoch, priorSlotPhase, epoch, slotPhase).

### Q-SAF-10 — Sizes of ι, γ_P, κ, λ may differ; n and F depend on them
- **Location:** safrole.tex:93–101, 311, 239
- **Category:** ambiguity
- **Issue:** Each set only has to have length in 𝕍. Nothing requires the sets to have equal length. That is probably intended (the validator set can be resized), but then H_I ∈ ℕ_{|κ'|} and K(a) work with different lengths. Confirm the intent.

## Recent history

### Q-HIS-1 — β_H† indexes the last element of a possibly empty sequence (possibly wrong)
- **Location:** recent_history.tex:25
- **Category:** partial function out of domain
- **Text:** `\recenthistory^\dagger[\len{\recenthistory} - 1]_s = \H_R`
- **Issue:** At genesis, or whenever β_H = [], the index −1 is undefined.
- **Proposal:** Add "β_H† = β_H if β_H = []", or state that genesis has a non-empty β_H.

### Q-HIS-2 — "set of work-reports" vs map of package hash → segment root
- **Location:** recent_history.tex:35 vs :46–54
- **Category:** presentation
- **Issue:** The prose says "set of work-reports". The formula builds a dictionary ⟨ℍ→ℍ⟩ from a set-builder of pairs. If two guarantees share a package hash, the dictionary is ill-defined. Elsewhere this is presumably excluded by guarantee uniqueness (not checked here).

### Q-HIS-3 — β† vs β_H†
- **Location:** recent_history.tex:58 (`\recentpostparentstaterootupdate`) vs :25 (`\recenthistorypostparentstaterootupdate`)
- **Category:** inconsistency
- **Issue:** The prose talks about β' and β†, but only β_H† is defined. β† (the whole β with dagger) never gets a definition here.
- **Proposal:** Check whether β† is used elsewhere. If it isn't, the prose should say β_H.

### Q-HIS-4 — θ's type is stated in recent history, its definition in accumulation
- **Location:** recent_history.tex:18; accumulation.tex:401
- **Category:** presentation
- **Issue:** accumulation.tex:401 writes `\sq{\tup{s, h} \in \mathbf{b}}`, which builds a sequence from an unordered ∈. The ordering is unspecified, but it matters for the Merkle root (recent_history.tex:30). This belongs to the accumulation slice; flagged here as a cross-reference.

## Authorization

### Q-AUT-1 — F(c) refers to g outside the scope of its ∃ (definitely sloppy)
- **Location:** authorization.tex:27
- **Category:** ambiguity
- **Issue:** `α[c] ∖← {(g_𝐫)_a}` when ∃g ∈ E_G : (g_𝐫)_c = c. Here g is bound only inside the condition. This is well-defined only if at most one guarantee per core exists (guaranteeing section).
- **Proposal:** Encode as "the unique g with (g_𝐫)_c = c"; mark it "Clarified". Confirm the per-core uniqueness constraint in guaranteeing.tex.

### Q-AUT-2 — F used for two unrelated functions
- **Location:** authorization.tex:27 vs safrole.tex:236
- **Category:** overloading hazard
- **Proposal:** Name ours: authPoolWithoutUsed / fallbackKeySequence.

### Q-AUT-3 — "Removes the oldest authorizer"
- **Location:** authorization.tex:30
- **Category:** presentation
- **Issue:** ∖← removes the left-most equal element. The pool appends on the right, so left-most = oldest. This is consistent; just record it.

## Accounts

### Q-ACC-1 — Two different signatures for Λ (possibly wrong)
- **Location:** accounts.tex:84 vs :116
- **Category:** inconsistency
- **Issue:** :84 has t ∈ ℕ_{(H_T−𝖣)…H_T}, using undefined range notation (Q-SAF-1) with H_T free. :116 has t ∈ ℕ_T. The :84 mapping `(a, t, 𝓗(p)) ↦ v : v ∈ {p, ∅}` is a specification, not a definition.
- **Proposal:** Encode the :116 definition. Show the :84 domain as a usage precondition.

### Q-ACC-2 — a_𝐜 partial
- **Location:** accounts.tex:45; used in pvm_invocations.tex:174
- **Category:** partial function out of domain
- **Issue:** a_𝐩[a_c] is undefined if the code preimage is missing. The prose says "if the service is to be functional". Users must handle ∅. Check how pvm_invocations treats a missing code blob.

### Q-ACC-3 — Status h is a sequence, elsewhere h is a hash
- **Location:** accounts.tex:105 vs :98, :117
- **Category:** overloading hazard (local)

### Q-ACC-4 — d vs 𝐝 in the same formula
- **Location:** accounts.tex:189–196
- **Category:** overloading hazard
- **Issue:** 𝐝 is the dictionary and d = 𝐝[s]_d is the supervisor-creation slot.
- **Proposal:** Use our own names.

### Q-ACC-5 — Supervisor balance not in a_t; "aggregated" only in host calls
- **Location:** accounts.tex:184 vs :151; pvm_invocations.tex:742, 915, 1021
- **Category:** presentation
- **Issue:** The footprint check is b + x ≥ t, and it lives in the host calls only. Record that link.

### Q-ACC-6 — Record field glyph collisions inside 𝔸
- **Location:** accounts.tex:14–27
- **Category:** overloading hazard
- **Issue:** p (parent) vs 𝐩 (preimages) in the same record. a (last accumulation) vs 𝐚 (the account). c (code hash) vs 𝐜 (code). The preamble comment flags the inconsistency with `\¬codehash`.
- **Proposal:** Use camelCase names.

### Q-ACC-7 — "Protected range" undefined here
- **Location:** accounts.tex:165
- **Category:** undefined symbol (forward reference)
- **Issue:** It is defined in accumulation or the PVM `new` call; the explorer must link it.

## Disputes

### Q-DIS-1 — ψ_O' pattern binds the report hash
- **Location:** judgments.tex:155–160
- **Category:** suspected error
- **Issue:** Same defect as Q-HDR-1. Read literally, ψ_O' would collect report hashes. Definitely wrong positionally; the intent is clear.

### Q-DIS-2 — ρ[c] dereferenced when ρ[c] = ∅ (possibly wrong)
- **Location:** judgments.tex:122–124
- **Category:** partial function out of domain
- **Issue:** ρ[c] ∈ ⟨𝐠, t⟩? (reporting_assurance.tex:18–23). (ρ[c]_𝐠)_𝐫 is undefined for empty cores. The intended reading is presumably "the condition is false".
- **Proposal:** Add the guard ρ[c] ≠ ∅ and mark it "Corrected".

### Q-DIS-3 — Chained ⇔ in the faults condition
- **Location:** judgments.tex:70
- **Category:** ambiguity
- **Text:** `r ∈ ψ_B' ⇔ r ∉ ψ_G' ⇔ v`
- **Issue:** Read as a conjunction chain (A⇔B ∧ B⇔v), it is right: a fault voted valid on a bad report or invalid on a good one, and wonky reports are excluded. Read left-associatively ((A⇔B)⇔v), a good report would need v = ⊤, which would make it not a fault. That second reading is wrong.
- **Proposal:** Encode as (r ∈ ψ_B' ∧ v = ⊤) ∨ (r ∈ ψ_G' ∧ v = ⊥), marked "Clarified".

### Q-DIS-4 — No requirement that a bad verdict comes with culprits (possibly missing)
- **Location:** judgments.tex:113–117
- **Category:** ambiguity / possible omission
- **Issue:** Only good verdicts require a fault. A grep of all text/*.tex found no corresponding rule for (r, ⊥) ∈ 𝐯 (e.g. "at least two culprits"). The prose also doesn't say that faults are needed for good verdicts and culprits for bad ones. Ask the authors whether this is intentional.

### Q-DIS-5 — V is partial; invalidity only implicit
- **Location:** judgments.tex:103–107
- **Category:** partial function out of domain
- **Issue:** If t ∉ {0, ⌊⅓|𝐤|⌋, ⌊⅔|𝐤|⌋+1}, V is undefined. The prose (:94) says this is "required", so the extrinsic is invalid. Make that an explicit validity condition.

### Q-DIS-6 — ψ component types not stated formally
- **Location:** judgments.tex:19–22
- **Category:** presentation
- **Issue:** The types exist only in prose. Merklization sorts them as sets (merklization.tex:43–46).
- **Proposal:** Encode ψ_G, ψ_B, ψ_W ⊆ ℍ and ψ_O ⊆ ℍ̄, marked "Type stated by us".

### Q-DIS-7 — Verdict epoch field ⌊τ/𝖤⌋ − ℕ_2 at epoch 0
- **Location:** judgments.tex:33
- **Category:** partial function out of domain (minor)
- **Issue:** At epoch 0 the set includes −1 ∉ ℕ. K(−1) = λ. Harmless; note only.

### Q-DIS-8 — K/𝐤 meaning differs between equations
- **Location:** judgments.tex:57 (𝐤 = K(a), a key sequence), :74 (𝐤 = set of Ed25519 keys), :109
- **Category:** overloading hazard
- **Issue:** Also, K is the glyph of 𝖪 (max tickets) and 𝕂 (key set).
- **Proposal:** Use our own names: judgingKeySet(a), offenderCandidateKeys.

### Q-DIS-9 — Culprit signature context: X_G ⌢ r vs guarantor signing X_G ⌢ 𝓗(E(𝐫))
- **Location:** judgments.tex:67 vs guaranteeing.tex:25
- **Category:** inconsistency (possibly fine)
- **Issue:** This is consistent iff report hash r = 𝓗(E(𝐫)). ρ† (judgments.tex:123) instead uses 𝓗(𝐫). This ties into Q-HDR-2.

### Q-DIS-10 — `\¬offenderindex` names a key, not an index
- **Location:** preamble.tex:446, judgments.tex
- **Category:** presentation
- **Issue:** f is an Ed25519 key. The macro name is misleading for naming purposes.
