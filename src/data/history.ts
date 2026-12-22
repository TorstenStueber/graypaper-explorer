import type { Def } from '../model/types'
import { block, call, lines } from './layout'

const file = 'text/recent_history.tex'
const sec = { section: '7 Recent History', file }
const group = 'Recent history'

const paperSpec = String.raw`\begin{aligned}
  \recent &\equiv \tup{\recenthistory, \accoutbelt}\\
  \recenthistory &\in \sequence[:\Crecenthistorylen]{\tuple{
    \isa{\rh¬headerhash}{\hash},
    \isa{\rh¬stateroot}{\hash},
    \isa{\rh¬accoutlogsuperpeak}{\hash},
    \isa{\rh¬timeslot}{\timeslot},
    \isa{\rh¬reportedpackagehashes}{\dictionary{\hash}{\hash}}
  }}\\
  \accoutbelt &\in \sequence{\optional{\hash}} \\
  \lastaccout &\in \sequence{\tup{\serviceid, \hash}}
\end{aligned}`

const paperNext = String.raw`\begin{aligned}
    \recenthistory' &\equiv {\overleftarrow{\recenthistorypostparentstaterootupdate \append \tup{
      \is{\rh¬headerhash}{\blake{\theheader}},
      \is{\rh¬stateroot}{\zerohash},
      \is{\rh¬accoutlogsuperpeak}{\mmrsuperpeak{\accoutbelt'}},
      \is{\rh¬timeslot}{\H_\¬timeslot},
      \rh¬reportedpackagehashes
      }}}^\Crecenthistorylen \\
    \where \rh¬reportedpackagehashes &= \set{\build{
        \kv{
          ((g_\g¬workreport)_\wr¬avspec)_\as¬packagehash
        }{
          ((g_\g¬workreport)_\wr¬avspec)_\as¬segroot
        }
      }{
        g \in \xtguarantees
      }}
  \end{aligned}`

const paperBelt = String.raw`\begin{aligned}
  \using \mathbf{s} &= \sq{\build{\encode[4]{s} \concat \encode{h}}{\tup{s, h} \orderedin \lastaccout'}}\\
  \accoutbelt' &\equiv \mmrappend{\accoutbelt, \merklizewb{\mathbf{s}, \fnkeccak}, \fnkeccak}
\end{aligned}`

type FieldSpec = [macro: string, name: string, type: string, summary: string]

const blockInfoFields: FieldSpec[] = [
  ['rh¬headerhash', 'headerHash', String.raw`\R{set.H}`, 'The hash of the block\'s header.'],
  ['rh¬stateroot', 'stateRoot', String.raw`\R{set.H}`, 'The root of the block\'s posterior state; $\\R{const.zeroHash}$ until the next block fills it in (see $\\R{state.recentHistory.dagger}$).'],
  ['rh¬accoutlogsuperpeak', 'accOutLogSuperPeak', String.raw`\R{set.H}`, 'The super-peak of the Accumulation Output Log after the block, $\\R{fn.mmrSuperPeak}(\\R{state.accOutLog.next})$.'],
  ['rh¬timeslot', 'timeslot', String.raw`\R{set.T}`, 'The block\'s timeslot.'],
  ['rh¬reportedpackagehashes', 'reportedPackages', String.raw`\dictionary{\R{set.H}}{\R{set.H}}`, 'The work-packages reported in the block: a map from each package hash to its exported-segments root.'],
]

const blockInfoFieldDefs: Def[] = blockInfoFields.map(([macro, name, type, summary]) => ({
  id: `blockInfo.${name}`,
  kind: 'field',
  of: 'blockInfo',
  sub: `\\${macro}`,
  sym: `x_{\\${macro}}`,
  name: String.raw`\mathsf{${name}}`,
  nameSource: 'macro+edited',
  macro,

  type,
  summary,
  paper: paperSpec,
  paperNote: 'The record is the tuple type in the second line.',
  group,
  source: sec,
}))

export const history: Def[] = [
  {
    id: 'state.recent',
    kind: 'state',
    sym: String.raw`\recent`,
    name: String.raw`\mathit{recent}`,
    nameSource: 'macro',
    macro: 'recent',
    type: String.raw`\tuple{\sequence[:\R{const.H}]{\R{blockInfo}},\ \R{set.mmr}}`,
    body: String.raw`\R{state.recent} \equiv \tup{\R{state.recentHistory}, \R{state.accOutLog}}`,
    paper: paperSpec,
    paperNote: 'The first line.',
    summary: 'The recent-blocks component of the state: information on the most recent blocks and the Accumulation Output Log.',
    group,
    source: sec,
  },
  {
    id: 'state.recent.next',
    kind: 'function',
    sym: String.raw`\recent'`,
    name: String.raw`\mathit{recent}'`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence[:\R{const.H}]{\R{blockInfo}},\ \R{set.mmr}}`,
    body: String.raw`\R{state.recent.next} \equiv \tup{\R{state.recentHistory.next}, \R{state.accOutLog.next}}`,
    summary: 'The recent-blocks component after the block: its two halves, each with its own transition.',
    remarks: ['Body stated by us: the paper gives only the two halves.'],
    group,
    source: sec,
  },
  {
    id: 'blockInfo',
    kind: 'record',
    sym: String.raw`\mathbf{BlockInfo}`,
    name: String.raw`\mathbf{BlockInfo}`,
    nameSource: 'ours',
    glyph: 'x',
    elementNote: 'The paper names no variable for an element; $x$ is ours.',
    fields: blockInfoFieldDefs.map((f) => f.id),
    paper: paperSpec,
    paperNote: 'The element type of $\\recenthistory$, written inline.',
    summary: 'What the state retains about one recent block.',
    remarks: ['Name ours: the paper writes the tuple type inline and gives it no name.'],
    group,
    source: sec,
  },
  ...blockInfoFieldDefs,
  {
    id: 'const.H',
    kind: 'constant',
    sym: String.raw`\Crecenthistorylen`,
    name: String.raw`\mathrm{RECENT\_HISTORY\_LEN}`,
    nameSource: 'macro+edited',
    macro: 'Crecenthistorylen',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.H} \equiv 8`,
    paper: String.raw`\Crecenthistorylen = 8`,
    summary: 'The number of recent blocks the state retains.',
    group,
    source: { section: 'Index of Notation', file: 'text/definitions.tex' },
  },
  {
    id: 'state.recentHistory',
    kind: 'state',
    sym: String.raw`\recenthistory`,
    name: String.raw`\mathit{recentHistory}`,
    nameSource: 'macro',
    macro: 'recenthistory',
    type: String.raw`\sequence[:\R{const.H}]{\R{blockInfo}}`,
    paper: paperSpec,
    paperNote: 'The second line.',
    summary: 'Information on the most recent blocks, oldest first, at most $\\R{const.H}$ of them.',
    notes: ['Used to reject duplicate or outdated work-reports.'],
    group,
    source: sec,
  },
  {
    id: 'state.recentHistory.dagger',
    kind: 'intermediate',
    scope: 'state.recentHistory.next',
    sym: String.raw`\recenthistorypostparentstaterootupdate`,
    name: String.raw`\mathit{recentHistory}^\dagger`,
    nameSource: 'macro+edited',
    macro: 'recenthistorypostparentstaterootupdate',
    type: String.raw`\sequence[:\R{const.H}]{\R{blockInfo}}`,
    body: lines(String.raw`\R{state.recentHistory.dagger} \equiv \R{state.recentHistory} \quad \text{if } \R{state.recentHistory} = \sq{}`, String.raw`\R{state.recentHistory.dagger} \equiv \R{state.recentHistory} \quad \text{otherwise, except}`, String.raw`\qquad \F{blockInfo.stateRoot}{\R{state.recentHistory.dagger}[|\R{state.recentHistory}| - 1]} = \F{header.priorStateRoot}{\H}`),
    paper: String.raw`\recenthistorypostparentstaterootupdate \equiv \recenthistory\quad\exc\quad\recenthistorypostparentstaterootupdate\subb{\len{\recenthistory} - 1}_\rh¬stateroot = \H_\¬priorstateroot`,
    summary: "The recent history with the parent block's state root filled in from this block's header.",
    notes: [
      'When a block is added to the history its state root is not yet known, so $\\R{const.zeroHash}$ is stored; the next block\'s header supplies it.',
      'Also used by accumulation, which runs between this step and $\\R{state.recentHistory.next}$.',
    ],
    remarks: [
      'Open issue: [Q-HIS-1] The paper does not say what happens when $\\R{state.recentHistory}$ is empty (at genesis): index $|\\recenthistory| - 1 = -1$ does not exist. We read it as leaving the empty sequence unchanged, the first case of the body: there is no earlier block whose state root could be filled in.',
      'Corrected: [Q-HIS-3] The prose after eq. (recenthistorydef) refers to this value as $\\beta^\\dagger$ and to the next state as $\\beta\'$; only $\\recenthistorypostparentstaterootupdate$ and $\\recenthistory\'$ are defined.',
    ],
    group,
    source: sec,
  },
  {
    id: 'state.recentHistory.next',
    kind: 'function',
    sym: String.raw`\recenthistory'`,
    name: String.raw`\mathit{recentHistory}'`,
    nameSource: 'macro+edited',
    macro: 'recenthistory',
    type: String.raw`\sequence[:\R{const.H}]{\R{blockInfo}}`,
    body: lines(String.raw`\R{state.recentHistory.next} \equiv \overleftarrow{\R{state.recentHistory.dagger} \R{op.append} \mathbf{e}}^{\R{const.H}}`, ...block(String.raw`\quad \text{where } \mathbf{e} = `, [String.raw`\quad \R{fn.blake2b}(\R{fn.encodeHeader}(\H))`, String.raw`\quad \R{const.zeroHash}`, String.raw`\quad \R{fn.mmrSuperPeak}(\R{state.accOutLog.next})`, String.raw`\quad \F{header.timeslot}{\H}`, String.raw`\quad \R{state.recentHistory.next.p}`], String.raw`\big(`, String.raw`\quad \big)`)),
    paper: paperNext,
    paperNote: 'The first line. $\\overleftarrow{x}^n$ is the last $n$ elements of $x$.',
    steps: ['state.recentHistory.dagger', 'state.recentHistory.next.p'],
    summary: 'The posterior recent history: the corrected history with an entry for this block appended, keeping the newest $\\R{const.H}$.',
    notes: [
      'The new entry\'s state root is $\\R{const.zeroHash}$; the next block corrects it via $\\R{state.recentHistory.dagger}$.',
      'The header hash $\\R{fn.blake2b}(\\H)$ in the paper is the hash of the header\'s encoding (see Conventions).',
    ],
    group,
    source: sec,
  },
  {
    id: 'state.recentHistory.next.p',
    kind: 'local',
    scope: 'state.recentHistory.next',
    sym: String.raw`\rh¬reportedpackagehashes`,
    name: String.raw`\mathit{reportedPackages}`,
    nameSource: 'macro+edited',
    macro: 'rh¬reportedpackagehashes',
    type: String.raw`\dictionary{\R{set.H}}{\R{set.H}}`,
    body: lines(block(String.raw`\R{state.recentHistory.next.p} \equiv `, [[String.raw`\F{avspec.hash}{\F{workReport.packageSpec}{\F{guarantee.report}{g}}}`, String.raw`\quad \mapsto \F{avspec.exportsRoot}{\F{workReport.packageSpec}{\F{guarantee.report}{g}}}`, String.raw`\;\big\vert\; g \in \R{xt.guarantees}`]], String.raw`\big\{`, String.raw`\big\}`)),
    paper: paperNext,
    paperNote: 'The second line.',
    summary: 'The work-packages reported in this block, from the guarantees extrinsic: package hash to exported-segments root.',
    notes: ['The keys are distinct: the guarantees extrinsic may not contain two reports for the same package (§11.4).'],
    group,
    source: sec,
  },
  {
    id: 'state.accOutLog',
    kind: 'state',
    sym: String.raw`\accoutbelt`,
    name: String.raw`\mathit{accOutLog}`,
    nameSource: 'macro+edited',
    macro: 'accoutbelt',
    type: String.raw`\R{set.mmr}`,
    paper: paperSpec,
    paperNote: 'The third line.',
    summary: 'The Accumulation Output Log: a Merkle mountain range over the accumulation outputs of every block so far.',
    group,
    source: sec,
  },
  {
    id: 'state.accOutLog.next',
    kind: 'function',
    sym: String.raw`\accoutbelt'`,
    name: String.raw`\mathit{accOutLog}'`,
    nameSource: 'macro+edited',
    macro: 'accoutbelt',
    type: String.raw`\R{set.mmr}`,
    body: lines(call(String.raw`\R{state.accOutLog.next} \equiv \R{fn.mmrAppend}`, [String.raw`\R{state.accOutLog}`, String.raw`\R{fn.merklizeWB}(\R{state.accOutLog.next.s}, \R{fn.keccak})`, String.raw`\R{fn.keccak}`])),
    paper: paperBelt,
    paperNote: 'The second line.',
    steps: ['state.accOutLog.next.s'],
    summary: "Append the Merkle root of this block's accumulation outputs to the log.",
    notes: ['Keccak is used throughout, for compatibility with Ethereum.'],
    group,
    source: sec,
  },
  {
    id: 'state.accOutLog.next.s',
    kind: 'local',
    scope: 'state.accOutLog.next',
    sym: String.raw`\mathbf{s}`,
    name: String.raw`\mathit{outputLeaves}`,
    nameSource: 'ours',
    type: String.raw`\sequence{\R{set.B}}`,
    typeInferred: true,
    body: lines(block(String.raw`\R{state.accOutLog.next.s} \equiv `, [[String.raw`\R{fn.encodeFixed}_4(s) \concat \R{fn.encode}(h)`, String.raw`\;\big\vert\; \tup{s, h} \orderedin \R{state.theta.next}`]], String.raw`\big[`, String.raw`\big]`)),
    paper: paperBelt,
    paperNote: 'The first line.',
    summary: 'The leaves: each accumulation output as its service index (4 octets) followed by its hash.',
    notes: ['Bound: $s$ is a service index, below $2^{32}$.'],
    remarks: [
      'Open issue: [Q-HIS-4] The order of $\\R{state.theta.next}$ determines this Merkle root, but accumulation.tex:401 builds $\\lastaccout\'$ from a set, without stating an order. We read it as the set\'s elements in ascending order, by service index and then by hash; as a set, it has no duplicates.',
    ],
    group,
    source: sec,
  },
]
