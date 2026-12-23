import type { Def } from '../model/types'
import { block, cases, lines } from './layout'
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
  'rel.disjoint': 'notation', 'rel.seqLess': 'notation',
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

const B = 'fn.authorBlock'
const sealing = { section: '6.4 Sealing and Entropy Accumulation', file: 'text/safrole.tex' }
const at = (x: string) => String.raw`\R{${B}.${x}}`
const sign = (m: string, c: string) => String.raw`\R{fn.bsSign}_{${at('k')}}^{${m}}\big\langle ${c} \big\rangle`
const isTicket = String.raw`${at('i')} \in \R{set.ticket}`

/** How an author makes the header, read off the conditions that check it. */
const authoring: Def[] = [
  {
    id: B,
    kind: 'function',
    sym: 'P_B',
    name: String.raw`\mathit{authorBlock}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{state.sigma}, \R{extrinsic}, \R{set.T}, \R{set.N}} \to \R{block}`,
    body: lines(
      String.raw`\R{${B}}(\R{state.sigma}, \R{extrinsic}, t, v) \equiv \tup{\H, \R{extrinsic}} \quad \text{if } ${at('a')}`,
      String.raw`\text{where } \F{header.seal}{\H} = ${at('s')}`,
    ),
    steps: ['k', 'i', 'c', 'y', 'a', 'e', 'h', 's'].map((x) => `${B}.${x}`),
    summary: 'How validator $v$ makes a block for timeslot $t$ on top of a prior state, once it has chosen the extrinsic.',
    notes: [
      'The result satisfies $\\R{pred.blockValid}$ if the extrinsic meets its conditions and the timeslot meets $\\R{pred.timeslotValid}$.',
      'The conditions leave no other choice, except for the proofs inside the two signatures, which need not be the same each time ($\\R{fn.bsSign}$).',
    ],
    remarks: ['Body stated by us: the paper says when a block is valid, not how to make one. The steps are read off $\\R{pred.sealValid}$, $\\R{pred.vrfValid}$ and $\\R{pred.headerFieldsValid}$.'],
    group,
    source: sealing,
  },
  ...(
    [
      ['k', 'k', 'ownKey', String.raw`${at('k')} \equiv \F{validatorKey.bandersnatch}{\R{state.kappa.next}[v]}`, 'The author\'s Bandersnatch key. The steps below need its secret key.'],
      ['i', 'i', 'sealerEntry', String.raw`${at('i')} \equiv \cyclic{\R{state.gamma.sealer.next}[t]}`, 'The slot-sealer entry of the timeslot: a ticket, or in fallback mode a key.'],
      ['c', 'c', 'sealContext', lines(...cases(at('c'), [
        [String.raw`\R{const.XT} \concat \R{state.eta.next}_3 \R{op.append} \F{set.ticket.entryIndex}{${at('i')}}`, String.raw`\text{if } ${isTicket}`],
        [String.raw`\R{const.XF} \concat \R{state.eta.next}_3`, String.raw`\text{otherwise}`],
      ])), 'The context of the seal.'],
      ['y', 'y', 'sealOutput', String.raw`${at('y')} \equiv \R{fn.vrfOutput}\big(${sign(String.raw`\sq{}`, at('c'))}\big)`, 'The VRF output that the seal will have. It does not depend on the message, so signing an empty one in the same context gives it before the header exists. This signature is not part of the block.'],
      ['a', 'a', 'ownsSlot', lines(...cases(at('a'), [
        [String.raw`\F{set.ticket.id}{${at('i')}} = ${at('y')}`, String.raw`\text{if } ${isTicket}`],
        [String.raw`${at('i')} = ${at('k')}`, String.raw`\text{otherwise}`],
      ])), 'Whether the slot belongs to this validator. If not, it cannot author a block in it.'],
      ['e', 's_V', 'entropySignature', String.raw`${at('e')} \equiv ${sign(String.raw`\sq{}`, String.raw`\R{const.XE} \concat ${at('y')}`)}`, 'The entropy signature, made from the output of the seal that is yet to come.'],
      ['h', String.raw`\H`, 'unsignedHeader', lines(
        String.raw`\F{header.timeslot}{\H} = t`,
        String.raw`\F{header.authorIndex}{\H} = v`,
        String.raw`\F{header.vrfSignature}{\H} = ${at('e')}`,
        String.raw`\R{pred.headerFieldsValid}(\H)`,
      ), 'The header except for its seal. The other fields follow from the prior state and the extrinsic.'],
      ['s', 's_S', 'sealSignature', String.raw`${at('s')} \equiv ${sign(String.raw`\R{fn.encodeUnsignedHeader}(\H)`, at('c'))}`, 'The seal: a signature of the finished header.'],
    ] as const
  ).map(([x, sym, name, body, summary]): Def => ({
    id: `${B}.${x}`,
    kind: 'local',
    scope: B,
    sym,
    name: String.raw`\mathit{${name}}`,
    nameSource: 'ours',
    body,
    summary,
    group,
    source: sealing,
  })),
]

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
    type: String.raw`\R{header} \to \R{set.bool}`,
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
    type: String.raw`\tuple{\R{state.sigma}, \R{block}} \to \R{set.bool}`,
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
  ...authoring,
]
