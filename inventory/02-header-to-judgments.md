# Inventory 02: Header, Safrole, Recent History, Authorization, Accounts, Disputes

Source files: `text/header.tex`, `text/safrole.tex`, `text/recent_history.tex`,
`text/authorization.tex`, `text/accounts.tex`, `text/judgments.tex`
(graypaper 0.8.0, commit 561d3c5). Macro names refer to `preamble.tex`
unless stated (a few are defined locally in the section file).

Notational reminders used throughout (defined in `text/notation.tex`, inventoried elsewhere):
`\sequence[n]{X}` = ⟦X⟧_n (exactly n), `\sequence[:n]{X}` = ⟦X⟧_{:n} (at most n),
`\optional{X}` = X? (X ∪ {∅}), `\cyclic{x}` = x^↺ (index modulo length),
overrightarrow^n = first n elements, overleftarrow^n = last n elements,
`\orderedin` = ordered iteration, `\Nmax{n}` = N_n = {0..n-1}.

---

## §5 The Header (header.tex)

### 𝐇 — `\header` / `\theheader`
- **Kind:** record
- **Defined:** header.tex:4–6, eq:header
- **Type:** 10-tuple ⟨H_P, H_R, H_X, H_T, H_E, H_W, H_O, H_I, H_V, H_S⟩ (component types given below, lines 15–75)
- **Definition:** `\theheader \equiv \tup{\H_\¬parent, \H_\¬priorstateroot, \H_\¬extrinsichash, \H_\¬timeslot, \H_\¬epochmark, \H_\¬winnersmark, \H_\¬offendersmark, \H_\¬authorindex, \H_\¬vrfsig, \H_\¬sealsig}`
- **Depends on:** all header fields below
- **Meaning:** The block header: links to parent, commits to prior state and extrinsic, and carries timeslot, markers, author index and two Bandersnatch signatures.
- **Overloading:** bold H only for header; ℍ (`\hash`) is the hash set; sans-serif 𝖧 (`\Crecenthistorylen`) is the recent-history length; 𝓗 is Blake2b. Preamble comment (preamble.tex:755) notes `\theheader` is "overloaded with prototype header".
- **Notes:** Header serialisation E(H) and unsigned serialisation E_U(H) are defined in the serialization appendix.

### H_P — `\H_\¬parent` (`\¬parent` = P)
- **Kind:** field
- **Defined:** header.tex:15
- **Type:** ℍ
- **Definition:** `\H_\¬parent \equiv \blake{\encode{\getparent{\header}}}`
- **Depends on:** 𝓗 (Blake2b-256), E (encode), P (parent function)
- **Meaning:** Hash of the serialised parent header.
- **Overloading:** P also = parent function P(H) (same section), 𝖯 = slot period constant, 𝐩 locals; H_P vs γ_P (pending set).

### H_R — `\H_\¬priorstateroot` (R)
- **Kind:** field
- **Defined:** header.tex:57–59
- **Type:** ℍ
- **Definition:** `\H_\¬priorstateroot \equiv \merklizestate{\thestate}`
- **Depends on:** 𝓜_σ (state Merklization, appendix), σ (prior state)
- **Meaning:** Merkle root of the prior state (= parent's posterior state).
- **Overloading:** β_H[...]_s holds same value later (recent_history.tex:25).

### H_X — `\H_\¬extrinsichash` (X)
- **Kind:** field
- **Defined:** header.tex:26–46
- **Type:** ℍ
- **Definition:** `\H_\¬extrinsichash \equiv \blake{\encode{\blakemany{\mathbf{a}}}}` where 𝐚 = ⟨E_T(E_T), 𝐩, 𝐠, E_A(E_A), E_D(E_D)⟩
- **Depends on:** 𝓗, 𝓗^# (`\blakemany`, hash each element), E, E_T, E_A, E_D, E_C, local 𝐚, 𝐩, 𝐠, E_T/E_P/E_G/E_A/E_D extrinsics
- **Meaning:** Commitment to the block's extrinsic, structured so individual reports and preimages can be proven included.
- **Overloading:** X also used for signing-context constants X_E, X_T … (sans-serif 𝖷); different glyph.

### 𝐚 (local in H_X)
- **Kind:** local
- **Defined:** header.tex:29–35
- **Type:** ⟦𝔹⟧_5 (inferred)
- **Definition:** `\sq{\encodetickets{\xttickets}, \mathbf{p}, \mathbf{g}, \encodeassurances{\xtassurances}, \encodedisputes{\xtdisputes}}`
- **Depends on:** E_T, E_A, E_D, 𝐩, 𝐠
- **Meaning:** The five per-extrinsic encodings whose hashes are committed.
- **Overloading:** 𝐚 = service account (accounts.tex), χ_𝐚 = assigners, a = verdict epoch field.

### 𝐩 (local in H_X)
- **Kind:** local
- **Defined:** header.tex:36–40
- **Type:** 𝔹 (inferred)
- **Definition:** `\encode{\var{\sq{\build{\tup{\encode[4]{\xp¬serviceindex}, \blake{\xp¬data}}}{\tup{\xp¬serviceindex, \xp¬data} \orderedin \xtpreimages}}}}`
- **Depends on:** E, E_4, 𝓗, E_P (preimages extrinsic) with components s, 𝐝
- **Meaning:** Encoding of (service, hash-of-data) pairs for each preimage in the extrinsic.
- **Overloading:** 𝐚_𝐩 (account preimages), β_H…_𝐩 (reported package hashes), 𝐩 in many later sections.

### 𝐠 (local in H_X)
- **Kind:** local
- **Defined:** header.tex:41–45
- **Type:** 𝔹 (inferred)
- **Definition:** `\encode{\var{\sq{\build{\tup{\blake{\g¬workreport}, \encode[4]{\g¬timeslot}, \encodecredentials{\g¬credential}}}{\tup{\g¬workreport, \g¬timeslot, \g¬credential} \orderedin \xtguarantees}}}}`
- **Depends on:** E, E_4, E_C, 𝓗, E_G (guarantees) with components 𝐫, t, a
- **Meaning:** Encoding of (report hash, slot, credentials) per guarantee.
- **Overloading:** ρ[c]_𝐠 (guarantee in availability assignment).
- **Notes:** 𝓗(𝐫) is applied to a work-report record, not a blob — see Q-HDR-2.

### H_T — `\H_\¬timeslot` (T)
- **Kind:** field
- **Defined:** header.tex:49–52
- **Type:** ℕ_T (`\timeslot`)
- **Definition:** `\getparent{\H}_\¬timeslot < \H_\¬timeslot \wedge \H_\¬timeslot\cdot\Cslotseconds \leq \wallclock`
- **Depends on:** P, 𝖯 (slot seconds), 𝒯 (wall clock)
- **Meaning:** Slot index of the block; strictly increases and must not be in the future.
- **Overloading:** T bold = `\isticketed`; 𝕋 = ticket set; ℕ_T timeslot set; E_T tickets extrinsic; t many locals.

### H_E — `\H_\¬epochmark` (E)
- **Kind:** field
- **Defined:** header.tex:72 (type); safrole.tex:264–273 eq:epochmarker (value)
- **Type:** ⟨ℍ, ℍ, ⟦⟨ℍ̃, ℍ̄⟩⟧_𝕍⟩?
- **Definition:** see safrole entry "H_E (value)"
- **Depends on:** η, γ_P'
- **Meaning:** Present only at the first block of an epoch; next/current entropy and the incoming validators' Bandersnatch+Ed25519 keys.
- **Overloading:** 𝖤 = epoch length; 𝐄 = extrinsic; E = encode function; η_E? no. X_E entropy context.

### H_W — `\H_\¬winnersmark` (W)
- **Kind:** field
- **Defined:** header.tex:73; safrole.tex:276–282 eq:winningticketsmarker
- **Type:** ⟦𝕋⟧_𝖤?
- **Definition:** see safrole entry
- **Depends on:** Z, γ_A, m, m', e, e'
- **Meaning:** The next epoch's sealing tickets, published once when the submission window closes.
- **Overloading:** ψ_W (wonky set).

### H_O — `\H_\¬offendersmark` (O)
- **Kind:** field
- **Defined:** header.tex:74; judgments.tex:167–171
- **Type:** ⟦ℍ̄⟧
- **Definition:** see Disputes "H_O (value)"
- **Depends on:** E_C, E_F
- **Meaning:** Ed25519 keys of validators newly found offending in this block.
- **Overloading:** 𝖮 = auth pool size; ψ_O = punish set; 𝒪 = ring-root function.

### H_I — `\H_\¬authorindex` (I)
- **Kind:** field
- **Defined:** header.tex:65
- **Type:** ℕ_{|κ'|}
- **Definition:** `\H_\¬authorindex \in \Nmax{\len{\activeset'}}`
- **Depends on:** κ'
- **Meaning:** Index of the author in the posterior active validator set.
- **Overloading:** I(𝐥,t) local in Λ (accounts.tex); 𝖡_I item deposit.

### H_A — `\H_\¬authorbskey` (A)
- **Kind:** function (derived field, not serialised)
- **Defined:** header.tex:65
- **Type:** ℍ̃ (Bandersnatch key)
- **Definition:** `\H_\¬authorbskey \equiv \activeset'[\H_\¬authorindex]_\vk¬bs`
- **Depends on:** κ', H_I, k_b
- **Meaning:** Author's Bandersnatch key; derived, "not serialized".
- **Overloading:** E_A (assurances), 𝐀 ancestors, 𝔸 service account set, 𝒜 MMR append.

### H_V — `\H_\¬vrfsig` (V)
- **Kind:** field
- **Defined:** header.tex:3,5; constraint safrole.tex:174 eq:vrfsigcheck
- **Type:** 𝔽̃^{[]}_{H_A}⟨X_E ⌢ Y(H_S)⟩ (Bandersnatch signature, empty aux data)
- **Definition:** `\H_\¬vrfsig \in \bssignature{\H_\¬authorbskey}{\Xentropy \concat \banderout{\H_\¬sealsig}}{\sq{}}`
- **Depends on:** H_A, X_E, Y, H_S
- **Meaning:** Entropy-yielding VRF signature whose message is fixed by the seal's VRF output.
- **Overloading:** 𝕍 validator-count set; V(a,𝐣) verdict function (judgments.tex); E_V verdicts; χ_v delegator.

### H_S — `\H_\¬sealsig` (S)
- **Kind:** field
- **Defined:** header.tex:3,5; constraints safrole.tex:160–172
- **Type:** Bandersnatch signature (inferred from safrole.tex:164,170)
- **Definition:** see Safrole "seal conditions"
- **Depends on:** H_A, γ_S', η'_3, E_U(H)
- **Meaning:** Block seal; signs the unsigned header; its VRF output is the ticket id (ticket mode).
- **Overloading:** γ_S (sealtickets); s/𝐬 many locals.

### E_U — `\fnencodeunsignedheader` / `\encodeunsignedheader`
- **Kind:** function
- **Defined:** header.tex:3 (prose); formal def in serialization appendix
- **Type:** header → 𝔹 (inferred)
- **Definition:** pointer: serialization appendix
- **Depends on:** E
- **Meaning:** Header encoding omitting the seal H_S.
- **Overloading:** E_x subscripted encoders family.

### 𝐇⁰ — `\genesisheader`
- **Kind:** constant
- **Defined:** header.tex:8 (prose)
- **Type:** header (inferred)
- **Definition:** prose only: "We already presume consensus over this genesis header"
- **Depends on:** —
- **Meaning:** Genesis header, assumed agreed.
- **Overloading:** superscript ⁰ vs ℍ_0 zero hash, 𝕂_0 null key.

### σ⁰ — `\genesisstate`
- **Kind:** constant
- **Defined:** header.tex:8 (prose)
- **Type:** state σ (inferred)
- **Definition:** prose only
- **Depends on:** —
- **Meaning:** Genesis state.
- **Overloading:** —

### P — `\fngetparent` / `\getparent{H}`; H⁻ — `\parentheader`
- **Kind:** function
- **Defined:** header.tex:10–18 (macros defined locally in header.tex:10–11)
- **Type:** header → header (partial: undefined on genesis) (inferred)
- **Definition:** prose: "the mapping from one block header to its parent block header"; H⁻ = P(H)
- **Depends on:** H_P (implicitly, by hash)
- **Meaning:** Parent-of relation over headers.
- **Overloading:** H_P field, 𝖯 slot length constant, γ_P, 𝐩.
- **Notes:** Defined implicitly (via H_P = 𝓗(E(P(H)))). `\parentheader` (H⁻) is introduced but this section uses P(·) thereafter.

### 𝐀 — `\ancestors`
- **Kind:** set
- **Defined:** header.tex:19–21, eq:ancestors
- **Type:** set of headers
- **Definition:** `h \in \ancestors \Leftrightarrow h = \header \vee (\exists i \in \ancestors : h = \getparent{i})`
- **Depends on:** H, P
- **Meaning:** The block's ancestor headers (including itself).
- **Overloading:** 𝐚 locals; H_A; 𝒜.
- **Notes:** Implementations only need ancestors within the last 𝖫 slots (header.tex:23).

### 𝖫 — `\Cmaxlookupanchorage`
- **Kind:** constant
- **Defined:** header.tex:23 ("= 24 hours"); definitions.tex:273 (= 14,400 timeslots)
- **Type:** ℕ
- **Definition:** 14 400 (slots) = 24 h at 𝖯 = 6 s
- **Depends on:** 𝖯
- **Meaning:** Maximum age of lookup anchor / ancestor retention window.
- **Overloading:** —
- **Notes:** header.tex states it in hours; the constant is in slots (Q-HDR-4).

### 𝐁, 𝐄 — `\block`, `\extrinsic`
- **Kind:** record
- **Defined:** header.tex:25 (`\block = \tup{\header, \extrinsic}`)
- **Type:** ⟨𝐇, 𝐄⟩
- **Definition:** `\block = \tup{\header, \extrinsic}` (definition proper in overview)
- **Depends on:** H, E
- **Meaning:** Block = header + extrinsic.
- **Overloading:** β_B; 𝖡_S etc. deposits; E = encode, 𝖤 epoch length.

### 𝒯 — `\wallclock`
- **Kind:** external / notation
- **Defined:** header.tex:51 (used); defined in overview
- **Type:** ℕ (seconds since JAM epoch) (inferred)
- **Definition:** pointer to overview (time)
- **Depends on:** —
- **Meaning:** Current wall-clock time in seconds.
- **Overloading:** —

### 𝓜_σ — `\fnmerklizestate`
- **Kind:** function (defined elsewhere)
- **Defined:** used header.tex:58; defined appendix state Merklization
- **Type:** σ → ℍ
- **Definition:** pointer to appendix sec:statemerklization
- **Depends on:** —
- **Meaning:** State root.
- **Overloading:** 𝓜_B, 𝓜_R siblings.

## §5.1 The Markers (header.tex, types only — see Safrole §6.6)
(Entries H_E, H_W, H_O above.)

---

## §6 Block Production and Chain Growth (safrole.tex)

### γ — `\safrole`
- **Kind:** state component
- **Defined:** safrole.tex:10, 49–57 eq:consensusstatecomposition
- **Type:** ⟨γ_P, γ_Z, γ_S, γ_A⟩
- **Definition:** `\safrole \equiv \tuple{\pendingset, \epochroot, \sealtickets, \ticketaccumulator}`
- **Depends on:** γ_P, γ_Z, γ_S, γ_A
- **Meaning:** Safrole consensus state.
- **Overloading:** —

### τ — `\thetime`
- **Kind:** state component
- **Defined:** safrole.tex:25–29 eq:timeslotindex
- **Type:** ℕ_T
- **Definition:** `\thetime' \equiv \H_\¬timeslot`
- **Depends on:** H_T
- **Meaning:** Most recent block's slot.
- **Overloading:** —

### e, m, e', m' (locals)
- **Kind:** local
- **Defined:** safrole.tex:33–34
- **Type:** ℕ (inferred)
- **Definition:** `e \remainder m = \frac{\thetime}{\Cepochlen}`, `e' \remainder m' = \frac{\thetime'}{\Cepochlen}`
- **Depends on:** τ, τ', 𝖤
- **Meaning:** Epoch index and slot-within-epoch of prior and current block.
- **Overloading:** e = k_e (Ed25519 key), ¬entryindex e, ¬segroot e; m = k_m metadata, a_m min memo gas, χ_m manager. Used across safrole.tex sections and in reporting (Q-SAF-9).
- **Notes:** The `\remainder` notation (quotient ⌢ remainder) is defined in notation.tex (inferred).

### 𝖤 — `\Cepochlen`, 𝖸 — `\Cepochtailstart`, 𝖪 — `\Cmaxblocktickets`
- **Kind:** constant
- **Defined:** used here; values definitions.tex (𝖸 = 500 :297, 𝖪 = 16 :272, 𝖤 = 600 per header.tex:70 prose)
- **Type:** ℕ
- **Definition:** pointer to definitions.tex
- **Depends on:** —
- **Meaning:** Epoch length; slot at which ticket submission closes; max tickets per block.
- **Overloading:** 𝖪 vs 𝕂 (valkey set), K(a) (judgments key-set function); 𝖤 vs E encoder.

### γ_Z — `\epochroot`
- **Kind:** state component
- **Defined:** safrole.tex:59–63 eq:epochrootspec; transition :131–134
- **Type:** 𝔹̊ (`\ringroot`, Bandersnatch ring root)
- **Definition:** `\epochroot \in \ringroot`; on e'>e, γ_Z' = 𝒪(⟨k_b | k ← γ_P'⟩)
- **Depends on:** γ_P', 𝒪
- **Meaning:** Ring root over next epoch's Bandersnatch keys; authorises ticket proofs.
- **Overloading:** Z outside-in sequencer (same section).

### 𝔹̊ — `\ringroot`
- **Kind:** external
- **Defined:** preamble.tex:407; spec in Bandersnatch Ring VRF appendix/bibliography
- **Type:** octet set
- **Definition:** pointer to Bandersnatch ring-VRF spec
- **Depends on:** —
- **Meaning:** Ring commitment.
- **Overloading:** —

### γ_A — `\ticketaccumulator`
- **Kind:** state component
- **Defined:** safrole.tex:65–69; transition :338–343
- **Type:** ⟦𝕋⟧_{:𝖤}
- **Definition:** `\ticketaccumulator' \equiv \overrightarrow{\sqorderby{x_\st¬id}{x \in \mathbf{n} \cup (\none\ \text{if } e'>e \text{ else } \ticketaccumulator)}}^\Cepochlen`
- **Depends on:** 𝐧, γ_A, e, e', 𝖤
- **Meaning:** Best (lowest id) tickets seen so far for the next epoch.
- **Overloading:** E_A (assurances), H_A.

### γ_S — `\sealtickets`
- **Kind:** state component
- **Defined:** safrole.tex:65–69; transition :216–223 eq:slotkeysequence
- **Type:** ⟦𝕋⟧_𝖤 ∪ ⟦ℍ̃⟧_𝖤
- **Definition:** `Z(γ_A)` if e'=e+1 ∧ m ≥ 𝖸 ∧ |γ_A|=𝖤; `γ_S` if e'=e; `F(η'_2, κ')` otherwise
- **Depends on:** Z, F, γ_A, η'_2, κ', e, e', m, 𝖸, 𝖤
- **Meaning:** Current epoch's slot-sealer sequence: tickets (normal) or fallback keys.
- **Overloading:** H_S.

### 𝕋 — `\safroleticket`
- **Kind:** record
- **Defined:** safrole.tex:72–79 eq:ticket
- **Type:** ⟨y ∈ ℍ, e ∈ ℕ⟩
- **Definition:** `\safroleticket \equiv \tuple{\isa{\st¬id}{\hash}, \isa{\st¬entryindex}{\N}}`
- **Depends on:** ℍ
- **Meaning:** A ticket: VRF-output identifier plus entry index.
- **Overloading:** ℕ_T timeslots, T bold isticketed, H_T.

### y — `\st¬id`
- **Kind:** field
- **Defined:** safrole.tex:76
- **Type:** ℍ
- **Definition:** —
- **Depends on:** —
- **Meaning:** Ticket identifier (score; lower is better).
- **Overloading:** 𝒴 (`\fnbanderout`, VRF output) — related but different glyph.

### e — `\st¬entryindex` (`\¬entryindex`)
- **Kind:** field
- **Defined:** safrole.tex:77
- **Type:** ℕ (the extrinsic restricts it to ℕ_n)
- **Definition:** —
- **Depends on:** —
- **Meaning:** Which of the validator's allowed attempts this ticket is.
- **Overloading:** epoch index e (same section!), k_e, segment root e (preamble comment :441).

### γ_P — `\pendingset`
- **Kind:** state component
- **Defined:** safrole.tex:93–99 eq:validatorkeys; transition :131–134
- **Type:** ⟦𝕂⟧_𝕍 (`\allvalkeys`)
- **Definition:** γ_P' = Φ(ι) if e'>e else γ_P
- **Depends on:** Φ, ι
- **Meaning:** Validator keys for the next epoch (the ring root is built from them).
- **Overloading:** H_P.

### ι — `\stagingset`, κ — `\activeset`, λ — `\previousset`
- **Kind:** state component
- **Defined:** safrole.tex:96–99 (types); κ', λ' :131–133; ι' defined in accumulation
- **Type:** ⟦𝕂⟧_𝕍 each
- **Definition:** on e'>e: κ' = γ_P, λ' = κ; else unchanged
- **Depends on:** γ_P, κ
- **Meaning:** Staging (queued by delegator), active, and previous-epoch validator keys.
- **Overloading:** κ, λ otherwise unique; Λ (capital) = historical lookup.

### γ_P', κ', λ', γ_Z' (intermediate/posterior)
- **Kind:** intermediate state
- **Defined:** safrole.tex:130–134
- **Type:** as above
- **Definition:** `\tup{\pendingset', \activeset', \previousset', \epochroot'} \equiv (\Phi(\stagingset), \pendingset, \activeset, z)` when e'>e, else unchanged
- **Depends on:** Φ, ι, γ_P, κ, z
- **Meaning:** Key rotation at epoch boundary.
- **Overloading:** —

### z (local in key rotation)
- **Kind:** local
- **Defined:** safrole.tex:134
- **Type:** 𝔹̊ (inferred)
- **Definition:** `z = \getringroot{\sq{\build{k_\vk¬bs}{k \orderedin \pendingset'}}}`
- **Depends on:** 𝒪, γ_P'
- **Meaning:** New ring root.
- **Overloading:** χ_𝐳 (always-accumulate), z in Λ's I (third timeslot), z in a_o (length).

### 𝒪 — `\fngetringroot` / `\getringroot`
- **Kind:** external
- **Defined:** preamble.tex:191,221; spec in Bandersnatch Ring VRF section
- **Type:** ⟦ℍ̃⟧ → 𝔹̊ (inferred)
- **Definition:** pointer to Bandersnatch ring VRF spec
- **Depends on:** —
- **Meaning:** Ring commitment from a key list.
- **Overloading:** H_O, 𝖮, ψ_O.

### 𝕍 — `\valcount`
- **Kind:** set
- **Defined:** safrole.tex:100–101 eq:valcount
- **Type:** ⊂ ℕ
- **Definition:** `\valcount \equiv \set{\build{3c}{c \in \Nclamp{2}{\Ccorecount+1}}}`
- **Depends on:** 𝖢, ℕ_{a…b}
- **Meaning:** Allowed validator-set sizes (multiples of 3, from 6 to 3𝖢 per prose).
- **Overloading:** H_V, V(·) verdict function; `\Cvalcount` remains only in a comment (statistics.tex:19).
- **Notes:** ℕ_{a…b} (`\Nclamp`) is not defined in notation.tex (Q-SAF-1).

### 𝕂 — `\valkey`
- **Kind:** set
- **Defined:** safrole.tex:104–113
- **Type:** 𝔹_336
- **Definition:** `\valkey \equiv \blob[336]`
- **Depends on:** 𝔹
- **Meaning:** Validator key bundle (Bandersnatch, Ed25519, BLS, metadata).
- **Overloading:** 𝖪, K(·).

### 𝕂 components k_b, k_e, k_l, k_m — `\vk¬bs`, `\vk¬ed`, `\vk¬bls`, `\vk¬metadata`
- **Kind:** field
- **Defined:** safrole.tex:109–112
- **Type:** k_b ∈ ℍ̃, k_e ∈ ℍ̄, k_l ∈ 𝔹^{BLS}, k_m ∈ 𝔹_128
- **Definition:** `k_b ≡ k_{0…+32}`, `k_e ≡ k_{32…+32}`, `k_l ≡ k_{64…+144}`, `k_m ≡ k_{208…+128}`
- **Depends on:** subrange notation
- **Meaning:** Slices of the 336-octet key.
- **Overloading:** b (a_b balance, β_H b), e (epoch/entry index), l (a_𝐥 requests), m (slot phase, a_m, χ_m).

### ℍ̃, ℍ̄, 𝔹^{BLS}, 𝔹_128 — `\bskey`, `\edkey`, `\blskey`, `\metadatakey`
- **Kind:** external / set
- **Defined:** preamble.tex:381,405–408; crypto in overview/appendix
- **Type:** octet-sequence sets (32, 32, 144, 128)
- **Definition:** pointer to Bandersnatch, Ed25519 (RFC 8032), BLS12-381 specs
- **Depends on:** —
- **Meaning:** Public key sets.
- **Overloading:** —

### 𝕂_0 — `\nullvalkey`
- **Kind:** constant
- **Defined:** safrole.tex:115–127 eq:nullvalkey
- **Type:** 𝕂
- **Definition:** b = [0,0,…], e = [2,0,0,…], l = [0,…], m = [0,…]
- **Depends on:** 𝕂 components
- **Meaning:** Key under which no valid signature exists; used to blank offenders.
- **Notes:** Ed25519 component is 2,0,… (all-zero would be a small-order point). Glyph 𝕂_0 suggests all-zero (Q-SAF-6).
- **Overloading:** ℍ_0 zero hash.

### Φ — blacklist filter
- **Kind:** function
- **Defined:** safrole.tex:135–144 eq:blacklistfilter
- **Type:** ⟦𝕂⟧ → ⟦𝕂⟧ (inferred)
- **Definition:** `\Phi(\mathbf{k}) \equiv \sq{\build{\nullvalkey \text{ if } k_e \in \offenders' \text{ else } k}{k \orderedin \mathbf{k}}}`
- **Depends on:** 𝕂_0, ψ_O'
- **Meaning:** Replace offenders' keys by the null key.
- **Overloading:** Φ used elsewhere? (not in this slice; check PVM). Ψ functions in PVM.

### Seal conditions and i (local)
- **Kind:** predicate / local
- **Defined:** safrole.tex:159–172 eq:ticketconditiontrue, eq:ticketconditionfalse
- **Type:** i ∈ 𝕋 ∪ ℍ̃
- **Definition:** `i = \cyclic{\sealtickets'[\H_\¬timeslot]}`; if γ_S' ∈ ⟦𝕋⟧: i_y = Y(H_S), H_S ∈ 𝔽̃_{H_A}^{E_U(H)}⟨X_T ⌢ η'_3 ⧺ i_e⟩, T = 1; if γ_S' ∈ ⟦ℍ̃⟧: i = H_A, H_S ∈ 𝔽̃_{H_A}^{E_U(H)}⟨X_F ⌢ η'_3⟩, T = 0
- **Depends on:** γ_S', H_T, Y, H_S, H_A, X_T, X_F, η'_3, E_U
- **Meaning:** The seal must be the expected ticket/fallback key's VRF signature on the unsigned header.
- **Overloading:** i also index var in F and loop var in 𝐧.

### 𝐓 — `\isticketed`
- **Kind:** predicate (flag)
- **Defined:** safrole.tex:165,171,180
- **Type:** {0,1}
- **Definition:** 1 in ticket mode, 0 in fallback mode
- **Depends on:** γ_S'
- **Meaning:** Whether the block was sealed with a ticket; used in best-chain (best_chain.tex:32 as 𝐓^A).
- **Overloading:** H_T, 𝕋, ℕ_T.

### X_E, X_F, X_T — `\Xentropy`, `\Xfallback`, `\Xticket`
- **Kind:** constant
- **Defined:** safrole.tex:175–177
- **Type:** 𝔹 (ASCII token)
- **Definition:** `$jam_entropy`, `$jam_fallback_seal`, `$jam_ticket_seal`
- **Depends on:** —
- **Meaning:** Signing contexts.
- **Overloading:** —

### 𝒴 — `\fnbanderout` / `\banderout`
- **Kind:** external
- **Defined:** preamble.tex:198,228; Bandersnatch VRF section
- **Type:** signature/proof → ℍ
- **Definition:** pointer to Bandersnatch VRF spec
- **Depends on:** —
- **Meaning:** VRF output hash of a Bandersnatch signature or ring proof.
- **Overloading:** y ticket id.

### 𝔽̃, 𝔽̊ — `\bssignature`, `\bsringproof`
- **Kind:** external
- **Defined:** preamble.tex:396–402
- **Type:** 𝔽̃_k^m⟨c⟩: signatures by key k on context c with message m; 𝔽̊_r^m⟨c⟩: ring proofs w.r.t. ring root r
- **Definition:** pointer to Bandersnatch (ring) VRF spec
- **Depends on:** —
- **Meaning:** Signature/proof sets.
- **Overloading:** —

### η — `\entropy`; η_0 — `\entropyaccumulator`; η_1..η_3
- **Kind:** state component
- **Defined:** safrole.tex:182–199 eq:entropycomposition
- **Type:** ⟦ℍ⟧_4
- **Definition:** `\entropyaccumulator' \equiv \blake{\entropyaccumulator \concat \banderout{\H_\¬vrfsig}}`; ⟨η'_1,η'_2,η'_3⟩ = ⟨η_0,η_1,η_2⟩ if e'>e else ⟨η_1,η_2,η_3⟩
- **Depends on:** 𝓗, 𝒴, H_V, e, e'
- **Meaning:** Running entropy accumulator plus snapshots at last three epoch ends.
- **Overloading:** —
- **Notes:** η'_2 seeds tickets and fallback; η'_3 is used in seals.

### Z — outside-in sequencer
- **Kind:** function
- **Defined:** safrole.tex:225–231
- **Type:** ⟦𝕋⟧_𝖤 → ⟦𝕋⟧_𝖤
- **Definition:** `\mathbf{s} \mapsto \sq{\mathbf{s}_0, \mathbf{s}_{\len{\mathbf{s}} - 1}, \mathbf{s}_1, \mathbf{s}_{\len{\mathbf{s}} - 2}, \dots}`
- **Depends on:** —
- **Meaning:** Interleave from both ends (best, worst, 2nd best, …).
- **Overloading:** γ_Z, z locals, ℤ integers.
- **Notes:** Defined by example with "…" (Q-SAF-4).

### F — fallback key sequence
- **Kind:** function
- **Defined:** safrole.tex:233–244 eq:fallbackkeysequence
- **Type:** ⟨ℍ, ⟦𝕂⟧⟩ → ⟦ℍ̃⟧_𝖤
- **Definition:** `\tup{r, \mathbf{k}} \mapsto \sq{\build{\cyclic{\mathbf{k}\sub{\decode[4]{\blake{r \concat \encode[4]{i}}_{\dots 4}}}}_\vk¬bs}{i \in \epochindex}}`
- **Depends on:** 𝓗, E_4, E_4^{-1}, ℕ_𝖤
- **Meaning:** Pseudo-randomly pick a validator's Bandersnatch key per slot.
- **Overloading:** F(c) in authorization.tex (different function); X_F; a_f gratis.
- **Notes:** `i \in \epochindex` uses unordered ∈ in a sequence builder (Q-SAF-5).

### H_E (value) — epoch marker
- **Kind:** function (header constraint)
- **Defined:** safrole.tex:264–273 eq:epochmarker
- **Type:** see header
- **Definition:** `\tup{\entropyaccumulator, \entropy_1, \sq{\build{\tup{k_\vk¬bs, k_\vk¬ed}}{k \orderedin \pendingset'}}}` when e'>e, else ∅
- **Depends on:** η_0, η_1, γ_P', e, e'
- **Meaning:** Lets light clients follow key changes.

### H_W (value) — winning-tickets marker
- **Kind:** function (header constraint)
- **Defined:** safrole.tex:276–282 eq:winningticketsmarker
- **Definition:** `Z(\ticketaccumulator)` when e'=e ∧ m < 𝖸 ≤ m' ∧ |γ_A| = 𝖤, else ∅
- **Depends on:** Z, γ_A, m, m', 𝖸, 𝖤
- **Meaning:** Publishes next epoch's sealers at the close of submissions.

### E_T — `\xttickets`
- **Kind:** record (extrinsic)
- **Defined:** safrole.tex:304–318 eq:ticketsextrinsic, eq:enforceticketlimit
- **Type:** ⟦⟨e ∈ ℕ_n, p ∈ 𝔽̊_{γ_Z'}^{[]}⟨X_T ⌢ η'_2 ⧺ e⟩⟩⟧
- **Definition:** as type; |E_T| ≤ 𝖪 if m' < 𝖸 else 0
- **Depends on:** n, γ_Z', X_T, η'_2, 𝖪, 𝖸, m'
- **Meaning:** Ticket submissions (ring-VRF proofs).
- **Overloading:** e (entry index) vs e (epoch).

### e, p — `\xt¬entryindex`, `\xt¬proof`
- **Kind:** field
- **Defined:** safrole.tex:308–309
- **Type:** ℕ_n; ring proof
- **Meaning:** Entry index and ring proof of a submitted ticket.
- **Overloading:** p: P, 𝐩 many.

### n (local, max entries)
- **Kind:** local
- **Defined:** safrole.tex:311
- **Type:** ℕ
- **Definition:** `n = \ceil{\frac{2\Cepochlen}{\len{\pendingset'}}}`
- **Depends on:** 𝖤, γ_P'
- **Meaning:** Tickets permitted per validator per epoch.
- **Overloading:** 𝐧 (bold, new tickets) in the same section.

### 𝐧 — new tickets
- **Kind:** local (block-level derived)
- **Defined:** safrole.tex:320–336
- **Type:** ⟦𝕋⟧ (inferred)
- **Definition:** `\sq{\build{\tup{\is{\st¬id}{\banderout{i_\xt¬proof}}, \is{\st¬entryindex}{i_\st¬entryindex}}}{i \orderedin \xttickets}}`; must satisfy 𝐧 = [x ∈ 𝐧 ordered-unique by x_y], ids disjoint from γ_A's, 𝐧 ⊆ γ_A'
- **Depends on:** 𝒴, E_T, γ_A, γ_A'
- **Meaning:** Tickets introduced by this block, sorted and deduplicated; each must survive into the accumulator.
- **Notes:** Uses `i_\st¬entryindex` on an E_T item whose field is `\xt¬entryindex` (same glyph e) — harmless.

---

## §7 Recent History (recent_history.tex)

### β — `\recent`
- **Kind:** state component
- **Defined:** recent_history.tex:4–6 eq:recentspec
- **Type:** ⟨β_H, β_B⟩
- **Definition:** `\recent \equiv \tup{\recenthistory, \accoutbelt}`
- **Depends on:** β_H, β_B
- **Meaning:** Recent blocks info and the accumulation-output MMB.
- **Overloading:** —

### β_H — `\recenthistory`
- **Kind:** state component
- **Defined:** recent_history.tex:7–14 eq:recenthistoryspec; transition :36–56 eq:recenthistorydef
- **Type:** ⟦⟨h ∈ ℍ, s ∈ ℍ, b ∈ ℍ, t ∈ ℕ_T, 𝐩 ∈ ⟨ℍ→ℍ⟩⟩⟧_{:𝖧}
- **Definition:** `\recenthistory' \equiv \overleftarrow{\recenthistory^\dagger \append \tup{h: \blake{\theheader}, s: \zerohash, b: \mmrsuperpeak{\accoutbelt'}, t: \H_\¬timeslot, \mathbf{p}}}^\Crecenthistorylen`
- **Depends on:** β_H†, 𝓗, H, ℍ_0, 𝓜_R, β_B', H_T, 𝐩, 𝖧
- **Meaning:** Last 𝖧 blocks: header hash, state root, accumulation-output super-peak, slot, reported packages.
- **Overloading:** H header, 𝖧 constant.

### h, s, b, t, 𝐩 — `\rh¬headerhash`, `\rh¬stateroot`, `\rh¬accoutlogsuperpeak`, `\rh¬timeslot`, `\rh¬reportedpackagehashes`
- **Kind:** field
- **Defined:** recent_history.tex:9–13
- **Type:** ℍ, ℍ, ℍ, ℕ_T, ⟨ℍ→ℍ⟩
- **Meaning:** Header hash; posterior state root (filled in next block); MMB super-peak; slot; work-package hash → segment root of reports guaranteed in the block.
- **Overloading:** b = k_b, a_b; s = signature/service; t = minbalance a_t, sum t in V; 𝐩 = preimages.

### 𝐩 (where-local in β_H')
- **Kind:** local
- **Defined:** recent_history.tex:46–54
- **Type:** ⟨ℍ→ℍ⟩
- **Definition:** `\set{\build{\kv{((g_\g¬workreport)_\wr¬avspec)_\as¬packagehash}{((g_\g¬workreport)_\wr¬avspec)_\as¬segroot}}{g \in \xtguarantees}}`
- **Depends on:** E_G, 𝐫, 𝐬 (availability spec), p, e
- **Meaning:** Map of reported package hashes to segment roots.

### 𝖧 — `\Crecenthistorylen`
- **Kind:** constant
- **Defined:** definitions.tex:269 (= 8)
- **Meaning:** Recent-history length.

### β_H† — `\recenthistorypostparentstaterootupdate`; β† — `\recentpostparentstaterootupdate`
- **Kind:** intermediate state
- **Defined:** recent_history.tex:24–26 eq:correctlaststateroot
- **Type:** as β_H
- **Definition:** `\recenthistory^\dagger \equiv \recenthistory \exc \recenthistory^\dagger[\len{\recenthistory} - 1]_s = \H_\¬priorstateroot`
- **Depends on:** β_H, H_R
- **Meaning:** History with the last entry's state root corrected.
- **Notes:** β† (`\recentpostparentstaterootupdate`) appears only in prose :58; equation defines β_H† (Q-HIS-3). Partial on empty β_H (Q-HIS-1).

### β_B — `\accoutbelt`
- **Kind:** state component
- **Defined:** recent_history.tex:15–16 eq:accoutbeltspec; :29–33 eq:accoutbeltdef
- **Type:** ⟦ℍ?⟧
- **Definition:** `\accoutbelt' \equiv \mmrappend{\accoutbelt, \merklizewb{\mathbf{s}, \fnkeccak}, \fnkeccak}`
- **Depends on:** 𝒜 (MMB append), 𝓜_B, 𝓗_K, 𝐬
- **Meaning:** Merkle mountain belt of per-block accumulation-output roots (Keccak).
- **Overloading:** 𝐁 block; 𝖡_* deposits.

### 𝐬 (local)
- **Kind:** local
- **Defined:** recent_history.tex:30
- **Type:** ⟦𝔹⟧
- **Definition:** `\sq{\build{\encode[4]{s} \concat \encode{h}}{\tup{s, h} \orderedin \lastaccout'}}`
- **Depends on:** θ', E_4, E
- **Meaning:** Leaves: service id ‖ output hash.
- **Overloading:** a_𝐬 storage, 𝐫_𝐬 avspec, Z's 𝐬.

### θ — `\lastaccout`
- **Kind:** state component
- **Defined:** recent_history.tex:17–18 eq:lastaccoutspec (type); value accumulation.tex:401
- **Type:** ⟦⟨ℕ_S, ℍ⟩⟧
- **Meaning:** Most recent block's accumulation outputs (service, hash).
- **Overloading:** —

### 𝒜, 𝓜_R, 𝓜_B, 𝓗_K — `\fnmmrappend`, `\fnmmrsuperpeak`, `\fnmerklizewb`, `\fnkeccak`
- **Kind:** function (defined in appendix) / external (Keccak-256)
- **Defined:** appendix sec:mmr, sec:merklization; Keccak external
- **Meaning:** MMB append, MMB super-peak, well-balanced binary Merklization, Keccak hash.

### ℍ_0 — `\zerohash`
- **Kind:** constant
- **Defined:** preamble.tex:373; used :41,58
- **Type:** ℍ
- **Definition:** 32 zero octets (notation)
- **Meaning:** Placeholder state root.

---

## §8 Authorization (authorization.tex)

### α — `\authpool`
- **Kind:** state component
- **Defined:** authorization.tex:16–19 eq:authstatecomposition; transition :25–28
- **Type:** ⟦⟦ℍ⟧_{:𝖮}⟧_𝖢
- **Definition:** `\forall c \in \coreindex : \authpool'[c] \equiv \overleftarrow{F(c) \append \cyclic{\authqueue'[c][\H_\¬timeslot]}}^{\Cauthpoolsize}`
- **Depends on:** F, φ', H_T, 𝖮, ℕ_𝖢
- **Meaning:** Per-core authorizer pool; each block drops the used authorizer and appends the queue entry for this slot, keeping the last 𝖮.
- **Overloading:** —

### φ — `\authqueue`
- **Kind:** state component
- **Defined:** authorization.tex:19; φ' in accumulation
- **Type:** ⟦⟦ℍ⟧_𝖰⟧_𝖢
- **Meaning:** Per-core authorizer queue, set by assigner services.
- **Overloading:** Φ (safrole filter) is capital, different glyph.

### F (authorization)
- **Kind:** function
- **Defined:** authorization.tex:27
- **Type:** ℕ_𝖢 → ⟦ℍ⟧ (inferred)
- **Definition:** `\authpool[c] \seqminusl \set{(g_\g¬workreport)_\wr¬authorizer}` when ∃g ∈ E_G : (g_𝐫)_c = c; else α[c]
- **Depends on:** α, E_G, 𝐫_a, 𝐫_c, ∖← (left-most removal)
- **Meaning:** Pool with the authorizer used by this core's guarantee removed.
- **Overloading:** F fallback-key function (safrole.tex:236). Same glyph, different meaning.

### 𝖮, 𝖰, 𝖢 — `\Cauthpoolsize`, `\Cauthqueuesize`, `\Ccorecount`
- **Kind:** constant
- **Defined:** definitions.tex:279 (𝖮 = 8), :281 (𝖰 = 80); 𝖢 = 341 (recent_history.tex:21)
- **Meaning:** Pool size, queue size, core count.

### Authorizer / Token / Trace (concepts)
- **Kind:** operator/notation (prose-only concepts)
- **Defined:** authorization.tex:9–11
- **Definition:** Authorizer identified as hash of (PVM code hash ⌢ configuration blob); Token, Trace opaque data. Formal definitions in work-packages section.
- **Meaning:** Vocabulary for the authorization system.

---

## §9 Service Accounts (accounts.tex)

### ℕ_S — `\serviceid`
- **Kind:** set
- **Defined:** accounts.tex:7
- **Type:** ⊂ ℕ
- **Definition:** `\serviceid \equiv \Nbits{32}` (= ℕ_{2^32})
- **Meaning:** Service identifiers.

### δ — `\accounts`
- **Kind:** state component
- **Defined:** accounts.tex:8 eq:serviceaccounts
- **Type:** ⟨ℕ_S → 𝔸⟩
- **Meaning:** All service accounts.
- **Overloading:** d = supervisor creation slot; 𝐝 dict local.

### 𝔸 — `\serviceaccount`
- **Kind:** record
- **Defined:** accounts.tex:12–30 eq:serviceaccount
- **Type:** ⟨𝐬, 𝐩, 𝐥, f, c, b, u, d, x, g, m, r, a, p⟩
- **Definition:** `𝐬 ∈ ⟨𝔹→𝔹⟩, 𝐩 ∈ ⟨ℍ→𝔹⟩, 𝐥 ∈ ⟨⟨ℍ,ℕ_P⟩ → ⟦ℕ_T⟧_{:3}⟩, f ∈ ℕ_B, c ∈ ℍ, b ∈ ℕ_B, u ∈ ℕ_S, d ∈ ℕ_T, x ∈ ℕ_B, g ∈ ℕ_G, m ∈ ℕ_G, r ∈ ℕ_T, a ∈ ℕ_T, p ∈ ℕ_S`
- **Meaning:** A service account.
- **Overloading:** H_A, 𝐀, 𝒜.

### Fields of 𝔸 (`\sa¬…`)
- **Kind:** field
- **Defined:** accounts.tex:14–27 (prose :11, :57, :184–186)
- 𝐬 `storage` ⟨𝔹→𝔹⟩ — key/value storage.
- 𝐩 `preimages` ⟨ℍ→𝔹⟩ — preimage lookup.
- 𝐥 `requests` ⟨⟨ℍ,ℕ_P⟩→⟦ℕ_T⟧_{:3}⟩ — preimage request status history.
- f `gratis` ℕ_B — gratis storage offset (deducted from threshold).
- c `codehash` ℍ — code hash (preamble comment: inconsistent with `\¬codehash`).
- b `balance` ℕ_B.
- u `supervisor` ℕ_S; d `supervisorcreated` ℕ_T; x `supervisorbalance` ℕ_B (supervisor-only transferable; counted with b against t, see pvm_invocations.tex:742,915).
- g `minaccgas` ℕ_G (min gas per work-item); m `minmemogas` ℕ_G (min gas per deferred transfer).
- r `created` ℕ_T; a `lastacc` ℕ_T; p `parent` ℕ_S.
- **Overloading:** heavy: p (parent) vs 𝐩 (preimages) in the same record; a vs 𝐚 (account itself); r vs report hash r and χ_r; m vs slot phase m; d vs 𝐝; c vs core c; t (derived) vs timeslots t; u.

### 𝐜 — `\sa¬code`
- **Kind:** function (derived field)
- **Defined:** accounts.tex:44–46
- **Type:** 𝔹 (partial)
- **Definition:** `\mathbf{a}_\sa¬code \equiv \mathbf{a}_\sa¬preimages[\mathbf{a}_\sa¬codehash]`
- **Depends on:** a_𝐩, a_c
- **Meaning:** Actual code blob. Undefined when the code preimage is absent (Q-ACC-2).

### ℕ_G — `\gas`; ℕ_B — `\balance`; ℕ_P — `\preimagelen`
- **Kind:** set
- **Defined:** ℕ_G prose accounts.tex:57 ("less than 2^64"); others in overview/notation
- **Meaning:** Gas, balance, preimage-length ranges.

### Entry points refine (0), accumulate (1)
- **Kind:** constant (prose)
- **Defined:** accounts.tex:49–53
- **Meaning:** Code entry-point indices.

### Λ — `\histlookup`
- **Kind:** function
- **Defined:** accounts.tex:81–88 (signature) and :113–128 eq:historicallookup
- **Type:** ⟨𝔸, ℕ_T, ℍ⟩ → 𝔹? (line 116); line 84 restricts t to ℕ_{(H_T − 𝖣)…H_T}
- **Definition:** `\mathbf{a}_\sa¬preimages[h]` when h ∈ 𝒦(a_𝐩) ∧ I(a_𝐥[h, |a_𝐩[h]|], t); ∅ otherwise
- **Depends on:** a_𝐩, a_𝐥, I, 𝒦
- **Meaning:** Was preimage h available to the service at slot t; if so return it.
- **Overloading:** λ previous validator set (lowercase).

### I (local in Λ)
- **Kind:** local
- **Defined:** accounts.tex:121–126
- **Type:** ⟨⟦ℕ_T⟧_{:3}, ℕ_T⟩ → {⊤,⊥} (inferred)
- **Definition:** [] ↦ ⊥; [x] ↦ x ≤ t; [x,y] ↦ x ≤ t < y; [x,y,z] ↦ x ≤ t < y ∨ z ≤ t
- **Meaning:** Availability at t from a request history.
- **Overloading:** H_I.

### Preimage invariant
- **Kind:** predicate
- **Defined:** accounts.tex:97–101 eq:preimageconstraints
- **Definition:** `\forall a \in \serviceaccount, (h \mapsto \mathbf{d}) \in a_\mathbf{p} \Rightarrow h = \blake{\mathbf{d}} \wedge \tup{h, \len{\mathbf{d}}} \in \keys{a_\mathbf{l}}`
- **Meaning:** Preimages hash correctly and are requested.

### Request-status modes (h ∈ ⟦ℕ_T⟧_{:3})
- **Kind:** operator/notation (prose semantics)
- **Defined:** accounts.tex:105–111
- **Meaning:** [] requested; [x] available since x; [x,y] unavailable since y; [x,y,z] available again since z.
- **Overloading:** h here is a sequence, elsewhere a hash.

### 𝖣 — `\Cexpungeperiod`
- **Kind:** constant
- **Defined:** definitions.tex:262 (= 19 200); pvm_invocations.tex:62 (= 𝖫 + 4800)
- **Meaning:** Expunge period.

### a_i, a_o, a_t — `\sa¬items`, `\sa¬octets`, `\sa¬minbalance`
- **Kind:** function (derived fields)
- **Defined:** accounts.tex:144–159 eq:deposits
- **Type:** ℕ (inferred); a_t ∈ ℕ_B (inferred)
- **Definition:** `a_i ≡ 2·|a_𝐥| + |a_𝐬|`; `a_o ≡ Σ_{(h,z)∈𝒦(a_𝐥)} 81 + z + Σ_{(x,y)∈a_𝐬} 34 + |y| + |x|`; `a_t ≡ max(0, 𝖡_S + 𝖡_I·a_i + 𝖡_L·a_o − a_f)`
- **Depends on:** a_𝐥, a_𝐬, a_f, 𝖡_S, 𝖡_I, 𝖡_L
- **Meaning:** Item count, octet footprint, threshold balance.
- **Overloading:** t many; o vs 𝖮; i index.

### 𝖡_S, 𝖡_I, 𝖡_L — `\Cbasedeposit`, `\Citemdeposit`, `\Cbytedeposit`
- **Kind:** constant (values in definitions.tex)
- **Meaning:** Base, per-item, per-octet deposits.

### χ — `\privileges`; 𝕏 — `\privilegestype`
- **Kind:** state component / record
- **Defined:** accounts.tex:168–179 eq:privilegestype, eq:privilegesspec
- **Type:** 𝕏 ≡ ⟨m ∈ ℕ_S, v ∈ ℕ_S, r ∈ ℕ_S, 𝐚 ∈ ⟦ℕ_S⟧_𝖢, 𝐳 ∈ ⟨ℕ_S → ℕ_G⟩⟩
- **Meaning:** Privileged services.
- **Overloading:** X_* contexts, 𝖷 (sans), H_X.

### χ_m, χ_v, χ_r, χ_𝐚, χ_𝐳 — `\manager`, `\delegator`, `\registrar`, `\assigners`, `\alwaysaccers`
- **Kind:** field
- **Defined:** accounts.tex:165–176
- **Meaning:** Manager (can alter χ, grant gratis); delegator (sets ι); registrar (creates protected-range ids); per-core assigners (alter φ); always-accumulate services with gas.
- **Notes:** "Protected range" not defined here (accumulation/PVM).

### Effective supervisor 𝐝[s]_e — `\effectivesupervisor`
- **Kind:** function
- **Defined:** accounts.tex:187–199 eq:effectivesupervisor
- **Type:** ⟨⟨ℕ_S→𝔸⟩, ℕ_S⟩ → ℕ_S, s ∈ 𝒦(𝐝)
- **Definition:** u if u ∈ 𝒦(𝐝) ∧ 𝐝[u]_r = d, else s; where u = 𝐝[s]_u, d = 𝐝[s]_d
- **Depends on:** 𝐝, a_u, a_d, a_r
- **Meaning:** Supervisor if it is still the same incarnation, else the service itself.
- **Overloading:** subscript e (k_e, epoch e); d (slot) vs 𝐝 (dictionary) in the same formula.

---

## §10 Disputes, Verdicts and Judgments (judgments.tex)

### ψ — `\disputes`
- **Kind:** state component
- **Defined:** judgments.tex:19–22 eq:disputesspec
- **Type:** ⟨ψ_G, ψ_B, ψ_W, ψ_O⟩; component types only in prose ("hashes", "Ed25519 keys") — inferred ⟨{ℍ}, {ℍ}, {ℍ}, {ℍ̄}⟩
- **Meaning:** Judged-good/bad/wonky report hashes, and punished keys.

### ψ_G, ψ_B, ψ_W, ψ_O — `\goodset`, `\badset`, `\wonkyset`, `\offenders`
- **Kind:** state component
- **Defined:** :19; transitions :131–161 eq:goodsetdef, eq:badsetdef, eq:wonkysetdef, eq:offendersdef
- **Definition:** ψ_G' = ψ_G ∪ {r | (r,⊤) ∈ 𝐯}; ψ_B' = ψ_B ∪ {r | (r,⊥) ∈ 𝐯}; ψ_W' = ψ_W ∪ {r | (r,∅) ∈ 𝐯}; ψ_O' = ψ_O ∪ {f | (f,…) ∈ E_C} ∪ {f | (f,…) ∈ E_F}
- **Depends on:** 𝐯, E_C, E_F
- **Meaning:** Persistent dispute outcomes.
- **Notes:** ψ_O' pattern binds the first tuple component (Q-DIS-1).

### E_D — `\xtdisputes`; E_V, E_C, E_F — `\xtverdicts`, `\xtculprits`, `\xtfaults`
- **Kind:** record (extrinsic)
- **Defined:** judgments.tex:28–43 eq:disputesextrinsics
- **Type:** E_D ≡ ⟨E_V, E_C, E_F⟩; E_V ∈ ⟦⟨ℍ, ⌊τ/𝖤⌋ − ℕ_2, ⟦⟨{⊤,⊥}, ℕ, 𝔽̄⟩⟧⟩⟧_{:𝖭_V}; E_C ∈ ⟦⟨ℍ, ℍ̄, 𝔽̄⟩⟧_{:𝖭_O}; E_F ∈ ⟦⟨ℍ, {⊤,⊥}, ℍ̄, 𝔽̄⟩⟧_{:𝖭_O}
- **Meaning:** Verdicts (judgment bundles), culprits (bad guarantors), faults (wrong judges).

### Verdict fields r, a, 𝐣 — `\xv¬reporthash`, `\xv¬epochindex`, `\xv¬judgments`; judgment fields v, i, s — `\xvj¬validity`, `\xvj¬judgeindex`, `\xvj¬signature`
- **Kind:** field
- **Defined:** :31–38 (positional), names :52–55
- **Meaning:** Report hash, epoch of the key set, judgments (vote, validator index, signature).
- **Overloading:** a (χ_𝐚, a_a, g_a credential), i, s, v (χ_v).

### Culprit fields r, f, s; fault fields r, v, f, s — `\xc¬…`, `\xf¬…`
- **Kind:** field
- **Defined:** :40–41 positional, names :64–72
- **Meaning:** Report hash, offender Ed25519 key (`\¬offenderindex`: named "index" but is a key), signature, (fault) vote.
- **Overloading:** f vs a_f gratis, F functions.

### 𝖭_V, 𝖭_O — `\Cmaxextrinsicverdicts`, `\Cmaxextrinsicoffenses`
- **Kind:** constant (= 16, definitions.tex:275–276)

### K — key-set selector
- **Kind:** function
- **Defined:** judgments.tex:47–50
- **Type:** ℕ → ⟦𝕂⟧_𝕍 (inferred)
- **Definition:** κ if a = ⌊τ/𝖤⌋ else λ
- **Meaning:** Validator set judging a verdict.
- **Overloading:** 𝖪, 𝕂.

### Verdict validity predicate (𝐤 local)
- **Kind:** predicate
- **Defined:** :51–58
- **Definition:** |𝐣| = ⌊⅔|𝐤|⌋ + 1 and ∀(v,i,s) ∈ 𝐣: i < |𝐤| ∧ s ∈ 𝔽̄_{𝐤[i]_e}⟨X_v ⌢ r⟩, where 𝐤 = K(a)
- **Meaning:** Each verdict carries exactly a ⅔+1 supermajority of correctly signed judgments.

### X_⊤, X_⊥, X_v — `\Xvalid`, `\Xinvalid`, `\Xvalidif`
- **Kind:** constant
- **Defined:** :59
- **Definition:** `$jam_valid`, `$jam_invalid`; X_v selects by v
- **Meaning:** Judgment signing contexts.

### X_G — `\Xguarantee`
- **Kind:** constant (defined in guaranteeing; definitions.tex:388)
- **Meaning:** `$jam_guarantee`, used for culprit signature check (:67).

### Culprit/fault validity; 𝐤 (local)
- **Kind:** predicate / local
- **Defined:** :63–75
- **Definition:** culprits: r ∈ ψ_B', f ∈ 𝐤, s ∈ 𝔽̄_f⟨X_G ⌢ r⟩; faults: r ∈ ψ_B' ⇔ r ∉ ψ_G' ⇔ v, f ∈ 𝐤, s ∈ 𝔽̄_f⟨X_v ⌢ r⟩; 𝐤 = {i_e | i ∈ λ ∪ κ} ∖ ψ_O
- **Meaning:** Offences must refer to decided reports, be signed by a (not yet punished) validator.
- **Overloading:** 𝐤 here is a set of Ed25519 keys; in :57 it is a key sequence.

### Ordering/uniqueness constraints
- **Kind:** predicate
- **Defined:** :78–88
- **Definition:** E_V ordered-unique by r; E_C, E_F ordered-unique by f; verdict report hashes disjoint from ψ_G ∪ ψ_B ∪ ψ_W; 𝐣 ordered-unique by i.

### 𝐯 — `\verdicts` (local macro, judgments.tex:90)
- **Kind:** local (block-level derived)
- **Defined:** :95–110 eq:verdicts
- **Type:** ⟦⟨ℍ, {⊤,⊥,∅}⟩⟧
- **Definition:** `\sq{\build{\tup{r, V(a, \mathbf{j})}}{\tup{r, a, \mathbf{j}} \orderedin \xtverdicts}}`
- **Meaning:** Outcome per verdict.

### V — verdict outcome
- **Kind:** function (partial)
- **Defined:** :103–109
- **Definition:** ⊤ if t = ⌊⅔|𝐤|⌋+1; ⊥ if t = 0; ∅ if t = ⌊⅓|𝐤|⌋; where t = Σ v over 𝐣, 𝐤 = K(a)
- **Meaning:** Classify by count of positive judgments; other counts are invalid (implicit).
- **Overloading:** H_V, 𝕍.

### Good-verdict fault requirement
- **Kind:** predicate
- **Defined:** :113–117
- **Definition:** `\forall (r, \top) \in \verdicts : \exists (r, \dots) \in \xtfaults`

### ρ† — `\availassignmentspostjudgment`
- **Kind:** intermediate state
- **Defined:** judgments.tex:120–127 eq:removenonpositive
- **Type:** as ρ: ⟦⟨𝐠, t⟩?⟧_𝖢
- **Definition:** ρ†[c] = ∅ when (𝓗((ρ[c]_𝐠)_𝐫), v) ∈ 𝐯 with v ∈ {⊥,∅}; else ρ[c]
- **Depends on:** ρ, 𝐯, 𝓗
- **Meaning:** Drop pending reports that are judged bad or wonky.
- **Overloading:** β_H† (another dagger intermediate).

### H_O (value)
- **Kind:** function (header constraint)
- **Defined:** :165–171
- **Definition:** `\sq{\build{f}{\tup{f,\dots} \orderedin \xtculprits}} \concat \sq{\build{f}{\tup{f,\dots} \orderedin \xtfaults}}`
- **Meaning:** New offender keys, culprits then faults.
