import type { Def, Form } from '../model/types'

/**
 * Typings, read off the places where a notion is used: as tight as those
 * places allow while still simple.
 *
 * `forms` lists every way a notion is written (with a subscript, with a
 * superscript, on a set or on a sequence) with the type of each, and what its
 * parts may be. `types` gives the type of definitions that state none
 * themselves. scripts/check.ts requires a form for every script that a
 * formula puts on a function or set.
 */
const t = String.raw
/** A form, its type, and its parts as [part, type, explanation]. */
const f = (form: string, type: string, where: Form['where'] = [], note?: string): Form => ({ form, type, where, note })
const any: [string, string, string] = ['T', '', 'any set']
const N = t`\R{set.N}`
const Z = t`\R{set.Z}`
const B = t`\R{set.B}`
const H = t`\R{set.H}`
const Bool = t`\R{set.bool}`
const pos = t`\R{set.N}_{1 \dots}`
const vals = t`\R{set.valCount}`
const dict = t`\dictionary{K}{V}`
const KV: Form['where'] = [['K, V', '', 'any sets']]
const srl = t`\dictionary{\R{set.H}}{\R{set.H}}`
const hashFn = t`\R{set.B} \to \R{set.H}`
const hf: [string, string, string] = ['H', hashFn, 'the hash function']
const wr = t`\R{workReport}`
const reg = t`\R{set.reg}`
const code: Form['where'] = [[t`\mathbf{c}`, B, 'the code'], [t`\mathbf{k}`, t`\R{set.bitstring}`, 'its opcode bitmask'], [t`\imath`, reg, 'the position of the instruction']]

export const forms: Record<string, Form[]> = {
  // ── Sets with parameters
  'set.N': [
    f(N, '', [], 'all naturals'),
    f(t`${N}_n`, t`\subset ${N}`, [['n', N]], 'those below $n$'),
    f(t`${N}_{a \dots b}`, t`\subset ${N}`, [['a, b', N]], 'from $a$ to below $b$'),
    f(t`${N}_{a \dots + n}`, t`\subset ${N}`, [['a, n', N]], '$n$ of them, from $a$'),
    f(t`${N}_{a \dots}`, t`\subset ${N}`, [['a', N]], 'from $a$ on'),
  ],
  'set.Z': [
    f(Z, '', [], 'all integers'),
    f(t`${Z}_{a \dots b}`, t`\subset ${Z}`, [['a, b', Z]], 'from $a$ to below $b$'),
    f(t`${Z}_{a \dots + b}`, t`\subset ${Z}`, [['a', Z], ['b', N]], '$b$ of them, from $a$'),
  ],
  'fn.powerset': [
    f(t`\protoset{\mathbf{s}}`, '', [[t`\mathbf{s}`, '', 'any set']], 'the subsets of $\\mathbf{s}$: the type of a set whose elements are in $\\mathbf{s}$'),
    f(t`\protoset{\mathbf{s}}_n`, t`\subset \protoset{\mathbf{s}}`, [['n', N]], 'those of exactly $n$ elements'),
  ],
  'fn.optional': [f(t`\optional{A}`, '', [['A', '', 'any set without $\\R{const.none}$']], 'a value of $A$, or $\\R{const.none}$')],
  'set.kv': [f(t`\keyvalue{K}{V}`, '', KV, 'the pairs of a key in $K$ and a value in $V$')],
  'set.dict': [f(dict, t`\subset \protoset{\keyvalue{K}{V}}`, KV, 'at most one value for each key')],
  'set.tuple': [
    f(t`\tuple{A, B}`, '', [['A, B', '', 'any sets; any number of them']], 'the tuples with a first item in $A$ and a second in $B$'),
    f(t`\tuple{\isa{a}{A}, \isa{b}{B}}`, '', [['A, B', '', 'any sets; any number of them'], ['a, b', '', 'the names of the items']], 'the same, with the items named'),
    f(t`t_a`, 'A', [['t', t`\tuple{\isa{a}{A}, \isa{b}{B}}`]], 'the item named $a$'),
    f(t`A^n`, '', [['n', N]], 'the tuples of $n$ items, all in $A$'),
  ],
  'set.seq': [
    f(t`\sequence{T}`, '', [any], 'of any length'),
    f(t`\sequence[n]{T}`, t`\subset \sequence{T}`, [['n', N]], 'of length $n$'),
    f(t`\sequence[:n]{T}`, t`\subset \sequence{T}`, [['n', N]], 'of length at most $n$'),
    f(t`\sequence[n:]{T}`, t`\subset \sequence{T}`, [['n', N]], 'of length at least $n$'),
    f(t`\sequence[m:n]{T}`, t`\subset \sequence{T}`, [['m, n', N]], 'of length $m$ to $n$, both included'),
    f(t`\sequence[N]{T}`, t`\subset \sequence{T}`, [['N', t`\protoset{${N}}`]], 'of a length in $N$'),
  ],
  'set.bitstring': [
    f(t`\bitstring`, t`= \sequence{${Bool}}`, [], 'of any length'),
    f(t`\bitstring[s]`, t`= \sequence[s]{${Bool}}`, [['s', N]], 'of length $s$'),
  ],
  'set.B': [
    f(B, t`= \sequence{${N}_{256}}`, [], 'of any length'),
    f(t`${B}_x`, t`= \sequence[x]{${N}_{256}}`, [['x', N]], 'of length $x$'),
    f(t`${B}_{:n}`, t`= \sequence[:n]{${N}_{256}}`, [['n', N]], 'of length at most $n$'),
    f(t`${B}_{m:n}`, t`= \sequence[m:n]{${N}_{256}}`, [['m, n', N]], 'of length $m$ to $n$, both included'),
    f(t`${B}_{\$}`, t`\subset ${B}`, [], 'ASCII strings'),
  ],
  'set.H': [
    f(H, t`= ${B}_{32}`),
    f(t`${H}^\boxplus`, '', [], 'hashes marked as the hash of a work-package, not of a segment root'),
  ],
  'set.segment': [
    f(t`\R{set.segment}`, t`= ${B}_{\R{const.WG}}`),
    f(t`\R{set.segment}_0`, t`\R{set.segment}`, [], 'the segment of zeros'),
  ],
  'set.contextMutator': [f(t`\R{set.contextMutator}\langle X \rangle`, '', [['X', '', 'the type of the context: any set']])],
  'set.edSignature': [f(t`\R{set.edSignature}_{k}\langle m \rangle`, t`\subset ${B}_{64}`, [['k', t`\R{set.edKey}`], ['m', B]])],
  'set.bsSignature': [
    f(t`\R{set.bsSignature}_{k}^{m}\langle x \rangle`, t`\subset ${B}_{96}`, [['k', t`\R{set.bsKey}`], ['m', B, 'the message, often empty'], ['x', B, 'the context']]),
    f(t`\R{set.bsSignature}`, t`\subset ${B}_{96}`, [], 'the signatures for any key, message and context'),
  ],
  'set.ringProof': [
    f(t`\R{set.ringProof}_{r}^{m}\langle x \rangle`, t`\subset ${B}_{784}`, [['r', t`\R{set.ringRoot}`], ['m', B, 'the message; always empty in the paper'], ['x', B, 'the context']]),
    f(t`\R{set.ringProof}`, t`\subset ${B}_{784}`, [], 'the proofs for any ring, message and context'),
  ],
  'set.blsSignature': [
    f(t`\R{set.blsSignature}_{k}\langle m \rangle`, t`\subset ${B}`, [['k', t`\R{set.blsKey}`], ['m', B]]),
    f(t`\R{set.blsSignature}`, t`\subset ${B}`, [], 'the signatures for any key and message'),
  ],

  // ── Functions on any values
  'fn.subIfNone': [
    f(t`\R{fn.subIfNone}(a_0, \dots, a_n)`, 'T', [[t`a_0, \dots, a_{n-1}`, t`\optional{T}`], ['a_n', 'T', 'the default'], any]),
    f(t`\R{fn.subIfNone}(a_0, \dots, a_n)`, t`\optional{T}`, [[t`a_0, \dots, a_n`, t`\optional{T}`]], 'if the last may be missing too'),
  ],
  'fn.len': [f(t`\len{\mathbf{s}}`, N, [[t`\mathbf{s}`, t`\protoset{T} \cup \sequence{T} \cup \set{\R{const.none}}`, 'finite; so also a dictionary or a blob'], any])],
  'op.map': [
    f(t`f^{\#}`, t`\sequence[n]{S} \to \sequence[n]{T}`, [['f', t`S \to T`], ['S, T', '', 'any sets'], ['n', N]], 'on a sequence; the length stays'),
    f(t`f^{\#}`, t`\protoset{S} \to \protoset{T}`, [['f', t`S \to T`]], 'on a set'),
  ],
  'rel.disjoint': [f(t`A \R{rel.disjoint} B`, Bool, [['A, B', t`\protoset{T}`], any])],
  'op.mod': [f(t`a \rem b`, t`${N}_b`, [['a', Z], ['b', pos]])],
  'op.not': [
    f(t`\neg b`, Bool, [['b', Bool]]),
    f(t`\neg \mathbf{b}`, t`\bitstring[n]`, [[t`\mathbf{b}`, t`\bitstring[n]`], ['n', N]], 'bit by bit'),
  ],

  // ── Dictionaries
  'fn.dictLookup': [
    f(t`\mathbf{d}[k]`, t`\optional{V}`, [[t`\mathbf{d}`, dict], ['k', 'K'], ...KV]),
    f(t`\mathbf{d}[k]`, 'V', [['k', t`\R{fn.keys}(\mathbf{d})`, 'known to be a key']]),
  ],
  'fn.dictRemove': [f(t`\mathbf{d} \R{fn.dictRemove} \mathbf{s}`, dict, [[t`\mathbf{d}`, dict], [t`\mathbf{s}`, t`\protoset{K}`, 'the keys to drop; they need not occur'], ...KV])],
  'fn.keys': [f(t`\R{fn.keys}(\mathbf{d})`, t`\protoset{K}`, [[t`\mathbf{d}`, dict], ...KV])],
  'fn.values': [f(t`\R{fn.values}(\mathbf{d})`, t`\protoset{V}`, [[t`\mathbf{d}`, dict], ...KV])],
  'fn.dictUnion': [f(t`\mathbf{d} \R{fn.dictUnion} \mathbf{e}`, dict, [[t`\mathbf{d}, \mathbf{e}`, dict], ...KV])],

  // ── Sequences
  'fn.seqIndex': [
    f(t`\mathbf{s}[i],\ \mathbf{s}_i`, 'T', [[t`\mathbf{s}`, t`\sequence{T}`], ['i', t`${N}_{\len{\mathbf{s}}}`], any]),
    f(t`\mathbf{s}[\dots n],\ \mathbf{s}_{\dots n}`, t`\sequence[n]{T}`, [['n', t`${N}_{\len{\mathbf{s}} + 1}`]], 'the first $n$'),
    f(t`\mathbf{s}[i \dots],\ \mathbf{s}_{i \dots}`, t`\sequence{T}`, [['i', t`${N}_{\len{\mathbf{s}} + 1}`]], 'all from $i$ on'),
    f(t`\mathbf{s}[i \dots j],\ \mathbf{s}_{i \dots j}`, t`\sequence[j - i]{T}`, [['i, j', t`${N}_{\len{\mathbf{s}} + 1}`, 'with $i \\le j$']], 'from $i$ to before $j$'),
    f(t`\mathbf{s}[i \dots+ n],\ \mathbf{s}_{i \dots+ n}`, t`\sequence[n]{T}`, [['i, n', N, 'with $i + n \\le \\len{\\mathbf{s}}$']], '$n$ of them, from $i$'),
  ],
  'fn.cyclic': [
    f(t`\cyclic{\mathbf{s}[i]}`, 'T', [[t`\mathbf{s}`, t`\sequence[1:]{T}`], ['i', N], any]),
    f(t`\cyclic{\mathbf{s}[i \dots+ n]}`, t`\sequence[n]{T}`, [['i, n', N]], '$n$ of them, from $i$; how instructions read and write RAM'),
  ],
  'fn.last': [f(t`\R{fn.last}(\mathbf{s})`, 'T', [[t`\mathbf{s}`, t`\sequence[1:]{T}`], any])],
  'op.seqBuild': [
    f(t`\sq{\build{f(i)}{i \orderedin \mathbf{x}}}`, t`\sequence[\len{\mathbf{x}}]{T}`, [[t`\mathbf{x}`, t`\sequence{S}`, 'or $\\R{set.N}_n$, whose order is the usual one'], ['f', t`S \to T`], ['S, T', '', 'any sets']]),
    f(t`\sq{\build{f(i, j)}{i \orderedin \mathbf{x},\ j \orderedin \mathbf{y}}}`, t`\sequence[n]{T}`, [[t`\mathbf{x}`, t`\sequence[n]{S}`], [t`\mathbf{y}`, t`\sequence[n]{R}`], ['f', t`\tuple{S, R} \to T`], ['R', '', 'any set']], 'both walked in step'),
    f(t`\sq{\mathbf{x}_0, \mathbf{x}_1, \dots}_{\dots n}`, t`\sequence[n]{T}`, [['n', N]], 'cut to $n$ elements'),
  ],
  'fn.orderBy': [
    f(t`\sqorderby{f(i)}{i \in X}`, t`\sequence[\len{X}]{T}`, [
      ['X', t`\protoset{T} \cup \sequence{T}`, 'finite'],
      any,
      ['f', t`T \to K`, 'gives the key of an item: what to sort by'],
      ['K', '', 'the type of the keys: $\\R{set.N}$, sorted by value; $\\R{set.B}$, sorted by $\\R{rel.seqLess}$; or $\\tuple{\\R{set.N}, \\R{set.B}}$, sorted by the first item and then by the second'],
    ], 'the items, by ascending key'),
    f(t`\sqorderby{f(i)}{y(i) \mid i \in X}`, t`\sequence[\len{X}]{S}`, [['y', t`T \to S`, 'what to put in place of an item'], ['S', '', 'any set']], 'a value made from each item, still in the order of the items\' keys'),
    f(t`\order{i \in X}`, t`\sequence[\len{X}]{K}`, [['X', t`\protoset{K} \cup \sequence{K}`]], 'each item is its own key'),
  ],
  'fn.orderUniqBy': [
    f(t`\sqorderuniqby{f(i)}{i \in X}`, t`\sequence[:\len{X}]{T}`, [
      ['X', t`\protoset{T} \cup \sequence{T}`, 'finite; in the paper always a sequence of records, tuples or numbers'],
      any,
      ['f', t`T \to K`, 'gives the key of an item: what to sort by'],
      ['K', '', 'the type of the keys: $\\R{set.N}$, $\\R{set.B}$ or $\\tuple{\\R{set.N}, \\R{set.B}}$, ordered as for $\\R{fn.orderBy}$'],
    ]),
  ],
  'rel.seqLess': [f(t`\mathbf{x} \R{rel.seqLess} \mathbf{y}`, Bool, [[t`\mathbf{x}, \mathbf{y}`, B, 'any sequences of ordered values would do; the paper compares only blobs']])],
  'op.concat': [f(t`\mathbf{x} \concat \mathbf{y}`, t`\sequence[m + n]{T}`, [[t`\mathbf{x}`, t`\sequence[m]{T}`], [t`\mathbf{y}`, t`\sequence[n]{T}`], ['m, n', N], any])],
  'op.concatAll': [f(t`\concatall{\mathbf{x}}`, t`\sequence{T}`, [[t`\mathbf{x}`, t`\sequence{\sequence{T}}`], any])],
  'op.append': [f(t`\mathbf{x} \append i`, t`\sequence[n + 1]{T}`, [[t`\mathbf{x}`, t`\sequence[n]{T}`], ['i', 'T'], ['n', N], any])],
  'fn.take': [f(t`\overrightarrow{\mathbf{s}}^n`, t`\sequence[:n]{T}`, [[t`\mathbf{s}`, t`\sequence{T}`], ['n', N], any])],
  'fn.takeLast': [f(t`\overleftarrow{\mathbf{s}}^n`, t`\sequence[:n]{T}`, [[t`\mathbf{s}`, t`\sequence{T}`], ['n', N], any])],
  'fn.transpose': [
    f(t`\R{fn.transpose}\,\mathbf{x}`, t`\sequence[n]{\sequence[m]{T}}`, [[t`\mathbf{x}`, t`\sequence[m]{\sequence[n]{T}}`, 'rows of one length'], ['m', pos], ['n', N], any]),
    f(t`{}^{\text{T}}_m\,\mathbf{x}`, t`\sequence[m]{\sequence[n]{T}}`, [[t`\mathbf{x}`, t`\sequence[n]{\sequence[m]{T}}`], ['m, n', N]], 'with the number of columns given, so that there may be no rows'),
    f(t`\R{fn.transpose}\,\mathbf{x}`, t`\tuple{\sequence[n]{S}, \sequence[n]{T}}`, [[t`\mathbf{x}`, t`\sequence[n]{\tuple{S, T}}`], ['S', '', 'any set']], 'a sequence of tuples becomes a tuple of sequences'),
  ],
  'fn.seqMinus': [f(t`\mathbf{s} \seqminusl \set{v}`, t`\sequence{T}`, [[t`\mathbf{s}`, t`\sequence{T}`], ['v', 'T'], any])],
  'fn.except': [
    f(t`\mathbf{x} \exc \mathbf{x}_i = v`, t`\sequence[n]{T}`, [[t`\mathbf{x}`, t`\sequence[n]{T}`], ['i', t`${N}_n`], ['v', 'T'], ['n', N], any], 'one element of a sequence replaced'),
    f(t`\mathbf{x} \exc \mathbf{x}_c = v`, 'R', [[t`\mathbf{x}`, 'R', 'a tuple or record'], ['c', '', 'the name of one of its items'], ['v', '', 'of the type of that item'], ['R', '', 'any tuple type']], 'one item of a tuple replaced'),
    f(t`\mathbf{x} \exc \mathbf{x}[k] = v`, dict, [[t`\mathbf{x}`, dict], ['k', 'K'], ['v', 'V'], ...KV], 'the entry of a key set'),
  ],
  'fn.bits': [
    f(t`\R{fn.bits}`, t`${B}_n \to \bitstring[8n]`, [['n', N]]),
    f(t`\R{fn.bits}^{-1}`, t`\bitstring[8n] \to ${B}_n`, [], 'the inverse'),
  ],

  // ── Cryptography
  'fn.blake2b': [
    f(t`\R{fn.blake2b}`, hashFn),
    f(t`\R{fn.blake2b}^{\#}`, t`\sequence[n]{${B}} \to \sequence[n]{${H}}`, [['n', N]], 'on each element, also written $\\R{fn.blakeMany}$'),
  ],
  'fn.edSign': [f(t`\R{fn.edSign}_{k}(m)`, t`\R{set.edSignature}_{k}\langle m \rangle`, [['k', t`\R{set.edKey}`, 'the public key of the signer, who needs its secret key'], ['m', B]])],
  'fn.bsSign': [f(t`\R{fn.bsSign}_{k}^{m}\langle x \rangle`, t`\R{set.bsSignature}_{k}^{m}\langle x \rangle`, [['k', t`\R{set.bsKey}`, 'the public key of the signer, who needs its secret key'], ['m', B, 'the message, often empty'], ['x', B, 'the context']])],
  'fn.blsSign': [f(t`\R{fn.blsSign}_{k}(m)`, t`\R{set.blsSignature}_{k}\langle m \rangle`, [['k', t`\R{set.blsKey}`, 'the public key of the signer, who needs its secret key'], ['m', B]])],

  // ── Serialization
  'fn.encode': [
    f(t`\R{fn.encode}(x)`, B, [['x', '', 'any value built from $\\R{const.none}$, Booleans, naturals below $2^{64}$, blobs, bit strings, tuples, sequences, sets and dictionaries']]),
    f(t`\R{fn.encode}(a, b, \dots)`, B, [['a, b', '', 'such values too']], 'several values, as the tuple of them'),
  ],
  'fn.decode': [
    f(t`\R{fn.decode}`, t`${B} \to T`, [['T', '', 'the type of value expected']], 'defined on the encodings of values of $T$'),
    f(t`\R{fn.decode}_l`, t`${B}_l \to ${N}_{2^{8l}}`, [['l', t`${N}_9`]], 'the inverse of $\\R{fn.encodeFixed}_l$'),
  ],
  'fn.encodeFixed': [
    f(t`\R{fn.encodeFixed}_l`, t`${N}_{2^{8l}} \to ${B}_l`, [['l', t`${N}_9`, 'the length in octets']]),
    f(t`\R{fn.encodeFixed}_l(a, b, \dots)`, t`${B}_{nl}`, [['a, b', t`${N}_{2^{8l}}`, 'several naturals'], ['n', N, 'how many there are']], 'each in turn'),
    f(t`\R{fn.encodeFixed}_l`, t`\sequence[n]{${N}_{2^{8l}}} \to ${B}_{nl}`, [], 'on a sequence: each element in turn'),
  ],
  'fn.encodeLength': [
    f(t`\R{fn.encodeLength}\, x`, t`\tuple{${N}_{2^{64}}, \sequence{T}}`, [['x', t`\sequence{T}`], any], 'also a blob or a bit string'),
    f(t`\R{fn.encodeLength}\, x`, t`\tuple{${N}_{2^{64}}, \protoset{T}}`, [['x', t`\protoset{T}`]]),
    f(t`\R{fn.encodeLength}\, x`, t`\tuple{${N}_{2^{64}}, ${dict}}`, [['x', dict], ...KV]),
  ],
  'fn.stateKey': [
    f(t`\R{fn.stateKey}(i)`, t`${B}_{31}`, [['i', t`${N}_{2^8}`]], 'a component of the state'),
    f(t`\R{fn.stateKey}(i, s)`, t`${B}_{31}`, [['i', t`${N}_{2^8}`], ['s', t`\R{set.serviceId}`]], 'the record of a service'),
    f(t`\R{fn.stateKey}(s, h)`, t`${B}_{31}`, [['s', t`\R{set.serviceId}`], ['h', B]], 'an entry in the storage of a service'),
  ],
  'fn.shuffle': [
    f(t`\R{fn.shuffle}(\mathbf{s}, \mathbf{r})`, t`\sequence[l]{T}`, [[t`\mathbf{s}`, t`\sequence[l]{T}`], [t`\mathbf{r}`, t`\sequence[l:]{${N}}`, 'the random numbers'], ['l', N], any]),
    f(t`\R{fn.shuffle}(\mathbf{s}, h)`, t`\sequence[l]{T}`, [['h', H, 'a hash to draw the random numbers from']]),
  ],
  'fn.seqFromHash': [f(t`\R{fn.seqFromHash}_l`, t`${H} \to \sequence[l]{${N}_{2^{32}}}`, [['l', N]])],
  'fn.zeroPad': [f(t`\R{fn.zeroPad}_n`, t`${B} \to \textstyle\bigcup_{k \in ${N}} ${B}_{k \cdot n}`, [['n', pos]])],

  // ── Merkle trees
  ...Object.fromEntries((['merklizeWB', 'merklizeCD'] as const).map((x) => [`fn.${x}`, [
    f(t`\R{fn.${x}}(\mathbf{v}, H)`, H, [[t`\mathbf{v}`, t`\sequence{${B}}`], hf]),
    f(t`\R{fn.${x}}(\mathbf{v})`, H, [], 'with $\\R{fn.blake2b}$'),
    ...(x === 'merklizeWB' ? [f(t`\R{fn.${x}}^{\#}`, t`\sequence[n]{\sequence{${B}}} \to \sequence[n]{${H}}`, [['n', N]], 'on each of several sequences, with $\\R{fn.blake2b}$')] : []),
  ]])),
  'fn.merkleJustPath': [
    f(t`\R{fn.merkleJustPath}_x(\mathbf{v}, i, H)`, t`\sequence{${H}}`, [[t`\mathbf{v}`, t`\sequence[1:]{${B}}`], ['x', t`\set{0, 6}`, 'pages have $2^x$ leaves'], ['i', t`${N}_{\lceil \len{\mathbf{v}} \div 2^x \rceil}`, 'the page'], hf]),
    f(t`\R{fn.merkleJustPath}_x(\mathbf{v}, i)`, t`\sequence{${H}}`, [], 'with $\\R{fn.blake2b}$'),
  ],
  'fn.merklePage': [
    f(t`\R{fn.merklePage}_x(\mathbf{v}, i, H)`, t`\sequence[1:2^x]{${H}}`, [[t`\mathbf{v}`, t`\sequence[1:]{${B}}`], ['x', t`\set{6}`, 'pages have $2^x$ leaves'], ['i', t`${N}_{\lceil \len{\mathbf{v}} \div 2^x \rceil}`, 'the page'], hf]),
    f(t`\R{fn.merklePage}_x(\mathbf{v}, i)`, t`\sequence[1:2^x]{${H}}`, [], 'with $\\R{fn.blake2b}$'),
  ],

  // ── Erasure coding
  'fn.split': [
    f(t`\R{fn.split}_n`, t`${B}_{kn} \to \sequence[k]{${B}_n}`, [['n', pos], ['k', N]]),
    f(t`\R{fn.split}_n^{\#}`, t`\sequence[m]{${B}_{kn}} \to \sequence[m]{\sequence[k]{${B}_n}}`, [['m', N]], 'on each of several blobs'),
  ],
  'fn.join': [
    f(t`\R{fn.join}`, t`\sequence[k]{${B}_n} \to ${B}_{kn}`, [['k, n', N]]),
    f(t`\R{fn.join}^{\#}`, t`\sequence[m]{\sequence[k]{${B}_n}} \to \sequence[m]{${B}_{kn}}`, [['m', N]], 'on each of several sequences'),
  ],
  'fn.erasureCode': [
    f(t`\R{fn.erasureCode}^v_k`, t`${B}_{2k \cdot \R{fn.ecOriginal}(v)} \to \sequence[v]{${B}_{2k}}`, [['v', vals, 'the number of chunks to make'], ['k', N, 'the octet pairs in a chunk']]),
    f(t`\R{fn.erasureCode}^{v\#}_k`, t`\sequence[n]{${B}_{2k \cdot \R{fn.ecOriginal}(v)}} \to \sequence[n]{\sequence[v]{${B}_{2k}}}`, [['n', N]], 'on each of several blobs'),
  ],
  'fn.ecRecover': [f(t`\R{fn.ecRecover}^v_k`, t`\protoset{\tuple{${B}_{2k}, ${N}_v}}_{\R{fn.ecOriginal}(v)} \to ${B}_{2k \cdot \R{fn.ecOriginal}(v)}`, [['v', vals, 'the number of chunks made'], ['k', N, 'the octet pairs in a chunk']])],
  'fn.ecWords': [f(t`\R{fn.ecWords}^v`, t`\sequence[\R{fn.ecOriginal}(v)]{${B}_2} \to \sequence[v]{${B}_2}`, [['v', vals]])],
  'fn.ecWordsRecover': [f(t`\R{fn.ecWordsRecover}^v`, t`\protoset{\tuple{${B}_2, ${N}_v}}_{\R{fn.ecOriginal}(v)} \to \sequence[\R{fn.ecOriginal}(v)]{${B}_2}`, [['v', vals]])],
  'const.cantorBasis': [
    f(t`\R{const.cantorBasis}`, t`\sequence[16]{\R{set.gf16}}`),
    f(t`\R{const.cantorBasis}_j`, t`\R{set.gf16}`, [['j', t`${N}_{16}`]]),
  ],

  // ── Work-packages
  'fn.segRoot': [f(t`\R{fn.segRoot}_{\mathbf{l}}`, t`${H} \cup ${H}^\boxplus \to ${H}`, [[t`\mathbf{l}`, srl, 'from work-package hashes to the segment roots of their exports']])],
  'fn.importData': [
    f(t`\R{fn.importData}_{\mathbf{l}}`, t`\R{workItem} \to \sequence{\R{set.segment}}`, [[t`\mathbf{l}`, srl]]),
    f(t`\R{fn.importData}_{\mathbf{l}}^{\#}`, t`\sequence[n]{\R{workItem}} \to \sequence[n]{\sequence{\R{set.segment}}}`, [['n', N]], 'on each work-item'),
  ],
  'fn.importJustifications': [
    f(t`\R{fn.importJustifications}_{\mathbf{l}}`, t`\R{workItem} \to \sequence{\tuple{${N}, \sequence{${H}}}}`, [[t`\mathbf{l}`, srl]]),
    f(t`\R{fn.importJustifications}_{\mathbf{l}}^{\#}`, t`\sequence[n]{\R{workItem}} \to \sequence[n]{\sequence{\tuple{${N}, \sequence{${H}}}}}`, [['n', N]], 'on each work-item'),
  ],
  'fn.extrinsicData': [
    f(t`\R{fn.extrinsicData}`, t`\R{workItem} \to \sequence{${B}}`),
    f(t`\R{fn.extrinsicData}^{\#}`, t`\sequence[n]{\R{workItem}} \to \sequence[n]{\sequence{${B}}}`, [['n', N]], 'on each work-item'),
  ],

  // ── Auditing and best chain
  'fn.announced': [f(t`\R{fn.announced}_n`, t`${wr} \to \protoset{${N}_{\len{\R{state.kappa}}}}`, [['n', N, 'the tranche']])],
  'fn.judgedBy': [f(t`\R{fn.judgedBy}_b`, t`${wr} \to \protoset{${N}_{\len{\R{state.kappa}}}}`, [['b', Bool, 'the judgment']])],
  'fn.auditSeed': [f(t`\R{fn.auditSeed}_n`, t`${wr} \to \R{set.bsSignature}`, [['n', pos, 'the tranche']])],
  'pred.mustAudit': [f(t`\R{pred.mustAudit}_n`, t`${wr} \to ${Bool}`, [['n', pos, 'the tranche']])],
  'fn.tranche': [f(t`\R{fn.tranche}_n`, t`\protoset{${wr}}`, [['n', N, 'the tranche; the first, $n = 0$, is $\\R{derived.tranche0}$']])],
  'fn.evaluate': [f(t`\R{fn.evaluate}_n`, t`\R{fn.tranche}_n \to ${Bool}`, [['n', N, 'the tranche']])],
  'fn.beefyCommitment': [f(t`\R{fn.beefyCommitment}_v`, t`\R{set.blsSignature}`, [['v', t`${N}_{\len{\R{state.kappa.next}}}`, 'the validator signing']])],
  'fn.isTicketed': [
    f(t`\R{fn.isTicketed}`, t`${N}_2`, [], 'for the block at hand'),
    f(t`\R{fn.isTicketed}^A`, t`${N}_2`, [['A', '', 'marks an earlier block']], 'for that block'),
  ],

  // ── The PVM
  ...Object.fromEntries(['readable', 'writable'].map((x) => [`fn.${x}`, [f(t`\R{fn.${x}}_\mu`, t`\protoset{${N}_{2^{32}}}`, [[t`\mu`, t`\R{ram}`]], 'the addresses')]])),
  'fn.signed': [f(t`\R{fn.signed}_n`, t`${N}_{2^{8n}} \to ${Z}_{-2^{8n-1} \dots 2^{8n-1}}`, [['n', t`\set{0, 1, 2, 3, 4, 8}`, 'the width in octets']])],
  'fn.unsigned': [f(t`\R{fn.unsigned}_n`, t`${Z}_{-2^{8n-1} \dots 2^{8n-1}} \to ${N}_{2^{8n}}`, [['n', t`\set{8}`, 'the width in octets; the paper uses no other']])],
  'fn.toBits': [f(t`\R{fn.toBits}_n`, t`${N}_{2^{8n}} \to \bitstring[8n]`, [['n', t`\set{4, 8}`, 'the width in octets']])],
  'fn.toBitsRev': [f(t`\R{fn.toBitsRev}_n`, t`${N}_{2^{8n}} \to \bitstring[8n]`, [['n', t`\set{4, 8}`, 'the width in octets']])],
  'fn.sext': [f(t`\R{fn.sext}_n`, t`${N}_{2^{8n}} \to ${reg}`, [['n', t`\set{0, 1, 2, 3, 4, 8}`, 'the width in octets']])],
  ...Object.fromEntries((['overlapCost', 'overlapCostShift'] as const).map((x) => [`fn.${x}`, [
    f(t`\R{fn.${x}}(a, b, \mathbf{c}, \mathbf{k}, \imath)`, N, [['a, b', N, 'the cost if they overlap, and if not'], ...code!]),
    f(t`\R{fn.${x}}(a, b)`, N, [], 'in the cost tables, where the code and the position are understood'),
  ]])),
  'fn.branchCost': [
    f(t`\R{fn.branchCost}(\mathbf{c}, \imath)`, N, [code![0], code![2]]),
    f(t`\R{fn.branchCost}`, N, [], 'in the cost tables, where the code and the position are understood'),
  ],
}


/** Types of definitions that state none in their own entry. */
export const types: Record<string, string> = {
  'fn.optional': t`\set{\R{const.none}} \cup A`,
  'fn.powerset': t`\subset \protoset{T}`,
  'fn.len': t`\protoset{T} \cup \sequence{T} \to ${N}`,
  'op.map': t`(S \to T) \to (\sequence[n]{S} \to \sequence[n]{T})`,
  'rel.disjoint': t`\protoset{T} \times \protoset{T} \to ${Bool}`,
  'const.none': t`\set{\R{const.none}}`,
  'const.error': t`\set{\R{const.error}}`,
  'op.seqBuild': t`\tuple{S \to T, \sequence[n]{S}} \to \sequence[n]{T}`,
  'fn.orderBy': t`\tuple{T \to K, \protoset{T} \cup \sequence{T}} \to \sequence{T}`,
  'fn.orderUniqBy': t`\tuple{T \to K, \protoset{T} \cup \sequence{T}} \to \sequence{T}`,
  'rel.seqLess': t`${B} \times ${B} \to ${Bool}`,
  'fn.take': t`\tuple{\sequence{T}, ${N}} \to \sequence{T}`,
  'fn.takeLast': t`\tuple{\sequence{T}, ${N}} \to \sequence{T}`,
  'fn.transpose': t`\sequence[m]{\sequence[n]{T}} \to \sequence[n]{\sequence[m]{T}}`,
  'fn.except': t`\tuple{\sequence[n]{T}, ${N}_n, T} \to \sequence[n]{T}`,
  'op.not': t`${Bool} \to ${Bool}`,
  'fn.decode': t`${B} \to T`,
  'fn.edSign': t`\tuple{\R{set.edKey}, ${B}} \to \R{set.edSignature}`,
  'fn.bsSign': t`\tuple{\R{set.bsKey}, ${B}, ${B}} \to \R{set.bsSignature}`,
  'fn.blsSign': t`\tuple{\R{set.blsKey}, ${B}} \to \R{set.blsSignature}`,
  'set.bsKey': t`\subset ${B}_{32}`,
  'set.blsSignature': t`\subset ${B}`,
  // Posterior state: as the prior value.
  'state.gamma.pending.next': t`\sequence[\R{set.valCount}]{\R{validatorKey}}`,
  'state.kappa.next': t`\sequence[\R{set.valCount}]{\R{validatorKey}}`,
  'state.lambda.next': t`\sequence[\R{set.valCount}]{\R{validatorKey}}`,
  'state.gamma.root.next': t`\R{set.ringRoot}`,
  'state.gamma.sealer.next': t`\sequence[\R{const.E}]{\R{set.ticket}} \cup \sequence[\R{const.E}]{\R{set.bsKey}}`,
  'state.gamma.accumulator.next': t`\sequence[:\R{const.E}]{\R{set.ticket}}`,
  'state.gamma.next': t`\R{state.gamma}`,
  'pred.sealValid.i': t`\R{set.ticket} \cup \R{set.bsKey}`,
  'fn.authorBlock.k': t`\R{set.bsKey}`,
  'fn.authorBlock.i': t`\R{set.ticket} \cup \R{set.bsKey}`,
  'fn.authorBlock.c': B,
  'fn.authorBlock.y': H,
  'fn.authorBlock.a': Bool,
  'fn.authorBlock.e': t`\R{set.bsSignature}`,
  'fn.authorBlock.h': t`\R{header}`,
  'fn.authorBlock.s': t`\R{set.bsSignature}`,
  // Conditions on the block and state at hand.
  ...Object.fromEntries('ticketLimit ticketsValid verdictsValid offensesValid goodVerdictsFaulted assurancesValid guaranteesOrdered guarantorsValid reportsOnFreeCores reportsGas reportsLoad reportsUnique anchorsValid reportsNew dependenciesKnown codeHashesValid preimagesValid'.split(' ').map((x) => [`pred.${x}`, Bool])),
  'fn.computeReport.auth': t`\tuple{${B} \cup \set{\oog, \panic, \token{BAD}, \token{BIG}}, \R{set.gas}}`,
  'fn.computeReport.E': Bool,
  'fn.computeReport.I': t`\tuple{\R{workPackage}, ${N}} \to \tuple{${B} \cup \R{set.workError}, \R{set.gas}, \sequence{\R{set.segment}}}`,
  'fn.computeReport.d': t`\tuple{\sequence[1:\R{const.I}]{\R{workDigest}}, \sequence[1:\R{const.I}]{\sequence{\R{set.segment}}}}`,
  'fn.computeReport.s': t`\R{avspec}`,
  'fn.availSpec.z': pos,
  'fn.availSpec.b': t`\sequence[v]{${H}}`,
  'fn.availSpec.s': t`\sequence[v]{${H}}`,
  'fn.availSpec.u': H,
  'fn.hostCallRules': t`\begin{aligned}&\tuple{\R{set.gas}, \sequence[13]{${reg}}, \R{ram}, X, \dots} \\ &\to \tuple{\set{\blacktriangleright, \panic, \oog}, \R{set.gas}, \sequence[13]{${reg}}, \R{ram}, X}\end{aligned}`,
}

/** The type of an entry that states none itself. The rows of the gas cost tables all have the same. */
export const typeOf = (d: Pick<Def, 'id'>): string | undefined =>
  types[d.id] ?? (/^gascost\./.test(d.id) ? t`\tuple{${N}, ${N}, \R{set.execUnits}}` : undefined)
