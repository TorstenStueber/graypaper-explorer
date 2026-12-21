# Questions — 07 serialization, Merklization, shuffling, Bandersnatch, erasure coding

Labels: **[definite]** = definitely wrong/inconsistent as written; **[possible]** = possibly wrong or ambiguous.

## Serialization

### Q-SER-1 — Header field order: encoding ≠ eq:header  [definite inconsistency]
- Location: serialization.tex:127, 186–196 vs header.tex:4
- Category: inconsistency
- Text: S:127 "serialized as a tuple of its elements in regular order, as implied in equations … \ref{eq:header}"; eq:header = ⟨H_P, H_R, H_X, H_T, H_E, H_W, H_O, H_I, H_V, H_S⟩.
- Issue: E_U lists ⟨H_P,H_R,H_X,H_T,H_E,H_W,H_I,H_V,H_O⟩ — offenders marker moved after author index and VRF sig. The "regular order" claim is false for the header.
- Proposal: treat the explicit E_U as authoritative (it is what is signed/hashed); mark "Corrected:" on the prose or the eq:header order. Ask which is intended.

### Q-SER-2 — Stale closing note  [definite]
- Location: serialization.tex:328
- Category: presentation
- Text: "inner tuples contain variable-length sequence terms $a$ and $p$"
- Issue: no terms named a or p appear in E_G/E_P (preimage data is d-field, guarantees have no inner ↕ at all now). Leftover from an older version.
- Proposal: drop or rewrite; note in app.

### Q-SER-3 — ↕ applied to dictionaries gives a double length prefix  [possible; definite under literal reading]
- Location: serialization.tex:244 (`\var{\wrX_\wr¬srlookup}`), merklization.tex:26 (`\var{\rh¬reportedpackagehashes}`); dictionary codec S:84–96
- Category: ambiguity / suspected error
- Issue: 𝓔(d∈𝔻⟨K→V⟩) is already 𝓔(↕[…]). Then 𝓔(↕d) = 𝓔(|d|) ⌢ 𝓔(d) = 𝓔(|d|) ⌢ 𝓔(|d|) ⌢ …: the count appears twice. Either the ↕ is redundant (intended single prefix) or the dictionary codec should not contain ↕.
- Proposal: ask author; sweep all ↕ on dictionary-typed terms (only these two found in slice; check other files' 𝓔 uses).

### Q-SER-4 — Encodings that reorder record fields  [possible / presentation]
- Location: S:258–265 (ℙ), S:267–280 (𝕎), S:297–306 (𝕌), M:26 (β_H), M:95–113 (𝔸)
- Category: inconsistency
- Issue (record order → encoding order):
  - ℙ (wp.tex:64): j,h,u,f,c,w → h,u,c,j,f,w
  - 𝕎 (wp.tex:76): s,c,y,g,a,e,i,x → s,c,g,a,e,y,i,x
  - 𝕌 (accumulation.tex:108): p,e,a,y,g,t,l → p,e,a,y,g,l(O),t
  - β_H (recent_history.tex:8): h,s,b,t,p → h,b,s,t,p
  - 𝔸: entirely reordered (acceptable; it is a state layout).
  Matching order: ℂ, 𝕐, 𝔻, ℝ, 𝔾, 𝕋, 𝕥, E_A, E_D, E_P, E_T.
- Proposal: encodings are authoritative; app should show the encoding order explicitly and flag "order differs from record". Add check: for each record with an encoding, compare field lists.

### Q-SER-5 — Fixed-width encodings narrower than declared field types  [possible]
- Location: S:217/219 (𝕐 bundlelen 𝓔_4 on ℕ_L; segcount 𝓔_2 on ℕ), S:272 (𝕎 exportcount 𝓔_2 on ℕ), S:274/321 (import index ℕ in 𝕎 vs ℕ_{2^15} in I), S:144 (ticket entry index 𝓔_1 on ℕ_n)
- Category: partial function out of domain / type
- Issue: 𝓔_l is only defined on ℕ_{2^{8l}}. Record types say ℕ; bounds may follow from constraints elsewhere (e.g. max exports/imports constants, n=⌈2E/|γ_P|⌉ ≤ 200) but the types don't say so.
- Proposal: "Type tightened:" on the record fields with a pointer to the bounding constraint; automated check that every 𝓔_l argument has a type bound ≤ 2^{8l}.

### Q-SER-6 — Order for dictionary keys and set elements unspecified  [possible]
- Location: S:84–102
- Category: ambiguity
- Issue: "ordered by the key" / "a < b < c". For blobs/hashes the order (lexicographic on octets? on encoding?) is not stated here; for C(12)/C(13) keys are service ids (numeric). Check notation.tex for a global order on 𝔹.
- Proposal: state "lexicographic on octets" for blobs (inferred), numeric for ℕ.

### Q-SER-7 — 𝓔 is type-directed, not value-directed  [presentation]
- Location: S:5, footnote S:56
- Issue: 𝓔(0) = [0] = 𝓔(⊥); 𝓔(∅)=[] = 𝓔([]); a hash is a blob and a sequence. The paper's "exactly one value is encoded into any given sequence" only holds per type. The explorer must attach a codec to each term's declared type.

### Q-SER-8 — Letter-subscripted 𝓔 vs numeric 𝓔_l  [overloading hazard]
- Location: preamble macros `\encodeunsignedheader` (𝓔_U), `\encodetickets` (𝓔_T), `\encodepreimages` (𝓔_P), `\encodeguarantees` (𝓔_G), `\encodeassurances` (𝓔_A), `\encodedisputes` (𝓔_D), `\encodeepochmark` (𝓔_E), `\encodecredentials` (𝓔_C), `\fnmmrencode` (𝓔_M)
- Issue: 𝓔_l with l∈ℕ is fixed width; with a letter it is an unrelated named codec. 𝓔_E / 𝓔_C could be misread as width = constant E (epoch length) or C (core count). Propose camelCase names (encodeEpochMark, …).

### Q-SER-9 — `\workerror` defined with ∈ instead of ≡  [definite; in neighbouring file]
- Location: reporting_assurance.tex:117
- Text: `\workerror \in \set{ \oog, \panic, … }`
- Issue: 𝔼 is a set, should be ≡. O (S:308) relies on it being exactly these six. "Corrected:".

### Q-SER-10 — Bound variables reuse field glyphs / state glyphs  [presentation]
- Location: S:200 (η_0, η_1 as pattern names), S:254 (`\g¬credential` as the parameter of E_C)
- Issue: explorer graph would link these to the state components η_0/η_1 or field a. Mark as locals.

### Q-SER-11 — Record types without a standalone encoding  [possible gap]
- 𝔸 (only field-wise in C(255,s); storage/preimages/requests elsewhere), 𝕏 privileges (only in C(12)), 𝕊, 𝕃, 𝕆 (no encoding in slice). Need to confirm (other slices: PVM host calls, accumulate arguments) whether 𝓔 is ever applied to these; if so, the encoding is undefined.

## State Merklization

### Q-MRK-1 — 𝓜_B passes variable-length blobs to N  [possible type mismatch]
- Location: merklization.tex:225–228 vs 184
- Issue: N : ⟨⟦𝔹_n⟧, …⟩ (all items equal length n). 𝓜_B : ⟨⟦𝔹⟧, …⟩ forwards arbitrary blobs. Also unhashed variable-length leaves concatenated under $node allow ambiguity between leaf/node preimages (the text at M:193 only addresses prefixes).
- Proposal: "Type tightened:" N to ⟦𝔹⟧ → 𝔹 ∪ ℍ, or require equal-length items for 𝓜_B; ask author.

### Q-MRK-2 — Unexplained leading 0 in service-account value  [ambiguity]
- Location: merklization.tex:96
- Text: `C(255, s) \mapsto \encode{0, \saX_\sa¬codehash, …`
- Issue: no prose explains the 0 (version byte? reserved?). Ask.

### Q-MRK-3 — State-key arm selection and collision claim  [possible/presentation]
- Location: M:12–19
- Issue: C's domain ⟨ℕ_{2^8},ℕ_S⟩ ∪ ⟨ℕ_S,𝔹⟩ is distinguished only by the type of the second component. "no duplicate state-keys given no duplicate inputs to C" is a computational (hash) assumption, and only 27 of 32 hash octets are used; C(i)/C(255,s) vs C(s,h) keys are separated only probabilistically. Fine but should be stated.

### Q-MRK-4 — C(10) comprehension over optionals  [possible]
- Location: M:53–57
- Text: `\maybe{\tup{\aa¬guarantee, …}} | \tup{\aa¬guarantee, \aa¬timestamp} \orderedin \availassignments`
- Issue: ρ elements are ⟨g,t⟩? — destructuring ∅ into ⟨g,t⟩ is undefined; intent is ¿x for x <- ρ with the inner timeslot as 𝓔_4. Explorer should present it as such ("Corrected:" notation).

### Q-MRK-5 — 𝒥_x / 𝓛_x index domain  [definite type looseness; possible out-of-domain]
- Location: M:247, 252
- Issue: i is a *page* index but typed ℕ_{|v|}. For 2^x·i ≥ |C(v,H)| the call T(C(v,H), 2^x i, H) is outside T's domain ℕ_{|v'|}; 𝓛_x yields empty for such i. Should be i ∈ ℕ_{⌈|v|/2^x⌉} (max(1,…)).
- Proposal: "Type tightened:"; check callers (work_packages_and_reports.tex segment justifications) stay in range.

### Q-MRK-6 — Two opposite bit orders  [overloading hazard]
- Location: serialization.tex:70 (bitstrings packed LSB-first) vs notation.tex:141 bits() MSB-first, used in M:150–170
- Issue: the trie relies on MSB-first (L takes bits(𝓔_1(|v|))_{2…} = low 6 bits; branching on b_0 = MSB of first key octet). Easy to confuse; app should label both.

### Q-MRK-7 — "MMB" vs "MMR" naming  [presentation]
- Location: M:283 "We define the \textsc{mmb} append function"
- Issue: section defines MMR; "belts" mentioned in the title but never defined separately. β_B is called a "belt" elsewhere. Ask whether MMB ≡ MMR here.

### Q-MRK-8 — Super-peak uses Keccak; MMR append uses caller's H  [possible]
- Location: M:321 vs M:289
- Issue: 𝓜_R hard-codes 𝓗_K while 𝒜 takes H; append of β_B (recent_history.tex) — confirm H=Keccak there for consistency. Note.

### Q-MRK-9 — 𝓜_R type vs recursion  [minor]
- Location: M:316–323
- Issue: recursive call passes h (⟦ℍ⟧) to a function typed on ⟦ℍ?⟧ — fine by subset, but cases reference h (a where-local) while parameter is b; readability only.

### Q-MRK-10 — ℍ_0 glyph collides with `\hash[n]` length convention  [overloading hazard]
- Issue: `\zerohash` = `\hash[0]` typesets ℍ_0, which under the 𝔹_n/ℍ_n subscript convention reads as "hashes of length 0". Name ours: zeroHash.

### Coverage confirmation (not a question)
- All 17 σ components (overview.tex:34) have a T row; all sub-components of γ, ψ, χ, π, β are present.

## Shuffling (utilities.tex)

### Q-UTL-1 — 𝓕 overloaded on second-argument type  [overloading hazard]
- Location: utilities.tex:5, 26
- Issue: 𝓕(s, r∈⟦ℕ⟧) and 𝓕(s, h∈ℍ). Since ℍ = 𝔹_32 is a sequence of octets, and octets coerce to naturals (notation.tex:147 says they are "not exactly equivalent"), 𝓕(s, h) with l ≤ 32 is formally ambiguous. Proposal: two names (shuffle, shuffleByHash).

### Q-UTL-2 — Label typo / file name  [presentation]
- `eq:suffle` (U:4); file utilities.tex holds only the Shuffling section.

## Bandersnatch

### Q-BAN-1 — 𝒴 definition notation  [presentation]
- Location: bandersnatch.tex:9, 17
- Text: `\text{output}(x \mid x \in \bssignature{k}{c}{m})\interval{}{32}`
- Issue: the bound name s/p on the LHS is unused; "x | x ∈ …" is not a defined construct. Intended: 𝒴(s) = output(s)_{…32}. Also 𝒴 is the same function for 96- and 784-octet inputs (overload by size).

### Q-BAN-2 — Ring root set 𝔹̊ size unstated  [ambiguity]
- Location: BV:15
- Issue: 𝒪 : ⟦ℍ̃⟧ → 𝔹̊ but the size of ring commitments is not given in the slice (γ_Z ∈ 𝔹̊ in state is serialized raw with no length prefix, M:34, so a fixed size is required). Ask/locate (144 octets in some implementations — not from the paper, inferred).

### Q-BAN-3 — 𝕍 glyph: validator-count set vs signature base  [overloading hazard]
- `\valcount` and `\signaturebase` both 𝕍 (preamble.tex:374, 394); Bandersnatch sig set is accented 𝕍. Also definitions.tex mnemonic "𝕍alid". Highlight in app.

### Q-BAN-4 — definitions.tex points to sec:cryptography, not sec:bandersnatch  [presentation]
- definitions.tex:58–59 refer to notation.tex §Cryptography; the definitions are in bandersnatch.tex. Link both.

## Erasure coding

### Q-EC-1 — `\authpool` (α, authorizer pool) used for the GF generator  [definite misuse]
- Location: erasure_coding.tex:84–119
- Text: "We name the generator … $\authpool$"
- Issue: the macro for state component α (authorizer pool) is reused for the field generator; any macro-based cross-reference would link the Cantor basis to the auth pool. Proposal: local symbol α_F ("Name ours: gfGenerator").

### Q-EC-2 — 𝒟(v) set includes d = 0  [possible partial function]
- Location: EC:9
- Text: `d \in \Nmax{\nicefrac{v}{3} + 2}, \Csegmentsize \rem 2d = 0`
- Issue: d=0 gives W_G rem 0 (undefined). Harmless for max but formally out of domain. Proposal: d ∈ ℕ_{1:…}. Also ℕ_{v/3+2} with v∈𝕍 is integral (v multiple of 3).
- Verified: optimal-v list (EC:12) exactly equals {v∈𝕍 : 𝒟(v)=v/3+1}; v=1020 ratio 4.47 ✓; 𝒟(1023)=342, k=6 ✓.

### Q-EC-3 — ℛ^v_k: second case labelled "always"  [possible]
- Location: EC:52–63
- Issue: first case "when indices = ℕ_{𝒟(v)}", second "always" — overlapping cases; presumably "otherwise" (or "always" meaning both agree). Also `p ∈ ℕ_k` used as an ordered generator (should be `p <- ℕ_k`).

### Q-EC-4 — Prose vs formula for blob layout  [possible inconsistency]
- Location: EC:22–24 vs EC:42
- Issue: prose: "split into k pieces, each a sequence of 𝒟(v) octet pairs" (contiguous 2𝒟 octets). Formula: split_{2k}(d) into 𝒟 contiguous blocks of 2k, then piece p = p-th pair of every block (interleaved). Formula is self-consistent with ℛ^v_k first case (concatenation of first 𝒟 chunks = d). Prose misleading.

### Q-EC-5 — Glyph v: validator count vs Cantor basis v_j  [overloading hazard]
- Location: EC:7–163
- Issue: v (validators), v_0…v_15 (basis), v′ (padded count) in one section; 𝕍. Name basis cantorBasis[j].

### Q-EC-6 — ℛ^v domain allows repeated indices  [possible]
- Location: EC:14, EC:50
- Issue: ℘(⟨𝔹_2, ℕ_v⟩)_{𝒟(v)} is a set of 𝒟(v) distinct *pairs*; two different words with the same index qualify, giving fewer than 𝒟(v) distinct indices. Prose says "distinct … together with their indices". Tighten: indices distinct.

### Q-EC-7 — Cantor basis table unchecked  [to verify]
- Location: EC:92–119
- Proposal: add an automated check that v_0=1 and v_i^2 + v_i = v_{i−1} in 𝔽_2[x]/(x^16+x^5+x^3+x^2+1), and that the basis is linearly independent.

### Q-EC-8 — 𝒞^v word-level function: two definitions  [ambiguity]
- Location: EC:14 ("we may assume the encoding function … from lin2014novel") vs EC:133–163 (concrete polynomial construction)
- Issue: first presented as an assumed external function, later fully specified. Explorer should treat EC:133–163 as the definition and lin2014novel as algorithm reference. Also ℛ^v is only defined as an inverse (no construction).

### Q-EC-9 — ^T_m defined but unused here  [presentation]
- Location: EC:36. Check other files; otherwise empty-case ^T[] (k=0 blobs) is undefined in 𝒞^v_k / ℛ^v_k when k = 0.

## Cross-section glyph overloads found in this slice
- T: state serialization (M:21), Merkle trace (M:197), transpose ^T (EC:34), 𝕋 tickets, type variable T (M:300, U:5).
- C: state-key constructor (M:11), constancy preprocessor (M:263, same file), 𝒞 erasure code, ℂ work context, C_* constants, E_C credentials codec.
- M / 𝓜: trie fn M, 𝓜 constant-depth root, 𝓜_B, 𝓜_R, 𝓜_σ; 𝕄 RAM.
- P: MMR helper (M:291), trace locals P^s/P_I (M:204), parent-header fn P (header.tex:11), ℙ.
- R: MMR replace (M:299), 𝓡 recovery, ℝ work report.
- L: leaf encoding (M:152), result-size L (reporting_assurance.tex:146), 𝓛_x, 𝕃.
- O: result codec (S:129), 𝒪 ring commitment, 𝕆.
- I: import-ref codec (S:130), EC index set I (EC:137).
- α: authorizer pool vs GF generator (EC:84).
- v: validator count, Cantor basis, verdicts **v** (S:165), validity flag v.
- 𝕍: validator-count set vs signature base.
- H: hash parameter vs 𝓗 Blake2b vs header **H**.
- ℍ_0 zero hash vs ℍ_n length convention.
