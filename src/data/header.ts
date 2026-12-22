import type { Def } from '../model/types'
import { block, call, lines } from './layout'

const file = 'text/header.tex'
const sec = { section: '5 The Header', file }
const markers = { section: '5.1 The Markers', file }
const group = 'Header'

type FieldSpec = {
  macro: string
  name: string
  type: string
  summary: string
  body?: string
  paper?: string
  notes?: string[]
  remarks?: string[]
  source?: typeof sec
}

const markersPaper = String.raw`\H_\¬epochmark \in \optional{\tuple{\hash, \hash, \sequence[\valcount]{\tuple{\bskey, \edkey}}}}\,,\quad
  \H_\¬winnersmark \in \optional{\sequence[\Cepochlen]{\safroleticket}}\,,\quad
  \H_\¬offendersmark \in \sequence{\edkey}`

// Header fields in the order of the paper's definition, eq. (header).
const headerFields: FieldSpec[] = [
  {
    macro: '¬parent',
    name: 'parent',
    type: String.raw`\R{set.H}`,
    summary: "The hash of the parent block's header.",
    body: String.raw`\F{header.parent}{\H} \equiv \R{fn.blake2b}(\R{fn.encode}(\R{fn.parent}(\H)))`,
    paper: String.raw`\header_\¬parent \in \hash \,,\quad \H_\¬parent \equiv \blake{\encode{\getparent{\header}}}`,
  },
  {
    macro: '¬priorstateroot',
    name: 'priorStateRoot',
    type: String.raw`\R{set.H}`,
    summary: "The Merkle root of the state before this block, i.e. the parent block's posterior state.",
    body: String.raw`\F{header.priorStateRoot}{\H} \equiv \R{fn.merklizeState}(\R{state.sigma})`,
    paper: String.raw`\H_\¬priorstateroot \in \hash \,,\quad \H_\¬priorstateroot \equiv \merklizestate{\thestate}`,
    notes: [
      'Unlike Ethereum and Polkadot, the header commits to the *prior* state, not the posterior one. This lets block computation and Merklization be pipelined.',
      'Here $\\R{state.sigma}$ is the state before the block, which by definition is the parent block\'s posterior state.',
    ],
  },
  {
    macro: '¬extrinsichash',
    name: 'extrinsicHash',
    type: String.raw`\R{set.H}`,
    summary: "A Merkle commitment to the block's extrinsic data, built so that individual reports and preimages can be proven included.",
    body: String.raw`\F{header.extrinsicHash}{\H} \equiv \R{fn.blake2b}(\R{fn.encode}(\R{fn.blakeMany}(\R{header.extrinsicHash.a})))`,
    paper: String.raw`\H_\¬extrinsichash \in \hash \ ,\quad \H_\¬extrinsichash \equiv \blake{\encode{\blakemany{\mathbf{a}}}}`,
    notes: ['The parts are defined by the locals $\\R{header.extrinsicHash.a}$, $\\R{header.extrinsicHash.p}$ and $\\R{header.extrinsicHash.g}$.'],
  },
  {
    macro: '¬timeslot',
    name: 'timeslot',
    type: String.raw`\R{set.T}`,
    summary: 'The index of the timeslot in which the block was authored.',
    notes: ['Constrained by $\\R{pred.timeslotValid}$.'],
  },
  {
    macro: '¬epochmark',
    name: 'epochMark',
    type: String.raw`\optional{\tuple{\R{set.H}, \R{set.H}, \sequence[\R{set.valCount}]{\tuple{\R{set.bsKey}, \R{set.edKey}}}}}`,
    summary: 'If not $\\none$: entropy and the validator keys for the next epoch, in case the ticket contest does not complete.',
    paper: markersPaper,
    notes: ['Its value is defined in §6.6 (Safrole, the markers).'],
    source: markers,
  },
  {
    macro: '¬winnersmark',
    name: 'winnersMark',
    type: String.raw`\optional{\sequence[\R{const.E}]{\R{set.ticket}}}`,
    summary: 'If not $\\none$: the sequence of slot-sealing tickets for the next epoch.',
    paper: markersPaper,
    notes: ['Its value is defined in §6.6 (Safrole, the markers).'],
    source: markers,
  },
  {
    macro: '¬offendersmark',
    name: 'offendersMark',
    type: String.raw`\sequence{\R{set.edKey}}`,
    summary: 'The Ed25519 keys of validators newly found to have misbehaved.',
    paper: markersPaper,
    notes: ['Its value is defined in §10.4 (Disputes, header).'],
    source: markers,
  },
  {
    macro: '¬authorindex',
    name: 'authorIndex',
    type: String.raw`\R{set.N}_{|\R{state.kappa.next}|}`,
    summary: 'The index of the block author in the posterior active validator set.',
    paper: String.raw`\H_\¬authorindex \in \Nmax{\len{\activeset'}} \,,\quad \H_\¬authorbskey \equiv \activeset'[\H_\¬authorindex]_\vk¬bs`,
  },
  {
    macro: '¬vrfsig',
    name: 'vrfSignature',
    type: String.raw`\R{set.bsSignature}`,
    summary: 'The entropy-yielding VRF signature of the author.',
    notes: ['Key: the author\'s, $\\R{fn.authorKey}(\\H)$. Context: $\\R{const.XE} \\concat \\R{fn.vrfOutput}(\\F{header.seal}{\\H})$. Message: empty. Checked by $\\R{pred.vrfValid}$.'],
  },
  {
    macro: '¬sealsig',
    name: 'seal',
    type: String.raw`\R{set.bsSignature}`,
    summary: "The block seal: the author's Bandersnatch signature over the unsigned header $\\R{fn.encodeUnsignedHeader}(\\H)$.",
    notes: ['Key: the author\'s, $\\R{fn.authorKey}(\\H)$. Context: $\\R{const.XT} \\concat \\R{state.eta.next}_3$ and the entry index of the slot\'s ticket, or just $\\R{const.XF} \\concat \\R{state.eta.next}_3$ if the epoch has no tickets. Message: the unsigned header. Checked by $\\R{pred.sealValid}$.'],
  },
]

const fieldDefs: Def[] = headerFields.map((f) => ({
  id: `header.${f.name}`,
  kind: 'field',
  of: 'header',
  sub: `\\${f.macro}`,
  sym: `\\H_\\${f.macro}`,
  name: String.raw`\mathsf{${f.name}}`,
  nameSource: f.name.toLowerCase() === f.macro.replace('¬', '') ? 'macro' : 'macro+edited',
  macro: f.macro,

  type: f.type,
  body: f.body,
  paper: f.paper,
  summary: f.summary,
  notes: f.notes,
  remarks: f.remarks,
  group,
  source: f.source ?? sec,
}))

export const header: Def[] = [
  {
    id: 'header',
    kind: 'record',
    sym: String.raw`\theheader`,
    name: String.raw`\mathbf{Header}`,
    nameSource: 'ours',
    macro: 'theheader',
    glyph: 'H',
    elementNote: '$\\H$ is a variable, usually the header of the block under consideration.',
    fields: fieldDefs.map((f) => f.id),
    paper: String.raw`\theheader \equiv \tup{\H_\¬parent, \H_\¬priorstateroot, \H_\¬extrinsichash, \H_\¬timeslot, \H_\¬epochmark, \H_\¬winnersmark, \H_\¬offendersmark, \H_\¬authorindex, \H_\¬vrfsig, \H_\¬sealsig}`,
    summary: 'The block header: commitments to the parent, the prior state and the extrinsic, the timeslot, three markers, and the author\'s index and signatures.',
    notes: [
      'The fields are listed in the order of the paper\'s definition. The serialization $\\R{fn.encodeUnsignedHeader}$ uses a different order (the offenders marker comes last).',
    ],
    remarks: [
      '$\\mathbf{H}$ is overloaded: the header, the constant $\\mathsf{H}$ (recent-history length), and $\\mathbb{H}$ (hashes) differ only in font.',
    ],
    group,
    source: sec,
  },
  ...fieldDefs,
  {
    id: 'header.extrinsicHash.a',
    kind: 'local',
    scope: 'header.extrinsicHash',
    sym: String.raw`\mathbf{a}`,
    name: String.raw`\mathit{extrinsicParts}`,
    nameSource: 'ours',
    type: String.raw`\sequence[5]{\R{set.B}}`,
    typeInferred: true,
    body: lines(block(String.raw`\R{header.extrinsicHash.a} \equiv `, [String.raw`\R{fn.encodeTickets}(\R{xt.tickets})`, String.raw`\R{header.extrinsicHash.p}`, String.raw`\R{header.extrinsicHash.g}`, String.raw`\R{fn.encodeAssurances}(\R{xt.assurances})`, String.raw`\R{fn.encodeDisputes}(\R{xt.disputes})`], String.raw`\big[`, String.raw`\big]`)),
    paper: String.raw`\begin{aligned}
  \H_\¬extrinsichash &\in \hash \ ,\quad
  \H_\¬extrinsichash \equiv \blake{\encode{\blakemany{\mathbf{a}}}} \\
  \where \mathbf{a} &= \sq{
    \encodetickets{\xttickets},
    \mathbf{p},
    \mathbf{g},
    \encodeassurances{\xtassurances},
    \encodedisputes{\xtdisputes}
  } \\
  \also \mathbf{p} &= \encode{\var{\sq{\build{
    \tup{\encode[4]{\xp¬serviceindex}, \blake{\xp¬data}}
  }{
    \tup{\xp¬serviceindex, \xp¬data} \orderedin \xtpreimages
  }}}} \\
  \also \mathbf{g} &= \encode{\var{\sq{\build{
    \tup{\blake{\g¬workreport}, \encode[4]{\g¬timeslot}, \encodecredentials{\g¬credential}}
  }{
    \tup{\g¬workreport, \g¬timeslot, \g¬credential} \orderedin \xtguarantees
  }}}}
\end{aligned}`,
    paperNote: 'The whole equation; this local is the line for $\\mathbf{a}$.',
    summary: 'The five serialized parts of the extrinsic, one per kind, whose hashes are committed to.',
    group,
    source: sec,
  },
  {
    id: 'header.extrinsicHash.p',
    kind: 'local',
    scope: 'header.extrinsicHash',
    sym: String.raw`\mathbf{p}`,
    name: String.raw`\mathit{preimagesPart}`,
    nameSource: 'ours',
    type: String.raw`\R{set.B}`,
    typeInferred: true,
    body: lines(call(String.raw`\R{header.extrinsicHash.p} \equiv \R{fn.encode}`, [block(String.raw`\R{fn.encodeLength}`, [[String.raw`\tup{\R{fn.encodeFixed}_4(s), \R{fn.blake2b}(\mathbf{d})}`, String.raw`\;\big\vert\; \tup{s, \mathbf{d}} \orderedin \R{xt.preimages}`]], String.raw`\big[`, String.raw`\big]`)])),
    summary: 'The preimages extrinsic with each preimage replaced by its hash, so that each one can be proven included on its own.',
    notes: [
      'Blob argument: $\\mathbf{d}$ is the preimage data, a blob.',
      'Bound: $s$ is a service index, below $2^{32}$.',
    ],
    group,
    source: sec,
  },
  {
    id: 'header.extrinsicHash.g',
    kind: 'local',
    scope: 'header.extrinsicHash',
    sym: String.raw`\mathbf{g}`,
    name: String.raw`\mathit{guaranteesPart}`,
    nameSource: 'ours',
    type: String.raw`\R{set.B}`,
    typeInferred: true,
    body: lines(call(String.raw`\R{header.extrinsicHash.g} \equiv \R{fn.encode}`, [block(String.raw`\R{fn.encodeLength}`, [[...block(String.raw``, [String.raw`\R{fn.blake2b}(\R{fn.encode}(\F{guarantee.report}{g}))`, String.raw`\R{fn.encodeFixed}_4(\F{guarantee.slot}{g})`, String.raw`\R{fn.encodeCredentials}(\F{guarantee.signatures}{g})`]), String.raw`\;\big\vert\; g \orderedin \R{xt.guarantees}`]], String.raw`\big[`, String.raw`\big]`)])),
    summary: 'The guarantees extrinsic with each work-report replaced by its hash, so that each report can be proven included on its own.',
    remarks: [
      'The paper hashes the work-report itself, $\\mathcal{H}(\\mathbf{r})$; by the hash-of-encoding convention this is the hash of its encoding, written out here.',
      'The paper destructures each guarantee as a tuple $(\\mathbf{r}, t, a)$; here the fields are projected by name, which is the same in the order of the guarantee record.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.parent',
    kind: 'function',
    sym: String.raw`\fngetparent`,
    name: String.raw`\mathit{parentHeader}`,
    nameSource: 'ours',
    glyph: 'P',
    type: String.raw`\R{header} \to \R{header}`,
    body: String.raw`\R{fn.parent}(\H) \equiv \text{the header } h \text{ with } \R{fn.blake2b}(\R{fn.encode}(h)) = \F{header.parent}{\H}`,
    paper: String.raw`\header_\¬parent \in \hash \,,\quad \H_\¬parent \equiv \blake{\encode{\getparent{\header}}}`,
    summary: 'The parent of a header: the header whose hash the given header names as its parent.',
    notes: [
      'Defined for every header except the genesis header $\\R{const.genesisHeader}$. The paper also writes $\\H^-$ for $\\R{fn.parent}(\\H)$.',
      'Uniqueness relies on Blake2b being collision-resistant.',
    ],
    remarks: [
      'The paper defines $P$ only implicitly, through the equation for $\\F{header.parent}{\\H}$; the body states the implied definition.',
      '$P$ is overloaded: the slot period $\\mathsf{P}$, the MMR helper $P$ in Appendix E, and $\\gamma_P$ among others.',
    ],
    group,
    source: sec,
  },
  {
    id: 'set.ancestors',
    kind: 'function',
    sym: String.raw`\ancestors`,
    name: String.raw`\mathit{ancestors}`,
    nameSource: 'macro',
    macro: 'ancestors',
    type: String.raw`\R{header} \to \R{fn.powerset}(\R{header})`,
    typeInferred: true,
    body: lines(String.raw`h \in \R{set.ancestors}(\H) \Leftrightarrow h = \H`, String.raw`\quad \vee\ \exists i \in \R{set.ancestors}(\H) : h = \R{fn.parent}(i)`),
    paper: String.raw`h \in \ancestors \Leftrightarrow h = \header \vee (\exists i \in \ancestors : h = \getparent{i})`,
    summary: 'The ancestor headers of the header under consideration, including itself.',
    notes: [
      'Read as the least set closed under these rules: the header itself and, recursively, the parent of every member.',
      'Implementations need only keep the ancestors authored within the last $\\R{const.L}$ timeslots of any block they validate.',
    ],
    remarks: [
      'The paper defines $\\ancestors$ for "the header under consideration" without an argument, and §19 applies it to other headers ($\\ancestors(\\H^\\flat)$, $\\ancestors^\\flat$). Written here as a function of the header (Q-BC-1).',
      '$\\ancestors$ depends on the header $\\H$ under consideration but is written without it. Elsewhere (§19, best chain) the paper applies it as a function, $\\mathbf{A}(\\H)$.',
    ],
    group,
    source: sec,
  },
  {
    id: 'const.L',
    kind: 'constant',
    sym: String.raw`\Cmaxlookupanchorage`,
    name: String.raw`\mathrm{MAX\_LOOKUP\_ANCHOR\_AGE}`,
    nameSource: 'macro+edited',
    macro: 'Cmaxlookupanchorage',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.L} \equiv 14\,400`,
    paper: String.raw`\Cmaxlookupanchorage = 24 \text{ hours}`,
    paperNote: 'header.tex:23; the value $14{,}400$ is given in the Index of Notation (definitions.tex:273).',
    summary: 'The maximum age, in timeslots, of a lookup anchor: 14,400 timeslots, i.e. 24 hours.',
    remarks: [
      'Corrected: [Q-NOT-25] header.tex:23 writes "$\\mathsf{L} = 24$ hours", but $\\mathsf{L}$ is a number of timeslots, $14{,}400$ (definitions.tex:273). At $\\R{const.P} = 6$ seconds per slot this is 24 hours, so the meaning is clear.',
    ],
    group,
    source: { section: 'Index of Notation', file: 'text/definitions.tex' },
  },
  {
    id: 'pred.timeslotValid',
    kind: 'predicate',
    sym: String.raw`V_T`,
    name: String.raw`\mathit{timeslotValid}`,
    nameSource: 'ours',
    type: String.raw`\R{header} \to \R{set.bool}`,
    body: lines(String.raw`\R{pred.timeslotValid}(\H) \equiv \F{header.timeslot}{\R{fn.parent}(\H)} < \F{header.timeslot}{\H}`, String.raw`\quad \wedge\ \F{header.timeslot}{\H} \cdot \R{const.P} \le \R{fn.wallclock}`),
    paper: String.raw`\H_\¬timeslot \in \timeslot \,,\quad
  \getparent{\H}_\¬timeslot < \H_\¬timeslot\ \wedge\ \H_\¬timeslot\cdot\Cslotseconds \leq \wallclock`,
    summary: "A block is valid only once its timeslot has begun, and its timeslot is strictly later than its parent's.",
    notes: ['A block invalid by this rule may become valid as time advances.'],
    remarks: ['Name ours: the paper states this as an unnamed condition. $V_T$ is our symbol.'],
    group,
    source: sec,
  },
  {
    id: 'fn.authorKey',
    kind: 'function',
    sym: String.raw`\H_\¬authorbskey`,
    name: String.raw`\mathit{authorBandersnatchKey}`,
    nameSource: 'ours',
    macro: '¬authorbskey',
    type: String.raw`\R{header} \to \R{set.bsKey}`,
    body: lines(String.raw`\R{fn.authorKey}(\H) \equiv`, String.raw`\quad \F{validatorKey.bandersnatch}{\R{state.kappa.next}[\F{header.authorIndex}{\H}]}`),
    paper: String.raw`\H_\¬authorindex \in \Nmax{\len{\activeset'}} \,,\quad \H_\¬authorbskey \equiv \activeset'[\H_\¬authorindex]_\vk¬bs`,
    summary: "The block author's Bandersnatch key, looked up from the author index.",
    notes: ['Not a header field and not serialized: an abbreviation the paper writes like a field.'],
    remarks: ['The paper writes it $\\H_A$, like a header field; it is a function of the header and the posterior validator set $\\R{state.kappa.next}$.'],
    group,
    source: sec,
  },
  {
    id: 'const.genesisHeader',
    kind: 'constant',
    sym: String.raw`\genesisheader`,
    name: String.raw`\mathrm{GENESIS\_HEADER}`,
    nameSource: 'macro+edited',
    macro: 'genesisheader',
    type: String.raw`\R{header}`,
    summary: 'The genesis header, which every chain traces back to.',
    external: 'Agreed out of band, together with the genesis state $\\genesisstate$ (the chain specification). The paper only presumes consensus on it.',
    group,
    source: sec,
  },
]
