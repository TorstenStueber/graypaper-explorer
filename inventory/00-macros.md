# 00 — Macros (preamble.tex, context.tex, and macros defined inside text/*.tex)

Source: graypaper 0.8.0 (commit 561d3c5). Generated with a script (counts are mechanical, comments stripped) and then annotated by hand. Meanings of the *symbols* the macros denote are in 01-notation.md and in the per-section inventories; this file is about the macro layer.

Column legend for the big table at the end:
- **uses body/index/preamble**: number of occurrences in `text/*.tex` excluding `definitions.tex` / in `definitions.tex` (Index of Notation) / inside other preamble macros. "UNUSED" = zero everywhere; "index only" = only in the Index of Notation; "only via other macros" = used only as a building block.
- **full expansion**: zero-argument macros recursively expanded (`\left`/`\right` kept as is). This is the glyph that actually prints.
- **KaTeX**: "direct" = expansion uses only things KaTeX renders; otherwise the problems found (package-specific glyph, TeX primitive, optional argument, `¬` in name, …). Checked by token list, not by actually running KaTeX — verify when building.

## Packages and global settings that matter for rendering (preamble.tex:1–60)

- `mathabx`, `MnSymbol`, `mathbbol`, `stmaryrd`-like glyphs: source of `\nwspoon`, `\sespoon`, `\downspoon`, `\lsem`/`\rsem`, `\langlebar`/`\ranglebar`, `\lwavy`/`\lWavy`, `\wideparen`, `\lightning`, `\Taurus`/`\Aries`/`\Gemini` (zodiac, from mathabx (inferred)), and lowercase blackboard (`\mathbb{b}`, `\mathbb{t}` from `mathbbol`). None of these exist in KaTeX → need Unicode/`\htmlClass` shims.
- `mathtools` (`\mathrlap`, `\coloneqq`-style), `accents` (`\accentset` → shim to `\overset`), `nicefrac` (`\nicefrac` → shim to `{}^{a}\!/_{b}` or `\tfrac`), `stackengine` (`\stackMath`, `\stacktype`, `\stackgap` set but no stack macro used in text), `bm` (`\bm` — KaTeX supports).
- **`\left`/`\right` are globally redefined** (preamble.tex:119–122) to `\mathopen{}\mathclose\bgroup\originalleft … \aftergroup\egroup\originalright` (spacing fix). KaTeX: ignore, use plain `\left`/`\right`.
- `\catcode`\¬=11` (preamble.tex:53): `¬` is a *letter*, so macro names such as `\wr¬core`, `\sa¬balance` are single control sequences. KaTeX macro names cannot contain `¬`; the build must rename them (e.g. `¬`→`_` is not allowed either; suggest `\wrCore`-style CamelCase or a pre-expansion pass).
- `\H` (preamble.tex:761) **redefines** LaTeX's `\H` (Hungarian umlaut accent) to `\mathbf{H}`; `\S` is redefined in pvm.tex:25 to `\token{S}` (shadows §); `\hash` is `\renewcommand` (369) — a `\hash` existed from a package. `\B`, `\T`, `\A`, `\SP`, `\RA` are short single-letter macros (pvm.tex) — collide easily with KaTeX built-ins? (`\T` none; `\S` is KaTeX's §.)
- `context.tex` (input at preamble.tex:923) renews `\jamdraftversionstring` to append `$^\Delta$` and empties `\makegpbackground` — print-only, no semantic content.
- Equation numbering `\numberwithin{equation}{section}` — equation numbers are `section.n`; the app should key by `\label`, not by number.

## Macros that need a KaTeX shim (summary)

| macro(s) | problem | suggested shim |
|---|---|---|
| `\superimpose` | `\ooalign` | unused → drop |
| `\doubleplus` / `\append` / `\drawplusplus` | hand-drawn ⧺ with `\vrule`/`\hrule` | `\mathbin{+\!\!\!+}` or Unicode `⧺` |
| `\seqminusl`, `\seqminusr`, `\disjoint` | MnSymbol spoons `\nwspoon`, `\sespoon`, `\downspoon` | Unicode ⥼/⥽?? (no exact Unicode for nwspoon; use `\setminus` with class) / `⫰`; decide visually |
| `\anglebar` → `\dictionary` | mathabx `\langlebar`/`\ranglebar` | `\left\langle\!\vert … \vert\!\right\rangle` |
| `\sequence` | `\lsem`/`\rsem`, optional arg `[#1]` | `\llbracket … \rrbracket_{#1}`; pre-expand the optional arg |
| `\orderby`, `\orderuniqby` (via `\sqorderby`, `\sqorderuniqby`) | `\lwavy`, `\lWavy` with `\middle` | `\wr`/ `\,\wr\,` or Unicode ≀ / ⫶; `\middle` works in KaTeX |
| `\orderedin` | `\mathrlap{<}{\scalebox…{-}}` | Unicode `⊸`/`⇠`? use `\mathrel{\lessdot}`-like; or `\htmlClass` |
| `\concatall` | `\wideparen` | `\overgroup` or `\overparen` (KaTeX) |
| `\tricolon` → `\is` | `\vcenter`, `\scalebox`, `\offinterlineskip` | `\mathrel{\vcenter{…}}` → `\mathrel{:\!\!:}` or Unicode `⦂`/▸ stacked; simplest `\mathrel{⁝}` |
| `\panic` | `\lightning` | Unicode ↯ (`\text{↯}`) |
| `\fault` | `\raisebox`+`\rotatebox{180}{\textsf F}` | Unicode Ⅎ (`\text{Ⅎ}`) |
| `\maybe` | `\text{¿}` | KaTeX OK with `\text{¿}`; defined at serialization.tex:61 (serialization discriminator), not in notation |
| `\Jam`, `\token`, `\nb`, `\eg`, … | text mode, `\textsc`, `\xspace`, `\raisebox` | prose only; render as plain text |
| `\twothirds`, `\onethird`, `\fnfrac` | `\nicefrac` | `\tfrac` / `{}^2\!/\!{}_3` |
| `\edsignature`, `\bssignature`, `\bsringproof`, `\blssignature`, `\bskey`, `\ringroot`, `\blskey`, `\blssigndata`, `\bssignaturebase`, `\bsringproofbase`, `\blssignaturebase` | `\accentset{…}` (accents pkg) | `\overset{\backsim}{\mathbb V}` etc. (`\overset` is KaTeX) |
| `\bitstring`, `\defxfer`, `\defxfers` | `\mathbb{b}`, `\mathbb{t}` lowercase blackboard (mathbbol) | KaTeX `\mathbb` lowercase does not render → Unicode 𝕓 (U+1D553), 𝕥 (U+1D565) via `\text{}` or `\htmlClass` + font |
| `\CgasTaurus`, `\CgasAries*`, `\CgasGemini*` and in-text `\Omega_\Taurus`, `\Omega_\Aries`, `\Omega_\Gemini` | zodiac glyphs | Unicode ♉ ♈ ♊ |
| `\fold` | `\thicksim` + negative spacing + `\int` | only used in commented-out text → drop |
| `\left`, `\right` | redefined | ignore redefinition |
| `\abracegrouptwo` | `array` with `@{}` col spec and `\\[14pt]` | KaTeX supports `array` and `aligned`; `@{}` not supported → rewrite as nested `aligned` |
| `\deffunc` | `\vphantom{x'_i}` | KaTeX OK |
| all `\X¬Y` names | `¬` in the macro name | rename in the shim macro table |
| `\sequence`, `\fnencode`, `\fndecode`, `\encode`, `\decode`, `\bitstring`, `\blob`, `\hash`, `\ramaccess`, `\valkey`, `\abracegroup`, `\abracegroupboth` | optional first argument `[]` | KaTeX `\newcommand`/macros option supports `#1` only (no optional args) → pre-expand in a preprocessor or define two variants |

## Macros never used in the body (text/*.tex)

Generated; "UNUSED" means also not in the index and not used by another macro. Comment-only uses do not count.

| macro | line | note |
|---|---|---|
| `\theequation`, `\stacktype`, `\stackgap` | 36, 43, 44 | layout settings (renewcommands), not notation |
| `\superimpose` | 54 | dead |
| `\Ie` | 66 | prose helper, dead |
| `\seqminusr` | 82 | right-most-element sequence subtraction; never defined in prose nor used — `\seqminusl` is defined (notation.tex:138) |
| `\fold` | 93 | only in commented-out text notation.tex:22–28 |
| `\fnfrac` | 147 | dead (`\ffrac` used instead) |
| `\suchthat` | 165 | dead |
| `\ss¬xferral` | 656 | field `t` of service statistics (transfers) — dead; suggests a removed statistics component (see Q-NOT-14) |
| `\B` | 690 | alias of `\block`, dead |
| `\theancestors` | 693 | alias of `\ancestors`, dead |
| `\availassignmentspre` | 850 | alias of `\availassignments` (ρ), dead |
| `\makegpbackground` | 913 | print-only (and emptied in context.tex) |
| `\fntosigned` (index only) | 199 | `\mathcal Z_n`: used in body only through `\signfunc`/`\signedn`; the index writes `\fntosigned{n}` directly — fine |

Building-block-only macros (used only inside other macros): `\drawplusplus`, `\doubleplus`, `\anglebar`, `\orderuniqby`, `\with`, `\tricolon`, `\ang`, `\bracegroupboth`, `\fngetringroot`, `\fnsigndata`, `\fnbanderout`, `\unsignedn`, `\ramaccess`, `\signaturebase` & accented bases, the common-field macros `\¬authorizer`, `\¬authtrace`, `\¬bundlelen`, `\¬context`, `\¬entryindex`, `\¬gaslimit`, `\¬packagehash`, `\¬partialstate`, `\¬payloadhash`, `\¬result`, `\¬segroot`, `\¬signature`, `\¬validity`, `\¬workreport`, `\theblock`, `\XT`, `\jamdraftversion*`.

## Glyphs produced by more than one macro

### Aliases (same meaning — harmless, the app should pick one canonical node)
`\accounts`=`\accountspre` (δ); `\accountspostpreimage`=`\accountspost` (δ′); `\availassignments`=`\availassignmentspre` (ρ); `\block`=`\theblock`=`\B` (**B**); `\header`=`\theheader`=`\H` (**H**); `\extrinsic`=`\theextrinsic`=`\XT` (**E**); `\ancestors`=`\theancestors` (**A**); `\pg¬code`=`\pvm¬blob` (𝔭); `\jamdraftversion`=`\jamdraftversionstring`; record-prefixed field macros that alias a common field (e.g. `\wr¬core`=`\¬core`, `\ot¬authorizer`=`\¬authorizer`) — intentional "shared label" design (preamble.tex:432–434).

### Real overloads (same glyph, different meaning)
| glyph | macros / uses | hazard |
|---|---|---|
| 𝕍 `\mathbb{V}` | `\valcount` (validator-count set, safrole.tex:101); `\signaturebase` (base of all signature-set glyphs; bare only inside accents); `\ramaccess[#1]` → `\readable{μ}`=𝕍_μ, `\writable{μ}`=𝕍_μ^* | 𝕍 alone = validator counts, 𝕍_μ = readable RAM indices; and the signature sets are 𝕍 with an accent. Readers can confuse 𝕍_k⟨m⟩-style. |
| ℍ `\hash` | ℍ = 32-octet set; `\zerohash` = ℍ_0 is a **value** (all-zero hash) typeset like a parameterised set | set vs element under the same glyph |
| 𝕂 `\valkey` | 𝕂 set; `\nullvalkey` = 𝕂_0 is a value (null validator key, safrole.tex:115–119) | same as ℍ_0 |
| 𝔼, 𝕊, ℝ | `\workerror` 𝔼 / `\partialstate` 𝕊 / `\workreport` ℝ (preamble) **vs** pvm.tex:918–920 `\execunits¬ty` 𝔼, `\gas¬sim¬ty` 𝕊, `\rob¬entry¬ty` ℝ (gas-cost simulator) | **cross-section overload**: same blackboard letters redefined locally in the PVM gas-model appendix |
| 𝔵 / 𝔛 | `\context` 𝔵 (host-call context) vs pvm.tex:909 `\gas¬sim` 𝔛 | similar glyph, different thing |
| α | `\authpool` (state α) **vs** erasure_coding.tex:84 generator of 𝔽_{2^16}/𝔽_2 written `\authpool` | **cross-section overload via macro misuse** (Q-NOT-9) |
| 𝐌 / 𝖬 | `\guarantorassignments` 𝐌 (bold) vs `\Cgas…` 𝖬 (sans) | different typefaces, OK, but easy to confuse when rendered small |
| ℰ | `\fnencode` ℰ (serialization) with subscripts: ℰ_M = `\fnmmrencode`, ℰ_U, ℰ_E, ℰ_T, ℰ_P, ℰ_G, ℰ_C, ℰ_A, ℰ_D (record encoders), and ℰ_n (fixed-length integer encoding, n a number) | letter subscripts name encoders, numeric subscripts are lengths — ℰ_4 vs ℰ_A |
| ℳ | `\fnmerklizecd` ℳ, `\fnmerklizewb` ℳ_B, `\fnmerklizestate` ℳ_σ, `\fnmmrsuperpeak` ℳ_R | four functions under one letter |
| ℋ | `\fnblake` ℋ vs `\fnkeccak` ℋ_K | fine, but ℋ^# (`\blakemany`) is a map |
| 𝒮 | `\fnsigndata` (bare) with bar (Ed25519) and BLS accent | no Bandersnatch signing function, see Q-NOT-19 |
| B (italic) | `\makebundle` B (bundle function) vs accumulation.tex:2 `\local¬fnservouts` B vs overview.tex:8 "$B$ is some valid block" (should be bold 𝐁 `\block`) | Q-NOT-6 |
| P (italic) | `\rnp{#1}` = P(·) (page rounding), `\¬parent` header field H_P, header.tex:10 `\fngetparent` P, accumulation.tex:1 `\local¬fnsrmap` P, work_packages_and_reports.tex:9 `\pagedproofs` P | many local Ps |
| I, Y, T, U, L, … (italic capitals) | `\local¬fnprovide` I, `\countupexports` I, serialization `\encodeimportref` I; header field H_I `\¬authorindex`; etc. | local functions by design (notation.tex:8), but some are referenced across sections |
| φ / ϕ | `\authqueue` φ (`\phi`) vs `\registers` φ (`\varphi`) | visually close; φ′ vs φ′ in PVM contexts |
| ρ / ϱ | `\availassignments` ρ vs `\gascounter` ϱ (`\varrho`) | visually close |
| σ / ς | `\thestate` σ vs `\segoff` ς | |
| ε | `\execst` ε (`\varepsilon`, exit reason) | index calls it ε |
| ¿ / ? | `\maybe` (¿X) vs `\optional` (X?) | `\optional` = set ∪ {∅} (notation.tex:47); `\maybe` = serialization discriminator (serialization.tex:61) — different things, similar look |
| [ ] | `\sq` (sequence literal), `\subb` (subscript-by-index), `\order` (ordering of a set) all `\left[ … \right]` | Q-NOT-12 |
| mod | `\rem` (notation.tex:59) vs `\bmod` used in body (e.g. accumulation.tex:88, pvm_invocations.tex:264) | two notations for the same operator |
| record-field letters | many single letters reused across records (e.g. `s` = service index, signature, state-root, source, anchor-post-state, …) | normal for records; within one record no collisions found except intended shared ones. Full list in coll.md section below. |

### Field-letter reuse (zero-arg macros with identical expansion), generated
| glyph | macros |
|---|---|
| `\delta` | `\accounts`, `\accountspre` |
| `\delta'` | `\accountspostpreimage`, `\accountspost` |
| `\jamdraftversionraw\!\!\!\!` | `\jamdraftversion`, `\jamdraftversionstring` |
| `\mathbb{V}` | `\valcount`, `\signaturebase` |
| `\mathbf{A}` | `\ancestors`, `\theancestors` |
| `\mathbf{B}` | `\block`, `\theblock`, `\B` |
| `\mathbf{E}` | `\extrinsic`, `\theextrinsic`, `\XT` |
| `\mathbf{H}` | `\header`, `\theheader`, `\H` |
| `\mathbf{a}` | `\ram¬access`, `\saX`, `\pr¬assigners`, `\aaX` |
| `\mathbf{c}` | `\¬context`, `\wp¬context`, `\wr¬context`, `\sa¬code`, `\pvm¬module¬map` |
| `\mathbf{d}` | `\wr¬digests`, `\wdX`, `\ps¬accounts`, `\xp¬data` |
| `\mathbf{e}` | `\¬partialstate`, `\im¬state`, `\psX`, `\ao¬poststate` |
| `\mathbf{g}` | `\gX`, `\aa¬guarantee` |
| `\mathbf{i}` | `\wi¬importsegments`, `\ps¬stagingset` |
| `\mathbf{j}` | `\wp¬authtoken`, `\xv¬judgments` |
| `\mathbf{l}` | `\¬result`, `\wr¬srlookup`, `\wd¬result`, `\ot¬result`, `\sa¬requests` |
| `\mathbf{p}` | `\im¬provisions`, `\wpX`, `\wc¬prerequisites`, `\sa¬preimages`, `\rh¬reportedpackagehashes`, `\ao¬provisions` |
| `\mathbf{r}` | `\¬workreport`, `\wrX`, `\g¬workreport` |
| `\mathbf{s}` | `\im¬self`, `\wr¬avspec`, `\sa¬storage` |
| `\mathbf{t}` | `\¬authtrace`, `\im¬xfers`, `\wr¬authtrace`, `\ot¬authtrace`, `\ao¬defxfers` |
| `\mathbf{u}` | `\pg¬ram`, `\wp¬authcode` |
| `\mathbf{w}` | `\im¬modifiedaccounts`, `\wp¬workitems`, `\wiX`, `\ao¬modifiedaccounts` |
| `\mathbf{x}` | `\imX`, `\wi¬extrinsics`, `\otX`, `\asX`, `\wcX`, `\ps¬privileges` |
| `\mathbf{y}` | `\¬payload`, `\imY`, `\wi¬payload` |
| `\mathfrak{p}` | `\pg¬code`, `\pvm¬blob` |
| `\rho` | `\availassignments`, `\availassignmentspre` |
| `a` | `\¬authorizer`, `\wp¬authorizer`, `\wi¬accgaslimit`, `\wr¬authorizer`, `\g¬credential`, `\ot¬authorizer`, `\wc¬anchorhash`, `\sa¬lastacc`, `\dx¬amount`, `\ss¬accumulation`, `\vs¬assurances`, `\xv¬epochindex` |
| `b` | `\wc¬anchoraccoutlog`, `\sa¬balance`, `\vk¬bs`, `\vs¬blocks`, `\rh¬accoutlogsuperpeak` |
| `c` | `\¬codehash`, `\¬core`, `\wi¬codehash`, `\wr¬core`, `\wd¬codehash`, `\sa¬codehash`, `\cX` |
| `d` | `\sa¬supervisorcreated`, `\dx¬dest`, `\cs¬daload`, `\vs¬preimagesize` |
| `e` | `\¬entryindex`, `\¬exportcount`, `\¬segroot`, `\st¬entryindex`, `\wi¬exportcount`, `\wd¬exportcount`, `\ot¬segroot`, `\as¬segroot`, `\vk¬ed`, `\cs¬exportcount`, `\ss¬exportcount`, `\xt¬entryindex` |
| `f` | `\¬offenderindex`, `\sa¬gratis`, `\xa¬availabilities`, `\xc¬offenderindex`, `\xf¬offenderindex` |
| `g` | `\¬gaslimit`, `\wi¬refgaslimit`, `\wr¬authgasused`, `\wd¬gaslimit`, `\ot¬gaslimit`, `\sa¬minaccgas`, `\dx¬gas`, `\vs¬guarantees` |
| `h` | `\pg¬handle`, `\wp¬authcodehost`, `\rh¬headerhash` |
| `i` | `\¬importcount`, `\pg¬pc`, `\im¬nextfreeid`, `\wd¬importcount`, `\sa¬items`, `\cs¬importcount`, `\ss¬importcount`, `\xvj¬judgeindex` |
| `l` | `\¬bundlelen`, `\as¬bundlelen`, `\wc¬lookupanchorhash`, `\vk¬bls`, `\cs¬bundlelen` |
| `m` | `\sa¬minmemogas`, `\dx¬memo`, `\vk¬metadata`, `\pr¬manager` |
| `n` | `\as¬segcount`, `\wc¬anchortime` |
| `p` | `\¬packagehash`, `\ot¬packagehash`, `\as¬packagehash`, `\sa¬parent`, `\cs¬popularity`, `\ss¬provision`, `\vs¬preimagecount`, `\xt¬proof` |
| `r` | `\¬reporthash`, `\wc¬lookupanchorpoststate`, `\sa¬created`, `\pr¬registrar`, `\ss¬refinement`, `\xv¬reporthash`, `\xc¬reporthash`, `\xf¬reporthash` |
| `s` | `\¬serviceindex`, `\¬signature`, `\im¬id`, `\wi¬serviceindex`, `\wd¬serviceindex`, `\wc¬anchorpoststate`, `\dx¬source`, `\rh¬stateroot`, `\xa¬signature`, `\xp¬serviceindex`, `\xvj¬signature`, `\xc¬signature`, `\xf¬signature` |
| `t` | `\g¬timeslot`, `\wc¬lookupanchortime`, `\sa¬minbalance`, `\ss¬xferral`, `\vs¬tickets`, `\aa¬timestamp`, `\rh¬timeslot` |
| `u` | `\¬gasused`, `\wp¬authcodehash`, `\wd¬gasused`, `\as¬erasureroot`, `\sa¬supervisor`, `\dx¬destsupervisor`, `\cs¬gasused`, `\ao¬gasused` |
| `v` | `\¬validity`, `\as¬erasureshards`, `\pr¬delegator`, `\xa¬assurer`, `\xvj¬validity`, `\xf¬validity` |
| `x` | `\¬xtcount`, `\stX`, `\wd¬xtcount`, `\sa¬supervisorbalance`, `\dxX`, `\cs¬xtcount`, `\ss¬xtcount` |
| `y` | `\¬payloadhash`, `\im¬yield`, `\st¬id`, `\wd¬payloadhash`, `\ot¬payloadhash`, `\ao¬yield` |
| `z` | `\¬xtsize`, `\wd¬xtsize`, `\cs¬xtsize`, `\ss¬xtsize` |
## Macros defined inside text/*.tex (owned by other groups; listed here for the KaTeX macro table)

`grep -n '\\newcommand\|\\renewcommand' text/*.tex`: accumulation.tex:1–9, 199–202 (`\local¬…` local functions P, B, U, Y, I, T, n, **u**, **t**, **d**, **i**, **q**, `\local¬acc`=Δ); auditing.tex:35–37; best_chain.tex:5–6 (`\final`=♮, `\best`=♭); erasure_coding.tex:4–5 (`\join`, `\spl`); judgments.tex:90–92 (`\verdicts`, `\vs¬reporthash`, `\vs¬valid` — **prefix `vs¬` also used in preamble for validator statistics**); header.tex:10–11 (`\fngetparent`); pvm.tex:6–34, 89, 890–937, 1192–1226 (instruction tables, gas simulator incl. 𝔼/𝕊/ℝ overloads); reporting_assurance.tex:309; statistics.tex:149–152; serialization.tex:129–131 (`\encoderesult` O, `\encodeimportref` I); work_packages_and_reports.tex:3–13, 210. These are page-local in LaTeX but **global after definition** (LaTeX `\newcommand` is not scoped to a section), so e.g. `\local¬acc` would clash if reused; they are not redefined, so no actual clash was found.

# Full macro table (preamble.tex)

## (preamble header)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 36 | `\theequation` | 0 | `\thesection.\arabic{equation}` | `\thesection.\arabic{equation}` | 0/0/0 **UNUSED** |  | direct |  |
| 43 | `\stacktype` | 0 | `L` | `L` | 0/0/0 **UNUSED** |  | direct |  |
| 44 | `\stackgap` | 0 | `8pt` | `8pt` | 0/0/0 **UNUSED** |  | direct |  |
| 54 | `\superimpose` | 2 | `(multi-line, see preamble.tex:54)` | `(multi-line, see preamble.tex:54)` | 0/0/0 **UNUSED** |  | multi-line TeX-level definition: needs hand-written shim |  |

## Typical typography

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 63 | `\eg` | 0 | `e.g.\@\xspace` | `e.g.\@\xspace` | 18/0/0 | auditing, discussion, notation, serialization | xspace (xspace); @ (text) |  |
| 64 | `\Eg` | 0 | `E.g.\@\xspace` | `E.g.\@\xspace` | 6/0/0 | notation, overview | xspace (xspace); @ (text) |  |
| 65 | `\ie` | 0 | `i.e.\@\xspace` | `i.e.\@\xspace` | 33/0/0 | accounts, accumulation, auditing, authorization, discussion, erasure_coding … | xspace (xspace); @ (text) |  |
| 66 | `\Ie` | 0 | `I.e.\@\xspace` | `I.e.\@\xspace` | 0/0/0 **UNUSED** |  | xspace (xspace); @ (text) |  |
| 67 | `\etc` | 0 | `\&c.\@\xspace` | `\&c.\@\xspace` | 1/0/0 | auditing | xspace (xspace); @ (text) |  |
| 68 | `\nb` | 0 | `\textsc{nb}\@\xspace` | `\textsc{nb}\@\xspace` | 1/0/0 | pvm_invocations | textsc (text); xspace (xspace); @ (text) |  |
| 69 | `\twothirds` | 0 | `\ensuremath{\nicefrac{2}{3}}` | `\ensuremath{\nicefrac{2}{3}}` | 7/0/0 | auditing, judgments, reporting_assurance, work_packages_and_reports | nicefrac (nicefrac); ensuremath (no-op in KaTeX (strip)) |  |
| 70 | `\onethird` | 0 | `\ensuremath{\nicefrac{1}{3}}` | `\ensuremath{\nicefrac{1}{3}}` | 3/0/0 | auditing, judgments | nicefrac (nicefrac); ensuremath (no-op in KaTeX (strip)) |  |

## Some symbols

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 73 | `\drawplusplus` | 3 | `(multi-line, see preamble.tex:73)` | `(multi-line, see preamble.tex:73)` | 0/0/1 *(only via other macros)* |  | multi-line TeX-level definition: needs hand-written shim |  |

## Poor man's typography

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 78 | `\doubleplus` | 0 | `\mathrel{\drawplusplus {7pt}{0.6pt}{5pt}}` | `\mathrel{\drawplusplus {7pt}{0.6pt}{5pt}}` | 0/0/1 *(only via other macros)* |  | drawplusplus (custom rule-drawing) |  |
| 79 | `\concat` | 0 | `\ensuremath{\frown}` | `\ensuremath{\frown}` | 103/0/0 | accumulation, auditing, beefy, erasure_coding, guaranteeing, judgments … | ensuremath (no-op in KaTeX (strip)) |  |
| 80 | `\append` | 0 | `\ensuremath{\doubleplus}` | `\ensuremath{\mathrel{\drawplusplus {7pt}{0.6pt}{5pt}}}` | 10/0/0 | auditing, authorization, merklization, notation, pvm, pvm_invocations … | drawplusplus (custom rule-drawing); ensuremath (no-op in KaTeX (strip)) |  |
| 81 | `\seqminusl` | 0 | `\nwspoon` | `\nwspoon` | 2/0/0 | authorization, notation | nwspoon (MnSymbol) |  |
| 82 | `\seqminusr` | 0 | `\sespoon` | `\sespoon` | 0/0/0 **UNUSED** |  | sespoon (MnSymbol) |  |
| 83 | `\disjoint` | 0 | `\downspoon` | `\downspoon` | 4/0/0 | judgments, notation, safrole | downspoon (MnSymbol) |  |
| 84 | `\anglebar` | 1 | `\left\langlebar#1\right\ranglebar` | `\left\langlebar#1\right\ranglebar` | 0/0/1 *(only via other macros)* |  | langlebar (mathabx); ranglebar (mathabx) |  |

## Misc text typography

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 87 | `\token` | 1 | `\text{{\small \texttt{#1}}}` | `\text{{\small \texttt{#1}}}` | 365/10/0 | auditing, beefy, merklization, pvm, pvm_invocations, reporting_assurance … | small (text-size) |  |
| 88 | `\Jam` | 0 | `\raisebox{-1.2pt}{J}\textsc{am}\@\xspace` | `\raisebox{-1.2pt}{J}\textsc{am}\@\xspace` | 93/1/0 | abstract, accounts, ack, auditing, authorization, conclusion … | raisebox (graphicx (KaTeX has \raisebox for text only)); textsc (text); xspace (xspace); @ (text) |  |

## Some typogrphy for irregular operations

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 91 | `\rem` | 0 | `\ \text{\scriptsize{\%}}\ ` | `\ \text{\scriptsize{\%}}\ ` | 4/0/0 | erasure_coding, notation | scriptsize (text-size) |  |
| 92 | `\remainder` | 0 | `\text{\hspace{2pt}\footnotesize{\textsf{R}}\hspace{2pt}}` | `\text{\hspace{2pt}\footnotesize{\textsf{R}}\hspace{2pt}}` | 4/0/0 | notation, safrole | footnotesize (text-size) |  |
| 93 | `\fold` | 0 | `\ \thicksim\mathchoice{\!\!\!\!\!\!\!}{\!\!\!\!\!\!}{\!\!\!\!\!\!}{\!\!\!\!\!\!}\int` | `\ \thicksim\mathchoice{\!\!\!\!\!\!\!}{\!\!\!\!\!\!}{\!\!\!\!\!\!}{\!\!\!\!\!\!}\int` | 0/0/0 **UNUSED** |  | direct |  |
| 94 | `\order` | 1 | `\left[#1\right]` | `\left[#1\right]` | 1/0/0 | notation | direct |  |
| 95 | `\orderby` | 2 | `#2\,\middle\lwavy\,#1` | `#2\,\middle\lwavy\,#1` | 3/0/1 | merklization, serialization | lwavy (MnSymbol/mathabx) |  |
| 96 | `\orderuniqby` | 2 | `#2\,\middle\lWavy\,#1` | `#2\,\middle\lWavy\,#1` | 0/0/1 *(only via other macros)* |  | lWavy (MnSymbol/mathabx) |  |
| 97 | `\sqorderby` | 2 | `\sq{\orderby{#1}{#2}}` | `\sq{\orderby{#1}{#2}}` | 9/0/0 | erasure_coding, merklization, notation, safrole | direct |  |
| 98 | `\sqorderuniqby` | 2 | `\sq{\orderuniqby{#1}{#2}}` | `\sq{\orderuniqby{#1}{#2}}` | 11/0/0 | accumulation, judgments, notation, reporting_assurance, safrole | direct |  |
| 99 | `\orderedin` | 0 | `\ensuremath{\mathrel{\mathrlap{<}{\scalebox{0.95}[1]{$-$}}}}` | `\ensuremath{\mathrel{\mathrlap{<}{\scalebox{0.95}[1]{$-$}}}}` | 67/0/0 | accumulation, auditing, erasure_coding, header, judgments, merklization … | scalebox (graphicx); ensuremath (no-op in KaTeX (strip)) |  |

## Encoding types with a length prefix

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 101 | `\var` | 1 | `\left\updownarrow#1\right.\!` | `\left\updownarrow#1\right.\!` | 59/0/0 | header, merklization, pvm, pvm_invocations, serialization, work_packages_and_reports | direct |  |

## Helpful symbols for the protocol.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 104 | `\oog` | 0 | `\infty` | `\infty` | 25/0/0 | overview, pvm, pvm_invocations, reporting_assurance | direct |  |
| 105 | `\error` | 0 | `\nabla` | `\nabla` | 53/0/0 | notation, pvm, pvm_invocations, work_packages_and_reports | direct |  |
| 106 | `\panic` | 0 | `\lightning` | `\lightning` | 52/0/0 | overview, pvm, pvm_invocations, reporting_assurance, serialization | lightning (stmaryrd/MnSymbol) |  |
| 107 | `\badexports` | 0 | `\circledcirc` | `\circledcirc` | 3/0/0 | reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 108 | `\oversize` | 0 | `\circleddash` | `\circleddash` | 3/0/0 | reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 109 | `\host` | 0 | `\hbar` | `\hbar` | 12/0/0 | overview, pvm, pvm_invocations | direct |  |
| 110 | `\halt` | 0 | `\blacksquare` | `\blacksquare` | 13/0/0 | overview, pvm, pvm_invocations | direct |  |
| 111 | `\fault` | 0 | `\text{\raisebox{6pt}{\rotatebox{180}{\textsf{F}}}}` | `\text{\raisebox{6pt}{\rotatebox{180}{\textsf{F}}}}` | 10/0/0 | overview, pvm, pvm_invocations | rotatebox (graphicx); raisebox (graphicx (KaTeX has \raisebox for text only)) |  |

## Making types be optional

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 114 | `\none` | 0 | `\emptyset` | `\emptyset` | 139/0/2 | accounts, accumulation, auditing, header, judgments, merklization … | direct |  |
| 115 | `\maybe` | 1 | `\mathord{\text{¿}}#1` | `\mathord{\text{¿}}#1` | 5/0/0 | merklization, serialization | direct |  |
| 116 | `\optional` | 1 | `#1\bm{?}` | `#1\bm{?}` | 19/0/0 | accounts, accumulation, auditing, header, merklization, notation … | direct |  |

## Tuples, sequences, and sets.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 121 | `\left` | 0 | `\mathopen{}\mathclose\bgroup\originalleft` | `\mathopen{}\mathclose\bgroup\originalleft` | 10/0/50 | accumulation, erasure_coding, header, pvm, pvm_invocations, reporting_assurance … | bgroup (TeX); redefines a LaTeX primitive/command |  |
| 122 | `\right` | 0 | `\aftergroup\egroup\originalright` | `\aftergroup\egroup\originalright` | 10/0/50 | accumulation, erasure_coding, header, pvm, pvm_invocations, reporting_assurance … | aftergroup (TeX); redefines a LaTeX primitive/command |  |
| 123 | `\with` | 0 | `\;\middle\vert\;` | `\;\middle\vert\;` | 0/0/1 *(only via other macros)* |  | direct |  |
| 124 | `\tricolon` | 0 | `(multi-line, see preamble.tex:124)` | `(multi-line, see preamble.tex:124)` | 0/0/1 *(only via other macros)* |  | multi-line TeX-level definition: needs hand-written shim |  |
| 129 | `\tup` | 1 | `\left(#1\right)` | `\left(#1\right)` | 547/0/2 | accounts, accumulation, erasure_coding, guaranteeing, header, judgments … | direct |  |
| 130 | `\tuple` | 1 | `\!\left\lgroup#1\right\rgroup\!` | `\!\left\lgroup#1\right\rgroup\!` | 118/0/2 | accounts, accumulation, erasure_coding, header, judgments, merklization … | direct |  |
| 131 | `\is` | 2 | `#1\tricolon#2` | `#1\tricolon#2` | 103/0/0 | accumulation, notation, pvm, pvm_invocations, recent_history, reporting_assurance … | direct |  |
| 132 | `\isa` | 2 | `#1\in #2` | `#1\in #2` | 142/0/0 | accounts, accumulation, notation, overview, pvm, pvm_invocations … | direct |  |
| 133 | `\sq` | 1 | `\left[#1\right]` | `\left[#1\right]` | 224/0/2 | accounts, accumulation, auditing, erasure_coding, header, judgments … | direct |  |
| 134 | `\sequence` | 2 opt[] | `\left\lsem#2\right\rsem_{#1}` | `\left\lsem#2\right\rsem_{#1}` | 126/0/3 | accounts, accumulation, auditing, authorization, bandersnatch, erasure_coding … | lsem (mathabx/MnSymbol); rsem (mathabx/MnSymbol); optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 135 | `\set` | 1 | `\left\{\,#1\,\right\}` | `\left\{\,#1\,\right\}` | 161/0/1 | accounts, accumulation, auditing, authorization, bandersnatch, erasure_coding … | direct |  |
| 136 | `\emset` | 0 | `\left\{\right\}` | `\left\{\right\}` | 9/0/0 | accumulation, pvm_invocations | direct |  |
| 137 | `\protoset` | 1 | `\left\{\mkern-5mu\left[\,#1\,\right]\mkern-5mu\right\}` | `\left\{\mkern-5mu\left[\,#1\,\right]\mkern-5mu\right\}` | 26/0/0 | accumulation, auditing, erasure_coding, notation, pvm_invocations, reporting_assurance | direct |  |
| 138 | `\build` | 2 | `#1 \with #2` | `#1 \;\middle\vert\; #2` | 122/0/0 | accumulation, auditing, bandersnatch, erasure_coding, header, judgments … | direct |  |
| 139 | `\kv` | 2 | `\tup{#1 \mapsto #2}` | `\tup{#1 \mapsto #2}` | 29/0/0 | accounts, accumulation, merklization, notation, pvm_invocations, recent_history … | direct |  |
| 140 | `\keyvalue` | 2 | `\tuple{#1 \to #2}` | `\tuple{#1 \to #2}` | 2/0/0 | notation | direct |  |
| 141 | `\dictionary` | 2 | `\anglebar{#1\to#2}` | `\anglebar{#1\to#2}` | 38/1/0 | accounts, accumulation, merklization, notation, pvm_invocations, recent_history … | direct |  |

## Typical operations.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 144 | `\floor` | 1 | `\left\lfloor#1\right\rfloor` | `\left\lfloor#1\right\rfloor` | 28/0/0 | judgments, overview, pvm, reporting_assurance, serialization, utilities | direct |  |
| 145 | `\ceil` | 1 | `\left\lceil#1\right\rceil` | `\left\lceil#1\right\rceil` | 20/1/0 | erasure_coding, merklization, pvm, pvm_invocations, safrole, statistics … | direct |  |
| 146 | `\len` | 1 | `\left\vert#1\right\vert` | `\left\vert#1\right\vert` | 203/0/0 | accounts, accumulation, auditing, header, judgments, merklization … | direct |  |
| 147 | `\fnfrac` | 2 | `\left\lfloor\nicefrac{#1}{#2}\right\rfloor` | `\left\lfloor\nicefrac{#1}{#2}\right\rfloor` | 0/0/0 **UNUSED** |  | nicefrac (nicefrac) |  |
| 148 | `\ffrac` | 2 | `\left\lfloor\frac{#1}{#2}\right\rfloor` | `\left\lfloor\frac{#1}{#2}\right\rfloor` | 22/0/0 | auditing, judgments, pvm, reporting_assurance, serialization, statistics | direct |  |
| 149 | `\transpose` | 0 | `{}^\text{T}` | `{}^\text{T}` | 2/0/0 | work_packages_and_reports | direct |  |
| 150 | `\ang` | 1 | `\left\langle#1\right\rangle` | `\left\langle#1\right\rangle` | 0/0/5 *(only via other macros)* |  | direct |  |
| 151 | `\sub` | 1 | `_{#1}` | `_{#1}` | 136/1/0 | accumulation, auditing, beefy, erasure_coding, merklization, notation … | direct |  |
| 152 | `\interval` | 2 | `_{#1 \dots #2}` | `_{#1 \dots #2}` | 22/0/0 | accumulation, bandersnatch, erasure_coding, merklization, notation, pvm_invocations … | direct |  |
| 153 | `\subrange` | 2 | `_{#1 \dots+ #2}` | `_{#1 \dots+ #2}` | 111/0/0 | auditing, erasure_coding, notation, pvm, pvm_invocations, safrole | direct |  |
| 154 | `\subb` | 1 | `\left[#1\right]` | `\left[#1\right]` | 209/0/1 | accounts, accumulation, auditing, authorization, beefy, erasure_coding … | direct |  |
| 155 | `\cyclic` | 1 | `{#1}^\circlearrowleft` | `{#1}^\circlearrowleft` | 8/0/0 | accumulation, authorization, notation, pvm, safrole | direct |  |
| 156 | `\bracegroup` | 1 | `\left\{ #1 \right.` | `\left\{ #1 \right.` | 1/0/1 | pvm | direct |  |
| 157 | `\abracegroup` | 2 opt[] | `\bracegroup{#1\begin{aligned}#2\end{aligned}}` | `\bracegroup{#1\begin{aligned}#2\end{aligned}}` | 82/0/1 | accounts, accumulation, auditing, best_chain, erasure_coding, judgments … | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 158 | `\bracegroupboth` | 1 | `\left\{ #1 \right\}` | `\left\{ #1 \right\}` | 0/0/1 *(only via other macros)* |  | direct |  |
| 159 | `\abracegroupboth` | 2 opt[] | `\bracegroupboth{#1\begin{aligned}#2\end{aligned}}` | `\bracegroupboth{#1\begin{aligned}#2\end{aligned}}` | 1/0/0 | merklization | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 160 | `\bool` | 0 | `{\set{\bot, \top}}` | `{\set{\bot, \top}}` | 15/0/0 | accumulation, auditing, notation, overview, pvm, pvm_invocations | direct |  |
| 161 | `\concatall` | 1 | `\wideparen{#1}` | `\wideparen{#1}` | 7/0/0 | accumulation, notation, reporting_assurance, work_packages_and_reports | wideparen (mathabx (KaTeX: unsupported; use \overparen?)) |  |
| 162 | `\deffunc` | 1 | `\abracegroup[\,]{#1\vphantom{x'_i}}` | `\abracegroup[\,]{#1\vphantom{x'_i}}` | 5/0/0 | merklization | direct |  |

## Bits of text

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 165 | `\suchthat` | 0 | `\text{ such that }` | `\text{ such that }` | 0/0/0 **UNUSED** |  | direct |  |
| 166 | `\using` | 0 | `\text{let }` | `\text{let }` | 171/0/0 | accumulation, auditing, pvm, pvm_invocations, recent_history, reporting_assurance … | direct |  |
| 167 | `\where` | 0 | ` \text{where }` | ` \text{where }` | 81/0/0 | accounts, accumulation, auditing, header, judgments, merklization … | direct |  |
| 168 | `\also` | 0 | ` \text{and }` | ` \text{and }` | 36/0/0 | accounts, accumulation, header, judgments, merklization, pvm_invocations … | direct |  |
| 169 | `\otherwise` | 0 | `\text{otherwise}` | `\text{otherwise}` | 183/0/0 | accounts, accumulation, auditing, authorization, judgments, merklization … | direct |  |
| 170 | `\otherwhen` | 0 | `\text{otherwise if }` | `\text{otherwise if }` | 97/0/0 | pvm, pvm_invocations, serialization, work_packages_and_reports | direct |  |
| 171 | `\when` | 0 | `\text{if }` | `\text{if }` | 303/0/0 | accounts, accumulation, auditing, authorization, erasure_coding, judgments … | direct |  |
| 172 | `\exc` | 0 | `\text{ except }` | `\text{ except }` | 20/0/0 | accumulation, merklization, pvm_invocations, recent_history, utilities | direct |  |

## Special constants/functions (Upper caligraphic letters)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 175 | `\fnmmrappend` | 0 | `\mathcal{A}` | `\mathcal{A}` | 2/1/1 | merklization | direct |  |
| 176 | `\fnoctetstobits` | 0 | `\mathcal{B}` | `\mathcal{B}` | 2/1/0 | pvm | direct |  |
| 177 | `\fnerasurecode` | 2 | `\mathcal{C}^{#1}_{#2}` | `\mathcal{C}^{#1}_{#2}` | 5/0/2 | erasure_coding, work_packages_and_reports | direct |  |
| 178 | `\fnecoriginalshards` | 0 | `\mathcal{D}` | `\mathcal{D}` | 27/1/0 | erasure_coding, work_packages_and_reports | direct |  |
| 179 | `\fnencode` | 1 opt[] | `\mathcal{E}_{#1}` | `\mathcal{E}_{#1}` | 11/0/3 | erasure_coding, header, pvm_invocations, serialization | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 180 | `\fndecode` | 1 opt[] | `\mathcal{E}^{-1}_{#1}` | `\mathcal{E}^{-1}_{#1}` | 1/0/1 | serialization | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 181 | `\fnmmrencode` | 0 | `\fnencode[M]` | `\fnencode[M]` | 2/0/1 | merklization | direct |  |
| 182 | `\fnfyshuffle` | 0 | `\mathcal{F}` | `\mathcal{F}` | 4/1/1 | notation, utilities | direct |  |
| 183 | `\fnblake` | 0 | `\mathcal{H}` | `\mathcal{H}` | 1/0/2 | notation | direct |  |
| 184 | `\fnkeccak` | 0 | `\mathcal{H}_K` | `\mathcal{H}_K` | 2/0/1 | recent_history | direct |  |
| 185 | `\fnmerklejustsubpath` | 1 | `\mathcal{J}_{#1}` | `\mathcal{J}_{#1}` | 3/1/1 | merklization | direct |  |
| 186 | `\fnmerklesubtreepage` | 1 | `\mathcal{L}_{#1}` | `\mathcal{L}_{#1}` | 3/1/1 | merklization | direct |  |
| 187 | `\fnmerklizecd` | 0 | `\mathcal{M}` | `\mathcal{M}` | 3/0/1 | merklization, work_packages_and_reports | direct |  |
| 188 | `\fnmerklizewb` | 0 | `\mathcal{M}_B` | `\mathcal{M}_B` | 4/0/2 | merklization, recent_history, work_packages_and_reports | direct |  |
| 189 | `\fnmerklizestate` | 0 | `\mathcal{M}_\sigma` | `\mathcal{M}_\sigma` | 3/0/1 | header, merklization | direct |  |
| 190 | `\fnmmrsuperpeak` | 0 | `\mathcal{M}_R` | `\mathcal{M}_R` | 2/0/1 | merklization | direct |  |
| 191 | `\fngetringroot` | 0 | `\mathcal{O}` | `\mathcal{O}` | 0/0/1 *(only via other macros)* |  | direct |  |
| 192 | `\fnzeropad` | 1 | `\mathcal{P}_{#1}` | `\mathcal{P}_{#1}` | 2/0/1 | work_packages_and_reports | direct |  |
| 193 | `\fnseqfromhash` | 1 | `\mathcal{Q}_{#1}` | `\mathcal{Q}_{#1}` | 2/0/1 | utilities | direct |  |
| 194 | `\fnecrecover` | 2 | `\mathcal{R}^{#1}_{#2}` | `\mathcal{R}^{#1}_{#2}` | 3/0/1 | auditing, erasure_coding | direct |  |
| 195 | `\fnsigndata` | 0 | `\mathcal{S}` | `\mathcal{S}` | 0/0/2 *(only via other macros)* |  | direct |  |
| 196 | `\fnsubifnone` | 0 | `\mathcal{U}` | `\mathcal{U}` | 1/0/1 | notation | direct |  |
| 197 | `\fnsext` | 1 | `\mathcal{X}_{#1}` | `\mathcal{X}_{#1}` | 2/0/1 | pvm | direct |  |
| 198 | `\fnbanderout` | 0 | `\mathcal{Y}` | `\mathcal{Y}` | 0/0/1 *(only via other macros)* |  | direct |  |
| 199 | `\fntosigned` | 1 | `\mathcal{Z}_{#1}` | `\mathcal{Z}_{#1}` | 0/1/1 *(index only)* |  | direct |  |
| 200 | `\wallclock` | 0 | `\mathcal{T}` | `\mathcal{T}` | 4/1/0 | auditing, header, overview | direct |  |

## Caligraphic Functions

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 203 | `\mmrappend` | 1 | `\fnmmrappend\left(#1\right)` | `\mathcal{A}\left(#1\right)` | 1/0/0 | recent_history | direct |  |
| 204 | `\erasurecode` | 3 | `\fnerasurecode{#1}{#2}\left(#3\right)` | `\fnerasurecode{#1}{#2}\left(#3\right)` | 2/1/0 | erasure_coding, work_packages_and_reports | direct |  |
| 205 | `\erasurecodemany` | 3 | `\fnerasurecode{#1\#}{#2}\left(#3\right)` | `\fnerasurecode{#1\#}{#2}\left(#3\right)` | 1/0/0 | work_packages_and_reports | direct |  |
| 206 | `\encode` | 2 opt[] | `\fnencode[#1]\left(#2\right)` | `\fnencode[#1]\left(#2\right)` | 235/1/8 | auditing, erasure_coding, guaranteeing, header, merklization, pvm … | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 207 | `\decode` | 2 opt[] | `\fndecode[#1]\left(#2\right)` | `\fndecode[#1]\left(#2\right)` | 31/0/0 | auditing, notation, pvm, pvm_invocations, safrole, utilities | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 208 | `\mmrencode` | 1 | `\fnmmrencode\left(#1\right)` | `\fnencode[M]\left(#1\right)` | 1/0/0 | merklization | direct |  |
| 209 | `\fyshuffle` | 1 | `\fnfyshuffle\left(#1\right)` | `\mathcal{F}\left(#1\right)` | 4/0/0 | auditing, reporting_assurance, utilities | direct |  |
| 210 | `\blake` | 1 | `\fnblake\left(#1\right)` | `\mathcal{H}\left(#1\right)` | 38/1/0 | accounts, accumulation, auditing, guaranteeing, header, judgments … | direct |  |
| 211 | `\blakemany` | 1 | `\fnblake^\#\left(#1\right)` | `\mathcal{H}^\#\left(#1\right)` | 2/0/0 | header, work_packages_and_reports | direct |  |
| 212 | `\keccak` | 1 | `\fnkeccak\left(#1\right)` | `\mathcal{H}_K\left(#1\right)` | 2/1/0 | merklization, notation | direct |  |
| 213 | `\merklejustsubpath` | 2 | `\fnmerklejustsubpath{#1}\left(#2\right)` | `\fnmerklejustsubpath{#1}\left(#2\right)` | 2/0/0 | work_packages_and_reports | direct |  |
| 214 | `\keys` | 1 | `\mathcal{K}\left(#1\right)` | `\mathcal{K}\left(#1\right)` | 58/1/0 | accounts, accumulation, merklization, notation, pvm_invocations, reporting_assurance … | direct |  |
| 215 | `\merklesubtreepage` | 2 | `\fnmerklesubtreepage{#1}\left(#2\right)` | `\fnmerklesubtreepage{#1}\left(#2\right)` | 1/0/0 | work_packages_and_reports | direct |  |
| 216 | `\merklizecd` | 1 | `\fnmerklizecd\left(#1\right)` | `\mathcal{M}\left(#1\right)` | 3/1/0 | work_packages_and_reports | direct |  |
| 217 | `\merklizewb` | 1 | `\fnmerklizewb\left(#1\right)` | `\mathcal{M}_B\left(#1\right)` | 2/1/0 | recent_history, work_packages_and_reports | direct |  |
| 218 | `\merklizewbmany` | 1 | `\fnmerklizewb^\#\left(#1\right)` | `\mathcal{M}_B^\#\left(#1\right)` | 1/0/0 | work_packages_and_reports | direct |  |
| 219 | `\merklizestate` | 1 | `\fnmerklizestate\left(#1\right)` | `\mathcal{M}_\sigma\left(#1\right)` | 3/1/0 | best_chain, header, merklization | direct |  |
| 220 | `\mmrsuperpeak` | 1 | `\fnmmrsuperpeak\left(#1\right)` | `\mathcal{M}_R\left(#1\right)` | 2/0/0 | merklization, recent_history | direct |  |
| 221 | `\getringroot` | 1 | `\fngetringroot\left(#1\right)` | `\mathcal{O}\left(#1\right)` | 3/1/0 | bandersnatch, notation, safrole | direct |  |
| 222 | `\zeropad` | 2 | `\fnzeropad{#1}\left(#2\right)` | `\fnzeropad{#1}\left(#2\right)` | 3/1/0 | pvm_invocations, work_packages_and_reports | direct |  |
| 223 | `\seqfromhash` | 2 | `\fnseqfromhash{#1}\left(#2\right)` | `\fnseqfromhash{#1}\left(#2\right)` | 1/1/0 | utilities | direct |  |
| 224 | `\ecrecover` | 3 | `\fnecrecover{#1}{#2}\left(#3\right)` | `\fnecrecover{#1}{#2}\left(#3\right)` | 1/1/0 | erasure_coding | direct |  |
| 225 | `\subifnone` | 1 | `\fnsubifnone\left(#1\right)` | `\mathcal{U}\left(#1\right)` | 5/1/0 | accumulation, notation, statistics | direct |  |
| 226 | `\values` | 1 | `\mathcal{V}\left(#1\right)` | `\mathcal{V}\left(#1\right)` | 6/2/0 | accumulation, merklization, notation | direct |  |
| 227 | `\sext` | 2 | `\fnsext{#1}\left(#2\right)` | `\fnsext{#1}\left(#2\right)` | 34/1/0 | pvm | direct |  |
| 228 | `\banderout` | 1 | `\fnbanderout\left(#1\right)` | `\mathcal{Y}\left(#1\right)` | 12/1/0 | auditing, bandersnatch, notation, safrole | direct |  |
| 229 | `\signfunc` | 1 | `\fntosigned{#1}` | `\fntosigned{#1}` | 4/0/2 | pvm | direct |  |
| 230 | `\unsignfunc` | 1 | `\signfunc{#1}^{-1} ` | `\signfunc{#1}^{-1} ` | 1/0/1 | pvm | direct |  |
| 231 | `\signed` | 1 | `\signedn{8}{#1}` | `\signedn{8}{#1}` | 36/0/0 | pvm | direct |  |
| 232 | `\unsigned` | 1 | `\unsignedn{8}{#1}` | `\unsignedn{8}{#1}` | 20/0/0 | pvm | direct |  |
| 233 | `\signedn` | 2 | `\signfunc{#1}(#2)` | `\signfunc{#1}(#2)` | 12/0/1 | pvm | direct |  |
| 234 | `\unsignedn` | 2 | `\unsignfunc{#1}(#2)` | `\unsignfunc{#1}(#2)` | 0/0/1 *(only via other macros)* |  | direct |  |

## Big Functions (Upper-greek letters)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 237 | `\accumulate` | 0 | `\Delta` | `\Delta` | 1/1/3 | accumulation | direct |  |
| 238 | `\accone` | 0 | `\accumulate_1` | `\Delta_1` | 5/1/0 | accumulation | direct |  |
| 239 | `\accpar` | 0 | `\accumulate_*` | `\Delta_*` | 4/1/0 | accumulation | direct |  |
| 240 | `\accseq` | 0 | `\accumulate_+` | `\Delta_+` | 7/1/0 | accumulation | direct |  |
| 241 | `\histlookup` | 0 | `\Lambda` | `\Lambda` | 10/1/0 | accounts, pvm_invocations, work_packages_and_reports | direct |  |
| 242 | `\computereport` | 0 | `\Xi` | `\Xi` | 7/1/0 | auditing, guaranteeing, work_packages_and_reports | direct |  |
| 243 | `\makebundle` | 0 | `B` | `B` | 6/1/0 | auditing, work_packages_and_reports | direct |  |
| 244 | `\transitionstate` | 0 | `\Upsilon` | `\Upsilon` | 5/1/0 | notation, overview | direct |  |

## Numeric

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 250 | `\Ctrancheseconds` | 0 | `\mathsf{A}` | `\mathsf{A}` | 2/1/0 | auditing | direct |  |
| 251 | `\Citemdeposit` | 0 | `\mathsf{B}_I` | `\mathsf{B}_I` | 3/1/0 | accounts, overview, pvm_invocations | direct |  |
| 252 | `\Cbytedeposit` | 0 | `\mathsf{B}_L` | `\mathsf{B}_L` | 3/1/0 | accounts, overview, pvm_invocations | direct |  |
| 253 | `\Cbasedeposit` | 0 | `\mathsf{B}_S` | `\mathsf{B}_S` | 3/1/0 | accounts, overview, pvm_invocations | direct |  |
| 254 | `\Ccorecount` | 0 | `\mathsf{C}` | `\mathsf{C}` | 16/2/1 | accounts, accumulation, authorization, pvm_invocations, recent_history, reporting_assurance … | direct |  |
| 255 | `\Cexpungeperiod` | 0 | `\mathsf{D}` | `\mathsf{D}` | 6/1/0 | accounts, pvm_invocations | direct |  |
| 256 | `\Cepochlen` | 0 | `\mathsf{E}` | `\mathsf{E}` | 38/1/1 | accumulation, header, judgments, merklization, overview, pvm_invocations … | direct |  |
| 257 | `\Cauditbiasfactor` | 0 | `\mathsf{F}` | `\mathsf{F}` | 2/1/0 | auditing | direct |  |
| 258 | `\Creportaccgas` | 0 | `\mathsf{G}_A` | `\mathsf{G}_A` | 5/2/0 | accumulation, pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 259 | `\Cpackageauthgas` | 0 | `\mathsf{G}_I` | `\mathsf{G}_I` | 3/1/0 | pvm_invocations, reporting_assurance | direct |  |
| 260 | `\Cpackagerefgas` | 0 | `\mathsf{G}_R` | `\mathsf{G}_R` | 3/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 261 | `\Cblockaccgas` | 0 | `\mathsf{G}_T` | `\mathsf{G}_T` | 2/1/0 | accumulation, pvm_invocations | direct |  |
| 262 | `\Crecenthistorylen` | 0 | `\mathsf{H}` | `\mathsf{H}` | 5/1/0 | pvm_invocations, recent_history, reporting_assurance | direct |  |
| 263 | `\Cmaxpackageitems` | 0 | `\mathsf{I}` | `\mathsf{I}` | 4/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 264 | `\Cmaxreportdeps` | 0 | `\mathsf{J}` | `\mathsf{J}` | 6/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 265 | `\Cmaxblocktickets` | 0 | `\mathsf{K}` | `\mathsf{K}` | 2/1/0 | pvm_invocations, safrole | direct |  |
| 266 | `\Cmaxlookupanchorage` | 0 | `\mathsf{L}` | `\mathsf{L}` | 7/1/0 | header, pvm_invocations, reporting_assurance | direct |  |
| 267 | `\Cmaxextrinsicverdicts` | 0 | `\mathsf{N}_V` | `\mathsf{N}_V` | 1/1/0 | judgments | direct |  |
| 268 | `\Cmaxextrinsicoffenses` | 0 | `\mathsf{N}_O` | `\mathsf{N}_O` | 2/1/0 | judgments | direct |  |
| 269 | `\Cmaxxtpreimageslen` | 0 | `\mathsf{N}_P` | `\mathsf{N}_P` | 2/1/0 | accumulation | direct |  |
| 270 | `\Cmaxxtpreimagesdatasize` | 0 | `\mathsf{N}_D` | `\mathsf{N}_D` | 2/1/0 | accumulation | direct |  |
| 271 | `\Cauthpoolsize` | 0 | `\mathsf{O}` | `\mathsf{O}` | 3/1/0 | authorization, pvm_invocations | direct |  |
| 272 | `\Cslotseconds` | 0 | `\mathsf{P}` | `\mathsf{P}` | 5/1/0 | auditing, header, overview, pvm_invocations | direct |  |
| 273 | `\Cauthqueuesize` | 0 | `\mathsf{Q}` | `\mathsf{Q}` | 5/1/0 | accumulation, authorization, pvm_invocations | direct |  |
| 274 | `\Crotationperiod` | 0 | `\mathsf{R}` | `\mathsf{R}` | 8/1/0 | pvm_invocations, reporting_assurance | direct |  |
| 275 | `\Cminpublicindex` | 0 | `\mathsf{S}` | `\mathsf{S}` | 10/1/0 | pvm_invocations | direct |  |
| 276 | `\Cmaxpackagexts` | 0 | `\mathsf{T}` | `\mathsf{T}` | 5/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 277 | `\Cassurancetimeoutperiod` | 0 | `\mathsf{U}` | `\mathsf{U}` | 2/1/0 | pvm_invocations, reporting_assurance | direct |  |
| 278 | `\Cmaxauthcodesize` | 0 | `\mathsf{W}_A` | `\mathsf{W}_A` | 2/1/0 | pvm_invocations | direct |  |
| 279 | `\Cmaxbundlesize` | 0 | `\mathsf{W}_B` | `\mathsf{W}_B` | 3/1/0 | reporting_assurance, work_packages_and_reports | direct |  |
| 280 | `\Cmaxservicecodesize` | 0 | `\mathsf{W}_C` | `\mathsf{W}_C` | 4/1/0 | pvm_invocations, reporting_assurance | direct |  |
| 281 | `\Csegmentfootprint` | 0 | `\mathsf{W}_F` | `\mathsf{W}_F` | 4/1/0 | reporting_assurance, work_packages_and_reports | direct |  |
| 282 | `\Csegmentsize` | 0 | `\mathsf{W}_G` | `\mathsf{W}_G` | 13/3/0 | erasure_coding, pvm_invocations, statistics, work_packages_and_reports | direct |  |
| 283 | `\Cmaxinputsize` | 0 | `\mathsf{W}_I` | `\mathsf{W}_I` | 6/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 284 | `\Cmaxpackageimports` | 0 | `\mathsf{W}_M` | `\mathsf{W}_M` | 6/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 285 | `\Cmaxreportvarsize` | 0 | `\mathsf{W}_R` | `\mathsf{W}_R` | 5/1/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 286 | `\Cmemosize` | 0 | `\mathsf{W}_T` | `\mathsf{W}_T` | 4/1/1 | accumulation, pvm_invocations | direct |  |
| 287 | `\Cmaxpackageexports` | 0 | `\mathsf{W}_X` | `\mathsf{W}_X` | 6/2/0 | pvm_invocations, reporting_assurance, work_packages_and_reports | direct |  |
| 288 | `\Cepochtailstart` | 0 | `\mathsf{Y}` | `\mathsf{Y}` | 6/1/0 | pvm_invocations, safrole | direct |  |
| 289 | `\Cpvmdynaddralign` | 0 | `\mathsf{Z}_A` | `\mathsf{Z}_A` | 5/1/0 | pvm | direct |  |
| 290 | `\Cpvmmaxcodesize` | 0 | `\mathsf{Z}_C` | `\mathsf{Z}_C` | 1/1/0 | pvm | direct |  |
| 291 | `\Cpvminitinputsize` | 0 | `\mathsf{Z}_I` | `\mathsf{Z}_I` | 14/1/0 | pvm, pvm_invocations | direct |  |
| 292 | `\Cpvmmaxjumptableentries` | 0 | `\mathsf{Z}_J` | `\mathsf{Z}_J` | 1/1/0 | pvm | direct |  |
| 293 | `\Cpvmpagesize` | 0 | `\mathsf{Z}_P` | `\mathsf{Z}_P` | 19/1/0 | overview, pvm, pvm_invocations | direct |  |
| 294 | `\Cpvminitzonesize` | 0 | `\mathsf{Z}_Z` | `\mathsf{Z}_Z` | 25/1/0 | pvm, pvm_invocations | direct |  |
| 295 | `\Cgasunknown` | 0 | `\mathsf{M}_\none` | `\mathsf{M}_\emptyset` | 6/1/0 | pvm_invocations | direct |  |
| 296 | `\CgasG` | 0 | `\mathsf{M}_G` | `\mathsf{M}_G` | 1/1/0 | pvm_invocations | direct |  |
| 297 | `\CgasGeminiconst` | 0 | `\mathsf{M}_{\Gemini,c}` | `\mathsf{M}_{\Gemini,c}` | 1/1/0 | pvm_invocations | Gemini (mathabx zodiac) |  |
| 298 | `\CgasGeminilinear` | 0 | `\mathsf{M}_{\Gemini,p}` | `\mathsf{M}_{\Gemini,p}` | 1/1/0 | pvm_invocations | Gemini (mathabx zodiac) |  |
| 299 | `\CgasYc` | 1 | `\mathsf{M}_{Y,#1,c}` | `\mathsf{M}_{Y,#1,c}` | 1/16/0 | pvm_invocations | direct |  |
| 300 | `\CgasYl` | 1 | `\mathsf{M}_{Y,#1,\ell}` | `\mathsf{M}_{Y,#1,\ell}` | 1/16/0 | pvm_invocations | direct |  |
| 301 | `\CgasYunknown` | 0 | `\mathsf{M}_{Y,\none}` | `\mathsf{M}_{Y,\emptyset}` | 1/1/0 | pvm_invocations | direct |  |
| 302 | `\CgasLconst` | 0 | `\mathsf{M}_{L,c}` | `\mathsf{M}_{L,c}` | 1/1/0 | pvm_invocations | direct |  |
| 303 | `\CgasLlinear` | 0 | `\mathsf{M}_{L,\ell}` | `\mathsf{M}_{L,\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 304 | `\CgasRconst` | 0 | `\mathsf{M}_{R,c}` | `\mathsf{M}_{R,c}` | 1/1/0 | pvm_invocations | direct |  |
| 305 | `\CgasRkeylinear` | 0 | `\mathsf{M}_{R,\mathrm{k},\ell}` | `\mathsf{M}_{R,\mathrm{k},\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 306 | `\CgasRvallinear` | 0 | `\mathsf{M}_{R,\mathrm{v},\ell}` | `\mathsf{M}_{R,\mathrm{v},\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 307 | `\CgasWkeylinear` | 0 | `\mathsf{M}_{W,\mathrm{k},\ell}` | `\mathsf{M}_{W,\mathrm{k},\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 308 | `\CgasWconst` | 0 | `\mathsf{M}_{W,c}` | `\mathsf{M}_{W,c}` | 1/1/0 | pvm_invocations | direct |  |
| 309 | `\CgasWvallinear` | 0 | `\mathsf{M}_{W,\mathrm{v},\ell}` | `\mathsf{M}_{W,\mathrm{v},\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 310 | `\CgasI` | 0 | `\mathsf{M}_I` | `\mathsf{M}_I` | 1/1/0 | pvm_invocations | direct |  |
| 311 | `\CgasHconst` | 0 | `\mathsf{M}_{H,c}` | `\mathsf{M}_{H,c}` | 1/1/0 | pvm_invocations | direct |  |
| 312 | `\CgasHlinear` | 0 | `\mathsf{M}_{H,\ell}` | `\mathsf{M}_{H,\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 313 | `\CgasE` | 0 | `\mathsf{M}_E` | `\mathsf{M}_E` | 1/1/0 | pvm_invocations | direct |  |
| 314 | `\CgasM` | 0 | `\mathsf{M}_{M}` | `\mathsf{M}_{M}` | 1/1/0 | pvm_invocations | direct |  |
| 315 | `\CgasPconst` | 0 | `\mathsf{M}_{P,c}` | `\mathsf{M}_{P,c}` | 1/1/0 | pvm_invocations | direct |  |
| 316 | `\CgasPlinear` | 0 | `\mathsf{M}_{P,\ell}` | `\mathsf{M}_{P,\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 317 | `\CgasOconst` | 0 | `\mathsf{M}_{O,c}` | `\mathsf{M}_{O,c}` | 1/1/0 | pvm_invocations | direct |  |
| 318 | `\CgasOlinear` | 0 | `\mathsf{M}_{O,\ell}` | `\mathsf{M}_{O,\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 319 | `\CgasZallocconst` | 0 | `\mathsf{M}_{Z,a,c}` | `\mathsf{M}_{Z,a,c}` | 1/1/0 | pvm_invocations | direct |  |
| 320 | `\CgasZalloclinear` | 0 | `\mathsf{M}_{Z,a,p}` | `\mathsf{M}_{Z,a,p}` | 1/1/0 | pvm_invocations | direct |  |
| 321 | `\CgasZfreeconst` | 0 | `\mathsf{M}_{Z,f,c}` | `\mathsf{M}_{Z,f,c}` | 1/1/0 | pvm_invocations | direct |  |
| 322 | `\CgasZfreelinear` | 0 | `\mathsf{M}_{Z,f,p}` | `\mathsf{M}_{Z,f,p}` | 1/1/0 | pvm_invocations | direct |  |
| 323 | `\CgasZsetmodeconst` | 0 | `\mathsf{M}_{Z,s,c}` | `\mathsf{M}_{Z,s,c}` | 1/1/0 | pvm_invocations | direct |  |
| 324 | `\CgasZsetmodelinear` | 0 | `\mathsf{M}_{Z,s,p}` | `\mathsf{M}_{Z,s,p}` | 1/1/0 | pvm_invocations | direct |  |
| 325 | `\CgasZinvalid` | 0 | `\mathsf{M}_{Z,i}` | `\mathsf{M}_{Z,i}` | 1/1/0 | pvm_invocations | direct |  |
| 326 | `\CgasK` | 0 | `\mathsf{M}_K` | `\mathsf{M}_K` | 1/1/0 | pvm_invocations | direct |  |
| 327 | `\CgasX` | 0 | `\mathsf{M}_X` | `\mathsf{M}_X` | 1/1/0 | pvm_invocations | direct |  |
| 328 | `\CgasBconst` | 0 | `\mathsf{M}_{B,c}` | `\mathsf{M}_{B,c}` | 1/1/0 | pvm_invocations | direct |  |
| 329 | `\CgasBlinear` | 0 | `\mathsf{M}_{B,\ell}` | `\mathsf{M}_{B,\ell}` | 1/1/0 | pvm_invocations | direct |  |
| 330 | `\CgasA` | 0 | `\mathsf{M}_A` | `\mathsf{M}_A` | 1/1/0 | pvm_invocations | direct |  |
| 331 | `\CgasDconst` | 0 | `\mathsf{M}_{D,c}` | `\mathsf{M}_{D,c}` | 1/1/0 | pvm_invocations | direct |  |
| 332 | `\CgasDlinear` | 0 | `\mathsf{M}_{D,\ell}` | `\mathsf{M}_{D,\ell}` | 1/1/0 | pvm_invocations | direct |  |
| 333 | `\CgasC` | 0 | `\mathsf{M}_C` | `\mathsf{M}_C` | 1/1/0 | pvm_invocations | direct |  |
| 334 | `\CgasN` | 0 | `\mathsf{M}_N` | `\mathsf{M}_N` | 1/1/0 | pvm_invocations | direct |  |
| 335 | `\CgasV` | 0 | `\mathsf{M}_V` | `\mathsf{M}_V` | 1/1/0 | pvm_invocations | direct |  |
| 336 | `\CgasU` | 0 | `\mathsf{M}_U` | `\mathsf{M}_U` | 1/1/0 | pvm_invocations | direct |  |
| 337 | `\CgasT` | 0 | `\mathsf{M}_T` | `\mathsf{M}_T` | 1/1/0 | pvm_invocations | direct |  |
| 338 | `\CgasJ` | 0 | `\mathsf{M}_J` | `\mathsf{M}_J` | 1/1/0 | pvm_invocations | direct |  |
| 339 | `\CgasQ` | 0 | `\mathsf{M}_Q` | `\mathsf{M}_Q` | 1/1/0 | pvm_invocations | direct |  |
| 340 | `\CgasS` | 0 | `\mathsf{M}_S` | `\mathsf{M}_S` | 1/1/0 | pvm_invocations | direct |  |
| 341 | `\CgasF` | 0 | `\mathsf{M}_F` | `\mathsf{M}_F` | 1/1/0 | pvm_invocations | direct |  |
| 342 | `\CgasTaurus` | 0 | `\mathsf{M}_{\Taurus}` | `\mathsf{M}_{\Taurus}` | 1/1/0 | pvm_invocations | Taurus (mathabx zodiac) |  |
| 343 | `\CgasAriesconst` | 0 | `\mathsf{M}_{\Aries,c}` | `\mathsf{M}_{\Aries,c}` | 1/1/0 | pvm_invocations | Aries (mathabx zodiac) |  |
| 344 | `\CgasArieslinear` | 0 | `\mathsf{M}_{\Aries,\ell}` | `\mathsf{M}_{\Aries,\ell}` | 1/2/0 | pvm_invocations | Aries (mathabx zodiac) |  |
| 345 | `\CgasGammamemconst` | 0 | `\mathsf{M}_{\Gamma,\mathrm{m},c}` | `\mathsf{M}_{\Gamma,\mathrm{m},c}` | 2/1/0 | pvm_invocations | direct |  |
| 346 | `\CgasGammadbconst` | 0 | `\mathsf{M}_{\Gamma,\mathrm{d},c}` | `\mathsf{M}_{\Gamma,\mathrm{d},c}` | 1/1/0 | pvm_invocations | direct |  |
| 347 | `\CgasGammamemlinear` | 0 | `\mathsf{M}_{\Gamma,\mathrm{m},\ell}` | `\mathsf{M}_{\Gamma,\mathrm{m},\ell}` | 1/2/0 | pvm_invocations | direct |  |
| 348 | `\CgasGammadblinear` | 0 | `\mathsf{M}_{\Gamma,\mathrm{d},\ell}` | `\mathsf{M}_{\Gamma,\mathrm{d},\ell}` | 1/2/0 | pvm_invocations | direct |  |

## String

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 351 | `\Xavailable` | 0 | `\mathsf{X}_A` | `\mathsf{X}_A` | 2/1/0 | reporting_assurance | direct |  |
| 352 | `\Xbeefy` | 0 | `\mathsf{X}_B` | `\mathsf{X}_B` | 2/1/0 | beefy | direct |  |
| 353 | `\Xentropy` | 0 | `\mathsf{X}_E` | `\mathsf{X}_E` | 2/1/0 | safrole | direct |  |
| 354 | `\Xfallback` | 0 | `\mathsf{X}_F` | `\mathsf{X}_F` | 2/1/0 | safrole | direct |  |
| 355 | `\Xguarantee` | 0 | `\mathsf{X}_G` | `\mathsf{X}_G` | 4/1/0 | guaranteeing, judgments, reporting_assurance | direct |  |
| 356 | `\Xannounce` | 0 | `\mathsf{X}_I` | `\mathsf{X}_I` | 2/1/0 | auditing | direct |  |
| 357 | `\Xticket` | 0 | `\mathsf{X}_T` | `\mathsf{X}_T` | 3/1/0 | safrole | direct |  |
| 358 | `\Xaudit` | 0 | `\mathsf{X}_U` | `\mathsf{X}_U` | 3/1/0 | auditing | direct |  |
| 359 | `\Xvalid` | 0 | `\mathsf{X}_\top` | `\mathsf{X}_\top` | 1/1/0 | judgments | direct |  |
| 360 | `\Xinvalid` | 0 | `\mathsf{X}_\bot` | `\mathsf{X}_\bot` | 1/1/0 | judgments | direct |  |
| 361 | `\Xvalidif` | 1 | `\mathsf{X}_{#1}` | `\mathsf{X}_{#1}` | 3/0/0 | auditing, judgments | direct |  |

## Terms defined as being in these sets never get bolded

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 367 | `\workerror` | 0 | `\mathbb{E}` | `\mathbb{E}` | 10/1/0 | accumulation, pvm_invocations, reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 368 | `\finitefield` | 0 | `\mathbb{F}` | `\mathbb{F}` | 11/1/0 | erasure_coding | direct |  |
| 369 | `\hash` | 1 opt[] | `\mathbb{H}_{#1}` | `\mathbb{H}_{#1}` | 124/1/3 | accounts, accumulation, authorization, bandersnatch, header, judgments … | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand); redefines a LaTeX primitive/command |  |
| 370 | `\segment` | 0 | `\mathbb{J}` | `\mathbb{J}` | 15/1/0 | pvm_invocations, work_packages_and_reports | direct |  |
| 371 | `\N` | 0 | `\mathbb{N}` | `\mathbb{N}` | 117/2/10 | accumulation, erasure_coding, judgments, merklization, notation, pvm … | direct |  |
| 372 | `\Z` | 0 | `\mathbb{Z}` | `\mathbb{Z}` | 19/0/0 | erasure_coding, notation, pvm | direct |  |
| 373 | `\zerohash` | 0 | `\hash[0]` | `\hash[0]` | 11/0/0 | merklization, notation, pvm_invocations, recent_history, work_packages_and_reports | direct |  |
| 374 | `\valcount` | 0 | `\mathbb{V}` | `\mathbb{V}` | 14/1/1 | erasure_coding, header, pvm_invocations, reporting_assurance, safrole, work_packages_and_reports | direct |  |

## Bolded only if unbounded.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 379 | `\bitstring` | 1 opt[] | `\mathbb{b}_{#1}` | `\mathbb{b}_{#1}` | 26/1/0 | merklization, notation, pvm, reporting_assurance, serialization | \mathbb lowercase (mathbbol; KaTeX lacks); optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 380 | `\blob` | 1 opt[] | `\mathbb{B}_{#1}` | `\mathbb{B}_{#1}` | 139/10/5 | accounts, accumulation, auditing, bandersnatch, erasure_coding, merklization … | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 381 | `\metadatakey` | 0 | `\blob[128]` | `\blob[128]` | 1/0/0 | safrole | direct |  |
| 382 | `\memo` | 0 | `\blob[\Cmemosize]` | `\blob[\mathsf{W}_T]` | 1/0/0 | accumulation | direct |  |

## Bold.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 387 | `\ramaccess` | 1 opt[] | `\mathbb{V}_{#1}` | `\mathbb{V}_{#1}` | 0/0/2 *(only via other macros)* |  | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 388 | `\readable` | 1 | `\ramaccess[#1]` | `\ramaccess[#1]` | 27/1/0 | overview, pvm, pvm_invocations | direct |  |
| 389 | `\writable` | 1 | `\ramaccess[#1]^*` | `\ramaccess[#1]^*` | 11/1/0 | overview, pvm, pvm_invocations | direct |  |

## Regular

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 394 | `\signaturebase` | 0 | `\mathbb{V}` | `\mathbb{V}` | 0/0/4 *(only via other macros)* |  | direct |  |
| 395 | `\edsignaturebase` | 0 | `\bar{\signaturebase}` | `\bar{\mathbb{V}}` | 5/0/1 | judgments, reporting_assurance | direct |  |
| 396 | `\bssignaturebase` | 0 | `\accentset{\backsim}{\signaturebase}` | `\accentset{\backsim}{\mathbb{V}}` | 0/0/1 *(only via other macros)* |  | accentset (accents) |  |
| 397 | `\bsringproofbase` | 0 | `\accentset{\circ}{\signaturebase}` | `\accentset{\circ}{\mathbb{V}}` | 0/0/1 *(only via other macros)* |  | accentset (accents) |  |
| 398 | `\blssignaturebase` | 0 | `\accentset{\mathrm{B\!L\!S}}{\signaturebase}` | `\accentset{\mathrm{B\!L\!S}}{\mathbb{V}}` | 0/0/1 *(only via other macros)* |  | accentset (accents) |  |
| 400 | `\edsignature` | 2 | `\edsignaturebase_{#1}\ang{#2}` | `\bar{\mathbb{V}}_{#1}\ang{#2}` | 8/1/0 | auditing, judgments, notation, reporting_assurance | direct |  |
| 401 | `\bssignature` | 3 | `\bssignaturebase_{#1}^{#3}\ang{#2}` | `\accentset{\backsim}{\mathbb{V}}_{#1}^{#3}\ang{#2}` | 11/1/0 | auditing, bandersnatch, notation, safrole | accentset (accents) |  |
| 402 | `\bsringproof` | 3 | `\bsringproofbase_{#1}^{#3}\ang{#2}` | `\accentset{\circ}{\mathbb{V}}_{#1}^{#3}\ang{#2}` | 7/1/0 | bandersnatch, notation, safrole | accentset (accents) |  |
| 403 | `\blssignature` | 2 | `\blssignaturebase_{#1}\ang{#2}` | `\accentset{\mathrm{B\!L\!S}}{\mathbb{V}}_{#1}\ang{#2}` | 2/0/0 | notation | accentset (accents) |  |
| 405 | `\edkey` | 0 | `\bar{\hash}` | `\bar{\hash}` | 6/1/0 | header, judgments, notation, safrole | direct |  |
| 406 | `\bskey` | 0 | `\accentset{\backsim}{\hash}` | `\accentset{\backsim}{\hash}` | 14/1/0 | bandersnatch, header, merklization, notation, safrole | accentset (accents) |  |
| 407 | `\ringroot` | 0 | `\accentset{\circ}{\blob}` | `\accentset{\circ}{\blob}` | 6/1/0 | bandersnatch, notation, safrole | accentset (accents) |  |
| 408 | `\blskey` | 0 | `\accentset{\mathrm{B\!L\!S}}{\blob}` | `\accentset{\mathrm{B\!L\!S}}{\blob}` | 3/1/0 | notation, safrole | accentset (accents) |  |
| 410 | `\edsigndata` | 2 | `\bar{\fnsigndata}_{#1}\left(#2\right)` | `\bar{\mathcal{S}}_{#1}\left(#2\right)` | 2/1/0 | auditing, notation | direct |  |
| 411 | `\blssigndata` | 2 | `\accentset{\mathrm{B\!L\!S}}{\fnsigndata}_{#1}\left(#2\right)` | `\accentset{\mathrm{B\!L\!S}}{\mathcal{S}}_{#1}\left(#2\right)` | 2/1/0 | beefy, notation | accentset (accents) |  |

## Specialized numeric types (blackboard N subscripts)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 415 | `\timeslot` | 0 | `\N_T` | `\mathbb{N}_T` | 19/1/0 | accounts, header, overview, pvm_invocations, recent_history, reporting_assurance … | direct |  |
| 416 | `\balance` | 0 | `\N_B` | `\mathbb{N}_B` | 6/1/0 | accounts, accumulation, overview | direct |  |
| 417 | `\serviceid` | 0 | `\N_S` | `\mathbb{N}_S` | 51/1/0 | accounts, accumulation, merklization, pvm_invocations, recent_history, reporting_assurance … | direct |  |
| 418 | `\bloblength` | 0 | `\N_L` | `\mathbb{N}_L` | 2/2/0 | notation, reporting_assurance | direct |  |
| 419 | `\preimagelen` | 0 | `\N_P` | `\mathbb{N}_P` | 6/1/0 | accounts, pvm_invocations | direct |  |
| 420 | `\gas` | 0 | `\N_G` | `\mathbb{N}_G` | 43/1/0 | accounts, accumulation, overview, pvm, pvm_invocations, reporting_assurance … | direct |  |
| 421 | `\Nmax` | 1 | `\N_{#1}` | `\mathbb{N}_{#1}` | 57/1/3 | accounts, accumulation, auditing, erasure_coding, header, merklization … | direct |  |
| 422 | `\Nclamp` | 2 | `\N_{#1 \dots #2}` | `\mathbb{N}_{#1 \dots #2}` | 3/0/0 | pvm_invocations, safrole, work_packages_and_reports | direct |  |
| 423 | `\Nrange` | 2 | `\N_{#1 \dots+ #2}` | `\mathbb{N}_{#1 \dots+ #2}` | 32/0/0 | pvm, pvm_invocations | direct |  |
| 424 | `\Nbits` | 1 | `\Nmax{2^{#1}}` | `\Nmax{2^{#1}}` | 32/8/0 | accounts, merklization, notation, overview, pvm, pvm_invocations … | direct |  |
| 425 | `\coreindex` | 0 | `\Nmax{\Ccorecount}` | `\Nmax{\mathsf{C}}` | 20/0/0 | accumulation, authorization, judgments, pvm_invocations, reporting_assurance, statistics … | direct |  |
| 426 | `\epochindex` | 0 | `\Nmax{\Cepochlen}` | `\Nmax{\mathsf{E}}` | 1/0/0 | safrole | direct |  |

## destructure/restructure logic.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 435 | `\¬authorizer` | 0 | `a` | `a` | 0/0/3 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L ¬accgaslimit |
| 436 | `\¬authtrace` | 0 | `\mathbf{t}` | `\mathbf{t}` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 437 | `\¬bundlelen` | 0 | `l` | `l` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 438 | `\¬codehash` | 0 | `c` | `c` | 1/0/2 | work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L core |
| 439 | `\¬context` | 0 | `\mathbf{c}` | `\mathbf{c}` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 440 | `\¬core` | 0 | `c` | `c` | 18/0/1 | authorization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L codehash |
| 441 | `\¬entryindex` | 0 | `e` | `e` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L exportcount, segroot |
| 442 | `\¬exportcount` | 0 | `e` | `e` | 4/0/4 | statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L entryindex, segroot |
| 443 | `\¬gaslimit` | 0 | `g` | `g` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 444 | `\¬gasused` | 0 | `u` | `u` | 3/0/3 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 445 | `\¬importcount` | 0 | `i` | `i` | 3/0/3 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 446 | `\¬offenderindex` | 0 | `f` | `f` | 8/0/2 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 447 | `\¬packagehash` | 0 | `p` | `p` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 448 | `\¬partialstate` | 0 | `\mathbf{e}` | `\mathbf{e}` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 449 | `\¬payload` | 0 | `\mathbf{y}` | `\mathbf{y}` | 2/0/1 | work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 450 | `\¬payloadhash` | 0 | `y` | `y` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 451 | `\¬reporthash` | 0 | `r` | `r` | 3/0/3 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 452 | `\¬result` | 0 | `\mathbf{l}` | `\mathbf{l}` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 453 | `\¬segroot` | 0 | `e` | `e` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L exportcount, entryindex |
| 454 | `\¬serviceindex` | 0 | `s` | `s` | 1/0/3 | work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L signature |
| 455 | `\¬signature` | 0 | `s` | `s` | 0/0/4 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L service |
| 456 | `\¬validity` | 0 | `v` | `v` | 0/0/2 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 457 | `\¬workreport` | 0 | `\mathbf{r}` | `\mathbf{r}` | 0/0/1 *(only via other macros)* |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 458 | `\¬xtcount` | 0 | `x` | `x` | 3/0/3 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 459 | `\¬xtsize` | 0 | `z` | `z` | 3/0/3 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Named types (blackboard)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 463 | `\pvm¬instance` | 0 | `\mathbb{I}` | `\mathbb{I}` | 4/1/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 464 | `\pg¬code` | 0 | `\pvm¬blob` | `\mathfrak{p}` | 2/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 465 | `\pg¬ram` | 0 | `\mathbf{u}` | `\mathbf{u}` | 9/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 466 | `\pg¬pc` | 0 | `i` | `i` | 4/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 467 | `\pg¬gaschargedflag` | 0 | `\tilde{g}` | `\tilde{g}` | 5/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 468 | `\pg¬handle` | 0 | `h` | `h` | 2/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 470 | `\implications` | 0 | `\mathbb{L}` | `\mathbb{L}` | 10/1/2 | pvm_invocations | direct |  |
| 471 | `\imX` | 0 | `\mathbf{x}` | `\mathbf{x}` | 163/0/1 | pvm_invocations | direct |  |
| 472 | `\imY` | 0 | `\mathbf{y}` | `\mathbf{y}` | 8/0/1 | pvm_invocations | direct |  |
| 473 | `\im¬id` | 0 | `s` | `s` | 40/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 474 | `\im¬state` | 0 | `\¬partialstate` | `\mathbf{e}` | 42/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 475 | `\im¬modifiedaccounts` | 0 | `\mathbf{w}` | `\mathbf{w}` | 50/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 476 | `\im¬nextfreeid` | 0 | `i` | `i` | 14/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 477 | `\im¬xfers` | 0 | `\mathbf{t}` | `\mathbf{t}` | 9/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 478 | `\im¬yield` | 0 | `y` | `y` | 6/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 479 | `\im¬provisions` | 0 | `\mathbf{p}` | `\mathbf{p}` | 13/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Derived fields

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 481 | `\im¬self` | 0 | `\mathbf{s}` | `\mathbf{s}` | 8/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 482 | `\implicationspair` | 0 | `\tuple{\implications, \implications}` | `\tuple{\mathbb{L}, \mathbb{L}}` | 2/0/0 | pvm_invocations | direct |  |
| 483 | `\imXY` | 0 | `\tup{\imX, \imY}` | `\tup{\mathbf{x}, \mathbf{y}}` | 45/0/0 | pvm_invocations | direct |  |
| 485 | `\safroleticket` | 0 | `\mathbb{T}` | `\mathbb{T}` | 10/1/0 | header, merklization, safrole, serialization | direct |  |
| 486 | `\stX` | 0 | `x` | `x` | 3/0/0 | serialization | direct |  |
| 487 | `\st¬id` | 0 | `y` | `y` | 9/0/0 | safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 488 | `\st¬entryindex` | 0 | `\¬entryindex` | `e` | 6/0/0 | safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 490 | `\ram` | 0 | `\mathbb{M}` | `\mathbb{M}` | 18/2/0 | overview, pvm, pvm_invocations | direct |  |
| 491 | `\ram¬value` | 0 | `\mathbf{v}` | `\mathbf{v}` | 7/0/0 | overview, pvm, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 492 | `\ram¬access` | 0 | `\mathbf{a}` | `\mathbf{a}` | 11/0/0 | overview, pvm, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 494 | `\workpackage` | 0 | `\mathbb{P}` | `\mathbb{P}` | 14/1/0 | auditing, pvm_invocations, serialization, work_packages_and_reports | direct |  |
| 495 | `\wpX` | 0 | `\mathbf{p}` | `\mathbf{p}` | 70/0/0 | auditing, pvm_invocations, serialization, work_packages_and_reports | direct |  |
| 496 | `\wp¬authtoken` | 0 | `\mathbf{j}` | `\mathbf{j}` | 5/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 497 | `\wp¬authcodehost` | 0 | `h` | `h` | 5/0/0 | serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 498 | `\wp¬authcodehash` | 0 | `u` | `u` | 5/0/0 | serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 499 | `\wp¬authconfig` | 0 | `\mathbf{f}` | `\mathbf{f}` | 6/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 500 | `\wp¬context` | 0 | `\¬context` | `\mathbf{c}` | 11/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 501 | `\wp¬workitems` | 0 | `\mathbf{w}` | `\mathbf{w}` | 26/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## derived fields

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 503 | `\wp¬authorizer` | 0 | `\¬authorizer` | `a` | 3/0/0 | work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 504 | `\wp¬authcode` | 0 | `\mathbf{u}` | `\mathbf{u}` | 6/0/0 | pvm_invocations, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 506 | `\workitem` | 0 | `\mathbb{W}` | `\mathbb{W}` | 9/1/0 | serialization, work_packages_and_reports | direct |  |
| 507 | `\wiX` | 0 | `\mathbf{w}` | `\mathbf{w}` | 38/0/0 | pvm_invocations, serialization, work_packages_and_reports | direct |  |
| 508 | `\wi¬serviceindex` | 0 | `\¬serviceindex` | `s` | 9/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 509 | `\wi¬codehash` | 0 | `\¬codehash` | `c` | 5/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 510 | `\wi¬payload` | 0 | `\¬payload` | `\mathbf{y}` | 7/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 511 | `\wi¬refgaslimit` | 0 | `g` | `g` | 6/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 512 | `\wi¬accgaslimit` | 0 | `a` | `a` | 7/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | O/L ¬authorizer |
| 513 | `\wi¬exportcount` | 0 | `\¬exportcount` | `e` | 10/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 514 | `\wi¬importsegments` | 0 | `\mathbf{i}` | `\mathbf{i}` | 12/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 515 | `\wi¬extrinsics` | 0 | `\mathbf{x}` | `\mathbf{x}` | 11/0/0 | pvm_invocations, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 517 | `\workreport` | 0 | `\mathbb{R}` | `\mathbb{R}` | 15/1/1 | accumulation, auditing, reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 518 | `\workreports` | 0 | `\sequence{\workreport}` | `\sequence{\mathbb{R}}` | 4/0/0 | accumulation | direct |  |
| 519 | `\wrX` | 0 | `\mathbf{r}` | `\mathbf{r}` | 99/0/0 | auditing, reporting_assurance, serialization, statistics | direct |  |
| 520 | `\wr¬avspec` | 0 | `\mathbf{s}` | `\mathbf{s}` | 25/0/0 | accumulation, auditing, recent_history, reporting_assurance, serialization, statistics … | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 521 | `\wr¬context` | 0 | `\¬context` | `\mathbf{c}` | 10/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 522 | `\wr¬core` | 0 | `\¬core` | `c` | 13/0/0 | auditing, reporting_assurance, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 523 | `\wr¬authorizer` | 0 | `\¬authorizer` | `a` | 7/0/0 | accumulation, authorization, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 524 | `\wr¬authgasused` | 0 | `g` | `g` | 7/0/0 | reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 525 | `\wr¬authtrace` | 0 | `\¬authtrace` | `\mathbf{t}` | 11/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 526 | `\wr¬srlookup` | 0 | `\mathbf{l}` | `\mathbf{l}` | 40/0/0 | accumulation, auditing, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 527 | `\wr¬digests` | 0 | `\mathbf{d}` | `\mathbf{d}` | 25/0/0 | accumulation, reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 529 | `\guarantee` | 0 | `\mathbb{G}` | `\mathbb{G}` | 7/1/0 | reporting_assurance, serialization | direct |  |
| 530 | `\gX` | 0 | `\mathbf{g}` | `\mathbf{g}` | 8/0/0 | reporting_assurance, serialization | direct |  |
| 531 | `\g¬workreport` | 0 | `\¬workreport` | `\mathbf{r}` | 24/0/0 | auditing, authorization, header, judgments, recent_history, reporting_assurance … | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 532 | `\g¬timeslot` | 0 | `t` | `t` | 9/0/0 | header, reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 533 | `\g¬credential` | 0 | `a` | `a` | 13/0/0 | header, reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 535 | `\workdigest` | 0 | `\mathbb{D}` | `\mathbb{D}` | 5/1/0 | reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 536 | `\wdX` | 0 | `\mathbf{d}` | `\mathbf{d}` | 45/0/0 | reporting_assurance, serialization, statistics | direct |  |
| 537 | `\wd¬serviceindex` | 0 | `\¬serviceindex` | `s` | 13/0/0 | accumulation, reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 538 | `\wd¬codehash` | 0 | `\¬codehash` | `c` | 5/0/0 | reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 539 | `\wd¬payloadhash` | 0 | `\¬payloadhash` | `y` | 5/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 540 | `\wd¬gaslimit` | 0 | `\¬gaslimit` | `g` | 10/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 541 | `\wd¬gasused` | 0 | `\¬gasused` | `u` | 8/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 542 | `\wd¬importcount` | 0 | `\¬importcount` | `i` | 7/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 543 | `\wd¬xtcount` | 0 | `\¬xtcount` | `x` | 6/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 544 | `\wd¬xtsize` | 0 | `\¬xtsize` | `z` | 6/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 545 | `\wd¬exportcount` | 0 | `\¬exportcount` | `e` | 6/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 546 | `\wd¬result` | 0 | `\¬result` | `\mathbf{l}` | 11/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 548 | `\operandtuple` | 0 | `\mathbb{U}` | `\mathbb{U}` | 5/1/0 | accumulation, pvm_invocations, serialization | direct |  |
| 549 | `\otX` | 0 | `\mathbf{x}` | `\mathbf{x}` | 8/0/0 | serialization | direct |  |
| 550 | `\ot¬packagehash` | 0 | `\¬packagehash` | `p` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 551 | `\ot¬segroot` | 0 | `\¬segroot` | `e` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 552 | `\ot¬authorizer` | 0 | `\¬authorizer` | `a` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 553 | `\ot¬authtrace` | 0 | `\¬authtrace` | `\mathbf{t}` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 554 | `\ot¬payloadhash` | 0 | `\¬payloadhash` | `y` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 555 | `\ot¬gaslimit` | 0 | `\¬gaslimit` | `g` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 556 | `\ot¬result` | 0 | `\¬result` | `\mathbf{l}` | 3/0/0 | accumulation, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 558 | `\avspec` | 0 | `\mathbb{Y}` | `\mathbb{Y}` | 5/1/0 | reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 559 | `\asX` | 0 | `\mathbf{x}` | `\mathbf{x}` | 7/0/0 | serialization | direct |  |
| 560 | `\as¬packagehash` | 0 | `\¬packagehash` | `p` | 13/0/0 | accumulation, recent_history, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 561 | `\as¬bundlelen` | 0 | `\¬bundlelen` | `l` | 7/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 562 | `\as¬erasureroot` | 0 | `u` | `u` | 6/0/0 | reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 563 | `\as¬erasureshards` | 0 | `v` | `v` | 17/0/0 | auditing, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 564 | `\as¬segroot` | 0 | `\¬segroot` | `e` | 9/0/0 | accumulation, recent_history, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 565 | `\as¬segcount` | 0 | `n` | `n` | 6/0/0 | reporting_assurance, serialization, statistics, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 567 | `\workcontext` | 0 | `\mathbb{C}` | `\mathbb{C}` | 5/1/0 | reporting_assurance, serialization, work_packages_and_reports | direct |  |
| 568 | `\wcX` | 0 | `\mathbf{x}` | `\mathbf{x}` | 9/0/0 | serialization | direct |  |
| 569 | `\wc¬anchorhash` | 0 | `a` | `a` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 570 | `\wc¬anchorpoststate` | 0 | `s` | `s` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 571 | `\wc¬anchoraccoutlog` | 0 | `b` | `b` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 572 | `\wc¬anchortime` | 0 | `n` | `n` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 573 | `\wc¬lookupanchorhash` | 0 | `l` | `l` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 574 | `\wc¬lookupanchortime` | 0 | `t` | `t` | 9/0/0 | pvm_invocations, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 575 | `\wc¬lookupanchorpoststate` | 0 | `r` | `r` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 576 | `\wc¬prerequisites` | 0 | `\mathbf{p}` | `\mathbf{p}` | 9/0/0 | accumulation, reporting_assurance, serialization, work_packages_and_reports | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 578 | `\serviceaccount` | 0 | `\mathbb{A}` | `\mathbb{A}` | 14/1/0 | accounts, accumulation, pvm_invocations | direct |  |
| 579 | `\saX` | 0 | `\mathbf{a}` | `\mathbf{a}` | 20/0/0 | merklization | direct |  |
| 580 | `\sa¬storage` | 0 | `\mathbf{s}` | `\mathbf{s}` | 12/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 581 | `\sa¬preimages` | 0 | `\mathbf{p}` | `\mathbf{p}` | 14/0/0 | accounts, accumulation, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 582 | `\sa¬requests` | 0 | `\mathbf{l}` | `\mathbf{l}` | 26/0/0 | accounts, accumulation, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 583 | `\sa¬gratis` | 0 | `f` | `f` | 8/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 584 | `\sa¬minaccgas` | 0 | `g` | `g` | 9/0/0 | accounts, merklization, pvm_invocations, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 585 | `\sa¬minmemogas` | 0 | `m` | `m` | 9/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 586 | `\sa¬codehash` | 0 | `c` | `c` | 10/0/0 | accounts, merklization, pvm_invocations, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim | Inconsistent with ¬codehash |
| 587 | `\sa¬balance` | 0 | `b` | `b` | 26/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 588 | `\sa¬supervisor` | 0 | `u` | `u` | 10/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 589 | `\sa¬supervisorcreated` | 0 | `d` | `d` | 8/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 590 | `\sa¬supervisorbalance` | 0 | `x` | `x` | 21/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 591 | `\sa¬created` | 0 | `r` | `r` | 9/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 592 | `\sa¬lastacc` | 0 | `a` | `a` | 6/0/0 | accounts, accumulation, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 593 | `\sa¬parent` | 0 | `p` | `p` | 5/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Derived fields

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 595 | `\sa¬items` | 0 | `i` | `i` | 8/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 596 | `\sa¬octets` | 0 | `o` | `o` | 7/0/0 | accounts, merklization, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 597 | `\sa¬minbalance` | 0 | `t` | `t` | 11/0/0 | accounts, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 598 | `\sa¬code` | 0 | `\mathbf{c}` | `\mathbf{c}` | 3/0/0 | accounts, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## definition in accounts.tex.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 602 | `\effectivesupervisor` | 2 | `#1\subb{#2}_e` | `#1\subb{#2}_e` | 18/0/0 | accounts, accumulation, pvm_invocations | direct |  |

## Fields of deferred transfer.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 605 | `\defxfer` | 0 | `\mathbb{t}` | `\mathbb{t}` | 10/1/1 | accumulation, pvm_invocations, serialization | \mathbb lowercase (mathbbol; KaTeX lacks) |  |
| 606 | `\defxfers` | 0 | `\sequence\defxfer` | `\sequence\mathbb{t}` | 7/0/0 | accumulation, pvm_invocations | \mathbb lowercase (mathbbol; KaTeX lacks) |  |
| 607 | `\dxX` | 0 | `x` | `x` | 7/0/0 | serialization | direct |  |
| 608 | `\dx¬source` | 0 | `s` | `s` | 21/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 609 | `\dx¬dest` | 0 | `d` | `d` | 26/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 610 | `\dx¬destsupervisor` | 0 | `u` | `u` | 7/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 611 | `\dx¬amount` | 0 | `a` | `a` | 11/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 612 | `\dx¬memo` | 0 | `m` | `m` | 4/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 613 | `\dx¬gas` | 0 | `g` | `g` | 7/0/0 | accumulation, pvm_invocations, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Derived fields of validator keys.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 616 | `\valkey` | 1 opt[] | `\mathbb{K}_{#1}` | `\mathbb{K}_{#1}` | 9/1/2 | reporting_assurance, safrole | optional arg default [] (KaTeX \newcommand supports one optional arg? -> pre-expand) |  |
| 617 | `\nullvalkey` | 0 | `\valkey[0]` | `\valkey[0]` | 9/0/0 | safrole | direct |  |
| 618 | `\vkX` | 0 | `k` | `k` | 15/0/0 | safrole | direct |  |
| 619 | `\vk¬bs` | 0 | `b` | `b` | 9/0/0 | auditing, header, safrole | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 620 | `\vk¬ed` | 0 | `e` | `e` | 13/0/0 | auditing, judgments, reporting_assurance, safrole, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 621 | `\vk¬bls` | 0 | `l` | `l` | 4/0/0 | beefy, safrole | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 622 | `\vk¬metadata` | 0 | `m` | `m` | 3/0/0 | safrole | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 623 | `\allvalkeys` | 0 | `\sequence[\valcount]{\valkey}` | `\sequence[\mathbb{V}]{\valkey}` | 5/0/0 | accumulation, safrole | direct |  |
| 625 | `\privilegestype` | 0 | `\mathbb{X}` | `\mathbb{X}` | 3/1/0 | accounts, accumulation | direct |  |
| 626 | `\pr¬manager` | 0 | `m` | `m` | 9/0/1 | accounts, accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 627 | `\pr¬delegator` | 0 | `v` | `v` | 13/0/1 | accounts, accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 628 | `\pr¬registrar` | 0 | `r` | `r` | 13/0/1 | accounts, accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 629 | `\pr¬assigners` | 0 | `\mathbf{a}` | `\mathbf{a}` | 18/0/1 | accounts, accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 630 | `\pr¬alwaysaccers` | 0 | `\mathbf{z}` | `\mathbf{z}` | 11/0/1 | accounts, accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 632 | `\partialstate` | 0 | `\mathbb{S}` | `\mathbb{S}` | 11/1/0 | accumulation, pvm_invocations | direct |  |
| 633 | `\psX` | 0 | `\mathbf{e}` | `\mathbf{e}` | 18/0/0 | accumulation | direct |  |
| 634 | `\ps¬accounts` | 0 | `\mathbf{d}` | `\mathbf{d}` | 44/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 635 | `\ps¬stagingset` | 0 | `\mathbf{i}` | `\mathbf{i}` | 10/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 636 | `\ps¬authqueue` | 0 | `\mathbf{q}` | `\mathbf{q}` | 12/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 637 | `\ps¬privileges` | 0 | `\mathbf{x}` | `\mathbf{x}` | 16/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Fields of core statistics (\corestats)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 643 | `\cs¬daload` | 0 | `d` | `d` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 644 | `\cs¬popularity` | 0 | `p` | `p` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 645 | `\cs¬importcount` | 0 | `\¬importcount` | `i` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 646 | `\cs¬xtcount` | 0 | `\¬xtcount` | `x` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 647 | `\cs¬xtsize` | 0 | `\¬xtsize` | `z` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 648 | `\cs¬exportcount` | 0 | `\¬exportcount` | `e` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 649 | `\cs¬bundlelen` | 0 | `\¬bundlelen` | `l` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 650 | `\cs¬gasused` | 0 | `\¬gasused` | `u` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Fields of service statistics (\servicestats)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 653 | `\ss¬provision` | 0 | `p` | `p` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 654 | `\ss¬refinement` | 0 | `r` | `r` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 655 | `\ss¬accumulation` | 0 | `a` | `a` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 656 | `\ss¬xferral` | 0 | `t` | `t` | 0/0/0 **UNUSED** |  | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 657 | `\ss¬importcount` | 0 | `\¬importcount` | `i` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 658 | `\ss¬xtcount` | 0 | `\¬xtcount` | `x` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 659 | `\ss¬xtsize` | 0 | `\¬xtsize` | `z` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 660 | `\ss¬exportcount` | 0 | `\¬exportcount` | `e` | 2/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Fields of validator statistics (\valstats*)

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 663 | `\vs¬blocks` | 0 | `b` | `b` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 664 | `\vs¬tickets` | 0 | `t` | `t` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 665 | `\vs¬preimagecount` | 0 | `p` | `p` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 666 | `\vs¬preimagesize` | 0 | `d` | `d` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 667 | `\vs¬guarantees` | 0 | `g` | `g` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 668 | `\vs¬assurances` | 0 | `a` | `a` | 4/0/0 | statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Used for \availassignments

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 671 | `\aaX` | 0 | `\mathbf{a}` | `\mathbf{a}` | 3/0/0 | reporting_assurance | direct |  |
| 672 | `\aa¬guarantee` | 0 | `\mathbf{g}` | `\mathbf{g}` | 12/0/0 | auditing, judgments, merklization, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 673 | `\aa¬timestamp` | 0 | `t` | `t` | 5/0/0 | merklization, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Used for \recenthistory

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 676 | `\rh¬headerhash` | 0 | `h` | `h` | 5/0/0 | merklization, recent_history, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 677 | `\rh¬accoutlogsuperpeak` | 0 | `b` | `b` | 6/0/0 | beefy, merklization, recent_history, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 678 | `\rh¬stateroot` | 0 | `s` | `s` | 6/0/0 | merklization, recent_history, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 679 | `\rh¬timeslot` | 0 | `t` | `t` | 5/0/0 | merklization, recent_history, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 680 | `\rh¬reportedpackagehashes` | 0 | `\mathbf{p}` | `\mathbf{p}` | 8/0/0 | merklization, recent_history, reporting_assurance | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Blocks.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 688 | `\block` | 0 | `\mathbf{B}` | `\mathbf{B}` | 14/3/1 | auditing, beefy, best_chain, header, overview, serialization | direct |  |
| 689 | `\theblock` | 0 | `\block` | `\mathbf{B}` | 0/0/1 *(only via other macros)* |  | direct |  |
| 690 | `\B` | 0 | `\theblock` | `\mathbf{B}` | 0/0/0 **UNUSED** |  | direct |  |
| 692 | `\ancestors` | 0 | `\mathbf{A}` | `\mathbf{A}` | 9/1/1 | best_chain, header, reporting_assurance | direct |  |
| 693 | `\theancestors` | 0 | `\ancestors` | `\mathbf{A}` | 0/0/0 **UNUSED** |  | direct |  |
| 695 | `\guarantorassignments` | 0 | `\mathbf{M}` | `\mathbf{M}` | 6/1/0 | reporting_assurance | direct |  |
| 696 | `\guarantorassignmentsunderlastrotation` | 0 | `\mathbf{M}^*` | `\mathbf{M}^*` | 3/1/0 | reporting_assurance | direct |  |
| 697 | `\accumulationstatistics` | 0 | `\mathbf{S}` | `\mathbf{S}` | 8/1/0 | accumulation, overview, statistics | direct |  |
| 698 | `\reporters` | 0 | `\mathbf{G}` | `\mathbf{G}` | 4/1/0 | reporting_assurance, statistics | direct |  |
| 699 | `\incomingreports` | 0 | `\mathbf{I}` | `\mathbf{I}` | 18/0/0 | reporting_assurance, statistics | direct |  |
| 700 | `\justbecameavailable` | 0 | `\mathbf{R}` | `\mathbf{R}` | 31/1/0 | accumulation, auditing, overview, reporting_assurance, statistics | direct |  |
| 701 | `\isticketed` | 0 | `\mathbf{T}` | `\mathbf{T}` | 4/1/0 | best_chain, safrole | direct |  |
| 702 | `\isaudited` | 0 | `\mathbf{U}` | `\mathbf{U}` | 4/1/0 | auditing, best_chain | direct |  |
| 703 | `\accoutcommitment` | 1 | `\mathbf{F}_{#1}` | `\mathbf{F}_{#1}` | 2/1/0 | beefy | direct |  |

## Extrinsics.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 706 | `\extrinsic` | 0 | `\mathbf{E}` | `\mathbf{E}` | 4/1/1 | header, overview | direct |  |
| 707 | `\theextrinsic` | 0 | `\extrinsic` | `\mathbf{E}` | 1/0/1 | reporting_assurance | direct |  |
| 708 | `\XT` | 0 | `\theextrinsic` | `\mathbf{E}` | 0/0/8 *(only via other macros)* |  | direct |  |
| 710 | `\xttickets` | 0 | `\XT_T` | `\mathbf{E}_T` | 14/0/0 | header, overview, safrole, serialization, statistics | direct |  |
| 711 | `\xtdisputes` | 0 | `\XT_D` | `\mathbf{E}_D` | 9/0/0 | auditing, header, judgments, overview, serialization | direct |  |
| 712 | `\xtverdicts` | 0 | `\XT_V` | `\mathbf{E}_V` | 10/0/0 | judgments | direct |  |
| 713 | `\xtculprits` | 0 | `\XT_C` | `\mathbf{E}_C` | 9/0/0 | judgments | direct |  |
| 714 | `\xtfaults` | 0 | `\XT_F` | `\mathbf{E}_F` | 11/0/0 | judgments | direct |  |
| 715 | `\xtassurances` | 0 | `\XT_A` | `\mathbf{E}_A` | 18/0/0 | header, overview, reporting_assurance, serialization, statistics | direct |  |
| 716 | `\xtpreimages` | 0 | `\XT_P` | `\mathbf{E}_P` | 19/2/0 | accumulation, header, overview, serialization, statistics | direct |  |
| 717 | `\xtguarantees` | 0 | `\XT_G` | `\mathbf{E}_G` | 27/0/0 | authorization, guaranteeing, header, overview, recent_history, reporting_assurance … | direct |  |
| 719 | `\encodetickets` | 1 | `\encode[T]{#1}` | `\encode[T]{#1}` | 3/0/0 | header, serialization | direct |  |
| 720 | `\encodepreimages` | 1 | `\encode[P]{#1}` | `\encode[P]{#1}` | 2/0/0 | serialization | direct |  |
| 721 | `\encodeguarantees` | 1 | `\encode[G]{#1}` | `\encode[G]{#1}` | 2/0/0 | serialization | direct |  |
| 722 | `\encodecredentials` | 1 | `\encode[C]{#1}` | `\encode[C]{#1}` | 3/0/0 | header, serialization | direct |  |
| 723 | `\encodeassurances` | 1 | `\encode[A]{#1}` | `\encode[A]{#1}` | 3/0/0 | header, serialization | direct |  |
| 724 | `\encodedisputes` | 1 | `\encode[D]{#1}` | `\encode[D]{#1}` | 3/0/0 | header, serialization | direct |  |
| 726 | `\xa¬availabilities` | 0 | `f` | `f` | 7/0/0 | reporting_assurance, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 727 | `\xa¬assurer` | 0 | `v` | `v` | 6/0/0 | reporting_assurance, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 728 | `\xa¬signature` | 0 | `\¬signature` | `s` | 4/0/0 | reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 730 | `\xp¬serviceindex` | 0 | `\¬serviceindex` | `s` | 8/0/0 | accumulation, header, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 731 | `\xp¬data` | 0 | `\mathbf{d}` | `\mathbf{d}` | 10/0/0 | accumulation, header, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 733 | `\xt¬entryindex` | 0 | `\¬entryindex` | `e` | 4/0/0 | safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 734 | `\xt¬proof` | 0 | `p` | `p` | 4/0/0 | safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 736 | `\xv¬reporthash` | 0 | `\¬reporthash` | `r` | 11/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 737 | `\xv¬epochindex` | 0 | `a` | `a` | 13/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 738 | `\xv¬judgments` | 0 | `\mathbf{j}` | `\mathbf{j}` | 14/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 740 | `\xvj¬validity` | 0 | `\¬validity` | `v` | 6/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 741 | `\xvj¬judgeindex` | 0 | `i` | `i` | 8/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 742 | `\xvj¬signature` | 0 | `\¬signature` | `s` | 6/0/0 | judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 744 | `\xc¬reporthash` | 0 | `\¬reporthash` | `r` | 4/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 745 | `\xc¬offenderindex` | 0 | `\¬offenderindex` | `f` | 5/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 746 | `\xc¬signature` | 0 | `\¬signature` | `s` | 3/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 748 | `\xf¬reporthash` | 0 | `\¬reporthash` | `r` | 5/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 749 | `\xf¬validity` | 0 | `\¬validity` | `v` | 3/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 750 | `\xf¬offenderindex` | 0 | `\¬offenderindex` | `f` | 5/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 751 | `\xf¬signature` | 0 | `\¬signature` | `s` | 3/0/0 | judgments | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Headers.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 754 | `\header` | 0 | `\mathbf{H}` | `\mathbf{H}` | 27/1/2 | auditing, best_chain, header, overview, serialization | direct |  |
| 755 | `\theheader` | 0 | `\header` | `\mathbf{H}` | 12/0/1 | header, overview, recent_history | direct | "THE header" is overloaded with "prototype header" for now. |
| 756 | `\fnencodeunsignedheader` | 0 | `\fnencode[U]` | `\fnencode[U]` | 2/0/0 | header, serialization | direct |  |
| 757 | `\encodeunsignedheader` | 1 | `\encode[U]{#1}` | `\encode[U]{#1}` | 4/0/0 | safrole, serialization | direct |  |
| 758 | `\encodeepochmark` | 1 | `\encode[E]{#1}` | `\encode[E]{#1}` | 3/0/0 | serialization | direct |  |
| 759 | `\parentheader` | 1 | `{#1}^-` | `{#1}^-` | 1/0/0 | header | direct |  |
| 760 | `\genesisheader` | 0 | `\header^0` | `\mathbf{H}^0` | 1/0/0 | header | direct |  |
| 761 | `\H` | 0 | `\theheader` | `\mathbf{H}` | 97/0/0 | accounts, accumulation, auditing, authorization, header, judgments … | redefines a LaTeX primitive/command | short-hand for \theheader, used in equations when subscripting to a field. |

## Header fields.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 763 | `\¬parent` | 0 | `P` | `P` | 9/0/0 | header, reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 764 | `\¬priorstateroot` | 0 | `R` | `R` | 8/0/0 | header, recent_history, reporting_assurance, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 765 | `\¬timeslot` | 0 | `T` | `T` | 28/0/0 | accounts, accumulation, auditing, authorization, best_chain, header … | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 766 | `\¬extrinsichash` | 0 | `X` | `X` | 5/0/0 | header, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 767 | `\¬epochmark` | 0 | `E` | `E` | 6/0/0 | header, safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 768 | `\¬winnersmark` | 0 | `W` | `W` | 6/0/0 | header, safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 769 | `\¬offendersmark` | 0 | `O` | `O` | 5/0/0 | header, judgments, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 770 | `\¬authorindex` | 0 | `I` | `I` | 9/0/0 | header, serialization, statistics | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 771 | `\¬vrfsig` | 0 | `V` | `V` | 7/0/0 | auditing, header, safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 772 | `\¬sealsig` | 0 | `S` | `S` | 10/0/0 | header, safrole, serialization | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Derived fields

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 774 | `\¬authorbskey` | 0 | `A` | `A` | 6/0/0 | header, safrole | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## \accone output

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 780 | `\acconeout` | 0 | `\mathbb{O}` | `\mathbb{O}` | 5/1/0 | accumulation, pvm_invocations | direct |  |
| 781 | `\ao¬gasused` | 0 | `\¬gasused` | `u` | 10/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 782 | `\ao¬yield` | 0 | `y` | `y` | 8/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 783 | `\ao¬poststate` | 0 | `\¬partialstate` | `\mathbf{e}` | 14/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 784 | `\ao¬modifiedaccounts` | 0 | `\mathbf{w}` | `\mathbf{w}` | 12/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 785 | `\ao¬defxfers` | 0 | `\mathbf{t}` | `\mathbf{t}` | 8/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 786 | `\ao¬provisions` | 0 | `\mathbf{p}` | `\mathbf{p}` | 9/0/0 | accumulation, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |

## Additional iterators.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 789 | `\cX` | 0 | `c` | `c` | 18/0/0 | auditing, reporting_assurance | direct |  |

## Lower-greek letters

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 796 | `\thestate` | 0 | `\sigma` | `\sigma` | 18/1/0 | accounts, best_chain, header, merklization, notation, overview | direct |  |
| 797 | `\genesisstate` | 0 | `\sigma^0` | `\sigma^0` | 1/0/0 | header | direct |  |
| 799 | `\entropy` | 0 | `\eta` | `\eta` | 39/1/0 | merklization, overview, reporting_assurance, safrole, serialization | direct |  |
| 800 | `\entropyaccumulator` | 0 | `\eta_0` | `\eta_0` | 11/0/0 | pvm_invocations, safrole, serialization | direct |  |
| 802 | `\privileges` | 0 | `\chi` | `\chi` | 12/1/5 | accounts, accumulation, overview | direct |  |
| 803 | `\manager` | 0 | `\privileges_\pr¬manager` | `\chi_m` | 2/1/0 | accounts, merklization | direct |  |
| 804 | `\delegator` | 0 | `\privileges_\pr¬delegator` | `\chi_v` | 2/1/0 | accounts, merklization | direct |  |
| 805 | `\registrar` | 0 | `\privileges_\pr¬registrar` | `\chi_r` | 2/1/0 | accounts, merklization | direct |  |
| 806 | `\assigners` | 0 | `\privileges_\pr¬assigners` | `\chi_\mathbf{a}` | 2/1/0 | accounts, merklization | direct |  |
| 807 | `\alwaysaccers` | 0 | `\privileges_\pr¬alwaysaccers` | `\chi_\mathbf{z}` | 5/2/0 | accounts, accumulation, merklization | direct |  |
| 809 | `\accumulated` | 0 | `\xi` | `\xi` | 15/1/1 | accumulation, merklization, overview, reporting_assurance | direct |  |
| 810 | `\accumulatedcup` | 0 | `\overbrace{\accumulated}` | `\overbrace{\xi}` | 2/0/0 | accumulation | direct |  |
| 812 | `\ready` | 0 | `\omega` | `\omega` | 13/1/0 | accumulation, merklization, overview, reporting_assurance | direct |  |
| 813 | `\lastaccout` | 0 | `\theta` | `\theta` | 9/1/0 | accumulation, merklization, overview, recent_history | direct |  |
| 814 | `\authpool` | 0 | `\alpha` | `\alpha` | 130/2/0 | authorization, erasure_coding, merklization, overview, reporting_assurance | direct |  |
| 815 | `\authqueue` | 0 | `\phi` | `\phi` | 18/1/0 | accounts, accumulation, authorization, merklization, overview | direct |  |
| 817 | `\recent` | 0 | `\beta` | `\beta` | 3/1/3 | overview, recent_history | direct |  |
| 818 | `\recenthistory` | 0 | `\recent_H` | `\beta_H` | 14/1/1 | beefy, merklization, overview, recent_history, reporting_assurance | direct |  |
| 819 | `\accoutbelt` | 0 | `\recent_B` | `\beta_B` | 7/1/0 | merklization, recent_history | direct |  |
| 820 | `\recentpostparentstaterootupdate` | 0 | `\recent^\dagger` | `\beta^\dagger` | 1/0/0 | recent_history | direct |  |
| 821 | `\recenthistorypostparentstaterootupdate` | 0 | `\recenthistory^\dagger` | `\beta_H^\dagger` | 7/0/0 | overview, recent_history, reporting_assurance | direct |  |
| 823 | `\disputes` | 0 | `\psi` | `\psi` | 6/1/4 | judgments, overview | direct |  |
| 824 | `\goodset` | 0 | `\disputes_G` | `\psi_G` | 7/1/0 | judgments, merklization | direct |  |
| 825 | `\badset` | 0 | `\disputes_B` | `\psi_B` | 8/1/0 | judgments, merklization | direct |  |
| 826 | `\wonkyset` | 0 | `\disputes_W` | `\psi_W` | 6/1/0 | judgments, merklization | direct |  |
| 827 | `\offenders` | 0 | `\disputes_O` | `\psi_O` | 9/1/0 | judgments, merklization, safrole | direct |  |

## Safrole state.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 830 | `\safrole` | 0 | `\gamma` | `\gamma` | 8/1/0 | overview, safrole | direct |  |
| 831 | `\epochroot` | 0 | `\gamma_Z` | `\gamma_Z` | 8/2/0 | merklization, safrole | direct |  |
| 832 | `\sealtickets` | 0 | `\gamma_S` | `\gamma_S` | 18/1/0 | merklization, safrole | direct |  |
| 833 | `\ticketaccumulator` | 0 | `\gamma_A` | `\gamma_A` | 18/1/0 | merklization, safrole | direct |  |
| 834 | `\pendingset` | 0 | `\gamma_P` | `\gamma_P` | 13/1/0 | merklization, safrole | direct |  |

## Safrole-adjacent sets

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 836 | `\thetime` | 0 | `\tau` | `\tau` | 40/1/0 | accumulation, judgments, merklization, overview, reporting_assurance, safrole … | direct |  |

## Validator key sets.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 838 | `\stagingset` | 0 | `\iota` | `\iota` | 17/1/0 | accounts, accumulation, merklization, overview, safrole | direct |  |
| 839 | `\activeset` | 0 | `\kappa` | `\kappa` | 54/1/0 | auditing, beefy, header, judgments, merklization, overview … | direct |  |
| 840 | `\previousset` | 0 | `\lambda` | `\lambda` | 13/1/0 | judgments, merklization, overview, reporting_assurance, safrole, statistics | direct |  |
| 842 | `\accounts` | 0 | `\delta` | `\delta` | 23/0/5 | accounts, accumulation, merklization, overview, pvm_invocations, reporting_assurance … | direct |  |
| 843 | `\accountspre` | 0 | `\accounts` | `\delta` | 4/1/0 | accumulation, overview | direct |  |
| 844 | `\accountspostacc` | 0 | `\accounts^\dagger` | `\delta^\dagger` | 3/1/0 | accumulation | direct |  |
| 845 | `\accountspostxfer` | 0 | `\accounts^\ddagger` | `\delta^\ddagger` | 5/0/0 | accumulation, overview | direct |  |
| 846 | `\accountspostpreimage` | 0 | `\accounts'` | `\delta'` | 4/0/0 | accumulation, overview | direct |  |
| 847 | `\accountspost` | 0 | `\accounts'` | `\delta'` | 1/0/0 | reporting_assurance | direct |  |
| 849 | `\availassignments` | 0 | `\rho` | `\rho` | 14/1/4 | auditing, judgments, merklization, overview, reporting_assurance | direct |  |
| 850 | `\availassignmentspre` | 0 | `\availassignments` | `\rho` | 0/0/0 **UNUSED** |  | direct |  |
| 851 | `\availassignmentspostjudgment` | 0 | `\availassignments^\dagger` | `\rho^\dagger` | 9/1/0 | judgments, overview, reporting_assurance | direct |  |
| 852 | `\availassignmentspostassurances` | 0 | `\availassignments^\ddagger` | `\rho^\ddagger` | 10/1/0 | overview, reporting_assurance | direct |  |
| 853 | `\availassignmentspostguarantees` | 0 | `\availassignments'` | `\rho'` | 5/0/0 | reporting_assurance | direct |  |
| 855 | `\activity` | 0 | `\pi` | `\pi` | 6/1/4 | overview, statistics | direct |  |
| 856 | `\valstatsaccumulator` | 0 | `\activity_V` | `\pi_V` | 24/0/0 | merklization, statistics | direct |  |
| 857 | `\valstatsprevious` | 0 | `\activity_L` | `\pi_L` | 7/0/0 | merklization, statistics | direct |  |
| 858 | `\corestats` | 0 | `\activity_C` | `\pi_C` | 5/0/0 | merklization, statistics | direct |  |
| 859 | `\servicestats` | 0 | `\activity_S` | `\pi_S` | 6/0/0 | merklization, statistics | direct |  |

## PVM-SPECIFIC ITEMS

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 864 | `\pvm¬module` | 0 | `\blob` | `\blob` | 2/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 865 | `\pvm¬module¬map` | 0 | `\mathbf{c}` | `\mathbf{c}` | 44/0/0 | pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 866 | `\jam¬blob` | 0 | `\mathfrak{j}` | `\mathfrak{j}` | 20/0/0 | pvm, pvm_invocations | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 867 | `\pvm¬blob` | 0 | `\mathfrak{p}` | `\mathfrak{p}` | 21/0/1 | pvm | name contains ¬ (catcode 11) – not a valid KaTeX macro name; rename in shim |  |
| 868 | `\gascounter` | 0 | `\varrho` | `\varrho` | 126/1/1 | overview, pvm, pvm_invocations | direct |  |
| 869 | `\gaschargedflag` | 0 | `\tilde{\gascounter}` | `\tilde{\varrho}` | 18/0/0 | pvm | direct |  |
| 870 | `\registers` | 0 | `\varphi` | `\varphi` | 304/1/0 | overview, pvm, pvm_invocations | direct |  |
| 871 | `\memory` | 0 | `\mu` | `\mu` | 155/5/0 | overview, pvm, pvm_invocations | direct |  |
| 872 | `\pvmreg` | 0 | `\N_R` | `\mathbb{N}_R` | 39/1/0 | overview, pvm, pvm_invocations | direct |  |
| 873 | `\context` | 0 | `\mathfrak{x}` | `\mathfrak{x}` | 36/0/0 | pvm, pvm_invocations | direct |  |
| 875 | `\segoff` | 0 | `\varsigma` | `\varsigma` | 6/0/0 | pvm_invocations | direct |  |
| 876 | `\execst` | 0 | `\varepsilon` | `\varepsilon` | 28/0/0 | pvm_invocations | direct |  |
| 878 | `\rnp` | 1 | `P(#1)` | `P(#1)` | 5/0/0 | pvm | direct |  |
| 879 | `\rnq` | 1 | `Z(#1)` | `Z(#1)` | 11/0/0 | pvm, pvm_invocations | direct |  |
| 880 | `\contextmutator` | 1 | `\Omega\ang{#1}` | `\Omega\ang{#1}` | 6/0/0 | pvm, pvm_invocations | direct |  |
| 881 | `\fnmemgas` | 0 | `\mathcal{G}` | `\mathcal{G}` | 14/13/0 | pvm_invocations | direct |  |

## overly long column doesn't mess up the spacing of the rest of it.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 889 | `\abracegrouptwo` | 2 | `(multi-line, see preamble.tex:889)` | `(multi-line, see preamble.tex:889)` | 9/0/0 | pvm | multi-line TeX-level definition: needs hand-written shim |  |

## fortunately we can just manually read the file as a workaround.

| line | macro | args | definition (verbatim) | full expansion | uses body/index/preamble | files (body) | KaTeX | source comment |
|---|---|---|---|---|---|---|---|---|
| 910 | `\jamdraftversion` | 0 | `\jamdraftversionraw\!\!\!\!` | `\jamdraftversionraw\!\!\!\!` | 0/0/1 *(only via other macros)* |  | direct |  |
| 911 | `\jamdraftversionstring` | 0 | `\jamdraftversion` | `\jamdraftversionraw\!\!\!\!` | 0/0/2 *(only via other macros)* |  | direct |  |
| 913 | `\makegpbackground` | 0 | `(multi-line, see preamble.tex:913)` | `(multi-line, see preamble.tex:913)` | 0/0/0 **UNUSED** |  | multi-line TeX-level definition: needs hand-written shim |  |