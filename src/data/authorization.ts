import type { Def } from '../model/types'
import { lines } from './layout'

const file = 'text/authorization.tex'
const sec = { section: '8.2 Pool and Queue', file }
const group = 'Authorization'

const paperState = String.raw`\authpool \in \sequence[\Ccorecount]{\sequence[:\Cauthpoolsize]{\hash}}\ , \qquad
  \authqueue \in \sequence[\Ccorecount]{\sequence[\Cauthqueuesize]{\hash}}`

const paperTransition = String.raw`\begin{aligned}
  &\forall \¬core \in \coreindex : \authpool'\subb{\¬core} \equiv {\overleftarrow{F(\¬core) \append \cyclic{\authqueue'\subb{\¬core}\subb{\H_\¬timeslot}}}}^{\Cauthpoolsize} \\
  &F(\¬core) \equiv \begin{cases} \authpool[\¬core] \seqminusl \set{(g_\g¬workreport)_\wr¬authorizer} &\when \exists g \in \xtguarantees : (g_\g¬workreport)_\¬core = \¬core \\ \authpool[\¬core] & \otherwise \end{cases}
\end{aligned}`

export const authorization: Def[] = [
  {
    id: 'const.O',
    kind: 'constant',
    sym: String.raw`\Cauthpoolsize`,
    name: String.raw`\mathrm{AUTH\_POOL\_SIZE}`,
    nameSource: 'macro+edited',
    macro: 'Cauthpoolsize',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.O} \equiv 8`,
    paper: String.raw`\Cauthpoolsize = 8`,
    summary: 'The maximum number of authorizers in a core\'s pool.',
    group,
    source: { section: 'Index of Notation', file: 'text/definitions.tex' },
  },
  {
    id: 'const.Q',
    kind: 'constant',
    sym: String.raw`\Cauthqueuesize`,
    name: String.raw`\mathrm{AUTH\_QUEUE\_SIZE}`,
    nameSource: 'macro+edited',
    macro: 'Cauthqueuesize',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.Q} \equiv 80`,
    paper: String.raw`\Cauthqueuesize = 80`,
    summary: 'The number of authorizers in a core\'s queue.',
    group,
    source: { section: 'Index of Notation', file: 'text/definitions.tex' },
  },
  {
    id: 'state.authPool',
    kind: 'state',
    sym: String.raw`\authpool`,
    name: String.raw`\mathit{authPool}`,
    nameSource: 'macro',
    macro: 'authpool',
    type: String.raw`\sequence[\R{const.C}]{\sequence[:\R{const.O}]{\R{set.H}}}`,
    paper: paperState,
    summary: 'For each core, the authorizers currently allowed to authorize work-packages on it.',
    group,
    source: sec,
  },
  {
    id: 'state.authQueue',
    kind: 'state',
    sym: String.raw`\authqueue`,
    name: String.raw`\mathit{authQueue}`,
    nameSource: 'macro',
    macro: 'authqueue',
    type: String.raw`\sequence[\R{const.C}]{\sequence[\R{const.Q}]{\R{set.H}}}`,
    paper: paperState,
    summary: 'For each core, a cyclic schedule of authorizers from which the pool is refilled, one per timeslot.',
    notes: ['Changed only by privileged services during accumulation (§12).'],
    group,
    source: sec,
  },
  {
    id: 'state.authPool.next',
    kind: 'function',
    sym: String.raw`\authpool'`,
    name: String.raw`\mathit{authPool}'`,
    nameSource: 'macro+edited',
    macro: 'authpool',
    type: String.raw`\sequence[\R{const.C}]{\sequence[:\R{const.O}]{\R{set.H}}}`,
    body: lines(String.raw`\forall c \in \R{set.coreIndex} :`, String.raw`\quad \R{state.authPool}'[c] \equiv \overleftarrow{\R{fn.authPoolUsed}(c) \append \sq{q}}^{\R{const.O}}`, String.raw`\qquad \text{where } q = \R{state.authQueue}'[c][\F{header.timeslot}{\H}]^{\circlearrowleft}`),
    paper: paperTransition,
    paperNote: 'The first line. $\\overleftarrow{x}^n$ keeps the last $n$ elements; $x^\\circlearrowleft$ makes the index wrap around.',
    steps: ['fn.authPoolUsed'],
    summary: 'For each core: drop the authorizer just used (if any), add the queue\'s entry for this timeslot, and keep the newest $\\R{const.O}$.',
    notes: ['Depends on the posterior queue $\\R{state.authQueue}\'$, so it is computed after accumulation.'],
    remarks: [
      'The paper writes $F(c) \\append x$ for appending one element; read as $F(c) \\append \\sq{x}$.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.authPoolUsed',
    kind: 'function',
    scope: 'state.authPool.next',
    sym: 'F',
    name: String.raw`\mathit{poolWithoutUsed}`,
    nameSource: 'ours',
    type: String.raw`\R{set.coreIndex} \to \sequence[:\R{const.O}]{\R{set.H}}`,
    body: lines(String.raw`\R{fn.authPoolUsed}(c) \equiv \R{state.authPool}[c] \seqminusl \set{\F{workReport.authorizerHash}{\F{guarantee.report}{g}}}`, String.raw`\qquad \text{if } \exists g \in \R{xt.guarantees} : \F{workReport.coreIndex}{\F{guarantee.report}{g}} = c`, String.raw`\R{fn.authPoolUsed}(c) \equiv \R{state.authPool}[c] \quad \text{otherwise}`),
    paper: paperTransition,
    paperNote: 'The second line.',
    summary: "A core's pool with the authorizer of this block's guaranteed report for that core removed.",
    notes: [
      '$\\mathbf{s} \\seqminusl X$ removes the left-most (oldest) element of $\\mathbf{s}$ that is in $X$.',
      'At most one guarantee per core is allowed in the guarantees extrinsic (§11.4), so $g$ is unique.',
    ],
    remarks: [
      'Name ours: the paper calls it $F$, a name also used in §6 for an unrelated function.',
      'The paper binds $g$ by $\\exists$ in the condition and then uses it in the result; the meaning is "the guarantee for core $c$", which is unique.',
    ],
    group,
    source: sec,
  },
]
