# 07 — Serialization codec, Merklization, Shuffling, Bandersnatch, Erasure coding

Files: `text/serialization.tex` (S), `text/merklization.tex` (M), `text/utilities.tex` (U — contains only the Shuffling appendix), `text/bandersnatch.tex` (BV), `text/erasure_coding.tex` (EC). Line numbers refer to those files at 561d3c5.

Coverage checks performed (details in questions/07):
- Every component of σ (overview.tex:34: α φ β γ ψ η ι κ λ ρ τ χ π ω ξ θ δ) has a state-key row in T(σ): C(1)…C(16) plus C(255,s) and the three per-service dictionary rows. No component missing.
- Record types with an explicit encoding in S: block, extrinsic parts (E_T E_P E_G E_A E_D), header (E, E_U), epoch mark (E_E), ℂ, 𝕐, 𝔻, ℝ, 𝔾 (+E_C), ℙ, 𝕎, 𝕋, 𝕥, 𝕌, work result (O), import reference (I). Record types with no standalone encoding: 𝔸 (service account; only field-wise inside T(σ)), 𝕏 (privileges; only inside C(12)), 𝕊, 𝕃, 𝕆, 𝕂 (blob, identity), 𝕁 (blob, identity). Field-order mismatches between record definitions and encodings: see Q-SER-1, Q-SER-4.

---

## Serialization Codec — Common Terms (S:1–123)

### $\mathcal{E}$ — `\fnencode`, `\encode`
- **Kind:** function (overloaded on argument type)
- **Defined:** S:5 (prose), S:8–121 (cases)
- **Type:** term → 𝔹 (not stated as a single signature; per-case)
- **Definition:** union of the cases below: ∅, blobs, booleans, tuples, multi-arg, naturals, sequences, bitstrings, dictionaries, sets, plus record-specific cases in §Block Serialization.
- **Depends on:** 𝔹, ℕ, ⌢
- **Meaning:** The canonical serializer of the paper.
- **Overloading:** $\mathcal{E}_l$ with numeric subscript = fixed-width LE integer; with letter subscript (U,T,P,G,A,D,E,C,M) = named special codecs; 𝔼 (blackboard) = work-error set.
- **Notes:** Which case applies depends on the *term's declared type*, not the value (footnote S:56 admits this). See Q-SER-7.

### $\mathcal{E}^{-1}$ — `\fndecode`, `\decode`
- **Kind:** function
- **Defined:** S:5 (prose only)
- **Type:** 𝔹 → term (inferred; partial)
- **Definition:** "the inverse of $\mathcal{E}$"; $\mathcal{E}^{-1}_l$ similarly for $\mathcal{E}_l$ (used U:19).
- **Depends on:** $\mathcal{E}$
- **Meaning:** Deserializer.
- **Overloading:** —
- **Notes:** Only well-defined relative to a target type.

### $\mathcal{E}(\emptyset)$ (none)
- **Kind:** operator/notation (case of $\mathcal{E}$)
- **Defined:** S:10
- **Type:** {∅} → 𝔹₀
- **Definition:** `\encode{\none} \equiv \sq{}`
- **Depends on:** ∅
- **Meaning:** None encodes to nothing.
- **Overloading:** —

### $\mathcal{E}(x\in\mathbb{B})$
- **Kind:** operator/notation
- **Defined:** S:15
- **Type:** 𝔹 → 𝔹
- **Definition:** `\encode{x \in \blob} \equiv x`
- **Depends on:** 𝔹
- **Meaning:** Blobs (incl. hashes, keys, signatures) encode as themselves, no length prefix.
- **Overloading:** —

### $\mathcal{E}(\bot),\ \mathcal{E}(\top)$
- **Kind:** operator/notation
- **Defined:** S:20
- **Type:** {⊤,⊥} → 𝔹₁
- **Definition:** `\encode{\bot} \equiv \sq{0},\qquad\encode{\top} \equiv \sq{1}`
- **Depends on:** —
- **Meaning:** Booleans are one octet.
- **Overloading:** —

### $\mathcal{E}(\langle a,b,\dots\rangle)$ / $\mathcal{E}(a,b,\dots)$
- **Kind:** operator/notation
- **Defined:** S:25, S:30
- **Type:** tuples → 𝔹
- **Definition:** `\encode{\tup{a, b, \dots}} \equiv \encode{a} \concat \encode{b} \concat \dots`; multi-argument call ≡ tuple.
- **Depends on:** $\mathcal{E}$, ⌢
- **Meaning:** Tuples concatenate their encoded components.
- **Overloading:** —

### $\mathcal{E}(x\in\mathbb{N}_{2^{64}})$ (general natural)
- **Kind:** function case
- **Defined:** S:35–43
- **Type:** ℕ_{2^64} → 𝔹_{1:9}
- **Definition:** `[0] when x=0; [2^8-2^{8-l} + ⌊x/2^{8l}⌋] ⌢ E_l(x mod 2^{8l}) when ∃l∈ℕ_8: 2^{7l} ≤ x < 2^{7(l+1)}; [2^8-1] ⌢ E_8(x) otherwise when x<2^64`
- **Depends on:** $\mathcal{E}_l$, ℕ_8
- **Meaning:** Variable-length compact natural encoding (prefix octet’s leading 1-bits give extra length l).
- **Overloading:** —
- **Notes:** Partial above 2^64 (domain stated).

### $\mathcal{E}([\mathbf{i}_0,\mathbf{i}_1,\dots])$ (sequence)
- **Kind:** operator/notation
- **Defined:** S:46–48
- **Type:** ⟦T⟧ → 𝔹 for T ⊆ dom 𝓔
- **Definition:** `\encode{[\mathbf{i}_0, \mathbf{i}_1, ...]} \equiv \encode{\mathbf{i}_0} \concat \encode{\mathbf{i}_1} \concat \dots`
- **Depends on:** $\mathcal{E}$
- **Meaning:** Elementwise concatenation, no length prefix (use ↕ for that).
- **Overloading:** —

### $\updownarrow x$ — `\var`
- **Kind:** operator/notation (length discriminator)
- **Defined:** S:57–59
- **Type:** sequence/set/dict → ⟨ℕ, same⟩ (inferred)
- **Definition:** `\var{x} \equiv \tup{\len{x}, x}` thus `\encode{\var{x}} \equiv \encode{\len{x}}\concat\encode{x}`
- **Depends on:** |·|, $\mathcal{E}$
- **Meaning:** Prefix a variable-length term with its length (general natural).
- **Overloading:** —
- **Notes:** Applied to dictionaries, whose encoding already contains a ↕ — double prefix, Q-SER-3.

### ¿x — `\maybe`
- **Kind:** operator/notation (option discriminator)
- **Defined:** S:62–67
- **Type:** S? → {0} ∪ ⟨1, S⟩ (inferred)
- **Definition:** `0 when x=∅; ⟨1, x⟩ otherwise`
- **Depends on:** ∅
- **Meaning:** Encodes optional values with a 0/1 tag.
- **Overloading:** —

### $\mathcal{E}(b\in\mathbb{b})$ (bitstring)
- **Kind:** operator/notation
- **Defined:** S:71–79
- **Type:** 𝕓 → 𝔹
- **Definition:** `[] when b=[]; [Σ_{i<min(8,|b|)} b_i·2^i] ⌢ E(b_{8…}) otherwise`
- **Depends on:** 𝕓, interval subscript
- **Meaning:** Pack bits LSB-first into octets; last octet zero-padded. No length prefix (add ↕ when variable).
- **Overloading:** —
- **Notes:** Bit order opposite to `bits()` (MSB-first, notation.tex:141); Q-MRK-6.

### $\mathcal{E}(d\in\mathbb{D}\langle K\to V\rangle)$ (dictionary)
- **Kind:** operator/notation
- **Defined:** S:84–96
- **Type:** 𝔻⟨K→V⟩ → 𝔹
- **Definition:** `\encode{\var{\sq{\orderby{k}{\build{\tup{\encode{k}, \encode{d\subb{k}}}}{k \in \keys{d}}}}}}`
- **Depends on:** ↕, orderby, keys
- **Meaning:** Length-prefixed sequence of (key, value) pairs ordered by key.
- **Overloading:** —
- **Notes:** Order on K not specified here (Q-SER-6). Used implicitly for ℝ_l (srlookup), β_H p-field, 𝔾 etc.

### $\mathcal{E}(\{a,b,c,\dots\})$ (set)
- **Kind:** operator/notation
- **Defined:** S:99–102
- **Type:** ℘(T) → 𝔹
- **Definition:** `\encode{a} \concat \encode{b} \concat \encode{c} \concat \dots \where a < b < c < \dots`
- **Depends on:** <
- **Meaning:** Sorted concatenation, no length prefix.
- **Overloading:** —

### $\mathcal{E}_l$ — `\fnencode[l]`
- **Kind:** function
- **Defined:** S:107–121
- **Type:** ℕ_{2^{8l}} → 𝔹_l (l∈ℕ); extended to tuples/sequences elementwise (S:118–120)
- **Definition:** `[] when l=0; [x mod 256] ⌢ E_{l-1}(⌊x/256⌋) otherwise`
- **Depends on:** —
- **Meaning:** Fixed-width little-endian integer.
- **Overloading:** letter subscripts are different functions (E_U, E_T …).

### $\mathcal{E}_l(a,b,\dots)$ / tuples / sequences
- **Kind:** operator/notation
- **Defined:** S:116–121
- **Type:** as above
- **Definition:** `\encode[l]{\tup{a, b, \dots}} \equiv \encode[l]{a} \concat \encode[l]{b} \concat \dots` etc.
- **Depends on:** $\mathcal{E}_l$
- **Meaning:** Fixed-width encoding distributes over tuples and sequences.
- **Overloading:** —

## Block Serialization (S:125–328)

### $\mathcal{E}(\mathbf{B})$
- **Kind:** function case
- **Defined:** S:133–140
- **Type:** 𝔹lock → 𝔹 (inferred)
- **Definition:** `\encode{\header, \encodetickets{\xttickets}, \encodepreimages{\xtpreimages}, \encodeguarantees{\xtguarantees}, \encodeassurances{\xtassurances}, \encodedisputes{\xtdisputes}}`
- **Depends on:** H, E_T, E_P, E_G, E_A, E_D
- **Meaning:** Block = header then the five extrinsic parts in eq:extrinsic order.
- **Overloading:** —
- **Notes:** Prose claims "regular order as implied in eq:block, eq:extrinsic, eq:header" — false for the header (Q-SER-1).

### $\mathcal{E}_T$ — `\encodetickets`
- **Kind:** function
- **Defined:** S:142–147
- **Type:** E_T-extrinsic → 𝔹 (inferred)
- **Definition:** `↕[⟨E_1(e), p⟩ | ⟨e,p⟩ <- E_T]`
- **Depends on:** E_T (safrole.tex:305), 𝓔_1
- **Meaning:** Tickets extrinsic: count, then (1-octet entry index, 784-octet ring proof).
- **Overloading:** subscript T vs T(σ), trace T, transpose ^T.

### $\mathcal{E}_P$ — `\encodepreimages`
- **Kind:** function
- **Defined:** S:149–154
- **Type:** E_P → 𝔹
- **Definition:** `↕[⟨E_4(s), ↕d⟩ | ⟨s,d⟩ <- E_P]`
- **Depends on:** E_P (accumulation.tex:472)
- **Meaning:** Preimage extrinsic: service id (4 octets), length-prefixed data.
- **Overloading:** —

### $\mathcal{E}_G$ — `\encodeguarantees`
- **Kind:** function
- **Defined:** S:156
- **Type:** E_G → 𝔹
- **Definition:** `\encode{\var{\xtguarantees}}`
- **Depends on:** 𝓔(𝔾)
- **Meaning:** Count then each guarantee.
- **Overloading:** —

### $\mathcal{E}_A$ — `\encodeassurances`
- **Kind:** function
- **Defined:** S:158–163
- **Type:** E_A → 𝔹
- **Definition:** `↕[⟨f, E_2(v), s⟩ | ⟨f, v, s⟩ <- E_A]`
- **Depends on:** E_A (reporting_assurance.tex:151): availabilities 𝕓_C, assurer, Ed25519 sig
- **Meaning:** Assurances: fixed-length bitfield, 2-octet validator index, signature.
- **Overloading:** —
- **Notes:** Field order/count matches eq:xtassurances.

### $\mathcal{E}_D$ — `\encodedisputes`
- **Kind:** function
- **Defined:** S:165–179
- **Type:** E_D = ⟨v,c,f⟩ → 𝔹
- **Definition:** `↕[⟨r, E_4(a), ↕[⟨v, E_2(i), s⟩ | ⟨v,i,s⟩ <- j]⟩ | ⟨r,a,j⟩ <- v], ↕c, ↕f`
- **Depends on:** E_V, E_C, E_F (judgments.tex:30–41)
- **Meaning:** Verdicts (report hash, epoch, judgments), culprits, faults.
- **Overloading:** **v** = verdicts here; v = validity bit inside; v = validator count elsewhere.
- **Notes:** Matches judgments.tex tuple order.

### $\mathcal{E}(\mathbf{H})$
- **Kind:** function case
- **Defined:** S:181–184
- **Type:** header → 𝔹
- **Definition:** `\encode{\encodeunsignedheader{\header}, \H_\¬sealsig}`
- **Depends on:** E_U, H_S
- **Meaning:** Signed header = unsigned header ⌢ seal.
- **Overloading:** —

### $\mathcal{E}_U$ — `\encodeunsignedheader`, `\fnencodeunsignedheader`
- **Kind:** function
- **Defined:** S:186–196
- **Type:** header → 𝔹
- **Definition:** `E(H_P, H_R, H_X, E_4(H_T), E_E(H_E), ¿H_W, E_2(H_I), H_V, ↕H_O)`
- **Depends on:** header fields (header.tex:4, 65–74), E_E, ¿, ↕
- **Meaning:** Header without the seal; the message signed by the seal.
- **Overloading:** —
- **Notes:** Order differs from eq:header (H_O moved after H_I,H_V). Q-SER-1.

### $\mathcal{E}_E$ — `\encodeepochmark`
- **Kind:** function
- **Defined:** S:198–200
- **Type:** ?⟨ℍ,ℍ,⟦⟨ℍ̃,ℍ_E⟩⟧⟩ → 𝔹
- **Definition:** `E_E(∅)=E(0);  E_E(⟨η_0, η_1, k⟩) = E(1, η_0, η_1, ↕k)`
- **Depends on:** η_0, η_1 (as pattern names), ↕
- **Meaning:** Optional epoch marker.
- **Overloading:** η_0, η_1 used as *bound pattern variables* although they are state glyphs (`\entropyaccumulator`). Presentation hazard.
- **Notes:** Equivalent to ¿ but spelled out.

### $\mathcal{E}(x\in\mathbb{C})$ (work context)
- **Kind:** function case
- **Defined:** S:202–211
- **Type:** ℂ → 𝔹
- **Definition:** `E(a, E_4(t), s, b, l, E_4(lt), ls, ↕p)` (anchor, anchor slot, anchor post-state, anchor acc-out log, lookup anchor, lookup slot, lookup post-state, prerequisites)
- **Depends on:** ℂ (reporting_assurance.tex:60)
- **Meaning:** Refinement context.
- **Overloading:** ℂ glyph vs C state-key fn, C constancy fn, 𝒞 erasure code.
- **Notes:** Order matches record; prerequisites is a set → set encoding (sorted) with ↕.

### $\mathcal{E}(x\in\mathbb{Y})$ (availability spec)
- **Kind:** function case
- **Defined:** S:213–220
- **Type:** 𝕐 → 𝔹
- **Definition:** `E(p, E_4(l), u, E_2(n), e, E_2(segcount))`
- **Depends on:** 𝕐 (reporting_assurance.tex:76)
- **Meaning:** Package hash, bundle length, erasure root, shard count, segment root, segment count.
- **Overloading:** —
- **Notes:** Matches record order. E_2 on segcount ∈ ℕ (record type unbounded) – Q-SER-5.

### $\mathcal{E}(x\in\mathbb{D})$ (work digest)
- **Kind:** function case
- **Defined:** S:222–235
- **Type:** 𝔻 → 𝔹
- **Definition:** `E(E_4(s), c, y, E_8(g), O(l), u, i, x, z, e)` (last five general naturals)
- **Depends on:** 𝔻 (reporting_assurance.tex:94), O
- **Meaning:** Work digest.
- **Overloading:** 𝔻 vs dictionary notation 𝔻⟨K→V⟩ (different typesetting via `\dictionary`?) — check app.
- **Notes:** Matches record order (10 fields).

### $\mathcal{E}(x\in\mathbb{R})$ (work report)
- **Kind:** function case
- **Defined:** S:237–246
- **Type:** ℝ → 𝔹
- **Definition:** `E(s, c, c_core, a, g, ↕t, ↕l, ↕d)`
- **Depends on:** ℝ (reporting_assurance.tex:35)
- **Meaning:** Work report.
- **Overloading:** —
- **Notes:** Order matches. core and authgasused use general natural. ↕ on dictionary l → double prefix, Q-SER-3.

### $\mathcal{E}(x\in\mathbb{G})$ (guarantee)
- **Kind:** function case
- **Defined:** S:248–252
- **Type:** 𝔾 → 𝔹
- **Definition:** `E(r, E_4(t), E_C(a))`
- **Depends on:** 𝔾 (reporting_assurance.tex:267), E_C
- **Meaning:** Guarantee.
- **Overloading:** —

### $\mathcal{E}_C$ — `\encodecredentials`
- **Kind:** function
- **Defined:** S:254–256
- **Type:** ⟦⟨ℕ, 𝕍_E⟩⟧_{2:3} → 𝔹
- **Definition:** `\encode{\var{\sq{\build{\tup{\encode[2]{v}, s}}{\tup{v, s} \orderedin \g¬credential}}}}`
- **Depends on:** g_a
- **Meaning:** Credentials: count, then (2-octet validator index, signature).
- **Overloading:** E_C vs \Ccorecount C; also the argument is written as the field glyph itself (`\g¬credential`) as a bound variable.

### $\mathcal{E}(x\in\mathbb{P})$ (work package)
- **Kind:** function case
- **Defined:** S:258–265
- **Type:** ℙ → 𝔹
- **Definition:** `E(E_4(h), u, c, ↕j, ↕f, ↕w)` (auth code host, auth code hash, context, token, config, items)
- **Depends on:** ℙ (work_packages_and_reports.tex:64)
- **Meaning:** Work package.
- **Overloading:** —
- **Notes:** Record order is (j,h,u,f,c,w) — encoding reorders. Q-SER-4.

### $\mathcal{E}(x\in\mathbb{W})$ (work item)
- **Kind:** function case
- **Defined:** S:267–280
- **Type:** 𝕎 → 𝔹
- **Definition:** `E(E_4(s), c, E_8(g), E_8(a), E_2(e), ↕y, ↕I^#(i), ↕[⟨h, E_4(i)⟩ | ⟨h,i⟩ <- x])`
- **Depends on:** 𝕎 (work_packages_and_reports.tex:76), I
- **Meaning:** Work item.
- **Overloading:** —
- **Notes:** Record order (s,c,y,g,a,e,i,x) — payload moved. E_2 on export count ∈ ℕ. Q-SER-4/5.

### $\mathcal{E}(x\in\mathbb{T})$ (Safrole ticket)
- **Kind:** function case
- **Defined:** S:282–285
- **Type:** 𝕋 → 𝔹
- **Definition:** `E(y, E_1(e))`
- **Depends on:** 𝕋 (safrole.tex:75)
- **Meaning:** Ticket id + attempt index.
- **Overloading:** 𝕋 vs T functions.

### $\mathcal{E}(x\in\mathbb{t})$ (deferred transfer)
- **Kind:** function case
- **Defined:** S:287–295
- **Type:** 𝕥 → 𝔹
- **Definition:** `E(1, E_4(s), E_4(d), b, E_8(a), m, E_8(g))`
- **Depends on:** 𝕥 (accumulation.tex:120)
- **Meaning:** Transfer, tagged 1 (so 𝕌 ∪ 𝕥 is discriminated).
- **Overloading:** —
- **Notes:** Order matches (6 fields + tag). Boolean destsupervisor as 1 octet.

### $\mathcal{E}(x\in\mathbb{U})$ (operand tuple)
- **Kind:** function case
- **Defined:** S:297–306
- **Type:** 𝕌 → 𝔹
- **Definition:** `E(0, p, e, a, y, g, O(l), ↕t)`
- **Depends on:** 𝕌 (accumulation.tex:108), O
- **Meaning:** Accumulation operand, tagged 0.
- **Overloading:** —
- **Notes:** Record order ends (…, t, l); encoding (…, l, t). gas limit general natural (vs E_8 in 𝔻). Q-SER-4.

### $O$ — `\encoderesult` (local macro S:129)
- **Kind:** function
- **Defined:** S:308–318
- **Type:** 𝔼 ∪ 𝔹 → 𝔹 (inferred)
- **Definition:** `⟨0, ↕o⟩ if o∈𝔹; 1 if ∞; 2 if ☇; 3 if ⊚; 4 if ⊖; 5 if BAD; 6 if BIG`
- **Depends on:** 𝔼 (reporting_assurance.tex:116)
- **Meaning:** Work result encoding.
- **Overloading:** O vs 𝒪 (ring commitment), 𝕆 (accumulation output set).
- **Notes:** "Name ours" candidate: no macro name typeset beyond O.

### $I$, $I^\#$ — `\encodeimportref`, `\encodeimportrefs` (local macros S:130–131)
- **Kind:** function
- **Defined:** S:319–325
- **Type:** ⟨ℍ ∪ ℍ^⊞, ℕ_{2^15}⟩ → 𝔹 (stated); I^# is its map over a sequence (implicit, notation ^#)
- **Definition:** `⟨h, E_2(i)⟩ if h∈ℍ; ⟨r, E_2(i+2^15)⟩ if h = r^⊞`
- **Depends on:** ℍ^⊞ (work_packages_and_reports.tex:83)
- **Meaning:** Import reference with the top bit of the index flagging a work-package-hash vs segment-root reference.
- **Overloading:** I = EC index set (EC:137); 𝕀 elsewhere? (check)
- **Notes:** Domain ℕ_{2^15} narrower than 𝕎's ℕ — Q-SER-5.

## State Merklization — Serialization (M:1–127)

### $C$ (state-key constructor)
- **Kind:** function
- **Defined:** M:11–17
- **Type:** ℕ_{2^8} ∪ ⟨ℕ_{2^8}, ℕ_S⟩ ∪ ⟨ℕ_S, 𝔹⟩ → 𝔹_31
- **Definition:** `i ↦ [i,0,0,…];  ⟨i,s⟩ ↦ [i,n0,0,n1,0,n2,0,n3,0,0,…] where n=E_4(s);  ⟨s,h⟩ ↦ [n0,a0,n1,a1,n2,a2,n3,a3,a4,…,a26] where n=E_4(s), a=𝓗(h)`
- **Depends on:** 𝓔_4, 𝓗 (Blake2b)
- **Meaning:** Builds 31-octet trie keys for state components, service headers and service-dictionary entries.
- **Overloading:** C = constancy preprocessor (M:263); 𝒞 erasure code; ℂ work context; constants C_*.
- **Notes:** Arms disambiguated by arg type; ⟨i,s⟩ vs ⟨s,h⟩ both pairs of naturals/blobs — distinguished only since h∈𝔹 (Q-MRK-3).

### $T$ (state serialization)
- **Kind:** function
- **Defined:** M:20–123
- **Type:** σ → 𝔻⟨𝔹_31 → 𝔹⟩ (inferred)
- **Definition:** dictionary with rows C(1)…C(16), C(255,s), and three per-service rows; full text M:21–122.
- **Depends on:** all σ components, C, 𝓔, 𝓔_M, ↕, ¿
- **Meaning:** Flattens state into key→value map for the trie.
- **Overloading:** T = Merkle trace (M:197); ^T transpose (EC:34); 𝕋 tickets.

### T row C(1) — α
- **Kind:** operator/notation (state key row)
- **Defined:** M:22
- **Type:** —
- **Definition:** `C(1) \mapsto \encode{\sq{\build{\var{x}}{x \orderedin \authpool}}}`
- **Depends on:** α
- **Meaning:** Auth pools: per core, length-prefixed hash list.
- **Overloading:** α also used as GF(2^16) generator in EC (Q-EC-1).

### T row C(2) — φ
- **Kind:** operator/notation
- **Defined:** M:23
- **Definition:** `C(2) \mapsto \encode{\authqueue}` (fixed-size, no prefixes)
- **Depends on:** φ
- **Meaning:** Auth queue.
- **Overloading:** —
- **Type:** —

### T row C(3) — β
- **Kind:** operator/notation
- **Defined:** M:24–31
- **Type:** —
- **Definition:** `E(↕[⟨h, b, s, E_4(t), ↕p⟩ | ⟨h,b,s,t,p⟩ <- β_H], E_M(β_B))`
- **Depends on:** β_H (recent_history.tex:8), β_B, E_M
- **Meaning:** Recent block history and accumulation-output belt.
- **Overloading:** —
- **Notes:** Record order (h,s,b,t,p): s and b swapped (Q-SER-4). ↕p on a dictionary (Q-SER-3).

### T row C(4) — γ
- **Kind:** operator/notation
- **Defined:** M:32–41
- **Type:** —
- **Definition:** `E(↕γ_P, γ_Z, {0 if γ_S∈⟦𝕋⟧_E; 1 if γ_S∈⟦ℍ̃⟧_E}, γ_S, ↕γ_A)`
- **Depends on:** γ_P, γ_Z, γ_S, γ_A, 𝕋, ℍ̃, C_E (Cepochlen)
- **Meaning:** Safrole state with a tag for the sealer-sequence variant.
- **Overloading:** —

### T row C(5) — ψ
- **Kind:** operator/notation
- **Defined:** M:42–47
- **Definition:** `E(↕sorted ψ_G, ↕sorted ψ_B, ↕sorted ψ_W, ↕sorted ψ_O)`
- **Depends on:** ψ_G, ψ_B, ψ_W, ψ_O
- **Meaning:** Judgement sets.
- **Type:** —
- **Overloading:** —

### T rows C(6)–C(9) — η, ι, κ, λ
- **Kind:** operator/notation
- **Defined:** M:48–51
- **Type:** —
- **Definition:** `C(6)↦E(η); C(7)↦E(↕ι); C(8)↦E(↕κ); C(9)↦E(↕λ)`
- **Depends on:** η, ι, κ, λ
- **Meaning:** Entropy and the three validator-key sets (variable count since |·|∈𝕍).
- **Overloading:** —

### T row C(10) — ρ
- **Kind:** operator/notation
- **Defined:** M:52–58
- **Definition:** `E([¿⟨g, E_4(t)⟩ | ⟨g,t⟩ <- ρ])`
- **Depends on:** ρ (reporting_assurance.tex:18), 𝔾
- **Meaning:** Per-core pending assignment (guarantee + timestamp) or none.
- **Type:** —
- **Overloading:** —
- **Notes:** Pattern ⟨g,t⟩ <- ρ binds an optional; for ∅ elements the pattern fails — Q-MRK-4.

### T row C(11) — τ
- **Kind:** operator/notation
- **Defined:** M:59
- **Definition:** `C(11) \mapsto \encode[4]{\thetime}`
- **Depends on:** τ
- **Meaning:** Current slot.
- **Type:** —
- **Overloading:** —

### T row C(12) — χ
- **Kind:** operator/notation
- **Defined:** M:60–67
- **Definition:** `E_4(χ_M, χ_A, χ_V, χ_R) ⌢ E(↕[⟨E_4(s), E_8(χ_Z[s])⟩ ordered by s])`
- **Depends on:** χ fields (macros `\manager`,`\assigners`,`\delegator`,`\registrar`,`\alwaysaccers`)
- **Meaning:** Privileges; always-accumulate dictionary with fixed-width entries (not the generic dictionary codec).
- **Type:** —
- **Overloading:** —

### T row C(13) — π
- **Kind:** operator/notation
- **Defined:** M:68–77
- **Definition:** `E(↕π_V, ↕π_L, π_C, ↕[⟨E_4(s), E(π_S[s])⟩ ordered by s])`
- **Depends on:** π_V, π_L, π_C, π_S (statistics.tex:10–98)
- **Meaning:** Activity statistics.
- **Type:** —
- **Overloading:** —

### T row C(14) — ω
- **Kind:** operator/notation
- **Defined:** M:78–88
- **Definition:** `E([↕[⟨r, ↕d⟩ | ⟨r,d⟩ <- i] | i <- ω])`
- **Depends on:** ω, ℝ
- **Meaning:** Ready queue per epoch slot: (report, dependency set).
- **Type:** —
- **Overloading:** —

### T row C(15) — ξ
- **Kind:** operator/notation
- **Defined:** M:89–91
- **Definition:** `E([↕i | i <- ξ])`
- **Depends on:** ξ
- **Meaning:** Accumulated package hashes per epoch slot (sets, sorted).
- **Type:** —
- **Overloading:** —

### T row C(16) — θ
- **Kind:** operator/notation
- **Defined:** M:92–94
- **Definition:** `E(↕[⟨E_4(s), E(h)⟩ | ⟨s,h⟩ <- θ])`
- **Depends on:** θ
- **Meaning:** Last accumulation outputs.
- **Type:** —
- **Overloading:** θ vs nothing else in slice.

### T row C(255,s) — service account header
- **Kind:** operator/notation
- **Defined:** M:95–113
- **Type:** —
- **Definition:** `E(0, c, E_4(p, p_t), E_8(b, p_b, g, m, o, f)) ⌢ E_4(i, r, a, p)` (field glyphs per `\sa¬…` macros: codehash, supervisor, supervisorcreated, balance, supervisorbalance, minaccgas, minmemogas, octets, gratis, items, created, lastacc, parent)
- **Depends on:** 𝔸 (accounts.tex:13), a_o, a_i (accounts.tex:145–147)
- **Meaning:** Fixed-size service account header.
- **Overloading:** —
- **Notes:** Leading 0 unexplained (Q-MRK-2). Includes derived a_o, a_i; omits storage/preimages/requests (separate rows).

### T row C(s, E_4(2^32−1) ⌢ k) — storage
- **Kind:** operator/notation
- **Defined:** M:114–115
- **Definition:** `C(s, \encode[4]{2^{32}-1} \concat \mathbf{k}) \mapsto \mathbf{v}`
- **Depends on:** a_s
- **Meaning:** Service storage entries.
- **Type:** —
- **Overloading:** —

### T row C(s, E_4(2^32−2) ⌢ h) — preimages
- **Kind:** operator/notation
- **Defined:** M:116–117
- **Definition:** `C(s, \encode[4]{2^{32}-2} \concat h) \mapsto \mathbf{p}`
- **Depends on:** a_p
- **Meaning:** Preimage blobs.
- **Type:** —
- **Overloading:** —

### T row C(s, E_4(l) ⌢ h) — requests
- **Kind:** operator/notation
- **Defined:** M:118–121
- **Definition:** `↦ E(↕[E_4(x) | x <- t])`
- **Depends on:** a_l, ℕ_P (= ℕ_{2^32−2}, definitions.tex:14)
- **Meaning:** Preimage request timeslot lists. ℕ_P excludes the two marker lengths, so no key clash with the two rows above.
- **Type:** —
- **Overloading:** —

## State Merklization — Merklization (M:129–173)

### $\mathcal{M}_\sigma$ — `\fnmerklizestate`, `\merklizestate`
- **Kind:** function
- **Defined:** M:163
- **Type:** σ → ℍ (inferred)
- **Definition:** `\merklizestate{\thestate} \equiv M(\set{\build{\kv{\text{bits}(k)}{\tup{k, v}}}{\kv{k}{v} \in T(\thestate) }})`
- **Depends on:** M, T, bits
- **Meaning:** State root.
- **Overloading:** 𝓜, 𝓜_B, 𝓜_R, M (all distinct functions).

### $\mathbb{H}_0$ — `\zerohash`
- **Kind:** constant
- **Defined:** preamble (`\hash[0]`); used M:134, 165, 186, 269, 319
- **Type:** ℍ
- **Definition:** 32 zero octets (inferred from use; definitions/notation elsewhere)
- **Depends on:** —
- **Meaning:** Identity of the empty (sub-)trie / padding leaf.
- **Overloading:** ℍ_0 looks like "ℍ with subscript 0" = set of hashes of length 0 under `\hash[x]` convention. Hazard.

### $B$ (branch node encoding)
- **Kind:** function
- **Defined:** M:148–151
- **Type:** ⟨ℍ, ℍ⟩ → 𝕓_512
- **Definition:** `\tup{l, r} \mapsto \sq{0} \concat \text{bits}(l)\interval{1}{} \concat \text{bits}(r)`
- **Depends on:** bits
- **Meaning:** Branch node: 0 flag, left id minus its first bit, right id.
- **Overloading:** 𝔹 blobs; B also β_B subscript; ψ_B.

### $L$ (leaf node encoding)
- **Kind:** function
- **Defined:** M:152–158
- **Type:** ⟨𝔹_31, 𝔹⟩ → 𝕓_512
- **Definition:** `[1,0] ⌢ bits(E_1(|v|))_{2…} ⌢ bits(k) ⌢ bits(v) ⌢ [0,0,…] when |v|≤32; [1,1,0,0,0,0,0,0] ⌢ bits(k) ⌢ bits(𝓗(v)) otherwise`
- **Depends on:** bits, 𝓔_1, 𝓗
- **Meaning:** Embedded-value leaf (≤32 octets) vs hashed-value leaf.
- **Overloading:** L(·) result-size function in reporting_assurance.tex:146; 𝓛_x page function; 𝕃 implications.
- **Notes:** Relies on bits() being MSB-first so _{2…} keeps the low 6 bits.

### $M$ (trie Merklization)
- **Kind:** function
- **Defined:** M:164–173
- **Type:** 𝔻⟨𝕓 → ⟨𝔹_31, 𝔹⟩⟩ → ℍ
- **Definition:** `ℍ_0 if |d|=0; 𝓗(bits⁻¹(L(k,v))) if V(d)={⟨k,v⟩}; 𝓗(bits⁻¹(B(M(l),M(r)))) otherwise, where l/r = entries with first bit 0/1, key prefix dropped`
- **Depends on:** L, B, bits⁻¹, 𝓗
- **Meaning:** Binary Patricia trie root.
- **Overloading:** see 𝓜_σ.

### $l, r$ (where-locals of M)
- **Kind:** local
- **Defined:** M:168–171
- **Type:** 𝔻⟨𝕓 → ⟨𝔹_31,𝔹⟩⟩
- **Definition:** `∀b,p: (b↦p)∈d ⇔ (b_{1…}↦p) ∈ (l if b_0=0; r if b_0=1)`
- **Depends on:** d
- **Meaning:** Left/right sub-dictionaries.
- **Overloading:** l, r reused as B's args.

### bits, bits⁻¹
- **Kind:** function
- **Defined:** notation.tex:141 (bits); bits⁻¹ used M:166 without definition
- **Type:** 𝔹 → 𝕓; inverse 𝕓_{8n} → 𝔹_n (partial, inferred)
- **Definition:** MSB-first bit expansion.
- **Depends on:** —
- **Meaning:** Octets ↔ bits.
- **Overloading:** —
- **Notes:** Opposite bit order to 𝓔(𝕓). Q-MRK-6.

## General Merklization — Binary Merkle Trees (M:175–216)

### $N$ (node function)
- **Kind:** function
- **Defined:** M:183–191, eq:merklenode
- **Type:** ⟨⟦𝔹_n⟧, 𝔹→ℍ⟩ → 𝔹_n ∪ ℍ
- **Definition:** `ℍ_0 if |v|=0; v_0 if |v|=1; H($node ⌢ N(v_{…⌈|v|/2⌉},H) ⌢ N(v_{⌈|v|/2⌉…},H)) otherwise`
- **Depends on:** $node token, H
- **Meaning:** Left-biased balanced Merkle node.
- **Overloading:** ℕ naturals (different glyph style); N used as generic size.

### $\$node$, $\$leaf$, $\$peak$ — `\token{...}`
- **Kind:** constant
- **Defined:** M:188, M:253/268, M:321
- **Type:** 𝔹 (ASCII)
- **Definition:** ASCII strings "node", "leaf", "peak" (encoding of `\token` per notation; inferred)
- **Depends on:** —
- **Meaning:** Domain-separation prefixes.
- **Overloading:** —

### $H$ (hash-function parameter)
- **Kind:** local
- **Defined:** M:184 etc.; default Blake2b (M:235, M:259)
- **Type:** 𝔹 → ℍ
- **Definition:** parameter; default 𝓗
- **Depends on:** —
- **Meaning:** Pluggable hash.
- **Overloading:** 𝓗 Blake2b; **H** header; ℍ hashes.

### $T$ (trace)
- **Kind:** function
- **Defined:** M:197–216
- **Type:** ⟨⟦𝔹_n⟧, ℕ_{|v|}, 𝔹→ℍ⟩ → ⟦𝔹_n ∪ ℍ⟧
- **Definition:** `[N(P^⊥(v,i),H)] ⌢ T(P^⊤(v,i), i − P_I(v,i), H) when |v|>1; [] otherwise`
- **Depends on:** N, P^s, P_I
- **Meaning:** Sibling path from root to leaf i.
- **Overloading:** T(σ), ^T, 𝕋.

### $P^s$, $P_I$ (trace where-locals)
- **Kind:** local
- **Defined:** M:204–211
- **Type:** ⟨⟦𝔹_n⟧, ℕ⟩ → ⟦𝔹_n⟧; P_I → ℕ (inferred)
- **Definition:** `P^s = v_{…⌈|v|/2⌉} when (i < ⌈|v|/2⌉) = s, else v_{⌈|v|/2⌉…}`; `P_I = 0 if i < ⌈|v|/2⌉ else ⌈|v|/2⌉`
- **Depends on:** —
- **Meaning:** Half containing (s=⊤) / not containing (s=⊥) i; offset of that half.
- **Overloading:** P = MMR helper (M:291), P = parent header fn (header.tex:12), ℙ.

### $\mathcal{M}_B$ — `\fnmerklizewb`
- **Kind:** function
- **Defined:** M:221–231, eq:simplemerkleroot
- **Type:** ⟨⟦𝔹⟧, 𝔹→ℍ⟩ → ℍ
- **Definition:** `H(v_0) when |v|=1; N(v,H) otherwise`
- **Depends on:** N
- **Meaning:** Well-balanced Merkle root over raw items.
- **Overloading:** see 𝓜_σ.
- **Notes:** Type mismatch with N (Q-MRK-1).

### $\mathcal{M}$ — `\fnmerklizecd`
- **Kind:** function
- **Defined:** M:241–244, eq:constantdepthmerkleroot
- **Type:** ⟨⟦𝔹⟧, 𝔹→ℍ⟩ → ℍ
- **Definition:** `\tup{\mathbf{v}, H} \mapsto N(C(\mathbf{v}, H), H)`
- **Depends on:** N, C (constancy)
- **Meaning:** Constant-depth Merkle root (power-of-two padded, leaf-hashed).
- **Overloading:** 𝓜_σ, 𝓜_B, 𝓜_R, M.

### $\mathcal{J}_x$ — `\fnmerklejustsubpath`
- **Kind:** function
- **Defined:** M:246–249, eq:constantdepthsubtreemerklejust
- **Type:** ⟨⟦𝔹⟧, ℕ_{|v|}, 𝔹→ℍ⟩ → ⟦ℍ⟧
- **Definition:** `T(C(\mathbf{v}, H), 2^xi, H)_{\dots\max(0, \ceil{\log_2(\max(1, \len{\mathbf{v}})) - x})}`
- **Depends on:** T, C
- **Meaning:** Justification path to page i of size 2^x.
- **Overloading:** 𝒥 elsewhere? (none found in slice)
- **Notes:** Index domain Q-MRK-5.

### $\mathcal{L}_x$ — `\fnmerklesubtreepage`
- **Kind:** function
- **Defined:** M:251–254
- **Type:** ⟨⟦𝔹⟧, ℕ_{|v|}, 𝔹→ℍ⟩ → ⟦ℍ⟧
- **Definition:** `[H($leaf ⌢ l) | l <- v_{2^x i … min(2^x i + 2^x, |v|)}]`
- **Depends on:** $leaf
- **Meaning:** Leaf hashes of page i.
- **Overloading:** L leaf encoding; L(·) result size; 𝕃.

### $C$ (constancy preprocessor)
- **Kind:** function
- **Defined:** M:263–273
- **Type:** ⟨⟦𝔹⟧, 𝔹→ℍ⟩ → ⟦ℍ⟧
- **Definition:** `v' where |v'| = 2^{⌈log2(max(1,|v|))⌉}, v'_i = H($leaf ⌢ v_i) if i<|v| else ℍ_0`
- **Depends on:** $leaf, ℍ_0
- **Meaning:** Hash leaves and pad to power of two.
- **Overloading:** state-key C (same file!), 𝒞, ℂ.

## Merkle Mountain Ranges and Belts (M:275–325)

### MMR value set $\llbracket\mathbb{H}?\rrbracket$
- **Kind:** set (notational convention)
- **Defined:** M:279
- **Type:** ⟦ℍ?⟧
- **Definition:** sequence of optional peaks; peak i roots a tree of 2^i items.
- **Depends on:** ℍ
- **Meaning:** MMR/MMB state.
- **Overloading:** —

### $\mathcal{A}$ — `\fnmmrappend`
- **Kind:** function
- **Defined:** M:284–304, eq:mmrappend
- **Type:** ⟨⟦ℍ?⟧, ℍ, 𝔹→ℍ⟩ → ⟦ℍ?⟧
- **Definition:** `\tup{\mathbf{r}, l, H} \mapsto P(\mathbf{r}, l, 0, H)`
- **Depends on:** P, R
- **Meaning:** Append a leaf, carrying merges upward.
- **Overloading:** 𝔸 service account; 𝒜 elsewhere? (check other slices)

### $P$ (MMR append helper)
- **Kind:** local
- **Defined:** M:291–298
- **Type:** ⟨⟦ℍ?⟧, ℍ, ℕ, 𝔹→ℍ⟩ → ⟦ℍ?⟧
- **Definition:** `r ⌢ [l] when n ≥ |r|; R(r,n,l) when n<|r| ∧ r_n=∅; P(R(r,n,∅), H(r_n ⌢ l), n+1, H) otherwise`
- **Depends on:** R
- **Meaning:** Binary-carry insertion.
- **Overloading:** P^s trace local; P parent fn; ℙ.
- **Notes:** Merges with plain H(r_n ⌢ l), no prefix (contrast $node).

### $R$ (sequence replace)
- **Kind:** local
- **Defined:** M:299–302
- **Type:** ⟨⟦T⟧, ℕ, T⟩ → ⟦T⟧
- **Definition:** `\mathbf{s}' \where \mathbf{s}' = \mathbf{s} \exc \mathbf{s}'\sub{i} = v`
- **Depends on:** —
- **Meaning:** Functional update at index i.
- **Overloading:** 𝓡 erasure recovery; ℝ work reports.

### $\mathcal{E}_M$ — `\fnmmrencode`, `\mmrencode`
- **Kind:** function
- **Defined:** M:308–312
- **Type:** ⟦ℍ?⟧ → 𝔹
- **Definition:** `\mathbf{b} \mapsto \encode{\var{\sq{\build{\maybe{x}}{x \orderedin \mathbf{b}}}}}`
- **Depends on:** ↕, ¿
- **Meaning:** MMR serialization.
- **Overloading:** —

### $\mathcal{M}_R$ — `\fnmmrsuperpeak`, `\mmrsuperpeak`
- **Kind:** function
- **Defined:** M:316–325
- **Type:** ⟦ℍ?⟧ → ℍ
- **Definition:** `ℍ_0 if |h|=0; h_0 if |h|=1; 𝓗_K($peak ⌢ 𝓜_R(h_{…|h|−1}) ⌢ h_{|h|−1}) otherwise, where h = [h | h <- b, h ≠ ∅]`
- **Depends on:** 𝓗_K (Keccak-256), $peak
- **Meaning:** Single commitment to an MMR (left fold of non-empty peaks).
- **Overloading:** 𝓜 family.

### $\mathbf{h}$ (super-peak local)
- **Kind:** local
- **Defined:** M:322
- **Type:** ⟦ℍ⟧
- **Definition:** non-empty peaks of b in order
- **Depends on:** b
- **Meaning:** —
- **Overloading:** —

## Shuffling (U:1–30)

### $\mathcal{F}$ (sequence-of-naturals form) — `\fnfyshuffle`, `\fyshuffle`
- **Kind:** function
- **Defined:** U:4–12, eq:suffle
- **Type:** ∀T, l: ⟨⟦T⟧_l, ⟦ℕ⟧_{l:}⟩ → ⟦T⟧_l
- **Definition:** `[s_{r0 mod l}] ⌢ F(s'_{…l−1}, r_{1…}) where s' = s except s'_{r0 mod l} = s_{l−1}, when s ≠ []; [] otherwise`
- **Depends on:** —
- **Meaning:** Fisher–Yates shuffle driven by a number stream.
- **Overloading:** 𝓕 also hash-seeded form (below), overload by 2nd-arg type.

### $\mathcal{Q}_l$ — `\fnseqfromhash`, `\seqfromhash`
- **Kind:** function
- **Defined:** U:16–24
- **Type:** ℍ → ⟦ℕ_{2^32}⟧_l
- **Definition:** `[E_4^{-1}(𝓗(h ⌢ E_4(⌊i/8⌋))_{4i mod 32 …+4}) | i <- ℕ_l]`
- **Depends on:** 𝓗, 𝓔_4, 𝓔_4^{-1}
- **Meaning:** Expand a hash into l 32-bit numbers.
- **Overloading:** —

### $\mathcal{F}$ (hash-seeded form)
- **Kind:** function
- **Defined:** U:26–29, eq:sequencefromhash
- **Type:** ∀T, l: ⟨⟦T⟧_l, ℍ⟩ → ⟦T⟧_l
- **Definition:** `\tup{\mathbf{s}, h} \mapsto \fyshuffle{\mathbf{s}, \seqfromhash{l}{h}}`
- **Depends on:** 𝓕, 𝓠_l
- **Meaning:** Shuffle from a 32-octet seed.
- **Overloading:** Q-UTL-1.

## Bandersnatch VRF (BV:1–20)

### Bandersnatch curve
- **Kind:** external
- **Defined:** BV:3
- **Type:** —
- **Definition:** pointer: Masson, Sanso, Zhang, "Bandersnatch", IACR ePrint 2021/1152.
- **Depends on:** —
- **Meaning:** Curve over the BLS12-381 scalar field.
- **Overloading:** —

### $\bar{\mathbb{V}}{}^m_k\langle c\rangle$ — `\bssignature` (base `\bssignaturebase`)
- **Kind:** set (external-backed)
- **Defined:** BV:8
- **Type:** ⊂ 𝔹_96, for k∈ℍ̃, c,m∈𝔹
- **Definition:** `\set{\build{x}{x \in \blob[96], \text{verify}(k, c, m, x) = \top }}`; verify per Thin VRF of Hosseini & Galassi (bandersnatch-vrf-spec, "hosseini2024bandersnatch"), after IETF ECVRF RFC 9381.
- **Depends on:** ℍ̃ (`\bskey`)
- **Meaning:** Valid Bandersnatch (IETF-style) VRF signatures by key k, context c, message m.
- **Overloading:** 𝕍 base glyph = `\valcount` too (Q-BAN-3).

### $\mathcal{Y}$ — `\fnbanderout`, `\banderout`
- **Kind:** function
- **Defined:** BV:9, BV:17
- **Type:** 𝔹_96 ∪ 𝔹_784 → ℍ
- **Definition:** `\text{output}(x \mid x \in \bssignature{k}{c}{m})\interval{}{32}` (same for ring proofs)
- **Depends on:** external output()
- **Meaning:** First 32 octets of the VRF output hash.
- **Overloading:** 𝕐 availability spec.

### $\mathcal{O}$ — `\fngetringroot`, `\getringroot`
- **Kind:** function (external-backed)
- **Defined:** BV:15
- **Type:** ⟦ℍ̃⟧ → 𝔹̊
- **Definition:** `\text{commit}(\sequence{\bskey})` per Pedersen VRF / ring proof (hosseini2024bandersnatch; ePrint 2023/002 "ring VRF")
- **Depends on:** ℍ̃
- **Meaning:** Ring commitment of a key list; padding point for invalid keys (BV:20).
- **Overloading:** O result encoding; 𝕆.

### $\mathring{\mathbb{B}}$ — `\ringroot`
- **Kind:** set
- **Defined:** BV:15 (used); preamble
- **Type:** ⊂ 𝔹 (size not stated here)
- **Definition:** set of ring commitments (inferred)
- **Depends on:** —
- **Meaning:** Ring root.
- **Overloading:** —
- **Notes:** Q-BAN-2.

### $\bar{\mathbb{V}}^{\circ}{}^m_r\langle c\rangle$ — `\bsringproof`
- **Kind:** set (external-backed)
- **Defined:** BV:16
- **Type:** ⊂ 𝔹_784
- **Definition:** `\set{\build{x}{x \in \blob[784], \text{verify}(r, c, m, x) = \top }}`
- **Depends on:** 𝔹̊
- **Meaning:** Valid anonymous ring-VRF proofs w.r.t. ring root r.
- **Overloading:** —

### Padding point
- **Kind:** external
- **Defined:** BV:20
- **Type:** curve point
- **Definition:** pointer: hosseini2024bandersnatch
- **Depends on:** —
- **Meaning:** Substitute for invalid keys in rings.
- **Overloading:** —

### verify, output, commit
- **Kind:** external
- **Defined:** BV:8–16
- **Type:** —
- **Definition:** pointers to the Bandersnatch VRF spec (Thin/Pedersen/Ring VRF).
- **Depends on:** —
- **Meaning:** —
- **Overloading:** "verify" used for both IETF and ring variants with different first-arg types.

## Erasure Coding (EC:1–177)

### Reed–Solomon over GF(2^16) (Lin–Chung–Han FFT)
- **Kind:** external
- **Defined:** EC:7
- **Type:** —
- **Definition:** pointer: Lin, Chung, Han, "Novel polynomial basis and its application to Reed-Solomon erasure codes" (FOCS 2014) = lin2014novel.
- **Depends on:** —
- **Meaning:** The underlying transform; but EC:72–163 then define the code concretely (field, basis, evaluation points), so it is *paper-defined*.
- **Overloading:** —

### $\mathcal{D}$ — `\fnecoriginalshards`
- **Kind:** function
- **Defined:** EC:8–10, eq:ecoriginalshards
- **Type:** 𝕍 → ℕ (inferred)
- **Definition:** `\max\left(\set{\build{d}{d \in \Nmax{\nicefrac{v}{3} + 2}, \Csegmentsize \rem 2d = 0}}\right)`
- **Depends on:** W_G (=4104), 𝕍
- **Meaning:** Number of original (data) shards for v validators.
- **Overloading:** 𝔻 work digest; d local.
- **Notes:** Verified optimal-v list EC:12 against 𝕍 = {3c : c∈ℕ_{2..C+1}}: matches. 1020 → 1:4.47 ✓. d=0 issue Q-EC-2.

### $\mathcal{C}^v$ (word-level) — `\fnerasurecode{v}{}`
- **Kind:** function (paper-defined via EC:133–163)
- **Defined:** EC:14 (signature), EC:135–163 (construction)
- **Type:** ⟦𝔹_2⟧_{𝒟(v)} → ⟦𝔹_2⟧_v
- **Definition:** systematic RS: interpolate p of degree < d′ through m̃_i at ĩ (i<d) and 0 at ĩ (d≤i<d′); output p(ĩ) for i∈I, delivered to f(i).
- **Depends on:** 𝔽̃_{2^16}, v_j basis, I, f, d′, v′
- **Meaning:** Encode D(v) words to v words.
- **Overloading:** 𝒞^v_k chunking (same glyph, extra subscript); C, ℂ.

### $\mathcal{R}^v$ (word-level) — `\fnecrecover{v}{}`
- **Kind:** function
- **Defined:** EC:14
- **Type:** ℘(⟨𝔹_2, ℕ_v⟩)_{𝒟(v)} → ⟦𝔹_2⟧_{𝒟(v)}
- **Definition:** prose: recover original words from any D(v) indexed words (inverse of 𝒞^v).
- **Depends on:** 𝒞^v
- **Meaning:** Decoding.
- **Overloading:** R local, ℝ.
- **Notes:** Algorithm left to implementation; defined as inverse. Q-EC-6.

### $\text{split}_n$ — `\spl` (local macro EC:5)
- **Kind:** function
- **Defined:** EC:28
- **Type:** ∀n,k: 𝔹_{kn} → ⟦𝔹_n⟧_k
- **Definition:** `\sq{\mathbf{d}\subrange{0}{n}, \mathbf{d}\subrange{n}{n}, \cdots, \mathbf{d}\subrange{(k-1)n}{n}}`
- **Depends on:** —
- **Meaning:** Chop into n-octet pieces.
- **Overloading:** —

### $\text{join}$ — `\join` (local macro EC:4)
- **Kind:** function
- **Defined:** EC:29
- **Type:** ⟦𝔹_n⟧_k → 𝔹_{kn}
- **Definition:** `\mathbf{c}_0 \concat \mathbf{c}_1 \concat \dots`
- **Depends on:** —
- **Meaning:** Concatenate (≡ the notation's ⌢ concat-all).
- **Overloading:** —

### ${}^\mathrm{T}$, ${}^\mathrm{T}_m$ (transpose)
- **Kind:** operator/notation
- **Defined:** EC:33–36, eq:transpose
- **Type:** ⟦⟦X⟧⟧ → ⟦⟦X⟧⟧
- **Definition:** `{}^T[[x_{0,0},x_{0,1},…],[x_{1,0},…],…] ≡ [[x_{0,0},x_{1,0},…],[x_{0,1},x_{1,1},…],…]`; ^T_m[] = m empty sequences.
- **Depends on:** —
- **Meaning:** Matrix transpose of a sequence of equal-length sequences.
- **Overloading:** T(σ), trace T, 𝕋.
- **Notes:** ^T_m defined but not used in this file (^T used, EC:42, 53). Check other files.

### $\mathcal{C}^v_k$ — `\fnerasurecode{v}{k}`, `\erasurecode`
- **Kind:** function
- **Defined:** EC:39–44, eq:erasurecoding
- **Type:** 𝔹_{2k·𝒟(v)} → ⟦𝔹_{2k}⟧_v
- **Definition:** `\join^\#\left({}^{\text{T}}\sq{\build{\erasurecode{v}{}{\mathbf{p}}}{\mathbf{p} \orderedin {}^\text{T}\spl{2}^\#(\spl{2k}(\mathbf{d}))}}\right)`
- **Depends on:** 𝒞^v, split, join, ^T, ^#
- **Meaning:** Chunk a blob into v chunks of 2k octets.
- **Overloading:** see 𝒞^v.

### $\mathcal{R}^v_k$ — `\fnecrecover{v}{k}`, `\ecrecover`
- **Kind:** function
- **Defined:** EC:48–66, eq:erasurecodinginv
- **Type:** ℘(⟨𝔹_{2k}, ℕ_v⟩)_{𝒟(v)} → 𝔹_{2k·𝒟(v)}
- **Definition:** `E([x | ⟨x,i⟩ <- sorted c]) when indices = ℕ_{𝒟(v)}; join(join^#(^T[ℛ^v({(split_2(x)_p, i) | ⟨x,i⟩∈c}) | p ∈ ℕ_k])) "always"`
- **Depends on:** ℛ^v, split, join, ^T
- **Meaning:** Reconstruct blob from any 𝒟(v) chunks.
- **Overloading:** —
- **Notes:** Q-EC-3. `p ∈ ℕ_k` iterated as a sequence (should be <-).

### Segment chunking k
- **Kind:** constant (derived)
- **Defined:** EC:70
- **Type:** ℕ
- **Definition:** `k = W_G / (2·𝒟(v))`
- **Depends on:** W_G, 𝒟
- **Meaning:** Pieces per segment (6 for v=1023).
- **Overloading:** k generic.

### $W_G$ — `\Csegmentsize`
- **Kind:** constant (defined in definitions.tex:289 = 4104)
- **Defined:** used EC:9, 18
- **Type:** ℕ
- **Definition:** 4104
- **Depends on:** —
- **Meaning:** Segment size.
- **Overloading:** —

### word
- **Kind:** operator/notation
- **Defined:** EC:74
- **Type:** 𝔹_2
- **Definition:** "each octet pair a word"; little-endian via 𝓔_2 (EC:14)
- **Depends on:** 𝓔_2
- **Meaning:** —
- **Overloading:** —

### $\mathbb{F}_{2^{16}}$, $\mathbb{F}_2$ — `\finitefield`
- **Kind:** set
- **Defined:** EC:74–82
- **Type:** field
- **Definition:** `\finitefield_{2^{16}} \equiv \frac{\finitefield_2\subb{x}}{x^{16} + x^5 + x^3 + x^2 + 1}`
- **Depends on:** —
- **Meaning:** GF(2^16) with the given irreducible polynomial.
- **Overloading:** —

### $\alpha$ (field generator) — written with `\authpool`
- **Kind:** constant
- **Defined:** EC:84
- **Type:** 𝔽_{2^16}
- **Definition:** root of x^16+x^5+x^3+x^2+1; 𝔽_{2^16} = 𝔽_2(α)
- **Depends on:** —
- **Meaning:** Primitive element.
- **Overloading:** **α = authorizer pool state component** (same macro!). Q-EC-1.

### $\tilde{\mathbb{F}}_{2^{16}}$
- **Kind:** set
- **Defined:** EC:86
- **Type:** 𝔽_2-vector space representation of 𝔽_{2^16}
- **Definition:** the field expressed in the Cantor basis v_0…v_15
- **Depends on:** v_j
- **Meaning:** Representation used by the FFT.
- **Overloading:** —

### $v_0,\dots,v_{15}$ (Cantor basis)
- **Kind:** constant
- **Defined:** EC:88–122 (table)
- **Type:** 𝔽_{2^16}
- **Definition:** e.g. `v_0 = 1`, `v_1 = α^15+α^13+α^11+α^10+α^7+α^6+α^3+α`, … (full table EC:92–119)
- **Depends on:** α
- **Meaning:** Basis for word↔field mapping and evaluation points.
- **Overloading:** **v = validator count in same section**; 𝕍. Q-EC-5.
- **Notes:** Not checked that it satisfies the Cantor-basis recurrence v_{i}^2+v_i = v_{i−1}; suggest an automated check (Q-EC-7).

### $m_i$, $m_{i,j}$, $\widetilde{m_i}$
- **Kind:** local
- **Defined:** EC:124–129
- **Type:** 𝔹_2 / bits / 𝔽̃
- **Definition:** `m_i = (m_{i,0} … m_{i,15})`, m_{i,0} LSB; `\widetilde{m_i} = Σ_j m_{i,j} v_j`
- **Depends on:** v_j
- **Meaning:** Message word and its field element.
- **Overloading:** m = message in BV signatures.

### $d$, $d'$, $v'$
- **Kind:** local
- **Defined:** EC:135
- **Type:** ℕ
- **Definition:** `d = 𝒟(v)`, `d' = 2^{⌈log2 d⌉}`, `v' = v + d' − d`
- **Depends on:** 𝒟
- **Meaning:** Data count, padded data count, padded total.
- **Overloading:** d data blob (EC:22), d dictionary (S:84).

### $I$ (code-word index set)
- **Kind:** local
- **Defined:** EC:137
- **Type:** ℘(ℤ)
- **Definition:** `I \equiv \Z\interval{0}{d} \cup \Z\interval{d'}{v'}`
- **Depends on:** d, d′, v′
- **Meaning:** Indices of transmitted code words.
- **Overloading:** I import-ref encoding (S:319).

### $f$ (index → validator)
- **Kind:** local
- **Defined:** EC:141
- **Type:** I → ℕ_v
- **Definition:** `i if i<d; i − (d′−d) if i ≥ d′`
- **Depends on:** d, d′
- **Meaning:** Which validator receives code word i.
- **Overloading:** f faults (E_D).

### $\tilde{i}$
- **Kind:** local / notation
- **Defined:** EC:145–148
- **Type:** 𝔽̃
- **Definition:** `\tilde{i} = \sum^{15}_{j = 0} i\sub{j} v\sub{j}` (binary digits of i)
- **Depends on:** v_j
- **Meaning:** Evaluation point for index i.
- **Overloading:** tilde also on m̃.

### $p(y)$
- **Kind:** local
- **Defined:** EC:150–161
- **Type:** 𝔽̃[y], deg ≤ d′−1
- **Definition:** interpolates m̃_i at ĩ for i<d and 0 at ĩ for i∈[d,d′)
- **Depends on:** m̃, ĩ
- **Meaning:** Encoding polynomial; code words p(ĩ).
- **Overloading:** p generic.
