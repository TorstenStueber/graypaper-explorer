import type { Def } from '../model/types'
import { block, cases, lines } from './layout'

/**
 * §6 Block Production and Chain Growth (safrole.tex): time, the Safrole
 * state γ, validator key rotation, sealing and entropy, the slot-sealer
 * sequence, the header markers and the tickets extrinsic.
 */
const file = 'text/safrole.tex'
const s = (section: string) => ({ section, file })
const idx = { section: 'Index of Notation', file: 'text/definitions.tex' }

const G = {
  time: 'Time and epochs',
  state: 'Safrole state',
  keys: 'Validator keys',
  seal: 'Sealing and entropy',
  tickets: 'Tickets',
}
export const safroleGroups = Object.values(G)

const epochChange = String.raw`\R{derived.epochNext} > \R{derived.epoch}`

/** Header-marker bodies, merged into the header's fields (src/data/index.ts). */
export const safroleCompletions: Record<string, Partial<Def>> = {
  'header.epochMark': {
    body: lines(
      cases(String.raw`\F{header.epochMark}{\H}`, [
        [String.raw`\big(\R{state.eta}_0,\ \R{state.eta}_1,\ \mathbf{k}\big)`, String.raw`\text{if } ${epochChange}`],
        [String.raw`\R{const.none}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } \mathbf{k} = \big[\, \tup{\F{validatorKey.bandersnatch}{k}, \F{validatorKey.ed25519}{k}}`,
      String.raw`\qquad \;\big\vert\; k \orderedin \R{state.gamma.pending.next} \,\big]`,
    ),
    paper: String.raw`\H_\¬epochmark \equiv \begin{cases}
    \tup{ \entropyaccumulator, \entropy_1, \sq{\build{
      \tup{k_\vk¬bs, k_\vk¬ed}
    }{
      k \orderedin \pendingset'
    }} } &\when e' > e \\
    \none & \otherwise
  \end{cases}`,
    paperNote: 'Eq. (epochmarker), safrole.tex:265.',
    notes: [
      'In the first block of an epoch: the entropy accumulator and $\\eta_1$, both as before this block, and the Bandersnatch and Ed25519 keys of the validators of the next epoch.',
      'Lets a node that follows only headers track the validator sets.',
    ],
    source: s('6.6 The Markers'),
  },
  'header.winnersMark': {
    body: lines(
      cases(String.raw`\F{header.winnersMark}{\H}`, [
        [String.raw`\R{fn.outsideIn}(\F{state.gamma.accumulator}{\R{state.gamma}})`, String.raw`\text{if } c`],
        [String.raw`\R{const.none}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } c \iff \R{derived.epochNext} = \R{derived.epoch}`,
      String.raw`\qquad \wedge\ \R{derived.phase} < \R{const.Y} \le \R{derived.phaseNext}`,
      String.raw`\qquad \wedge\ |\F{state.gamma.accumulator}{\R{state.gamma}}| = \R{const.E}`,
    ),
    paper: String.raw`\H_\¬winnersmark \equiv \begin{cases}
    Z(\ticketaccumulator) &\when e' = e \wedge m < \Cepochtailstart \le m' \wedge \len{\ticketaccumulator} = \Cepochlen \\
    \none & \otherwise
  \end{cases}`,
    paperNote: 'Eq. (winningticketsmarker), safrole.tex:278.',
    notes: ['In the first block after ticket submission closes, if the accumulator is full: the next epoch\'s slot-sealer tickets, in their final order.'],
    source: s('6.6 The Markers'),
  },
}

export const safrole: Def[] = [
  // ───────────────────────── §6.1 Timekeeping
  {
    id: 'const.E',
    kind: 'constant',
    sym: String.raw`\Cepochlen`,
    name: String.raw`\mathrm{EPOCH\_LENGTH}`,
    nameSource: 'macro+edited',
    macro: 'Cepochlen',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.E} \equiv 600`,
    paper: String.raw`\Cepochlen = 600`,
    summary: 'The length of an epoch, in timeslots.',
    group: G.time,
    source: idx,
  },
  {
    id: 'const.Y',
    kind: 'constant',
    sym: String.raw`\Cepochtailstart`,
    name: String.raw`\mathrm{TICKET\_SUBMISSION\_END}`,
    nameSource: 'ours',
    macro: 'Cepochtailstart',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.Y} \equiv 500`,
    paper: String.raw`\Cepochtailstart = 500`,
    summary: 'The slot within an epoch at which ticket submission ends.',
    group: G.time,
    source: idx,
  },
  {
    id: 'state.tau',
    kind: 'state',
    sym: String.raw`\thetime`,
    name: String.raw`\mathit{timeslot}`,
    nameSource: 'ours',
    macro: 'thetime',
    type: String.raw`\R{set.T}`,
    paper: String.raw`\thetime \in \timeslot`,
    summary: 'The timeslot of the most recent block.',
    group: G.time,
    source: s('6.1 Timekeeping'),
  },
  {
    id: 'state.tau.next',
    kind: 'function',
    sym: String.raw`\thetime'`,
    name: String.raw`\mathit{timeslot}'`,
    nameSource: 'ours',
    type: String.raw`\R{set.T}`,
    body: String.raw`\R{state.tau}' \equiv \F{header.timeslot}{\H}`,
    paper: String.raw`\thetime' \equiv \H_\¬timeslot`,
    summary: "The new timeslot is the block's timeslot.",
    group: G.time,
    source: s('6.1 Timekeeping'),
  },
  ...(
    [
      ['derived.epoch', 'e', 'epoch', String.raw`\lfloor \R{state.tau} \div \R{const.E} \rfloor`, 'The epoch of the prior block.'],
      ['derived.phase', 'm', 'slotInEpoch', String.raw`\R{state.tau} \rem \R{const.E}`, 'The slot of the prior block within its epoch.'],
      ['derived.epochNext', "e'", "epoch'", String.raw`\lfloor \R{state.tau}' \div \R{const.E} \rfloor`, 'The epoch of this block.'],
      ['derived.phaseNext', "m'", "slotInEpoch'", String.raw`\R{state.tau}' \rem \R{const.E}`, 'The slot of this block within its epoch.'],
    ] as const
  ).map(
    ([id, sym, name, body, summary]): Def => ({
      id,
      kind: 'intermediate',
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      type: String.raw`\R{set.N}`,
      body: String.raw`\R{${id}} \equiv ${body}`,
      paper: String.raw`\mathrm{let}\quad e \remainder m = \frac{\thetime}{\Cepochlen} \,,\quad e' \remainder m' = \frac{\thetime'}{\Cepochlen}`,
      summary,
      remarks: [
        '$e$ and $m$ are reused as local names elsewhere (for example $e$ for a ticket\'s entry index); here they are global values and get their own names.',
      ],
      group: G.time,
      source: s('6.1 Timekeeping'),
    }),
  ),

  // ───────────────────────── §6.2 Safrole basic state
  {
    id: 'state.gamma',
    kind: 'state',
    sym: String.raw`\safrole`,
    name: String.raw`\mathit{safrole}`,
    nameSource: 'macro',
    macro: 'safrole',
    fields: ['state.gamma.pending', 'state.gamma.root', 'state.gamma.sealer', 'state.gamma.accumulator'],
    type: String.raw`\tuple{\R{state.gamma.pending}, \R{state.gamma.root}, \R{state.gamma.sealer}, \R{state.gamma.accumulator}}`,
    paper: String.raw`\safrole \equiv \tuple{\pendingset,\, \epochroot,\, \sealtickets,\, \ticketaccumulator}`,
    summary: 'The Safrole state: the next epoch\'s validator keys and their ring root, this epoch\'s slot sealers, and the tickets collected for the next epoch.',
    group: G.state,
    source: s('6.2 Safrole Basic State'),
  },
  ...(
    [
      ['pending', 'P', 'pendingValidators', String.raw`\sequence[\R{set.valCount}]{\R{validatorKey}}`, "The validator keys of the next epoch; they determine the ring root that tickets for the next epoch are proven against.", '6.3 Key Rotation'],
      ['root', 'Z', 'epochRoot', String.raw`\R{set.ringRoot}`, 'The Bandersnatch ring root of the next epoch\'s validators.', '6.2 Safrole Basic State'],
      ['sealer', 'S', 'slotSealers', String.raw`\sequence[\R{const.E}]{\R{set.ticket}} \cup \sequence[\R{const.E}]{\R{set.bsKey}}`, 'This epoch\'s slot-sealer sequence: one ticket per slot, or, in fallback mode, one Bandersnatch key per slot.', '6.2 Safrole Basic State'],
      ['accumulator', 'A', 'ticketAccumulator', String.raw`\sequence[:\R{const.E}]{\R{set.ticket}}`, 'The best tickets submitted so far for the next epoch, in ascending order of identifier.', '6.2 Safrole Basic State'],
    ] as const
  ).map(
    ([k, sub, name, type, summary, section]): Def => ({
      id: `state.gamma.${k}`,
      kind: 'field',
      of: 'state.gamma',
      sub,
      sym: String.raw`\gamma_${sub}`,
      name: String.raw`\mathsf{${name}}`,
      nameSource: 'ours',
      type,
      summary,
      group: G.state,
      source: s(section),
    }),
  ),
  {
    id: 'set.ticket',
    kind: 'record',
    sym: String.raw`\safroleticket`,
    name: String.raw`\mathbf{Ticket}`,
    nameSource: 'ours',
    macro: 'safroleticket',
    glyph: 'x',
    fields: ['set.ticket.id', 'set.ticket.entryIndex'],
    paper: String.raw`\safroleticket \equiv \tuple{\isa{\st¬id}{\hash},\, \isa{\st¬entryindex}{\N}}`,
    summary: 'A ticket: an anonymous claim to author in one slot of the next epoch.',
    group: G.state,
    source: s('6.2 Safrole Basic State'),
  },
  {
    id: 'set.ticket.id',
    kind: 'field',
    of: 'set.ticket',
    sub: 'y',
    sym: 'x_y',
    name: String.raw`\mathsf{id}`,
    nameSource: 'ours',
    macro: 'st¬id',
    type: String.raw`\R{set.H}`,
    summary: 'The ticket identifier: the VRF output of the ticket\'s ring proof. Lower identifiers win.',
    group: G.state,
    source: s('6.2 Safrole Basic State'),
  },
  {
    id: 'set.ticket.entryIndex',
    kind: 'field',
    of: 'set.ticket',
    sub: 'e',
    sym: 'x_e',
    name: String.raw`\mathsf{entryIndex}`,
    nameSource: 'ours',
    macro: 'st¬entryindex',
    type: String.raw`\R{set.N}`,
    summary: 'Which of the validator\'s allowed entries this ticket is.',
    group: G.state,
    source: s('6.2 Safrole Basic State'),
  },

  // ───────────────────────── §6.3 Key rotation
  {
    id: 'set.valCount',
    kind: 'set',
    sym: String.raw`\valcount`,
    name: String.raw`\mathit{ValidatorCounts}`,
    nameSource: 'ours',
    macro: 'valcount',
    body: String.raw`\R{set.valCount} \equiv \set{\build{3c}{c \in \R{set.N}_{2 \dots \R{const.C} + 1}}}`,
    paper: String.raw`\valcount \equiv \set{\build{3c}{c \in \Nclamp{2}{\Ccorecount+1}}}`,
    summary: 'The allowed sizes of a validator set: multiples of 3 from 6 to $3\\mathsf{C}$.',
    notes: [
        'Each validator set ($\\iota$, $\\gamma_P$, $\\kappa$, $\\lambda$) is typed with its own size from this set, so sizes may differ between sets, and so change at an epoch change. A set\'s indices and per-validator quantities use that set\'s own length.',
    ],
    remarks: [
      'Open issue: [Q-SAF-1] $\\N_{2\\dots\\mathsf{C}+1}$ is not defined for naturals (only for integers). We read it as half-open, like $\\Z_{a\\dots b}$, which gives sizes from 6 to $3\\mathsf{C}$, as the prose (safrole.tex:93) says; the inclusive reading would allow $3\\mathsf{C}+3$.',
    ],
    group: G.keys,
    source: s('6.3 Key Rotation'),
  },
  {
    id: 'validatorKey',
    kind: 'record',
    sym: String.raw`\valkey`,
    name: String.raw`\mathbf{ValidatorKey}`,
    nameSource: 'ours',
    macro: 'valkey',
    glyph: 'k',
    fields: ['validatorKey.bandersnatch', 'validatorKey.ed25519', 'validatorKey.bls', 'validatorKey.metadata'],
    body: String.raw`\R{validatorKey} \equiv \R{set.B}_{336}`,
    paper: String.raw`\valkey \equiv \blob[336]`,
    summary: 'A validator\'s keys: 336 octets, read as four components.',
    group: G.keys,
    source: s('6.3 Key Rotation'),
  },
  ...(
    [
      ['bandersnatch', 'b', 'bs', String.raw`\R{set.bsKey}`, 0, 32, 'The Bandersnatch key: the first 32 octets.'],
      ['ed25519', 'e', 'ed', String.raw`\R{set.edKey}`, 32, 32, 'The Ed25519 key: the next 32 octets.'],
      ['bls', 'l', 'bls', String.raw`\R{set.blsKey}`, 64, 144, 'The BLS key: the next 144 octets.'],
      ['metadata', 'm', 'metadata', String.raw`\R{set.B}_{128}`, 208, 128, 'Opaque metadata, e.g. a network address: the last 128 octets.'],
    ] as const
  ).map(
    ([name, sub, macro, type, from, len, summary]): Def => ({
      id: `validatorKey.${name}`,
      kind: 'field',
      of: 'validatorKey',
      sub,
      sym: `k_${sub}`,
      name: String.raw`\mathsf{${name}}`,
      nameSource: 'ours',
      macro: `vk¬${macro}`,
      type,
      body: String.raw`\F{validatorKey.${name}}{k} \equiv k_{${from} \dots + ${len}}`,
      paper: String.raw`\forall \vkX \in \valkey : \vkX_\vk¬${macro} \equiv \vkX\subrange{${from}}{${len}}`,
      summary,
      group: G.keys,
      source: s('6.3 Key Rotation'),
    }),
  ),
  {
    id: 'const.nullKey',
    kind: 'constant',
    sym: String.raw`\nullvalkey`,
    name: String.raw`\mathrm{NULL\_VALIDATOR}`,
    nameSource: 'ours',
    macro: 'nullvalkey',
    type: String.raw`\R{validatorKey}`,
    body: String.raw`\R{const.nullKey} \equiv \sq{0}_{32} \concat \sq{2} \concat \sq{0}_{31} \concat \sq{0}_{144} \concat \sq{0}_{128}`,
    paper: String.raw`(\nullvalkey)_\vk¬bs = \sq{0, 0, \dots},\ (\nullvalkey)_\vk¬ed = \sq{2, 0, 0, \dots},\ (\nullvalkey)_\vk¬bls = \sq{0, 0, \dots},\ (\nullvalkey)_\vk¬metadata = \sq{0, 0, \dots}`,
    summary: 'The null validator key, put in place of an offender\'s key: none of its components is a valid public key, so nothing can be signed with it.',
    notes: ['The Ed25519 component starts with 2, not 0: all zeros would encode a curve point of order four, under which signatures can be forged; 2 encodes no curve point.'],
    group: G.keys,
    source: s('6.3 Key Rotation'),
  },
  ...(
    [
      ['state.iota', String.raw`\stagingset`, 'stagingValidators', 'stagingset', 'The validator keys queued to become pending at the next epoch; set by a privileged service during accumulation.'],
      ['state.kappa', String.raw`\activeset`, 'activeValidators', 'activeset', 'The validator keys active in this epoch.'],
      ['state.lambda', String.raw`\previousset`, 'previousValidators', 'previousset', 'The validator keys of the previous epoch.'],
    ] as const
  ).map(
    ([id, sym, name, macro, summary]): Def => ({
      id,
      kind: 'state',
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      macro,
      type: String.raw`\sequence[\R{set.valCount}]{\R{validatorKey}}`,
      paper: String.raw`\stagingset \in \allvalkeys \;,\quad \pendingset \in \allvalkeys \;,\quad \activeset \in \allvalkeys \;,\quad \previousset \in \allvalkeys`,
      summary,
      group: G.keys,
      source: s('6.3 Key Rotation'),
    }),
  ),
  {
    id: 'fn.Phi',
    kind: 'function',
    sym: String.raw`\Phi`,
    name: String.raw`\mathit{nullOffenders}`,
    nameSource: 'ours',
    type: String.raw`\sequence{\R{validatorKey}} \to \sequence{\R{validatorKey}}`,
    body: lines(
      String.raw`\R{fn.Phi}(\mathbf{k}) \equiv \big[\, k' \;\big\vert\; k \orderedin \mathbf{k} \,\big]`,
      String.raw`\quad \text{where } k' = \R{const.nullKey} \text{ if } \F{validatorKey.ed25519}{k} \in \R{state.psi}'_O \text{, else } k`,
    ),
    paper: String.raw`\Phi(\mathbf{k}) \equiv \sq{\build{\begin{rcases} \nullvalkey &\when \vkX_\vk¬ed \in \offenders' \\ \vkX &\otherwise \end{rcases}}{\vkX \orderedin \mathbf{k}}}`,
    summary: 'Replace the keys of known offenders by the null key.',
    group: G.keys,
    source: s('6.3 Key Rotation'),
  },
  ...(
    [
      ['state.gamma.pending.next', String.raw`\pendingset'`, "pendingValidators'", String.raw`\R{fn.Phi}(\R{state.iota})`, String.raw`\F{state.gamma.pending}{\R{state.gamma}}`, 'The next epoch\'s keys: on an epoch change, the staged keys with offenders nulled.', 'intermediate', 'state.gamma.next'],
      ['state.kappa.next', String.raw`\activeset'`, "activeValidators'", String.raw`\F{state.gamma.pending}{\R{state.gamma}}`, String.raw`\R{state.kappa}`, 'On an epoch change, the pending keys become active.', 'function', undefined],
      ['state.lambda.next', String.raw`\previousset'`, "previousValidators'", String.raw`\R{state.kappa}`, String.raw`\R{state.lambda}`, 'On an epoch change, the active keys become the previous ones.', 'function', undefined],
      ['state.gamma.root.next', String.raw`\epochroot'`, "epochRoot'", String.raw`\R{fn.ringRoot}(\mathbf{b})`, String.raw`\F{state.gamma.root}{\R{state.gamma}}`, 'On an epoch change, the ring root of the new pending keys.', 'intermediate', 'state.gamma.next'],
    ] as const
  ).map(
    ([id, sym, name, changed, same, summary, kind, scope]): Def => ({
      id,
      kind,
      scope,
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      body: lines(
        cases(String.raw`\R{${id}}`, [[changed, String.raw`\text{if } ${epochChange}`], [same, String.raw`\text{otherwise}`]]),
        ...(id === 'state.gamma.root.next'
          ? [String.raw`\text{where } \mathbf{b} = \sq{\build{\F{validatorKey.bandersnatch}{k}}{k \orderedin \R{state.gamma.pending.next}}}`]
          : []),
      ),
      paper: String.raw`\begin{aligned}\tup{\pendingset', \activeset', \previousset', \epochroot'} &\equiv \begin{cases}
    (\Phi(\stagingset), \pendingset, \activeset, z) &\when e' > e \\ \tup{\pendingset, \activeset, \previousset, \epochroot} &\otherwise
  \end{cases} \\
  \where z &= \getringroot{\sq{\build{k_\vk¬bs}{k \orderedin \pendingset'}}}\end{aligned}`,
      paperNote: 'The paper defines the four values in one equation; here each has its own definition, with the same cases.',
      summary,
      group: G.keys,
      source: s('6.3 Key Rotation'),
    }),
  ),

  // ───────────────────────── §6.4 Sealing and entropy
  ...(
    [
      ['const.XE', String.raw`\Xentropy`, 'ENTROPY', String.raw`\token{\$jam\_entropy}`, 'Xentropy', 'The signing context of the entropy VRF signature.'],
      ['const.XF', String.raw`\Xfallback`, 'FALLBACK\\_SEAL', String.raw`\token{\$jam\_fallback\_seal}`, 'Xfallback', 'The signing context of a seal in fallback mode.'],
      ['const.XT', String.raw`\Xticket`, 'TICKET\\_SEAL', String.raw`\token{\$jam\_ticket\_seal}`, 'Xticket', 'The signing context of a seal with a ticket, and of ticket proofs.'],
    ] as const
  ).map(
    ([id, sym, name, value, macro, summary]): Def => ({
      id,
      kind: 'constant',
      sym,
      name: String.raw`\mathrm{X\_${name}}`,
      nameSource: 'macro+edited',
      macro,
      type: String.raw`\R{set.B}`,
      body: String.raw`\R{${id}} \equiv ${value}`,
      paper: String.raw`${sym} = ${value}`,
      summary,
      notes: ['The ASCII octets of the string shown.'],
      group: G.seal,
      source: s('6.4 Sealing and Entropy Accumulation'),
    }),
  ),
  {
    id: 'pred.sealValid',
    kind: 'predicate',
    sym: String.raw`V_S`,
    name: String.raw`\mathit{sealValid}`,
    nameSource: 'ours',
    type: String.raw`\R{header} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{pred.sealValid}(\H) \equiv`,
      String.raw`\quad \text{if } \R{state.gamma.sealer.next} \in \sequence{\R{set.ticket}}:`,
      String.raw`\qquad \F{set.ticket.id}{\R{pred.sealValid.i}} = \R{fn.vrfOutput}(\F{header.seal}{\H})`,
      String.raw`\qquad \wedge\ \F{header.seal}{\H} \in \R{set.bsSignature}_{\R{fn.authorKey}(\H)}^{\R{fn.encodeUnsignedHeader}(\H)}\big\langle c \big\rangle`,
      String.raw`\qquad\quad \text{where } c = \R{const.XT} \concat \R{state.eta}'_3`,
      String.raw`\qquad\qquad\qquad \R{op.append} \F{set.ticket.entryIndex}{\R{pred.sealValid.i}}`,
      String.raw`\quad \text{if } \R{state.gamma.sealer.next} \in \sequence{\R{set.bsKey}}:`,
      String.raw`\qquad \R{pred.sealValid.i} = \R{fn.authorKey}(\H)`,
      String.raw`\qquad \wedge\ \F{header.seal}{\H} \in \R{set.bsSignature}_{\R{fn.authorKey}(\H)}^{\R{fn.encodeUnsignedHeader}(\H)}\big\langle c \big\rangle`,
      String.raw`\qquad\quad \text{where } c = \R{const.XF} \concat \R{state.eta}'_3`,
    ),
    paper: String.raw`\begin{aligned}
  &\using i = \cyclic{\sealtickets'[\H_\¬timeslot]}\colon \\
  &\sealtickets' \in \sequence{\safroleticket} \implies i_\st¬id = \banderout{\H_\¬sealsig},\ \H_\¬sealsig \in \bssignature{\H_\¬authorbskey}{\Xticket \concat \entropy'_3 \append i_\st¬entryindex}{\encodeunsignedheader{\H}},\ \isticketed = 1 \\
  &\sealtickets' \in \sequence{\bskey} \implies i = \H_\¬authorbskey,\ \H_\¬sealsig \in \bssignature{\H_\¬authorbskey}{\Xfallback \concat \entropy'_3}{\encodeunsignedheader{\H}},\ \isticketed = 0
\end{aligned}`,
    steps: ['pred.sealValid.i'],
    summary: 'The seal is valid: made by the author for this slot\'s sealer, over the unsigned header, with this slot\'s ticket or (fallback) the slot\'s key.',
    notes: [
      'In ticket mode the seal\'s VRF output must equal the ticket identifier, which ties the anonymous ticket to this author.',
      'Both cases use $\\eta\'_3$, the entropy of three epochs back after this block\'s rotation.',
      'The signature sets here are written $\\overset{\\backsim}{\\mathbb{V}}_k^m\\langle x\\rangle$: key $k$, message $m$, context $x$.',
    ],
    remarks: [
      'The paper also sets $\\mathbf{T}$ in these implications, as if it were a condition; it is a definition, given separately as $\\R{fn.isTicketed}$.',
      'Name ours: the paper states the conditions as implications without a name; $V_S$ is our symbol.',
    ],
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },
  {
    id: 'pred.sealValid.i',
    kind: 'local',
    scope: 'pred.sealValid',
    sym: 'i',
    name: String.raw`\mathit{slotSealer}`,
    nameSource: 'ours',
    body: String.raw`\R{pred.sealValid.i} \equiv \cyclic{\R{state.gamma.sealer.next}[\F{header.timeslot}{\H}]}`,
    summary: 'The slot-sealer entry for this block\'s slot.',
    notes: ['Equal to $\\gamma_S\'[m\']$, since $\\gamma_S\'$ has $\\mathsf{E}$ entries (Q-SAF-7).'],
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },
  {
    id: 'fn.isTicketed',
    kind: 'function',
    sym: String.raw`\isticketed`,
    name: String.raw`\mathit{isTicketed}`,
    nameSource: 'ours',
    macro: 'isticketed',
    type: String.raw`\R{set.N}_2`,
    body: String.raw`\R{fn.isTicketed} \equiv \begin{cases} 1 & \text{if } \R{state.gamma.sealer.next} \in \sequence{\R{set.ticket}} \\ 0 & \text{otherwise} \end{cases}`,
    summary: 'Whether the block was sealed with a ticket (1) or in fallback mode (0). Used to prefer ticketed blocks when choosing the best chain.',
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },
  {
    id: 'pred.vrfValid',
    kind: 'predicate',
    sym: String.raw`V_V`,
    name: String.raw`\mathit{entropySourceValid}`,
    nameSource: 'ours',
    type: String.raw`\R{header} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{pred.vrfValid}(\H) \equiv`,
      String.raw`\quad \F{header.vrfSignature}{\H} \in \R{set.bsSignature}_{\R{fn.authorKey}(\H)}^{\sq{}}\big\langle c \big\rangle`,
      String.raw`\quad \text{where } c = \R{const.XE} \concat \R{fn.vrfOutput}(\F{header.seal}{\H})`,
    ),
    paper: String.raw`\H_\¬vrfsig \in \bssignature{\H_\¬authorbskey}{\Xentropy \concat \banderout{\H_\¬sealsig}}{\sq{}}`,
    summary: 'The entropy source is a VRF signature by the author, on an empty message, with the seal\'s VRF output as context.',
    notes: ['Its context is fixed by the seal, so the author cannot bias the entropy it contributes.'],
    remarks: ['Name ours: $V_V$ is our symbol.'],
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },
  {
    id: 'state.eta',
    kind: 'state',
    sym: String.raw`\entropy`,
    name: String.raw`\mathit{entropy}`,
    nameSource: 'macro',
    macro: 'entropy',
    type: String.raw`\sequence[4]{\R{set.H}}`,
    paper: String.raw`\entropy \in \sequence[4]{\hash}`,
    summary: 'The entropy accumulator $\\eta_0$, and its values at the end of the three most recent epochs, $\\eta_1$ (newest) to $\\eta_3$.',
    notes: ['$\\eta_2$ seeds ticket proofs and the fallback sealers; $\\eta_3$ is used when checking seals.'],
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },
  {
    id: 'state.eta.next',
    kind: 'function',
    sym: String.raw`\entropy'`,
    name: String.raw`\mathit{entropy}'`,
    nameSource: 'macro+edited',
    macro: 'entropy',
    type: String.raw`\sequence[4]{\R{set.H}}`,
    body: lines(
      String.raw`\R{state.eta}'_0 \equiv \R{fn.blake2b}(\R{state.eta}_0 \concat \R{fn.vrfOutput}(\F{header.vrfSignature}{\H}))`,
      cases(String.raw`\tup{\R{state.eta}'_1, \R{state.eta}'_2, \R{state.eta}'_3}`, [
        [String.raw`\tup{\R{state.eta}_0, \R{state.eta}_1, \R{state.eta}_2}`, String.raw`\text{if } ${epochChange}`],
        [String.raw`\tup{\R{state.eta}_1, \R{state.eta}_2, \R{state.eta}_3}`, String.raw`\text{otherwise}`],
      ]),
    ),
    paper: String.raw`\entropyaccumulator' \equiv \blake{\entropyaccumulator \concat \banderout{\H_\¬vrfsig}} \,,\quad \tup{\entropy'_1, \entropy'_2, \entropy'_3} \equiv \begin{cases}
    \tup{\entropy_0, \entropy_1, \entropy_2} &\when e' > e \\
    \tup{\entropy_1, \entropy_2, \entropy_3} &\otherwise
  \end{cases}`,
    summary: 'Mix this block\'s VRF output into the accumulator; on an epoch change, shift the accumulator into the history.',
    group: G.seal,
    source: s('6.4 Sealing and Entropy Accumulation'),
  },

  // ───────────────────────── §6.5 The slot-sealer sequence
  {
    id: 'state.gamma.next',
    kind: 'function',
    sym: String.raw`\safrole'`,
    name: String.raw`\mathit{safrole}'`,
    nameSource: 'macro+edited',
    macro: 'safrole',
    body: lines(block(String.raw`\R{state.gamma}' \equiv `, [String.raw`\R{state.gamma.pending.next}`, String.raw`\R{state.gamma.root.next}`, String.raw`\R{state.gamma.sealer.next}`, String.raw`\R{state.gamma.accumulator.next}`], '(', ')')),
    steps: ['state.gamma.pending.next', 'state.gamma.root.next', 'state.gamma.sealer.next', 'state.gamma.accumulator.next'],
    paper: String.raw`\safrole \equiv \tuple{\pendingset,\, \epochroot,\, \sealtickets,\, \ticketaccumulator}`,
    paperNote: 'The paper defines each component of $\\gamma\'$ separately; this collects them.',
    summary: 'The posterior Safrole state, component by component.',
    group: G.state,
    source: s('6.2 Safrole Basic State'),
  },
  {
    id: 'state.gamma.sealer.next',
    kind: 'intermediate',
    scope: 'state.gamma.next',
    sym: String.raw`\sealtickets'`,
    name: String.raw`\mathit{slotSealers}'`,
    nameSource: 'ours',
    body: lines(
      cases(String.raw`\R{state.gamma.sealer.next}`, [
        [String.raw`\R{fn.outsideIn}(\F{state.gamma.accumulator}{\R{state.gamma}})`, String.raw`\text{if } c`],
        [String.raw`\F{state.gamma.sealer}{\R{state.gamma}}`, String.raw`\text{if } \R{derived.epochNext} = \R{derived.epoch}`],
        [String.raw`\R{fn.fallbackKeys}(\R{state.eta}'_2, \R{state.kappa}')`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } c \iff \R{derived.epochNext} = \R{derived.epoch} + 1`,
      String.raw`\qquad \wedge\ \R{derived.phase} \ge \R{const.Y}`,
      String.raw`\qquad \wedge\ |\F{state.gamma.accumulator}{\R{state.gamma}}| = \R{const.E}`,
    ),
    paper: String.raw`\sealtickets' \equiv \begin{cases}
    Z(\ticketaccumulator) &\when e' = e + 1 \wedge m \geq \Cepochtailstart \wedge \len{\ticketaccumulator} = \Cepochlen\\
    \sealtickets &\when e' = e \\
    F(\entropy'_2, \activeset') &\otherwise
  \end{cases}`,
    summary: 'Within an epoch, unchanged. At the start of the next epoch, the collected tickets if submission closed normally and the accumulator is full; otherwise (also after a skipped epoch) fallback keys.',
    group: G.state,
    source: s('6.5 The Slot-Sealer Sequence'),
  },
  {
    id: 'fn.outsideIn',
    kind: 'function',
    sym: 'Z',
    name: String.raw`\mathit{outsideIn}`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{const.E}]{\R{set.ticket}} \to \sequence[\R{const.E}]{\R{set.ticket}}`,
    body: lines(
      String.raw`\R{fn.outsideIn}(\mathbf{s})_{2i} \equiv \mathbf{s}_i`,
      String.raw`\R{fn.outsideIn}(\mathbf{s})_{2i+1} \equiv \mathbf{s}_{|\mathbf{s}| - 1 - i} \qquad (2i + 1 < |\mathbf{s}|)`,
    ),
    paper: String.raw`Z\colon \sequence[\Cepochlen]{\safroleticket} \to \sequence[\Cepochlen]{\safroleticket},\ \mathbf{s} \mapsto \sq{\mathbf{s}_0, \mathbf{s}_{\len{\mathbf{s}} - 1}, \mathbf{s}_1, \mathbf{s}_{\len{\mathbf{s}} - 2}, \dots}`,
    summary: 'Order a sequence outside-in: first, last, second, second-to-last, …',
    remarks: [
      'The paper gives $Z$ by its first four elements; the body is the closed form those elements imply ($\\mathsf{E}$ is even).',
      'Name ours: the paper calls it $Z$.',
    ],
    group: G.state,
    source: s('6.5 The Slot-Sealer Sequence'),
  },
  {
    id: 'fn.fallbackKeys',
    kind: 'function',
    sym: 'F',
    name: String.raw`\mathit{fallbackSealers}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{set.H}, \sequence{\R{validatorKey}}} \to \sequence[\R{const.E}]{\R{set.bsKey}}`,
    body: lines(
      String.raw`\R{fn.fallbackKeys}(r, \mathbf{k}) \equiv \big[\, \F{validatorKey.bandersnatch}{\cyclic{\mathbf{k}[j_i]}} \;\big\vert\; i \orderedin \R{set.N}_{\R{const.E}} \,\big]`,
      String.raw`\quad \text{where } j_i = \R{fn.decode}_4\big(\R{fn.blake2b}(r \concat \R{fn.encodeFixed}_4(i))_{\dots 4}\big)`,
    ),
    paper: String.raw`F\colon \tuple{\hash,\,\sequence{\valkey}} \to \sequence[\Cepochlen]{\bskey},\ \tup{r,\, \mathbf{k}} \mapsto \sq{\build{\cyclic{\mathbf{k}\sub{\decode[4]{\blake{r \concat \encode[4]{i}}_{\dots 4}}}}_\vk¬bs}{i \in \epochindex}}`,
    summary: 'Fallback slot sealers: for each slot, a validator chosen pseudo-randomly from the entropy $r$.',
    notes: ['Bound: $i < \\mathsf{E} = 600$, so $\\mathcal{E}_4(i)$ is defined.'],
    remarks: [
      'Corrected: [Q-SAF-5] The paper builds the sequence with $i \\in \\N_{\\mathsf{E}}$, the unordered form, where the order is what matters; §3.7.1 requires $\\orderedin$ for that.',
      'Name ours: the paper calls it $F$, a name also used in §8 for an unrelated function.',
    ],
    group: G.state,
    source: s('6.5 The Slot-Sealer Sequence'),
  },

  // ───────────────────────── §6.7 The extrinsic and tickets
  {
    id: 'const.K',
    kind: 'constant',
    sym: String.raw`\Cmaxblocktickets`,
    name: String.raw`\mathrm{MAX\_TICKETS\_PER\_BLOCK}`,
    nameSource: 'ours',
    macro: 'Cmaxblocktickets',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.K} \equiv 16`,
    paper: String.raw`\Cmaxblocktickets = 16`,
    summary: 'The maximum number of tickets in one block.',
    group: G.tickets,
    source: idx,
  },
  {
    id: 'ticketProof',
    kind: 'record',
    sym: String.raw`\mathbf{TicketProof}`,
    name: String.raw`\mathbf{TicketProof}`,
    nameSource: 'ours',
    glyph: 'i',
    fields: ['ticketProof.entryIndex', 'ticketProof.proof'],
    paper: String.raw`\tuple{\isa{\xt¬entryindex}{\Nmax{n}},\, \isa{\xt¬proof}{\bsringproof{\epochroot'}{\Xticket \concat \entropy'_2 \append \xt¬entryindex}{\sq{}}}}`,
    summary: 'One submitted ticket: an entry index and a ring proof that some validator of the next epoch made it.',
    remarks: ['Name ours: the paper writes the tuple type inline.'],
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'ticketProof.entryIndex',
    kind: 'field',
    of: 'ticketProof',
    sub: 'e',
    sym: 'i_e',
    name: String.raw`\mathsf{entryIndex}`,
    nameSource: 'ours',
    macro: 'xt¬entryindex',
    type: String.raw`\R{set.N}_{\R{xt.tickets.n}}`,
    summary: 'Which of the validator\'s allowed entries this is.',
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'ticketProof.proof',
    kind: 'field',
    of: 'ticketProof',
    sub: 'p',
    sym: 'i_p',
    name: String.raw`\mathsf{proof}`,
    nameSource: 'ours',
    macro: 'xt¬proof',
    type: String.raw`\R{set.ringProof}_{\R{state.gamma.root.next}}^{\sq{}}\big\langle \R{const.XT} \concat \R{state.eta}'_2 \R{op.append} i_e \big\rangle`,
    summary: 'A ring proof against the next epoch\'s ring root, with $\\eta\'_2$ and the entry index as context. Its VRF output is the ticket identifier.',
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'xt.tickets',
    kind: 'parameter',
    sym: String.raw`\xttickets`,
    name: String.raw`\mathit{ticketsExtrinsic}`,
    nameSource: 'ours',
    macro: 'xttickets',
    type: String.raw`\sequence{\R{ticketProof}}`,
    paper: String.raw`\xttickets \in \sequence{\tuple{\isa{\xt¬entryindex}{\Nmax{n}},\, \isa{\xt¬proof}{\bsringproof{\epochroot'}{\Xticket \concat \entropy'_2 \append \xt¬entryindex}{\sq{}}}}} \where n = \ceil{\frac{2\Cepochlen}{\len{\pendingset'}}}`,
    summary: 'The tickets submitted in this block.',
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'xt.tickets.n',
    kind: 'local',
    scope: 'xt.tickets',
    sym: 'n',
    name: String.raw`\mathit{entriesPerValidator}`,
    nameSource: 'ours',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{xt.tickets.n} \equiv \left\lceil 2\R{const.E} \div |\R{state.gamma.pending.next}| \right\rceil`,
    summary: 'How many tickets each validator may enter: enough that the validators together can fill the accumulator twice over.',
    remarks: ['$n$ and the new tickets $\\mathbf{n}$ differ only in weight; here they have separate names.'],
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'pred.ticketLimit',
    kind: 'predicate',
    sym: String.raw`V_K`,
    name: String.raw`\mathit{ticketCountValid}`,
    nameSource: 'ours',
    body: lines(
      String.raw`\text{if } \R{derived.phaseNext} < \R{const.Y}:`,
      String.raw`\quad |\R{xt.tickets}| \le \R{const.K}`,
      String.raw`\text{otherwise:}`,
      String.raw`\quad |\R{xt.tickets}| = 0`,
    ),
    paper: String.raw`\len{\xttickets} \le \begin{cases} \Cmaxblocktickets &\when m' < \Cepochtailstart \\ 0 &\otherwise \end{cases}`,
    summary: 'At most $\\mathsf{K}$ tickets per block, and none once submission has closed for the epoch.',
    remarks: ['Name ours: $V_K$ is our symbol.'],
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'derived.newTickets',
    kind: 'intermediate',
    sym: String.raw`\mathbf{n}`,
    name: String.raw`\mathit{newTickets}`,
    nameSource: 'ours',
    type: String.raw`\sequence{\R{set.ticket}}`,
    body: String.raw`\R{derived.newTickets} \equiv \sq{\build{\tup{\R{fn.vrfOutput}(\F{ticketProof.proof}{i}),\ \F{ticketProof.entryIndex}{i}}}{i \orderedin \R{xt.tickets}}}`,
    paper: String.raw`\mathbf{n} \equiv \sq{\build{\tup{\is{\st¬id}{\banderout{i_\xt¬proof}},\, \is{\st¬entryindex}{i_\st¬entryindex}}}{i \orderedin \xttickets}}`,
    summary: 'The submitted tickets, with their identifiers.',
    remarks: [
      'The paper writes the entry index as $i_{\\st¬entryindex}$, the ticket\'s field name, where the proof\'s field $i_{\\xt¬entryindex}$ is meant; both are written $e$, so the formula reads the same.',
    ],
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'pred.ticketsValid',
    kind: 'predicate',
    sym: String.raw`V_A`,
    name: String.raw`\mathit{ticketsValid}`,
    nameSource: 'ours',
    body: lines(
      String.raw`\R{derived.newTickets} = \sqorderuniqby{x_y}{x \in \R{derived.newTickets}}`,
      String.raw`\wedge\ \set{\build{\F{set.ticket.id}{x}}{x \in \R{derived.newTickets}}}`,
      String.raw`\quad \R{rel.disjoint} \set{\build{\F{set.ticket.id}{x}}{x \in \F{state.gamma.accumulator}{\R{state.gamma}}}}`,
      String.raw`\wedge\ \R{derived.newTickets} \subseteq \R{state.gamma.accumulator.next}`,
    ),
    paper: String.raw`\mathbf{n} = \sqorderuniqby{x_\st¬id}{x \in \mathbf{n}} \,,\quad \set{ \build{ x_\st¬id }{ x \in \mathbf{n} }} \disjoint \set{ \build { x_\st¬id }{ x \in \ticketaccumulator }} \,,\quad \mathbf{n} \subseteq \ticketaccumulator'`,
    summary: 'Submitted tickets are sorted by identifier without duplicates, are new, and all make it into the accumulator (no useless tickets).',
    remarks: ['Name ours: the paper states three separate conditions; $V_A$ is our symbol.'],
    group: G.tickets,
    source: s('6.7 The Extrinsic and Tickets'),
  },
  {
    id: 'state.gamma.accumulator.next',
    kind: 'intermediate',
    scope: 'state.gamma.next',
    sym: String.raw`\ticketaccumulator'`,
    name: String.raw`\mathit{ticketAccumulator}'`,
    nameSource: 'ours',
    body: lines(
      String.raw`\R{state.gamma.accumulator.next} \equiv \overrightarrow{\sqorderby{x_y}{x \in \R{derived.newTickets} \concat \mathbf{a}}}^{\R{const.E}}`,
      String.raw`\quad \text{where } \mathbf{a} = \sq{} \text{ if } ${epochChange} \text{, else } \F{state.gamma.accumulator}{\R{state.gamma}}`,
    ),
    paper: String.raw`\ticketaccumulator' \equiv {\overrightarrow{\sqorderby{x_\st¬id}{x \in \mathbf{n} \cup \begin{cases} \none\ &\when e' > e \\ \ticketaccumulator\ &\otherwise \end{cases}}~}}^\Cepochlen`,
    summary: 'Merge the new tickets into the accumulator (emptied at an epoch change) and keep the $\\mathsf{E}$ with the lowest identifiers.',
    notes: ['With no new tickets and no epoch change, the accumulator is unchanged.'],
    remarks: ['The paper writes $\\cup$ and $\\none$ for sequences: the union of the two sequences\' elements, and the empty sequence (Conventions). Here: $\\concat$ and $\\sq{}$, which give the same result after sorting.'],
    group: G.state,
    source: s('6.7 The Extrinsic and Tickets'),
  },
]
