import type { Def } from '../model/types'
import { lines } from './layout'

/** §19 Grandpa and the Best Chain (best_chain.tex). */
const file = 'text/best_chain.tex'
const source = { section: '19 Grandpa and the Best Chain', file }
const group = 'Best chain'

const superscriptNote =
  'The paper marks values of another block with a superscript ($\\H^\\flat$, $\\mathbf{U}^\\flat$, $\\mathbf{T}^A$), and applies $\\R{set.ancestors}$, defined for "the header under consideration", to such a header. Here they are written as functions of the block they belong to.'

export const bestChain: Def[] = [
  {
    id: 'block.final',
    kind: 'parameter',
    sym: String.raw`\block^\natural`,
    name: String.raw`\mathit{finalized}`,
    nameSource: 'ours',
    type: String.raw`\R{block}`,
    external: 'Grandpa finality (Stewart, 2020); the paper does not define it.',
    summary: 'The latest block finalized by Grandpa. Its header is $\\H^\\natural$.',
    group,
    source,
  },
  {
    id: 'pred.acceptable',
    kind: 'predicate',
    sym: String.raw`V_\flat`,
    name: String.raw`\mathit{acceptableHead}`,
    nameSource: 'ours',
    type: String.raw`\R{block} \to \R{set.bool}`,
    body: lines(
      String.raw`\R{pred.acceptable}(\block^\flat) \iff \H^\natural \in \R{set.ancestors}(\H^\flat)`,
      String.raw`\quad \wedge\ \R{pred.audited}(\block^\flat)`,
      String.raw`\quad \wedge\ \neg\exists\, \H^A, \H^B :`,
      String.raw`\qquad \H^A \ne \H^B \wedge \F{header.timeslot}{\H^A} = \F{header.timeslot}{\H^B}`,
      String.raw`\qquad \wedge\ \H^A \in \R{set.ancestors}(\H^\flat) \wedge \H^A \notin \R{set.ancestors}(\H^\natural)`,
    ),
    paper: String.raw`\begin{aligned}
  \ancestors(\header^\flat) &\owns \header^\natural \\
  \mathbf{U}^\flat &\equiv \top \\
  \not\exists \header^A, \header^B &: \header^A \ne \header^B \wedge \header^A_\¬timeslot = \header^B_\¬timeslot \wedge \header^A \in \ancestors(\header^\flat) \wedge \header^A \not\in \ancestors(\header^\natural)
\end{aligned}`,
    summary: 'A candidate head is acceptable if it builds on the finalized block, is audited, and no unfinalized block in its chain has an equivocation (another block at the same timeslot).',
    notes: [
      superscriptNote,
      'The paper defines no punishment for an equivocation: the only offences $\\R{xt.disputes}$ can report are wrong guarantees and wrong judgments.',
    ],
    remarks: [
      'Open issue: [Q-BC-2] $\\H^B$ is unconstrained, and some header with any given timeslot can always be made up, so read literally no chain with an unfinalized block would be acceptable. Read here: $\\H^B$ ranges over the valid blocks the node has seen.',
      'Open issue: [Q-BC-3] §17 (auditing.tex:172) adds a criterion that this list lacks: chains containing a block that accumulates a report known to be judged invalid by at least a third of the validators are disregarded. Read here as a fourth condition.',
      'Name ours: the paper states the conditions without a name; $V_\\flat$ is our symbol.',
    ],
    group,
    source,
  },
  {
    id: 'fn.ticketedAncestors',
    kind: 'function',
    sym: 'm',
    name: String.raw`\mathit{ticketedAncestors}`,
    nameSource: 'ours',
    type: String.raw`\R{block} \to \R{set.N}`,
    body: String.raw`\R{fn.ticketedAncestors}(\block^\flat) \equiv \sum_{\H^A \in \R{set.ancestors}(\H^\flat)} \R{fn.isTicketed}^A`,
    paper: String.raw`m = \sum_{\header^A \in \ancestors^\flat} \mathbf{T}^A`,
    summary: 'The number of blocks in the chain that were sealed with a ticket rather than a fallback key. The best block is the acceptable one that maximizes it.',
    notes: [
      superscriptNote,
      '$\\R{fn.isTicketed}^A$ is 1 for a block sealed with a ticket and 0 for a fallback seal, so the sum counts ticketed blocks.',
      'The paper gives no tie-break between acceptable heads with the same count.',
      'Grandpa votes on the header of the best block together with its posterior state root $\\R{fn.merklizeState}(\\sigma\')$; votes for the same header with different state roots count as votes for different blocks.',
    ],
    remarks: ['Name ours: the paper calls the value $m$.'],
    group,
    source,
  },
]
