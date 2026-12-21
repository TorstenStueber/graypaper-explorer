import type { Def } from '../model/types'

const file = 'text/serialization.tex'
const sec = { section: 'C.2 Block Serialization', file }
const group = 'Header'

const paperHeaderEncoding = String.raw`\begin{aligned}
  \encode{\header} &= \encode{
    \encodeunsignedheader{\header},
    \H_\¬sealsig
  }
  \\
  \encodeunsignedheader{\header} &= \encode{
    \H_\¬parent,
    \H_\¬priorstateroot,
    \H_\¬extrinsichash,
    \encode[4]{\H_\¬timeslot},
    \encodeepochmark{\H_\¬epochmark},
    \maybe{\H_\¬winnersmark},
    \encode[2]{\H_\¬authorindex},
    \H_\¬vrfsig,
    \var{\H_\¬offendersmark}
  }
  \\
  \encodeepochmark{\none} &= \encode{0}
  \\
  \encodeepochmark{\tup{\entropyaccumulator, \entropy_1, \mathbf{k}}} &= \encode{1, \entropyaccumulator, \entropy_1, \var{\mathbf{k}}}
\end{aligned}`

export const headerEncoding: Def[] = [
  {
    id: 'fn.encodeHeader',
    kind: 'function',
    sym: String.raw`\fnencode`,
    ref: String.raw`\fnencode`,
    name: String.raw`\mathit{encodeHeader}`,
    nameSource: 'ours',
    glyph: 'E',
    type: String.raw`\R{header} \to \R{set.B}`,
    body: String.raw`\R{fn.encodeHeader}(\H) \equiv \R{fn.encode}\big(\R{fn.encodeUnsignedHeader}(\H),\ \F{header.seal}{\H}\big)`,
    paper: paperHeaderEncoding,
    paperNote: 'The first line.',
    summary: 'The serialization of a header: the unsigned header followed by the seal.',
    remarks: ['The paper overloads $\\mathcal{E}$ for every type; this is its case for headers, given its own id here.'],
    group,
    source: sec,
  },
  {
    id: 'fn.encodeUnsignedHeader',
    kind: 'function',
    sym: String.raw`\fnencodeunsignedheader`,
    name: String.raw`\mathit{encodeUnsignedHeader}`,
    nameSource: 'ours',
    macro: 'fnencodeunsignedheader',
    type: String.raw`\R{header} \to \R{set.B}`,
    body: String.raw`\R{fn.encodeUnsignedHeader}(\H) \equiv \R{fn.encode}\big(\F{header.parent}{\H},\ \F{header.priorStateRoot}{\H},\ \F{header.extrinsicHash}{\H},\ \R{fn.encodeFixed}_4(\F{header.timeslot}{\H}),\ \R{fn.encodeEpochMark}(\F{header.epochMark}{\H}),\ \R{fn.encodeOptional}\F{header.winnersMark}{\H},\ \R{fn.encodeFixed}_2(\F{header.authorIndex}{\H}),\ \F{header.vrfSignature}{\H},\ \R{fn.encodeLength}\F{header.offendersMark}{\H}\big)`,
    paper: paperHeaderEncoding,
    paperNote: 'The second line.',
    summary: 'The serialization of a header without its seal; this is what the seal signs.',
    remarks: [
      'Paper reorders: the offenders marker $\\F{header.offendersMark}{\\H}$ comes last here, after the author index and the VRF signature; in the header\'s definition it comes before them.',
      'Corrected: [Q-SER-1] serialization.tex:127 says the header is serialized "in regular order, as implied in" the header\'s definition, which contradicts this formula. The formula is the precise statement and is taken as authoritative; only the prose is wrong.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.encodeEpochMark',
    kind: 'function',
    sym: String.raw`\fnencode[E]`,
    name: String.raw`\mathit{encodeEpochMark}`,
    nameSource: 'ours',
    type: String.raw`\optional{\tuple{\R{set.H}, \R{set.H}, \sequence[\R{set.valCount}]{\tuple{\R{set.bsKey}, \R{set.edKey}}}}} \to \R{set.B}`,
    body: String.raw`\R{fn.encodeEpochMark}(x) \equiv \begin{cases} \R{fn.encode}(0) & \text{if } x = \none \\ \R{fn.encode}(1, \eta_0, \eta_1, \R{fn.encodeLength}\mathbf{k}) & \text{if } x = \tup{\eta_0, \eta_1, \mathbf{k}} \end{cases}`,
    paper: paperHeaderEncoding,
    paperNote: 'The last two lines.',
    summary: 'The serialization of the optional epoch marker: a discriminator, then the two entropies and the length-prefixed key sequence.',
    remarks: [
      'The paper binds the marker\'s components with the names $\\eta_0, \\eta_1$ of the entropy state, although here they are just pattern variables.',
    ],
    group,
    source: sec,
  },
]
