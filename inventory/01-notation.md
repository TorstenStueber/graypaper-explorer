# 01 — Notation (text/notation.tex) and overview-level symbols (text/overview.tex, non-normative sections)

Source: graypaper 0.8.0 (commit 561d3c5). Paper section numbers: §3 Notational Conventions (notation.tex), §4 Overview (overview.tex). abstract.tex, intro.tex, previous_work.tex, discussion.tex, conclusion.tex, ack.tex introduce **no** formal symbols (checked by grepping all `$…$`: only prose numbers, `\twothirds`, `\nicefrac{k}{16}`, units `KBs^{-1}`, footnote daggers in discussion.tex:123–141, and an unrelated `$C$` in intro.tex:32). They are not inventoried further.

Questions are referenced as Q-NOT-n (questions/01-notation.md).

---

## §3.1 Typography (notation.tex:6–12)

### Typeface conventions
- **Kind:** operator/notation
- **Defined:** notation.tex:8–12
- **Type:** —
- **Definition:** prose. Lower-case roman = local item/index (x, y, i, j); capital roman = local Boolean or function (A, F); bold = "sophisticated or multidimensional" (sequences, sets); blackboard = sets (ℕ); calligraphic = *imported* functions (ℋ = Blake2); upper-case Greek = non-context-dependent functions introduced by the paper (Υ); lower-case Greek = values with consistent meaning (σ), bold for complex values.
- **Depends on:** —
- **Meaning:** Glyph class carries meaning; the app can use it to colour/classify nodes.
- **Overloading:** The convention is broken in places: calligraphic is also used for paper-defined functions (𝒰, 𝒬, 𝒫, ℳ, 𝒥, ℒ, 𝒜, 𝒟, 𝒞, 𝒢, 𝒳, 𝒵, ℰ — all defined in the paper, not imported); upper-case sans 𝖠…𝖹 = constants (preamble.tex:247) is not mentioned here; capital roman B is a global function (`\makebundle`). See Q-NOT-5.
- **Notes:** Constants (sans-serif, preamble.tex:247–361) and signing-context strings 𝖷_… are not described in §3.

---

## §3.2 Functions and Operators (notation.tex:14–34)

### ≺ (precedes)
- **Kind:** operator/notation
- **Defined:** notation.tex:15–18, eq:precedes
- **Type:** relation between terms
- **Definition:** `y \prec x \Longleftrightarrow \exists f: y = f(x)`
- **Depends on:** —
- **Meaning:** "y can be computed from x alone"; used for the state-transition dependency graph.
- **Overloading:** ≺ is not used for orderings elsewhere (checked: only overview.tex:48–64).
- **Notes:** As stated it is trivially true for any constant y; intended reading is "y depends on nothing but x".

### 𝒰 — `\fnsubifnone`, `\subifnone{…}`
- **Kind:** function
- **Defined:** notation.tex:30–34, eq:substituteifnothing
- **Type:** variadic, (A?)ⁿ⁺¹ → A? (inferred)
- **Definition:** `\subifnone{a_0, \dots a_n} \equiv a_x : (a_x \ne \none \vee x = n), \bigwedge_{i=0}^{x-1} a_i = \none`
- **Depends on:** ∅
- **Meaning:** Returns the first argument that is not ∅ (coalesce); ∅ if all are ∅.
- **Overloading:** 𝒰 only here. (Italic U is a local function in accumulation.tex:3.)
- **Notes:** Total. Examples in notation.tex:34.

### (commented-out) ∼∫ fold, 𝒦𝒱
- **Kind:** operator/notation
- **Defined:** notation.tex:20–28 (commented out)
- **Notes:** Not part of the paper; `\fold` macro survives in preamble.tex:93. Do not encode.

---

## §3.3 Sets (notation.tex:36–49)

### {[ s ]} — `\protoset` (power set)
- **Kind:** operator/notation
- **Defined:** notation.tex:38
- **Type:** set → set of sets
- **Definition:** prose: "its power set … denoted as \protoset{s}"; subscript restricts cardinality: `\protoset{\set{1, 2, 3}}_2 = \set{ \set{1, 2}, \set{1, 3}, \set{2, 3} }`
- **Depends on:** —
- **Meaning:** Power set; {[s]}_n = subsets of size n.
- **Overloading:** —
- **Notes:** Prose uses `s` (not bold) for a set named **s** (Q-NOT-21, presentation).

### |s| — `\len` (cardinality / length)
- **Kind:** operator/notation
- **Defined:** notation.tex:38 (sets), 116 (sequences); |∅| = 0 at notation.tex:47
- **Type:** set or sequence → ℕ
- **Definition:** prose
- **Depends on:** —
- **Meaning:** Number of elements.
- **Overloading:** Also length of sequences/blobs; |x| is never absolute value? (not checked across all sections — other groups should flag uses on ℤ.)
- **Notes:** "|∅| = 0" for the *none* element ∅ (not just the empty set) is what makes e.g. |optional| meaningful.

### S + c (set–scalar operation)
- **Kind:** operator/notation
- **Defined:** notation.tex:40
- **Type:** (set of X, X) → set of X
- **Definition:** `\set{1, 2, 3} + 3 = \set{4, 5, 6}`
- **Meaning:** Lift a binary operation element-wise over a set.
- **Overloading:** Mixes silently with ordinary arithmetic; for sequences the analogous lift is not stated.

### f^# (map)
- **Kind:** operator/notation
- **Defined:** notation.tex:40 (sets), 123 (sequences)
- **Type:** (X→Y) → (set/sequence of X → set/sequence of Y)
- **Definition:** `f^{\#}(\set{1, 2}) \equiv \set{f(1), f(2)}`
- **Meaning:** Apply f to every element.
- **Overloading:** Used with many paper functions: ℋ^# (`\blakemany`), ℳ_B^# (`\merklizewbmany`), 𝒞^#_… (`\erasurecodemany`, which puts # in the **superscript after v**: 𝒞^{v#}), I^# (serialization.tex:131). The 𝒞 placement is irregular.

### ⫰ (disjoint) — `\disjoint`
- **Kind:** operator/notation (relation)
- **Defined:** notation.tex:42–45
- **Type:** set × set → 𝔹ool
- **Definition:** `A \cap B = \none \Longleftrightarrow A \disjoint B`
- **Depends on:** ∩, ∅
- **Meaning:** A and B have no common element.
- **Overloading:** Uses ∅ (`\none`) for the empty set (see ∅ below).

### ∅ — `\none`
- **Kind:** constant / operator/notation
- **Defined:** notation.tex:47
- **Type:** special element; |∅| = 0
- **Definition:** "we commonly use ∅ to indicate that some term is validly left without a specific value. Its cardinality is defined as zero."
- **Meaning:** "Nothing"/None.
- **Overloading:** **Also the empty set** (A ∩ B = ∅ at notation.tex:44, and `\emset` {} exists separately). ∅ is also an access mode in 𝕄's page table (overview.tex:177, inaccessible page), a host-call context argument (pvm_invocations.tex:48), and subscript in 𝖬_∅ (`\Cgasunknown`), 𝖬_{Y,∅}. See Q-NOT-4.

### X? — `\optional`
- **Kind:** operator/notation (type constructor)
- **Defined:** notation.tex:47
- **Type:** set → set
- **Definition:** `\optional{A} \equiv A \cup \set{\none}`
- **Depends on:** ∅
- **Meaning:** Option type.
- **Overloading:** ¿x (`\maybe`, serialization.tex:61) is a different, serialization-only discriminator.

### ∇ — `\error`
- **Kind:** constant
- **Defined:** notation.tex:49
- **Type:** special element (inferred: a distinguished value outside every protocol set)
- **Definition:** prose: "indicate the unexpected failure of an operation or that a value is invalid or unexpected".
- **Meaning:** Error value; ⊥ is avoided because it means Boolean false.
- **Overloading:** ∇ is not used otherwise (checked by macro). The set of work errors 𝔼 (`\workerror`) is separate.

---

## §3.4 Numbers (notation.tex:51–59)

### ℕ — `\N`
- **Kind:** set
- **Defined:** notation.tex:53
- **Type:** set
- **Definition:** `\N = \set{0, 1, \dots}`
- **Meaning:** Naturals including 0.
- **Overloading:** ℕ with *letter* subscripts denotes named subsets (ℕ_B, ℕ_G, ℕ_L, ℕ_P, ℕ_R, ℕ_S, ℕ_T) while ℕ with *numeric/expression* subscripts denotes ℕ_n = {0..n-1}. ℕ_C = `\coreindex` and ℕ_E = `\epochindex` use the constant glyphs 𝖢, 𝖤, i.e. the numeric reading. So ℕ_T (timeslots, 2^32) vs ℕ_{𝖳} would differ only in font (𝖳 = max package extrinsics). See Q-NOT-3.
- **Notes:** ℕ⁺ (positive integers) appears only in the Index (definitions.tex:10); not defined in body (Q-NOT-17).

### ℕ_n — `\Nmax{n}`
- **Kind:** set
- **Defined:** notation.tex:53
- **Type:** set
- **Definition:** `\Nmax{n} = \set{\build{x}{x \in \N, x < n}}`
- **Meaning:** {0, …, n−1}.
- **Overloading:** see ℕ.

### ℕ_{2^n} — `\Nbits{n}`
- **Kind:** operator/notation
- **Defined:** preamble.tex:424 (macro only); used as ℕ_n with n = 2^k
- **Definition:** `\Nmax{2^{#1}}`
- **Meaning:** k-bit unsigned integers.

### ℕ_{a…b}, ℕ_{a…+b} — `\Nclamp`, `\Nrange`
- **Kind:** operator/notation
- **Defined:** preamble.tex:422–423 (macro only). **Not defined in notation.tex** — only ℤ_{a…b} and ℤ_{a…+b} are (notation.tex:55).
- **Definition:** by analogy: ℕ_{a…b} = {x ∈ ℕ | a ≤ x < b} (inferred)
- **Notes:** used e.g. safrole.tex:101 `\Nclamp{2}{\Ccorecount+1}`. Q-NOT-2.

### ℤ — `\Z`
- **Kind:** set
- **Defined:** notation.tex:55
- **Definition:** "the set of integers"
- **Meaning:** Integers.

### ℤ_{a…b} — `\Z\interval{a}{b}`
- **Kind:** set
- **Defined:** notation.tex:55
- **Definition:** `\Z\interval{a}{b} = \set{\build{x}{x \in \Z, a \le x < b}}`
- **Meaning:** Half-open integer interval [a, b).
- **Overloading:** The same subscript form `_{a…b}` (`\interval`) is a **sequence slice** when attached to a sequence (notation.tex:116). Lower or upper bound may be omitted for slices (`\interval{1}{}`, `\interval{}{m}`), not for ℤ.

### ℤ_{a…+b} — `\Z\subrange{a}{b}`
- **Kind:** set
- **Defined:** notation.tex:55
- **Definition:** "a short form of \Z\interval{a}{a+b}"
- **Meaning:** b integers starting at a.

### ℕ_L — `\bloblength`
- **Kind:** set
- **Defined:** notation.tex:57
- **Definition:** "we denote \bloblength as the set of lengths of octet sequences and is equivalent to \Nbits{32}"
- **Meaning:** 32-bit length.
- **Overloading:** L subscript; unrelated to constant 𝖫 (`\Cmaxlookupanchorage`).

### % — `\rem` (modulo)
- **Kind:** operator/notation
- **Defined:** notation.tex:59
- **Type:** ℤ × ℕ⁺ → ℕ (inferred)
- **Definition:** `5 \rem 3 = 2`
- **Meaning:** Modulo.
- **Overloading:** The body mostly uses LaTeX's `\bmod` ("mod") instead (≈100 uses vs ≈10 for `\rem`). Behaviour for negative left operand is not stated (Q-NOT-7).

### R — `\remainder` (quotient-remainder separator)
- **Kind:** operator/notation
- **Defined:** notation.tex:59
- **Definition:** `5 \div 3 = 1 \remainder 2`
- **Meaning:** Prose-level notation for q R r.
- **Notes:** Also used in safrole.tex (2×). Presentation-level notation.

---

## §3.5 Dictionaries (notation.tex:61–104)

### ⟨K → V⟩ — `\dictionary{K}{V}`
- **Kind:** set (type constructor)
- **Defined:** notation.tex:65–79
- **Type:** (set, set) → set
- **Definition:** `\dictionary{K}{V} \subset \protoset{\tuple{K, V}}` with `\forall (k, v) \in d : \exists! v' : (k, v') \in d`; equivalently `\dictionary{K}{V} \equiv \protoset{\keyvalue{K}{V}}`
- **Depends on:** {[ ]}, ⟨K, V⟩, (k ↦ v)
- **Meaning:** Finite partial map (each key at most once).
- **Overloading:** The index calls it a "partial bijection" (definitions.tex:25) — wrong, it need not be injective (Q-NOT-1).
- **Notes:** finiteness is implied ("enumerable"), not stated.

### (k ↦ v) — `\kv`, and ⟨K → V⟩ pair set — `\keyvalue`
- **Kind:** operator/notation
- **Defined:** notation.tex:78
- **Definition:** `\mathbf{p} \in \keyvalue{K}{V} \Leftrightarrow \exists k \in K, v \in V, \mathbf{p} \equiv \kv{k}{v}`
- **Meaning:** A key–value pair; ⟬K→V⟭ (`\keyvalue`, bracket `\lgroup…\rgroup`) is the set of such pairs.
- **Overloading:** `\keyvalue` uses → and `\dictionary` uses → inside different brackets (⟮K→V⟯ vs ⟨|K→V|⟩) — easy to confuse visually.

### d[k] — `\subb` on a dictionary
- **Kind:** operator/notation (function)
- **Defined:** notation.tex:83–86
- **Type:** ⟨K→V⟩ × K → V?
- **Definition:** `\mathbf{d}\subb{k} \equiv v` if `\exists k : \kv{k}{v} \in \mathbf{d}`, `\none` otherwise
- **Meaning:** Lookup; **total**, returns ∅ on a missing key.
- **Notes:** Because lookup is total and returns ∅, "dictionary lookup on missing key" is not a domain error per se — but then any field access d[k]_x on the result *is* (∅ has no fields). Other groups should check field accesses after lookups. Quantifier typo (∃k should be ∃v): Q-NOT-8.

### d ∖ s (dictionary key removal)
- **Kind:** operator/notation
- **Defined:** notation.tex:87–90
- **Type:** ⟨K→V⟩ × {[K]} → ⟨K→V⟩
- **Definition:** `\mathbf{d} \setminus \mathbf{s} \equiv \set{ \kv{k}{v}: \kv{k}{v} \in \mathbf{d}, k \not\in \mathbf{s} }`
- **Meaning:** Remove the given keys.
- **Overloading:** set difference ∖ (same glyph; on dictionaries the RHS is a set of *keys*, not pairs).

### 𝒦(d) — `\keys`
- **Kind:** function
- **Defined:** notation.tex:93–95
- **Type:** ⟨K→V⟩ → {[K]}
- **Definition:** `\keys{\mathbf{d}} \equiv \set{\build{k}{\exists v : \kv{k}{v} \in \mathbf{d}}}`
- **Meaning:** Domain (key set).

### 𝒱(d) — `\values`
- **Kind:** function
- **Defined:** notation.tex:93–99
- **Type:** ⟨K→V⟩ → {[V]}
- **Definition:** `\values{\mathbf{d}} \equiv \set{\build{v}{\exists k : \kv{k}{v} \in \mathbf{d}}}`
- **Meaning:** Range as a **set** — duplicates collapse (stated explicitly at notation.tex:99).
- **Overloading:** Index says "of a dictionary or sequence" (definitions.tex:155) — not defined for sequences in the body.
- **Notes:** ⚠ Σ over 𝒱(χ_Z) at accumulation.tex:189 and :388 therefore under-counts when two always-accumulate services have the same gas: Q-NOT-10.

### d ∪ e (right-biased dictionary union)
- **Kind:** operator/notation
- **Defined:** notation.tex:101–104
- **Type:** ⟨K→V⟩ × ⟨K→V⟩ → ⟨K→V⟩
- **Definition:** `\mathbf{d} \cup \mathbf{e} \equiv (\mathbf{d} \setminus \keys{\mathbf{e}}) \cup \mathbf{e}`
- **Depends on:** ∖, 𝒦
- **Meaning:** Merge, right operand wins.
- **Overloading:** Set union ∪ (the right-hand side uses set union on now key-disjoint sets, so the definition is well-founded but reuses the glyph). Quantifier prefix is garbled (Q-NOT-8).

---

## §3.6 Tuples (notation.tex:106–110)

### ⟮A, B⟯ — `\tuple` (product type) and (a, b) — `\tup` (tuple value)
- **Kind:** operator/notation
- **Defined:** notation.tex:108
- **Definition:** "denoted in the present work as \tuple{\N, \N}"; values `t = \tup{3, 5}`
- **Meaning:** Cartesian product / tuple.
- **Overloading:** × is also used (overview.tex:155 `\set{\fault,\host} \times \pvmreg`, notation.tex:108 mentions ℕ×ℕ). `\tuple` is also used for *records*.

### Records: ⟮a ∈ ℕ, b ∈ ℕ⟯, (a ▸▸ 3, b ▸▸ 5), t_a — `\isa`, `\is`, subscript field access
- **Kind:** operator/notation
- **Defined:** notation.tex:110
- **Definition:** `T = \tuple{\isa{a}{\N},\,\isa{b}{\N}}`; `t = \tup{\is{a}{3},\,\is{b}{5}}`, `t_{a} = 3`
- **Meaning:** Named-component tuples (records) and field projection by subscript.
- **Overloading:** Subscript is also: sequence index (s_i), slice, set parameter (𝔹_32), constant family (𝖡_I), state component selection (γ_Z, ψ_B, χ_M as *named sub-components of state*), and dictionary of fields (header H_T). The app must disambiguate by the base's type. The `\is` glyph (tricolon ▸▸) is custom.

---

## §3.7 Sequences (notation.tex:112–151)

### ⟦T⟧, ⟦T⟧_n, ⟦T⟧_{:n}, ⟦T⟧_{n:}, ⟦T⟧_N — `\sequence[…]{T}`
- **Kind:** set (type constructor)
- **Defined:** notation.tex:114
- **Type:** set → set
- **Definition:** prose: ⟦T⟧ "defines a partial mapping ℕ → T"; ⟦T⟧_n "complete mapping ℕ_n → T"; ⟦T⟧_{:n} at most n; ⟦T⟧_{n:} at least n; ⟦T⟧_N length in set N.
- **Meaning:** Finite sequences (by length constraint).
- **Notes:** "partial mapping ℕ → T" should be "mapping ℕ_{|s|} → T" (a prefix-closed domain). Finite length implied.

### s[i], s_i — `\subb`, `\sub`
- **Kind:** operator/notation
- **Defined:** notation.tex:116
- **Type:** ⟦T⟧ × ℕ → T (partial: i < |s|)
- **Definition:** "a specific item at index i within a sequence s may be denoted s[i], or where unambiguous, s_i"
- **Meaning:** Zero-based indexing.
- **Notes:** Unlike dictionary lookup, out-of-range is **not** given a value (no ∅ fallback). Partial — other groups must check index bounds.

### s_{a…b}, s_{…b}, s_{a…}, s_{a…+b} — `\interval`, `\subrange` on sequences
- **Kind:** operator/notation
- **Defined:** notation.tex:116 (by example only)
- **Type:** ⟦T⟧ × ℕ × ℕ → ⟦T⟧
- **Definition:** `\sq{0, 1, 2, 3}\sub{\dots2} = \sq{0, 1}` and `\sq{0, 1, 2, 3}\sub{1\dots+2} = \sq{1, 2}`
- **Meaning:** Half-open slice / offset-length slice.
- **Notes:** Behaviour when the range exceeds |s| is not stated (clip? undefined?) — Q-NOT-11. Open-ended forms `s_{a…}` are only implied.

### s^↺[i] — `\cyclic` (modulo subscription)
- **Kind:** operator/notation
- **Defined:** notation.tex:118
- **Type:** ⟦T⟧ × ℤ → T, partial (|s| > 0)
- **Definition:** `\cyclic{\mathbf{s}\subb{i}} \equiv \mathbf{s}[\,i \rem \len{\mathbf{s}}\,]`
- **Depends on:** %, |·|
- **Meaning:** Wrap-around indexing.
- **Notes:** Undefined for empty s (modulo 0). Macro places ↺ on the whole `s[i]` expression; used for RAM (`\memr`, pvm.tex:10). Q-NOT-11.

### last(s)
- **Kind:** function
- **Defined:** notation.tex:118
- **Type:** ⟦T⟧_{1:} → T
- **Definition:** `\text{last}(\mathbf{s}) \equiv x` for `\mathbf{s} = \sq{..., x}`
- **Meaning:** Final element.
- **Notes:** Partial: undefined on [] (Q-NOT-11). Name ours: `last` is not a macro; plain `\text{last}`.

### [x_0, x_1, …]_{…n} (indexed construction)
- **Kind:** operator/notation
- **Defined:** notation.tex:121
- **Definition:** "denotes a sequence of n values beginning x_0 continuing up to x_{n−1}"
- **Meaning:** Sequence from indexed family.
- **Overloading:** Same glyph as slicing an infinite literal. The common form [0]_32 / [0, 0, …]_n ("n zeros", e.g. notation.tex:157 `\sq{0}_{32}`) is **not** this form and not defined (Q-NOT-13).

### [f(i) | i ⇠ ℕ_n], [f(i ⇠ ℕ_n)] — `\orderedin`
- **Kind:** operator/notation
- **Defined:** notation.tex:121
- **Definition:** `\sq{\build{f(i)}{i \orderedin \Nmax{n}}} \equiv \sq{f(0), f(1), \dots, f(n - 1)}`; multiple generators zip: `\sq{\build{i \cdot j}{i \orderedin \sq{1,2,3}, j \orderedin \sq{2,3,4}}} = \sq{2, 6, 12}`
- **Meaning:** Ordered comprehension; ⇠ iterates in order, ∈ is unordered.
- **Overloading:** Multiple ⇠ generators **zip** (not nested/cartesian) — unusual; lengths of zipped sequences must agree (not stated). Q-NOT-12.

### [i ∈ X ≀ f(i)] (sort by key), [i ∈ X] (sort), [i ∈ X ⫶ f(i)] (sort, unique) — `\sqorderby`, `\order`, `\sqorderuniqby`
- **Kind:** operator/notation
- **Defined:** notation.tex:125–127
- **Type:** set/sequence of X → ⟦X⟧
- **Definition:** "all elements i are placed in ascending order of the corresponding value f(i)"; `\order{i \in X} \equiv \sqorderby{i}{i \in X}`; uniq variant "excludes any duplicate values of i".
- **Meaning:** Sort / sort-unique.
- **Notes:** Tie-breaking (stability) when f(i) collide is unspecified; "duplicate values of i" vs duplicates of f(i) ambiguous (Q-NOT-12). `\order` uses plain brackets — identical to a one-element sequence literal [x] when X is a single term.

### set from sequence {a | a ∈ s}
- **Kind:** operator/notation
- **Defined:** notation.tex:129
- **Meaning:** Collapse to a set.

### s < t (lexicographic order on sequences)
- **Kind:** operator/notation
- **Defined:** notation.tex:131
- **Definition:** `\sq{1, 2, 3} < \sq{1, 2, 4}` and `\sq{1, 2, 3} < \sq{1, 2, 3, 1}`
- **Meaning:** Lexicographic (called "akin to a regular dictionary" — i.e. a printed dictionary; unrelated to §3.5 dictionaries).
- **Notes:** Applies to blobs/hashes ⇒ ordering of ℍ values used in sorting (e.g. sorted guarantees) is lexicographic on octets.

### x ⌢ y — `\concat`; x ++ i — `\append`; ⁀x (concatenate-all) — `\concatall`
- **Kind:** operator/notation
- **Defined:** notation.tex:134
- **Definition:** `\sq{\mathbf{x}_0, \mathbf{x}_1, \dots, \mathbf{y}_0, \mathbf{y}_1, \dots} \equiv \mathbf{x} \concat \mathbf{y}`; `\concatall{\mathbf{x}}\equiv\mathbf{x}_0 \concat \mathbf{x}_1 \concat \dots`; `x \append i \equiv x \concat \sq{i}`
- **Meaning:** Concatenation, flatten, append one element.
- **Overloading:** — (⌢ for blobs too, since blobs are sequences).

### →s^n, ←s^n (prefix / suffix of length n)
- **Kind:** operator/notation
- **Defined:** notation.tex:134
- **Definition:** `{\overrightarrow{\mathbf{s}}}^n \equiv \sq{\mathbf{s}_0, \mathbf{s}_1, \dots, \mathbf{s}_{n-1}}`; ←s^n "only the final elements"
- **Meaning:** First / last n elements.
- **Overloading:** ←𝓑 (`\revbitsfunc`, pvm.tex:14) uses an over-left-arrow for *reversed bit order* — different meaning, same decoration. Superscript n collides visually with exponent.
- **Notes:** Partial when n > |s| (Q-NOT-11).

### ᵀx (transpose) — `\transpose`
- **Kind:** operator/notation
- **Defined:** notation.tex:136; full definition erasure_coding.tex:33 (eq:transpose)
- **Definition:** pointer to eq:transpose; also "sequences-of-tuples to yield a tuple of sequences".
- **Meaning:** Transpose of a sequence of equal-length sequences.
- **Notes:** Owned by erasure-coding group; the tuple-of-sequences extension is prose only.

### s ⥼ {v} — `\seqminusl`
- **Kind:** operator/notation
- **Defined:** notation.tex:138
- **Type:** ⟦T⟧ × {T} → ⟦T⟧
- **Definition:** "some sequence s excepting the left-most element equal to v would be denoted s ⥼ {v}"
- **Meaning:** Remove first occurrence.
- **Notes:** Result when v ∉ s not stated (presumably s unchanged). `\seqminusr` exists in preamble but is unused.

### 𝕓_s — `\bitstring[s]`; {⊥, ⊤} — `\bool`
- **Kind:** set
- **Defined:** notation.tex:141
- **Definition:** `\bitstring[s] = \sequence[s]{\bool}`; with ⊤=1, ⊥=0, `\bitstring[\Box] = \sequence[\Box]{\N_2}`
- **Meaning:** Bit strings of length s (unbounded: 𝕓).
- **Overloading:** `\bool` = {⊥, ⊤} has no set-glyph name of its own (no "𝔹ool"); ⊥/⊤ are also used as subscripts of signing contexts 𝖷_⊤, 𝖷_⊥.
- **Notes:** □ as a length placeholder is informal.

### bits(b)
- **Kind:** function
- **Defined:** notation.tex:141
- **Type:** 𝔹 → 𝕓
- **Definition:** "the sequence of bits, ordered with the most significant first"; `\text{bits}(\sq{160, 0}) = \sq{1, 0, 1, 0, 0, \dots}`
- **Meaning:** Octets to bits, MSB first.
- **Overloading:** **Second, different bits function** 𝓑_n (`\fnoctetstobits`, pvm.tex:220, eq:bitsfunc) — the index lists only 𝓑 and it is LSB-first (inferred from name `\revbitsfunc` for the reversed variant; owned by PVM group). `bits` is used in merklization.tex:150–167, with `bits^{-1}` at :166–167 (inverse never defined). Q-NOT-16.

### ¬ on Booleans and bit strings
- **Kind:** operator/notation
- **Defined:** notation.tex:143
- **Definition:** `\neg \top = \bot` and `\neg \sq{\top, \bot} = \sq{\bot, \top}`
- **Meaning:** Element-wise not.

### 𝔹, 𝔹_x, 𝔹_$ — `\blob`, `\blob[x]`, `\blob[\$]`
- **Kind:** set
- **Defined:** notation.tex:147
- **Definition:** "the set of octet strings … of arbitrary length"; 𝔹_x length x; 𝔹_$ ASCII strings.
- **Meaning:** Byte strings.
- **Overloading:** 𝔹 with an accent: 𝔹° = ring roots, 𝔹^BLS = BLS keys (`\ringroot`, `\blskey`). Octets coerce to ℕ_256 implicitly but serialise differently (notation.tex:147).
- **Notes:** 𝔹_$ is never used in the body (grep) — unused definition. "Bolded only if unbounded" (preamble.tex:378) refers to bold *variables*.

### ℱ — `\fnfyshuffle`, `\fyshuffle`
- **Kind:** function
- **Defined:** notation.tex:151 (prose); full definition utilities.tex:4 (eq:suffle) — owned by utilities group
- **Type:** (⟦T⟧_l, ⟦ℕ⟧_{l:} ∪ ℍ) → ⟦T⟧_l (inferred from prose)
- **Definition:** pointer: Fisher–Yates (Fisher & Yates 1938), in-place algorithm per Wikipedia; paper-defined in appendix.
- **Meaning:** Deterministic shuffle by entropy.
- **Notes:** Despite calligraphic font, it is defined in the paper (overload of the "calligraphic = imported" convention).

---

## §3.8 Cryptography (notation.tex:153–173)

### ℍ — `\hash`
- **Kind:** set
- **Defined:** notation.tex:157
- **Definition:** "the set of 256-bit values equivalent to \blob[32]"
- **Meaning:** 32-octet hashes.
- **Overloading:** ℍ_0 (value), ℍ̄ / ℍ̃ (key sets), ℍ^⊞ (work_packages_and_reports.tex:88, tagged hash).

### ℍ_0 — `\zerohash`
- **Kind:** constant
- **Defined:** notation.tex:157
- **Type:** ℍ
- **Definition:** "the value equal to \sq{0}_{32}"
- **Meaning:** All-zero hash.
- **Overloading:** set-like glyph for a value (00-macros). Notation [0]_32 undefined (Q-NOT-13).

### ℋ — `\fnblake`, `\blake`, `\blakemany` (ℋ^#)
- **Kind:** external
- **Defined:** notation.tex:157
- **Type:** 𝔹 → ℍ
- **Definition:** Blake2b-256, RFC 7693 (https://www.rfc-editor.org/rfc/rfc7693).
- **Meaning:** Primary hash.
- **Notes:** "inputs … expected to be passed through our serialization codec ℰ" (notation.tex:159): implicit ℰ around non-blob arguments.

### ℋ_K — `\fnkeccak`, `\keccak`
- **Kind:** external
- **Defined:** notation.tex:157
- **Type:** 𝔹 → ℍ
- **Definition:** Keccak-256 as in Bertoni et al. 2013 (https://keccak.team/keccak.html), as used by Ethereum (Yellow Paper) — i.e. pre-NIST padding (inferred from "utilized by wood2014ethereum").
- **Meaning:** Ethereum-compatible hash (for Beefy/MMR).

### ℰ, ℰ_n, ℰ^{-1}, ℰ^{-1}_n — `\fnencode`, `\encode`, `\fndecode`, `\decode`
- **Kind:** function
- **Defined:** notation.tex:159 (prose); full definition serialization.tex (appendix) — owned by serialization group
- **Type:** ℰ: (anything serialisable) → 𝔹; ℰ_n: ℕ_{2^{8n}} → 𝔹_n; ℰ^{-1}_n: 𝔹_n → ℕ_{2^{8n}}
- **Definition:** `r = \mathcal{E}_4(x \in \N)` "would assert x ∈ ℕ_{2^32} and r ∈ 𝔹_4"; `s = \decode[8]{y \in \blob}` asserts y ∈ 𝔹_8, s ∈ ℕ_{2^64}
- **Meaning:** Codec; subscript = fixed octet length.
- **Overloading:** Letter subscripts are different encoders (ℰ_M, ℰ_U, ℰ_E, ℰ_T, ℰ_P, ℰ_G, ℰ_C, ℰ_A, ℰ_D). "assert" semantics (what if x is out of range?) unstated.

### 𝕍̄_k⟨m⟩ — `\edsignature{k}{m}`; ℍ̄ — `\edkey`
- **Kind:** external
- **Defined:** notation.tex:163
- **Type:** 𝕍̄_k⟨m⟩ ⊂ 𝔹_64; k ∈ ℍ; ℍ̄ ⊆ ℍ (inferred, "set of valid public keys")
- **Definition:** Ed25519 per RFC 8032 (https://www.rfc-editor.org/rfc/rfc8032), with ZIP-215 validation rules (https://zips.z.cash/zip-0215).
- **Meaning:** Valid Ed25519 signatures by key k on message m.
- **Notes:** First sentence says k ∈ ℍ, then introduces ℍ̄ for valid keys — signature membership for k ∈ ℍ ∖ ℍ̄ presumably empty.

### ℍ̃ — `\bskey`
- **Kind:** external
- **Defined:** notation.tex:165; detail bandersnatch.tex (appendix)
- **Type:** ⊆ 𝔹_32 (index; body says only "defined in appendix")
- **Definition:** Bandersnatch public keys; pointer to bandersnatch.tex / Bandersnatch curve (Masson, Sanso, Zhang 2021) (pointer owned by Bandersnatch group).
- **Meaning:** VRF/seal keys.

### 𝕍̃_k^m⟨x⟩ — `\bssignature{k}{x}{m}`
- **Kind:** external
- **Defined:** notation.tex:165
- **Type:** ⊂ 𝔹_96; k ∈ ℍ̃, x ∈ 𝔹 (context), m ∈ 𝔹 (message)
- **Definition:** "valid singly-contextualized VRF signatures"; spec in bandersnatch.tex.
- **Meaning:** IETF-style VRF signature with output.
- **Notes:** Typesetting: macro args are (key, context, message) but prints **context in angle brackets and message as superscript**: 𝕍̃_k^{m}⟨x⟩. The index (definitions.tex:58) writes `\bssignature{k}{c}{m}` consistently.

### 𝕍°_r^m⟨x⟩ — `\bsringproof{r}{x}{m}`; 𝔹° — `\ringroot`; 𝒪 — `\getringroot`
- **Kind:** external
- **Defined:** notation.tex:167
- **Type:** proofs ⊂ 𝔹_784; 𝔹° ⊂ 𝔹_144; 𝒪: ⟦ℍ̃⟧ → 𝔹°
- **Definition:** Bandersnatch Ring-VRF; pointer to bandersnatch.tex.
- **Meaning:** Anonymous VRF proof of membership in the key ring with root r; 𝒪 computes the ring root (commitment) of a key sequence.

### 𝒴 — `\fnbanderout`, `\banderout`
- **Kind:** external
- **Defined:** notation.tex:169
- **Type:** (𝕍̃ ∪ 𝕍°) → ℍ
- **Definition:** "a high entropy hash influenced by x but not by m"
- **Meaning:** VRF output.
- **Notes:** Applied to a *set* (`\banderout{\bsringproof{r}{x}{m}}`) — formally the argument should be an element of that set (Q-NOT-18).

### 𝔹^BLS — `\blskey`; 𝕍^BLS_k⟨m⟩ — `\blssignature`
- **Kind:** external
- **Defined:** notation.tex:171
- **Type:** 𝔹^BLS ⊂ 𝔹_144; signature size not stated
- **Definition:** BLS (Boneh–Lynn–Shacham, JoC 2004) on BLS12-381 (https://datatracker.ietf.org/doc/draft-irtf-cfrg-pairing-friendly-curves/ — cite `bls12-381`), aggregatable form per ePrint 2022/1611.
- **Meaning:** Beefy commitment signatures.
- **Notes:** No 𝔹_n bound on BLS signatures (Q-NOT-19).

### 𝒮̄_k(m), 𝒮^BLS_k(m) — `\edsigndata`, `\blssigndata`
- **Kind:** external
- **Defined:** notation.tex:173
- **Type:** 𝒮̄_k(m) ∈ 𝕍̄_k⟨m⟩; 𝒮^BLS_k(m) ∈ 𝕍^BLS_k⟨m⟩
- **Definition:** "signature functions for creating valid signatures"; requires the secret key.
- **Meaning:** Signing.
- **Notes:** k here must be the **secret** key, whereas in 𝕍̄_k it is the public key — same letter, two roles (Q-NOT-19). No Bandersnatch signing function is defined.

---

## §4 Overview (overview.tex)

### σ, σ′ — `\thestate`
- **Kind:** state component (whole state)
- **Defined:** overview.tex:4–8 (eq:statetransition), 33–35 (eq:statecomposition)
- **Type:** tuple of 17 components (below)
- **Definition:** `\thestate \equiv \tup{\authpool, \recent, \lastaccout, \safrole, \accounts, \entropy, \stagingset, \activeset, \previousset, \availassignments, \thetime, \authqueue, \privileges, \disputes, \activity, \ready, \accumulated}`
- **Depends on:** α, β, θ, γ, δ, η, ι, κ, λ, ρ, τ, φ, χ, ψ, π, ω, ξ
- **Meaning:** Prior state; σ′ posterior.
- **Overloading:** σ also as subscript in ℳ_σ (state Merklization); ς (`\segoff`) looks similar.
- **Notes:** Order of the tuple is alphabetical by Greek letter? No — it is a fixed list; serialization order is defined elsewhere (merklization group). Each component is owned by its section's group; overview gives one-line meanings (overview.tex:37–43). Prime = posterior, dagger/double-dagger = intermediate (definitions.tex:189).

### σ⁰ — `\genesisstate`; 𝐇⁰ — `\genesisheader`
- **Kind:** constant
- **Defined:** overview.tex:10, 71
- **Type:** state / header
- **Definition:** presumed by consensus, not given.
- **Meaning:** Genesis state and header.
- **Notes:** overview.tex:71 writes `\theheader^0` (not `\genesisheader`) — same glyph.

### Υ — `\transitionstate`
- **Kind:** function
- **Defined:** overview.tex:4–6, eq:statetransition; decomposition eq:transitionfunctioncomposition
- **Type:** (σ, 𝐁) → σ (inferred)
- **Definition:** `\thestate' \equiv \transitionstate(\thestate, \block)`
- **Meaning:** Block-level state transition.
- **Notes:** Defined implicitly by all posterior-state equations in the paper.

### 𝐁 — `\block`
- **Kind:** record
- **Defined:** overview.tex:16, eq:block
- **Definition:** `\block \equiv \tup{\header, \extrinsic}`
- **Meaning:** Block = header + extrinsic.
- **Overloading:** prose at overview.tex:8 writes italic `$B$` (Q-NOT-6). 𝐁^♮, 𝐁^♭ (finalized / best) defined in best_chain.tex.

### 𝐇 — `\header`
- **Kind:** record
- **Defined:** overview.tex:14 (introduced); full definition header.tex:4 (eq:header)
- **Meaning:** Block header. Owned by header group.

### 𝐄 — `\extrinsic`; 𝐄_T, 𝐄_P, 𝐄_G, 𝐄_A, 𝐄_D — `\xttickets` … `\xtdisputes`
- **Kind:** record, field
- **Defined:** overview.tex:17, eq:extrinsic; component meanings overview.tex:22–28
- **Definition:** `\extrinsic \equiv \tup{\xttickets, \xtpreimages, \xtguarantees, \xtassurances, \xtdisputes}`
- **Meaning:** tickets (Safrole), preimages, guarantees ("reports"), assurances ("availability"), disputes.
- **Notes:** 𝐄_V, 𝐄_C, 𝐄_F (verdicts/culprits/faults) are sub-components of 𝐄_D (judgments.tex). Full types owned by their sections.

### State components (pointers only; owned by other groups)
- **Kind:** state component
- **Defined:** overview.tex:33 (membership), 37–43 (meaning)
- **Definition / owner:** α auth pool (authorization.tex:17), β recent (recent_history.tex:5), θ last accumulation outputs (recent_history.tex:17), γ Safrole state (safrole.tex:50), δ service accounts (accounts.tex:6), η entropy (safrole.tex:184), ι staging validator keys, κ active, λ previous (safrole.tex:95), ρ availability assignments (reporting_assurance.tex:17), τ most recent timeslot (safrole.tex:26), φ auth queue (authorization.tex:17), χ privileges (accounts.tex:177), ψ disputes (judgments.tex:20), π statistics (statistics.tex:10), ω ready queue (accumulation.tex:35), ξ accumulated history (accumulation.tex:28).
- **Notes:** overview.tex:43 says "validator statistics are tracked in π" but π also contains core and service statistics (π_C, π_S). Minor.

### Dependency graph (eq:transitionfunctioncomposition)
- **Kind:** operator/notation (16 ≺ facts)
- **Defined:** overview.tex:48–65
- **Definition (verbatim, abridged):**
  - `\thetime' \prec \theheader`
  - `\recenthistorypostparentstaterootupdate \prec \tup{\theheader, \recenthistory}` (eq:betadagger)
  - `\safrole' \prec \tup{\theheader, \thetime, \xttickets, \safrole, \stagingset, \entropy', \activeset', \disputes'}`
  - `\entropy' \prec \tup{\theheader, \thetime, \entropy}`
  - `\activeset' \prec \tup{\theheader, \thetime, \activeset, \safrole}`; `\previousset' \prec \tup{\theheader, \thetime, \previousset, \activeset}`
  - `\disputes' \prec \tup{\xtdisputes, \disputes}`
  - `\availassignmentspostjudgment \prec \tup{\xtdisputes, \availassignments}` (eq:rhodagger); `\availassignmentspostassurances \prec \tup{\xtassurances, \availassignmentspostjudgment}` (eq:rhoddagger); `\availassignments' \prec \tup{\xtguarantees, \availassignmentspostassurances, \activeset, \thetime'}` (eq:rhoprime)
  - `\justbecameavailable^* \prec \tup{\xtassurances, \availassignmentspostjudgment}`
  - `\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics} \prec \tup{\justbecameavailable^*, \ready, \accumulated, \accountspre, \privileges, \stagingset, \authqueue, \thetime, \thetime'}` (eq:accountspostxfer)
  - `\recenthistory' \prec \tup{\theheader, \xtguarantees, \recenthistorypostparentstaterootupdate, \lastaccout'}` (eq:betaprime)
  - `\accountspostpreimage \prec \tup{\xtpreimages, \accountspostxfer, \thetime'}` (eq:accountspostpreimage)
  - `\authpool' \prec \tup{\theheader, \xtguarantees, \authqueue', \authpool}`
  - `\activity' \prec \tup{\xtguarantees, \xtpreimages, \xttickets, \xtassurances, \thetime, \activeset', \activity, \theheader, \accumulationstatistics}`
- **Depends on:** all state components, 𝐇, 𝐄_*
- **Meaning:** Which posterior/intermediate values may be computed from which inputs — the skeleton of Υ; the app should render it as the top-level graph.
- **Notes:** Several edges look incomplete or inconsistent with the body (only β_H† and β_H′ appear — β_B′ (`\accoutbelt`, recent_history.tex:32, depends on θ′) has no edge; R* actually also needs ω, ξ (via E) and 𝐇 (H_T at accumulation.tex:88); ι′ is an output of accumulation while γ′ uses prior ι — consistent but worth showing). Recorded as Q-NOT-20 for checking by the owning groups. Prose at overview.tex:67 says the listed equations are "superscripted with a dagger", but eq:rhoprime and eq:betaprime are primes.

### β_H† — `\recenthistorypostparentstaterootupdate`; β† — `\recentpostparentstaterootupdate`
- **Kind:** intermediate state
- **Defined:** overview.tex:50 (dependency); definition recent_history.tex (owner)
- **Meaning:** Recent history after fixing up the parent's state root.
- **Notes:** `\recentpostparentstaterootupdate` (β†) defined in preamble.tex:820 — usage count in 00-macros.

### ρ†, ρ‡, ρ′ — `\availassignmentspostjudgment`, `\availassignmentspostassurances`, `\availassignmentspostguarantees`
- **Kind:** intermediate state
- **Defined:** overview.tex:56–58; owners judgments.tex:120, reporting_assurance.tex:191, reporting_assurance.tex (guarantees)
- **Meaning:** ρ after disputes, after assurances, after guarantees.

### 𝐑, 𝐑* — `\justbecameavailable`
- **Kind:** intermediate state (block-context value)
- **Defined:** overview.tex:59 (𝐑* dependency); 𝐑 reporting_assurance.tex:180; 𝐑* accumulation.tex:87–91
- **Meaning:** Newly available reports; accumulatable reports in this block.

### δ†, δ‡, δ′ — `\accountspostacc`, `\accountspostxfer`, `\accountspostpreimage`
- **Kind:** intermediate state
- **Defined:** overview.tex:60, 62; owners accumulation.tex:402 (δ†), :442 (δ‡), :480 (δ′)
- **Meaning:** δ after accumulation; after updating last-accumulation slots; after preimage integration.
- **Notes:** The macro name `\accountspostxfer` ("post-transfer") is historical (transfers are now inside accumulation). Index describes δ† as "pre-preimage integration" (true but skips δ‡) and omits δ‡ (99-index-crosscheck).

### 𝐒 — `\accumulationstatistics`
- **Kind:** intermediate state (block-context value)
- **Defined:** overview.tex:60; owner accumulation.tex:414–416
- **Meaning:** Per-service accumulation statistics of this block.

### 𝒯 — `\wallclock`; JAM Common Era
- **Kind:** external / constant
- **Defined:** overview.tex:91
- **Type:** seconds (ℕ inferred)
- **Definition:** "seconds passed since the beginning of the Jam Common Era, 1200 UTC on January 1, 2025" (footnote: 1,735,732,800 s after the Unix epoch).
- **Meaning:** Current wall-clock time (assumed consensus via e.g. NTP).
- **Notes:** Only use: blocks with future timeslot are temporarily invalid (safrole/header group).

### ℕ_B — `\balance`
- **Kind:** set
- **Defined:** overview.tex:106, eq:balance
- **Definition:** `\balance \equiv \Nbits{64}`
- **Meaning:** Token balances (denomination 10⁹ base units, overview.tex:110).

### 𝖡_I, 𝖡_L, 𝖡_S — `\Citemdeposit`, `\Cbytedeposit`, `\Cbasedeposit`
- **Kind:** constant
- **Defined:** overview.tex:116–120 (eq:prices label on a description list), values only in definitions.tex:258–260 (10, 1, 100)
- **Type:** ℕ_B (inferred)
- **Meaning:** Per-item, per-octet, and base deposit for a service's minimum balance.
- **Notes:** overview.tex:115 says values are "left to be determined in following work" yet the index fixes them (Q-NOT-22). `\label{eq:prices}` on a `description` is unreferenced.

### Ψ (overview summary)
- **Kind:** function
- **Defined:** overview.tex:147–164 (signature only); full definition pvm.tex:35–48
- **Type:** `\tuple{\blob, \pvmreg, \gas, \bool, \sequence[13]{\pvmreg}, \ram} \to \tuple{\set{\halt, \panic, \oog} \cup \set{\fault,\host} \times \pvmreg, \pvmreg, \gas, \bool, \sequence[13]{\pvmreg}, \ram}`
- **Meaning:** Run PVM program from a PC with gas, gas-charged flag, registers, RAM until exit.
- **Notes:** Signature matches pvm.tex:38. Prose at overview.tex:147 lists only registers, RAM, gas — omits program, PC and the gas-charged flag. Owned by PVM group.

### ℕ_G — `\gas`; ℕ_R — `\pvmreg`
- **Kind:** set
- **Defined:** overview.tex:167–170, eq:gasregentry
- **Definition:** `\gas \equiv \Nbits{64}\ ,\quad \pvmreg \equiv \Nbits{64}`
- **Meaning:** Gas amounts; register values.
- **Notes:** ϱ (`\gascounter`) "typically used to denote gas" (overview.tex:166); φ (`\registers`) ∈ ⟦ℕ_R⟧_13 (overview.tex:174).

### ϱ — `\gascounter`; φ — `\registers`; μ — `\memory`
- **Kind:** local (conventional variable names)
- **Defined:** overview.tex:166, 174, 183
- **Type:** ϱ ∈ ℕ_G; φ ∈ ⟦ℕ_R⟧_13; μ ∈ 𝕄
- **Meaning:** Gas counter, registers, RAM within PVM contexts.
- **Overloading:** φ vs authorization queue φ (`\phi` vs `\varphi`), ϱ vs ρ.

### 𝕄 — `\ram`; fields 𝐯 — `\ram¬value`, 𝐚 — `\ram¬access`
- **Kind:** record, field
- **Defined:** overview.tex:175–181, eq:pvmmemory
- **Definition:** `\ram \equiv \tuple{\isa{\ram¬value}{\blob[2^{32}]}, \isa{\ram¬access}{\sequence[p]{\set{\text{W}, \text{R}, \none}}}},\ p = \frac{2^{32}}{\Cpvmpagesize}`
- **Meaning:** RAM: 2^32 octets plus per-page access (W writable, R read-only, ∅ inaccessible).
- **Overloading:** 𝐚 also service account, assigners, etc. "If the component is unspecified while being subscripted then the value component may be assumed" (overview.tex:183): μ_i means μ_𝐯[i] — implicit field (app: show expansion).

### 𝖹_P — `\Cpvmpagesize`
- **Kind:** constant
- **Defined:** overview.tex:180 (`\Cpvmpagesize &= 2^{12}`); index definitions.tex:302
- **Meaning:** PVM page size 4096.

### 𝕍_μ, 𝕍*_μ — `\readable{μ}`, `\writable{μ}`
- **Kind:** function (set-valued)
- **Defined:** overview.tex:184–189
- **Definition:** `\readable{\memory} \equiv \set{\build{i}{\memory_\ram¬access\subb{\floor{\nicefrac{i}{\Cpvmpagesize}}} \ne \none}}`; writable: `= \text{W}`
- **Type:** 𝕄 → {[ℕ_{2^32}]} (inferred)
- **Meaning:** Readable / writable addresses.
- **Notes:** i is not bounded to ℕ_{2^32}; for i ≥ 2^32 the page index exceeds p (out-of-range sequence index). Intended domain ℕ_{2^32} (Q-NOT-11). Note pvm.tex:170 adds "below 2^16 always panics" independently of 𝕍.

### Exit reasons ■ ↯ ∞ Ⅎ ħ — `\halt`, `\panic`, `\oog`, `\fault`, `\host`
- **Kind:** constant
- **Defined:** overview.tex:191–198
- **Type:** {■, ↯, ∞} ∪ {Ⅎ, ħ} × ℕ_R
- **Meaning:** halt; panic (exceptional); out of gas; page fault (with page address); host call (with host-call id).
- **Overloading:** ∞ is also plain infinity; ħ physics constant. `\badexports` ⊚ and `\oversize` ⊖ are further error constants (work-report errors, owned by reporting group). ▸ (`\continue`) defined in pvm.tex:12.

### 𝖤, 𝖯 — `\Cepochlen`, `\Cslotseconds`; epoch, timeslot
- **Kind:** constant
- **Defined:** overview.tex:223 (`\Cepochlen = 600`, `\Cslotseconds = 6`)
- **Meaning:** Slots per epoch; seconds per slot. Epoch = 3600 s.
- **Overloading:** 𝖤 vs 𝐄 extrinsic vs ℰ encode; 𝖯 vs P.

### ℕ_T — `\timeslot`
- **Kind:** set
- **Defined:** overview.tex:228–230, eq:time
- **Definition:** `\timeslot \equiv \Nbits{32}`
- **Meaning:** Slot index since the Common Era (lasts to ~2840).

### Prose-only overview notions
- **in-core / on-chain consensus**, **guaranteeing, assuring, auditing, judging** (overview.tex:242–246; "three stages" but four are listed), **lookup-anchor** (overview.tex:248), **refinement / accumulation / digest** (overview.tex:254), **coretime**, **authorization agent** (overview.tex:262), **head, fork, finalized, Safrole, Grandpa** (overview.tex:73–84), **best block** (overview.tex:93–99, defined in best_chain.tex). Kind: operator/notation (glossary). No formulas; the app may expose them as glossary nodes.
