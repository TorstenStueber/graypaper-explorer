import type { Def } from '../model/types'
import { block, lines } from './layout'
import { components } from './overview'

/**
 * The state transition put together. The paper defines the posterior state
 * component by component and states the conditions on a block where they
 * arise; it never writes either down in one place. scripts/check.ts verifies
 * that no component and no condition is missing.
 */
const source = { section: '4.2.1 State Transition Dependency Graph', file: 'text/overview.tex' }
const group = 'The transition assembled'

/** Conditions on a block, by topic. Predicates without arguments speak about the block under consideration. */
export const blockConditions: [string, string[]][] = [
  ['header', [String.raw`\R{pred.timeslotValid}(\H)`, String.raw`\R{pred.headerFieldsValid}(\H)`]],
  ['seal and entropy', [String.raw`\R{pred.sealValid}(\H)`, String.raw`\R{pred.vrfValid}(\H)`]],
  ['tickets', [String.raw`\R{pred.ticketLimit}`, String.raw`\R{pred.ticketsValid}`]],
  ['disputes', [String.raw`\R{pred.verdictsValid}`, String.raw`\R{pred.offensesValid}`, String.raw`\R{pred.goodVerdictsFaulted}`]],
  ['assurances', [String.raw`\R{pred.assurancesValid}`]],
  ['guarantees', [String.raw`\R{pred.guaranteesOrdered}`, String.raw`\R{pred.guarantorsValid}`]],
  ['reports', [
    String.raw`\R{pred.reportsOnFreeCores}`, String.raw`\R{pred.reportsGas}`, String.raw`\R{pred.reportsLoad}`,
    String.raw`\R{pred.reportsUnique}`, String.raw`\R{pred.anchorsValid}`, String.raw`\R{pred.reportsNew}`,
    String.raw`\R{pred.dependenciesKnown}`, String.raw`\R{pred.codeHashesValid}`,
    String.raw`\forall \mathbf{r} \in \R{derived.incoming} : \R{pred.reportDeps}(\mathbf{r}) \wedge \R{pred.reportSize}(\mathbf{r})`,
  ]],
  ['preimages', [String.raw`\R{pred.preimagesValid}`]],
]

/** Predicates that are not conditions on a block, and why (checked for completeness). */
export const notBlockConditions: Record<string, string> = {
  'rel.precedes': 'notation', 'rel.disjoint': 'notation', 'rel.seqLess': 'notation',
  'pred.preimageInvariant': 'an invariant of the state',
  'pred.packageDeps': 'on packages, which the chain never sees', 'pred.packageBandwidth': 'on packages', 'pred.packageSize': 'on packages', 'pred.packageGas': 'on packages',
  'pred.srLookupValid': 'the guarantors\' duty; the chain checks pred.dependenciesKnown',
  'pred.providable': 'a function used by pred.preimagesValid',
  'pred.mustAudit': 'auditing, off the chain', 'fn.evaluate': 'auditing', 'pred.reportAudited': 'auditing', 'pred.audited': 'auditing',
  'pred.acceptable': 'the choice of the best chain',
  'pred.blobValid': 'the PVM', 'pred.instValid': 'the PVM',
  'pred.blockValid': 'the conjunction itself',
}

/** Header fields whose value the paper defines; the others are free, or constrained by a predicate. */
const fixedFields = ['parent', 'priorStateRoot', 'extrinsicHash', 'epochMark', 'winnersMark', 'offendersMark']

export const assembled: Def[] = [
  {
    id: 'state.sigma.next',
    kind: 'function',
    sym: String.raw`\thestate'`,
    name: String.raw`\mathit{State}'`,
    nameSource: 'ours',
    type: String.raw`\R{state.sigma}`,
    body: lines(block(String.raw`\R{state.sigma.next} \equiv `, components.map((c) => String.raw`\R{${c}.next}`), '(', ')')),
    summary: 'The posterior state: the new value of each of the seventeen components, in the order of the state. Each is a function of the prior state and the block, directly or through other new values.',
    notes: [
      'This is what $\\R{fn.Upsilon}$ gives for a valid block.',
      'The Timeline shows an order in which the components can be computed: no value depends on itself.',
    ],
    remarks: ['Body stated by us: the paper gives each component in its own section and leaves it to the reader to put them together.'],
    group,
    source,
  },
  {
    id: 'pred.headerFieldsValid',
    kind: 'predicate',
    sym: String.raw`V_H`,
    name: String.raw`\mathit{headerFieldsValid}`,
    nameSource: 'ours',
    type: String.raw`\R{header} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{pred.headerFieldsValid}(\H) \iff \text{each of these fields has the value defined for it:}`,
      ...fixedFields.map((f, i) => String.raw`\quad \F{header.${f}}{\H}${i < fixedFields.length - 1 ? ',' : ''}`),
    ),
    summary: 'The fields of the header that follow from the prior state and the block are correct: the author cannot choose them.',
    notes: [
      'The definitions are given with the fields: $\\F{header.parent}{\\H}$ names the block whose posterior state is $\\R{state.sigma}$, $\\F{header.priorStateRoot}{\\H}$ commits to that state, $\\F{header.extrinsicHash}{\\H}$ to the extrinsic, and the three markers announce changes made by this block.',
      'The author can choose only the timeslot, the author index and the two signatures; these have conditions of their own.',
    ],
    remarks: ['Name ours: the paper writes these as equations on the header. $V_H$ is our symbol.'],
    group,
    source: { section: '5 The Header', file: 'text/header.tex' },
  },
  {
    id: 'pred.blockValid',
    kind: 'predicate',
    sym: String.raw`V_B`,
    name: String.raw`\mathit{blockValid}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{state.sigma}, \R{block}} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{pred.blockValid}(\R{state.sigma}, \R{block}) \iff`,
      ...blockConditions.flatMap(([topic, cs], i) => cs.map((c, j) => String.raw`\quad ${i + j ? String.raw`\wedge\ ` : ''}${c}${j ? '' : String.raw`\qquad \text{(${topic})}`}`)),
      String.raw`\text{where } \R{block} = \tup{\H, \R{extrinsic}}`,
    ),
    summary: 'Whether a block is valid on top of a prior state: every condition that the paper states on the header and on the five extrinsics.',
    notes: [
      'The types state further conditions, which hold for any value called a block: the largest number of items in some of the extrinsics, and that every ticket carries a valid ring proof.',
      'Some conditions refer to the new state, such as the seal, which is checked against the new slot sealers. This is not circular: none of the new values depends on whether the block is valid.',
      'Whether the reports are correct is not a condition on the block. The chain cannot know; auditing decides it, and with it which chain to build on ($\\R{pred.acceptable}$).',
    ],
    remarks: ['Name ours: the paper speaks of valid blocks and states the conditions where they arise, without collecting them. $V_B$ is our symbol.'],
    group,
    source,
  },
]
