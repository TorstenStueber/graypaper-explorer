# 99 — Index of Notation (text/definitions.tex) cross-check

Source: graypaper 0.8.0 (commit 561d3c5). Every `\ref` in definitions.tex resolves to an existing `\label` (checked mechanically; 0 dangling refs). "Owner" = the inventory group/file that must carry the full entry. "Body" = where the symbol is actually defined (file:line of the label, or of the defining text if no label).

Legend for **Status**: ✓ consistent · ≠ mismatch (details in the last section / Q-NOT) · ∅ defined nowhere in the body (index only) · ~ ref points to a section where an equation was promised, or ref target uses but does not define.

## A. Sets — Regular Notation (definitions.tex:5–21)

| idx line | symbol | index says | body definition | status |
|---|---|---|---|---|
| 7 | 𝔽 `\finitefield` | "the set of finite fields" | used as 𝔽_2, 𝔽_{2^16} in erasure_coding.tex:74–86 (finite *field*, parametrised) | ≠ wording: 𝔽_q is a finite field, not "the set of finite fields" |
| 8 | ℕ | non-negative integers; subscript = one greater than max | notation.tex:53 | ✓ |
| 10 | ℕ⁺ | positive integers | **nowhere in body** (grep `\N^+`, `\N^{+}`: no hits) | ∅ unused — drop or keep as dead index entry |
| 11 | ℕ_B `\balance` | ≡ ℕ_{2^64}, eq:balance | overview.tex:106 | ✓ |
| 12 | ℕ_G `\gas` | ≡ ℕ_{2^64}, eq:gasregentry | overview.tex:167 | ✓ |
| 13 | ℕ_L `\bloblength` | ≡ ℕ_{2^32}, sec:numbers | notation.tex:57 | ✓ |
| 14 | ℕ_P `\preimagelen` | ≡ ℕ_{2^32−2}, "see eq:serviceaccount" | **not defined in body**; accounts.tex:16 only *uses* it (`\sa¬requests \in \dictionary{\tuple{\hash,\preimagelen}}{…}`), pvm_invocations.tex:911,1067,1100,1139,1183 use `z ∉ ℕ_P` | ∅ index is the only definition (Q-NOT-23) |
| 15 | ℕ_R `\pvmreg` | ≡ ℕ_{2^64}, eq:gasregentry | overview.tex:167 | ✓ |
| 16 | ℕ_S `\serviceid` | ≡ ℕ_{2^32}, "See **section** \ref{eq:serviceaccounts}" | accounts.tex:6–7 | ~ "section" for an equation label (presentation) |
| 17 | ℕ_T `\timeslot` | ≡ ℕ_{2^32}, eq:time | overview.tex:228 | ✓ |
| 19 | ℚ | rationals, "Unused" | not used | ✓ (dead entry) |
| 20 | ℤ | integers; subscript = range | notation.tex:55 | ✓ |

## B. Sets — Custom Notation (definitions.tex:23–63)

| idx line | symbol | ref → body | owner | status |
|---|---|---|---|---|
| 25 | ⟨K→V⟩ | sec:dictionaries → notation.tex:61 | 01-notation | ≠ "partial bijection" is wrong (not injective) (Q-NOT-1); also "domain k to range v" lowercase vs K, V |
| 26 | 𝔸 `\serviceaccount` | eq:serviceaccount → accounts.tex:12 | accounts | ✓ |
| 27 | 𝕓 `\bitstring` | sec:sequences → notation.tex:112 (def at :141, subsubsection "Boolean values") | 01-notation | ✓ |
| 28 | 𝔹 `\blob` | sec:sequences → notation.tex:147 | 01-notation | ✓ |
| 30 | 𝔹^BLS `\blskey` | sec:signing → notation.tex:171 | 01-notation | ✓ (⊂ 𝔹_144) |
| 31 | 𝔹° `\ringroot` | sec:cryptography, sec:bandersnatch → notation.tex:167, bandersnatch.tex:1 | 01-notation / bandersnatch | ✓ (⊂ 𝔹_144) |
| 33 | ℂ `\workcontext` | eq:workcontext → reporting_assurance.tex:59 | reporting | ✓ |
| 34 | 𝔻 `\workdigest` | eq:workdigest → reporting_assurance.tex:93 | reporting | ✓ |
| 35 | 𝔼 `\workerror` | eq:workerror → reporting_assurance.tex:116 | reporting | ✓ (but 𝔼 also = `\execunits¬ty` pvm.tex:919 — not indexed; Q-NOT-9) |
| 36 | 𝔾 `\guarantee` | eq:guarantee → reporting_assurance.tex:266 | reporting | ✓ |
| 37 | ℍ `\hash` | sec:cryptography → notation.tex:157 | 01-notation | ✓ |
| 39 | ℍ̄ `\edkey` | sec:signing → notation.tex:163 | 01-notation | ✓ (body says "set of valid public keys"; index adds ⊂ 𝔹_32 — consistent since ℍ = 𝔹_32) |
| 40 | ℍ̃ `\bskey` | sec:cryptography, sec:bandersnatch | bandersnatch | ✓ (⊂ 𝔹_32 stated only in index; check bandersnatch.tex) |
| 42 | 𝕀 `\pvm¬instance` | eq:innerpvm → pvm_invocations.tex:67 | pvm-invocations | ✓ |
| 43 | 𝕁 `\segment` | eq:segment → work_packages_and_reports.tex:41 | work-packages | ✓ |
| 44 | 𝕂 `\valkey` | eq:validatorkeys → safrole.tex:95 | safrole | ✓ |
| 45 | 𝕃 `\implications` | eq:implications → pvm_invocations.tex:124 | pvm-invocations | ✓ |
| 46 | 𝕄 `\ram` | eq:pvmmemory → overview.tex:175 | 01-notation | ✓ |
| 47 | 𝕆 `\acconeout` | eq:acconeout → accumulation.tex:325 | accumulation | ✓ |
| 48 | ℙ `\workpackage` | eq:workpackage → work_packages_and_reports.tex:63 | work-packages | ✓ |
| 49 | ℝ `\workreport` | eq:workreport → reporting_assurance.tex:34 | reporting | ✓; typo "*Note* used for the set of real numbers" → "Not" (Q-NOT-24); ℝ also `\rob¬entry¬ty` pvm.tex:920 |
| 50 | 𝕊 `\partialstate` | eq:partialstate → accumulation.tex:136 | accumulation | ✓; typo "representating"; 𝕊 also `\gas¬sim¬ty` pvm.tex:918 |
| 51 | 𝕥 `\defxfer` | eq:defxfer → accumulation.tex:119 | accumulation | ✓ |
| 52 | 𝕋 `\safroleticket` | eq:ticket → safrole.tex:74 | safrole | ✓ |
| 53 | 𝕌 `\operandtuple` | eq:operandtuple → accumulation.tex:107 | accumulation | ✓ |
| 54 | 𝕍 `\valcount` | eq:valcount → safrole.tex:100 | safrole | ✓ (glyph overload with 𝕍_μ, signature sets — Q-NOT-9) |
| 55–56 | 𝕍_μ, 𝕍*_μ | "See appendix sec:virtualmachine" | **actually defined in overview.tex:184–186** | ≠ ref points to the PVM appendix, definition is in §4 |
| 57 | 𝕍̄_k⟨m⟩ | sec:cryptography → notation.tex:163 | 01-notation | ✓ ⊂ 𝔹_64 |
| 58 | 𝕍̃_k^m⟨c⟩ | sec:cryptography → notation.tex:165 | 01-notation | ✓ ⊂ 𝔹_96 |
| 59 | 𝕍°_r^m⟨c⟩ | sec:cryptography → notation.tex:167 | 01-notation | ✓ ⊂ 𝔹_784 |
| 60 | 𝕎 `\workitem` | eq:workitem → work_packages_and_reports.tex:75 | work-packages | ✓ |
| 61 | 𝕏 `\privilegestype` | eq:privilegestype → accounts.tex:169 | accounts | ✓ |
| 62 | 𝕐 `\avspec` | eq:avspec → reporting_assurance.tex:75 | reporting | ✓ |

## C. Functions (definitions.tex:65–125)

| idx line | symbol | ref → body | status |
|---|---|---|---|
| 69 | Δ `\accumulate` | sec:accumulationexecution → accumulation.tex:95 | ✓ |
| 71 | Δ_1 `\accone` | eq:accone → accumulation.tex:338 | ✓ |
| 72 | Δ_* `\accpar` | eq:accpar → accumulation.tex:206 | ✓ |
| 73 | Δ_+ `\accseq` | eq:accseq → accumulation.tex:179 | ✓ |
| 77 | Λ `\histlookup` | eq:historicallookup → accounts.tex:115 | ✓ |
| 78 | Ξ `\computereport` | eq:computereport → work_packages_and_reports.tex:197 | ✓ |
| 79 | B `\makebundle` | eq:makebundle → work_packages_and_reports.tex:269 | ✓ (italic B; overview.tex:8 also uses italic B for "a block", Q-NOT-6) |
| 80 | Υ | eq:statetransition, eq:transitionfunctioncomposition → overview.tex:4, 48 | ✓ |
| 82 | Φ | eq:blacklistfilter → safrole.tex:135 | ✓ |
| 83 | Ψ | "See **equation** \ref{sec:virtualmachine}" → pvm.tex:1 (def pvm.tex:37) | ~ section ref called equation |
| 85 | Ψ_1 | appendix → pvm.tex:152 | ✓ |
| 86 | Ψ_A | sec:virtualmachineinvocations → pvm_invocations.tex:142–147 (eq:accinvocation) | ✓ |
| 87 | Ψ_H | sec:virtualmachine → pvm.tex:756–783 | ✓; Ψ_H^* (pvm.tex:758) not indexed |
| 88 | Ψ_I | → pvm_invocations.tex:33–36 (eq:isauthinvocation) | ✓ |
| 89 | Ψ_M | → pvm.tex:859–867 | ✓ |
| 90 | Ψ_R | → pvm_invocations.tex:75–83 (eq:refinvocation) | ✓ |
| 92–123 | Ω and Ω_A…Ω_Z, Ω_♉, Ω_♈, Ω_♊, Ω_Γ | sec:virtualmachineinvocations | ✓ owned by pvm-invocations group; Ω⟨·⟩ (`\contextmutator`, preamble.tex:880) not indexed |

## D. Utilities, Externalities and Standard Functions (definitions.tex:127–159)

| idx line | symbol | ref → body | status |
|---|---|---|---|
| 130 | 𝒜 `\fnmmrappend` | eq:mmrappend → merklization.tex:286 | ✓ |
| 131 | ℬ_n `\fnoctetstobits` | eq:bitsfunc → pvm.tex:220 | ✓; the separate `bits(·)` of notation.tex:141 is not indexed (Q-NOT-16) |
| 132 | 𝒞^v_n `\erasurecode` | eq:erasurecoding → erasure_coding.tex:39 | ✓ index: "for v validators and n pieces" — erasure_coding.tex:14 uses 𝒞_v with no n; check with erasure group |
| 133 | 𝒟 `\fnecoriginalshards` | eq:ecoriginalshards → erasure_coding.tex:8 | ✓ |
| 134 | ℰ `\encode` | sec:serialization → serialization.tex:1 | ✓ |
| 135 | ℱ `\fnfyshuffle` | eq:suffle (sic) → utilities.tex:4 | ✓ (label typo "suffle", harmless) |
| 136 | 𝒢(L, ℓ) `\fnmemgas` | eq:fnmemgas → pvm_invocations.tex:292 | ✓ |
| 137 | ℋ `\blake` | sec:cryptography → notation.tex:157 | ✓ |
| 138 | ℋ_K `\keccak` | sec:cryptography → notation.tex:157 | ✓ |
| 140 | 𝒥_x `\fnmerklejustsubpath` | eq:constantdepthsubtreemerklejust → merklization.tex:245 | ✓ |
| 141 | 𝒦 `\keys` | sec:dictionaries → notation.tex:93–95 | ✓ |
| 142 | ℒ_x `\fnmerklesubtreepage` | → merklization.tex:250 | ✓ |
| 143 | ℳ `\merklizecd` | sec:merklization → merklization.tex:175 | ✓ |
| 144 | ℳ_B `\merklizewb` | sec:merklization | ✓ |
| 145 | ℳ_σ `\merklizestate` | sec:statemerklization → merklization.tex:1 | ✓ |
| 147 | 𝒪 `\getringroot` | sec:cryptography, sec:bandersnatch → notation.tex:167 | ✓ |
| 148 | 𝒫_n `\zeropad` | eq:zeropadding → work_packages_and_reports.tex:331 | ✓ |
| 149 | 𝒬 `\seqfromhash` | eq:sequencefromhash → utilities.tex:25 | ✓ |
| 150 | ℛ^v_n `\ecrecover` | eq:erasurecodinginv → erasure_coding.tex:48 | ✓ |
| 151 | 𝒮̄_k `\edsigndata` | sec:cryptography → notation.tex:173 | ✓ |
| 152 | 𝒮^BLS_k `\blssigndata` | sec:cryptography → notation.tex:173 | ✓ |
| 153 | 𝒯 `\wallclock` | sec:commonera → overview.tex:87–91 | ✓ |
| 154 | 𝒰 `\subifnone` | eq:substituteifnothing → notation.tex:31 | ✓ |
| 155 | 𝒱 `\values` | sec:dictionaries → notation.tex:93–96 | ≠ index: "of a dictionary **or sequence**"; body defines only for dictionaries |
| 156 | 𝒳_n `\sext` | eq:signedextension → pvm.tex:241 | ✓ |
| 157 | 𝒴 `\banderout` | sec:cryptography, sec:bandersnatch → notation.tex:169 | ✓ |
| 158 | 𝒵_n `\fntosigned` | eq:signedfunc → pvm.tex:208 | ✓ |

## E. Values — block-context terms (definitions.tex:161–185)

| idx line | symbol | ref → body | status |
|---|---|---|---|
| 167 | 𝐀 `\ancestors` | eq:ancestors → header.tex:19 | ✓ |
| 168 | 𝐁 `\block` | eq:block → overview.tex:16 | ✓ |
| 169 | 𝐄 `\extrinsic` | eq:extrinsic → overview.tex:17 | ✓ |
| 170 | 𝐅_v `\accoutcommitment` | eq:accoutsignedcommitment → beefy.tex:7 | ✓ |
| 171 | 𝐆 `\reporters` | eq:guarantorsig → reporting_assurance.tex:287 | ✓ |
| 172 | 𝐇 `\header` | eq:header → header.tex:4 | ✓ |
| 173 | 𝐒 `\accumulationstatistics` | → accumulation.tex:414, 416 | ✓ |
| 174–175 | 𝐌, 𝐌* | sec:coresandvalidators → reporting_assurance.tex:213 | ✓ |
| 176 | 𝐑 `\justbecameavailable` | eq:availableworkreports → reporting_assurance.tex:180 | ✓; 𝐑*, 𝐑^!, 𝐑^Q (accumulation.tex) not indexed |
| 177 | 𝐓 `\isticketed` | → safrole.tex:161, 167 | ✓ |
| 178 | 𝐔 `\isaudited` | sec:auditing → auditing.tex:1 | ✓ |
| 183 | 𝐁^♮ | "See **equation** \ref{sec:bestchain}" → best_chain.tex:1 | ~ |
| 184 | 𝐁^♭ | same | ~ |

## F. State components (definitions.tex:187–239)

| idx line | symbol | ref → body | status |
|---|---|---|---|
| 191 | α | eq:authstatecomposition → authorization.tex:17 | ✓ |
| 192 | β | eq:recentspec → recent_history.tex:5 | ✓ |
| 194 | β_H | eq:recenthistoryspec → recent_history.tex:7 | ✓ |
| 195 | β_B | eq:accoutbeltspec, eq:accoutbeltdef → recent_history.tex:15, 31 | ✓ ("Merkle mountain belt") |
| 197 | γ | eq:consensusstatecomposition → safrole.tex:50 | ✓ |
| 199 | γ_A | eq:ticketaccumulatorsealticketsspec → safrole.tex:67 | ✓ |
| 200 | γ_P | eq:validatorkeys → safrole.tex:95 | ✓ index says "equivalent to those keys which constitute γ_Z" — check with safrole group |
| 201 | γ_S | → safrole.tex:67 | ✓ |
| 202 | γ_Z | eq:epochrootspec → safrole.tex:61 | ✓ |
| 204 | δ | eq:serviceaccounts → accounts.tex:6 | ✓ |
| 206 | δ† | eq:accountspostaccdef → accumulation.tex:402 | ≠ described as "post-accumulation, pre-preimage integration"; δ‡ (accumulation.tex:442) sits between δ† and preimage integration (accumulation.tex:480 `\accountspostpreimage = I(\accountspostxfer, \xtpreimages)`), and δ‡ is not indexed |
| 208 | η | eq:entropycomposition → safrole.tex:184 | ✓ |
| 209–211 | ι, κ, λ | eq:validatorkeys → safrole.tex:95 | ✓ |
| 212 | ρ | eq:reportingstate → reporting_assurance.tex:17 | ✓ |
| 214 | ρ† | eq:removenonpositive → judgments.tex:120 | ✓ |
| 215 | ρ‡ | eq:availassignmentspostassurancesdef → reporting_assurance.tex:191 | ✓ |
| 217 | σ | → overview.tex:4, 33 | ✓ |
| 218 | τ | eq:timeslotindex → safrole.tex:26 | ✓ |
| 219 | φ | eq:authstatecomposition → authorization.tex:17 | ✓ |
| 220 | ψ | eq:disputesspec → judgments.tex:20 | ✓ |
| 222–225 | ψ_B, ψ_G, ψ_W, ψ_O | judgments.tex:137, 131, 143, 149 | ✓ |
| 227 | χ | eq:privilegesspec → accounts.tex:177 | ✓ |
| 229–233 | χ_M, χ_A, χ_V, χ_R, χ_Z | all → eq:accountspostaccdef (accumulation.tex:402) | ~ that equation defines their *posterior* values; the components are introduced at accounts.tex:169–177 (eq:privilegestype/privilegesspec) |
| 235 | π | eq:activityspec → statistics.tex:10 | ≠ "activity statistics for the validators" — π also holds core and service statistics (π_C, π_S) |
| 236 | ω | eq:readyspec → accumulation.tex:35 | ✓ |
| 237 | ξ | eq:accumulatedspec → accumulation.tex:28 | ✓ |
| 238 | θ | eq:lastaccoutspec, eq:finalstateaccumulation → recent_history.tex:17, accumulation.tex:397 | ✓ |

## G. Virtual Machine components (definitions.tex:241–252)

All without references. ε → `\execst` (pvm.tex, exit reason); ν → `\immed` (pvm.tex:29); μ → overview.tex:183; ϱ → overview.tex:166; φ → overview.tex:174; ζ → `\instructions` (pvm.tex:28); ϖ → `\basicblocks` (pvm.tex:27); ı → instruction counter (pvm.tex:37 onward). Status: ✓ (owner PVM group). Missing: ϱ̃ `\gaschargedflag`, 𝔵 `\context`, ς `\segoff`, 𝔭/𝔧 program blobs, 𝐤, 𝐣, 𝐜 (deblob outputs).

## H. Constants (definitions.tex:254–304) — values vs body

Body definitions/restatements found (grep for `\C… =`/`\equiv`): only these constants have a value in the body; **all others are defined solely by the index** (the index is normative for them — the app must treat definitions.tex as the definition site).

| constant | index | body | status |
|---|---|---|---|
| 𝖠 | 8 | auditing.tex:70 "= 8" | ✓ |
| 𝖢 | 341 | recent_history.tex:21, reporting_assurance.tex:215 "= 341" | ✓ |
| 𝖣 | 19,200 | pvm_invocations.tex:62 `\Cexpungeperiod \equiv \Cmaxlookupanchorage + 4,800 = 19,200` | ✓ (index omits the derivation) |
| 𝖤 | 600 | overview.tex:223 | ✓ |
| 𝖥 | 2 | auditing.tex:110 | ✓ |
| 𝖫 | 14,400 | **header.tex:23: "\Cmaxlookupanchorage = 24 hours"** | ≠ units: body equates the slot-count constant with "24 hours" (14,400 × 6 s = 24 h, so consistent in meaning but typed wrong) — Q-NOT-25 |
| 𝖩 | 8 "maximum sum of dependency items" | reporting_assurance.tex:49, work_packages_and_reports.tex:88 "= 8" | ✓ |
| 𝖳, 𝖶_M, 𝖶_X | 128, 3,072, 3,072 | work_packages_and_reports.tex:93 | ✓ |
| 𝖯 | 6 ("See **equation** sec:epochsandslots") | overview.tex:223 | ✓ / ~ |
| 𝖶_B | 13,904,950 | work_packages_and_reports.tex:124 formula; recomputed: 13,791,360+214+32·8+62·16+35·3072+36·128 = 13,904,950 | ✓ |
| 𝖶_F | 𝖶_G + 32⌈log₂ 𝖶_X⌉ = 4488 | work_packages_and_reports.tex:116; 4104+32·12 = 4488 | ✓ |
| 𝖶_G | 4104 | work_packages_and_reports.tex:40, erasure_coding.tex:18 | ✓ |
| 𝖶_I | 13,791,360 | work_packages_and_reports.tex:117: 3072·4488+4096+64+64 = 13,791,360 | ✓ |
| 𝖶_R | 48·2^10 | reporting_assurance.tex:133 | ✓ |
| 𝖶_T | 128 | accumulation.tex:105 | ✓ |
| 𝖹_A | 2 | pvm.tex:265 | ✓ |
| 𝖹_I, 𝖹_Z | 2^24, 2^16 | pvm.tex:807 | ✓ ("See **equation** sec:standardprograminit" for 𝖹_I ~) |
| 𝖹_P | 2^12 | overview.tex:180 | ✓ |
| 𝖡_I, 𝖡_L, 𝖡_S | 10, 1, 100 | overview.tex:115 says values "left to be determined" | ≠ Q-NOT-22 |
| 𝖦_T | 16,450,000,000; "no smaller than 𝖦_A·𝖢 + Σ_{g∈𝒱(χ_Z)} g" | accumulation.tex:388 same Σ over 𝒱 (a set) | ≠ Q-NOT-10; also 47,000,000·341 = 16,027,000,000 ≤ 16.45e9 leaves 423,000,000 for χ_Z |
| 𝖦_A, 𝖦_I, 𝖦_R, 𝖧, 𝖨, 𝖪, 𝖭_V, 𝖭_O, 𝖭_P, 𝖭_D, 𝖮, 𝖰, 𝖱, 𝖲, 𝖴, 𝖶_A, 𝖶_C, 𝖸, 𝖹_C, 𝖹_J | index values | no value in body (used symbolically) | index-only definitions |
| all 𝖬_… (host-call gas) | definitions.tex:306–379 | no value in body; pvm_invocations.tex uses them | index-only definitions |
| 𝖷_… (signing contexts) | definitions.tex:381–394 | strings only in index; body uses symbols | index-only definitions |

Additional constant notes:
- 𝖬_{Y,n,c}/𝖬_{Y,n,ℓ} for n = 0…15 and 𝖬_{Y,∅}; 𝖬_{Z,i} "invalid-r" — the rule text (definitions.tex:308) says page-linear terms are `𝖬_{□,p}`, but `\CgasYl`, `\CgasArieslinear` etc. are ℓ; `\CgasGeminilinear` is `p` ✓; `\CgasBlinear` "gas per record" and `\CgasDlinear` "gas per validator" are typeset with ℓ although they are neither per-1024-octet nor per-page (Q-NOT-26).
- `\Xvalidif{#1}` (𝖷_{v}) parameterised context used in body, not in index (covers 𝖷_⊤/𝖷_⊥).

## I. Defined/used in body (or preamble) but missing from the index

Sets/types: ℕ_{a…b}, ℕ_{a…+b} (`\Nclamp`, `\Nrange`, only ℤ forms defined); ℕ_C `\coreindex`, ℕ_E `\epochindex`; 𝔹_128 `\metadatakey`; 𝔹_{𝖶_T} `\memo`; 𝔹_$ (notation.tex:147); ℍ_0 `\zerohash` (value); 𝕂_0 `\nullvalkey` (value, safrole.tex:115); ⟦𝕂⟧_𝕍 `\allvalkeys`; ⟦ℝ⟧ `\workreports`; ⟦𝕥⟧ `\defxfers`; ⟮𝕃, 𝕃⟯ `\implicationspair`; {⊥,⊤} `\bool`; ℍ^⊞ (work_packages_and_reports.tex:88); X? `\optional`; ∅, ∇; 𝔼/𝕊/ℝ gas-simulator types (pvm.tex:918–920).

Functions/operators: ℰ_M `\fnmmrencode`, ℰ_U/ℰ_E/ℰ_T/ℰ_P/ℰ_G/ℰ_C/ℰ_A/ℰ_D record encoders; ℳ_R `\fnmmrsuperpeak` (recent_history.tex:42); ℋ^#, ℳ_B^#, 𝒞^# map variants; 𝒵^{-1}, ℬ^{-1} (index mentions "superscripted −1" ✓); `bits(·)` and `bits^{-1}` (notation.tex:141, merklization.tex:150–167); last(·); ≺; ⫰; ⥼; ⌢, ++, ⁀; →s^n, ←s^n; ᵀ; ≀ ordering; ⇠; f^#; s^↺; Ψ_H^*; deblob; Ω⟨·⟩ `\contextmutator`; P(·) `\rnp`, Z(·) `\rnq` (page/zone rounding, pvm.tex); E, Q, P (local accumulation functions — by design local).

Values/state: 𝐄_T, 𝐄_P, 𝐄_G, 𝐄_A, 𝐄_D, 𝐄_V, 𝐄_C, 𝐄_F (extrinsic components — **notable omission**); 𝐈 `\incomingreports`; 𝐇⁻ `\parentheader`; 𝐇⁰, σ⁰; η_0 `\entropyaccumulator`; β† and β_H† (eq:betadagger); δ‡; ρ′ as intermediate; π_V, π_L, π_C, π_S; ξ with overbrace `\accumulatedcup`; 𝐑*, 𝐑^!, 𝐑^Q; ϱ̃, 𝔵, ς (PVM).

## J. Summary of mismatches (index says X, body says Y)

1. ⟨K→V⟩ "partial bijection" — body: partial function (not injective). Q-NOT-1.
2. 𝔽 "set of finite fields" — body: 𝔽_q a finite field.
3. ℕ_P "≡ ℕ_{2^32−2}, see eq:serviceaccount" — body has no definition. Q-NOT-23.
4. 𝒱 "of a dictionary or sequence" — body: dictionaries only.
5. 𝕍_μ / 𝕍*_μ ref → PVM appendix; definition is overview.tex:184.
6. δ† description skips δ‡; δ‡ not indexed.
7. χ_* refs → posterior-definition equation rather than the type definition.
8. π "activity statistics for the validators" — body: validators, cores, services.
9. 𝖫 = 14,400 (slots) vs header.tex:23 "𝖫 = 24 hours". Q-NOT-25.
10. 𝖡_I/𝖡_L/𝖡_S values given in the index vs overview.tex:115 "left to be determined". Q-NOT-22.
11. 𝖦_T lower bound uses Σ over 𝒱(χ_Z) (a set). Q-NOT-10.
12. Typos: "Note used for the set of real numbers" (→ Not), "representating", "See section \ref{eq:…}", "See equation \ref{sec:…}" (×5: lines 83, 183, 184, 280, 300), "total gas allocated across for all Accumulation" (line 268). Q-NOT-24.
13. Index VM-components list says ε is "the exit-reason resulting from all machine state transitions" — fine; but uses `\varepsilon` directly, not `\execst` (cosmetic).
