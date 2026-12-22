import type { Def } from '../model/types'
import { cases, lines } from './layout'

/** §9 Service Accounts (accounts.tex). */
const file = 'text/accounts.tex'
const s = (section: string) => ({ section, file })
const idx = { section: 'Index of Notation', file: 'text/definitions.tex' }

const G = { accounts: 'Service accounts', lookups: 'Preimage lookups', footprint: 'Footprint and deposits', privileges: 'Privileges and supervisors' }
export const accountsGroups = Object.values(G)

const a = String.raw`\mathbf{a}`

/** The account fields in the paper's order (eq. serviceaccount). */
const accountFields: [name: string, sub: string, macro: string, type: string, summary: string][] = [
  ['storage', String.raw`\mathbf{s}`, 'storage', String.raw`\dictionary{\R{set.B}}{\R{set.B}}`, 'Key-value storage, written by the service during accumulation.'],
  ['preimages', String.raw`\mathbf{p}`, 'preimages', String.raw`\dictionary{\R{set.H}}{\R{set.B}}`, 'Preimage lookup: data by its hash, supplied through the preimages extrinsic.'],
  ['requests', String.raw`\mathbf{l}`, 'requests', String.raw`\dictionary{\tuple{\R{set.H}, \R{set.preimageLen}}}{\sequence[:3]{\R{set.T}}}`, 'For each requested preimage (hash and length), its availability history: up to three timeslots.'],
  ['gratis', 'f', 'gratis', String.raw`\R{set.balance}`, 'Gratis storage offset: an amount deducted from the threshold balance.'],
  ['codeHash', 'c', 'codehash', String.raw`\R{set.H}`, 'The hash of the service code.'],
  ['balance', 'b', 'balance', String.raw`\R{set.balance}`, 'The balance.'],
  ['supervisor', 'u', 'supervisor', String.raw`\R{set.serviceId}`, 'The designated supervisor, which may do any non-privileged mutating operation on the service. May be the service itself.'],
  ['supervisorCreated', 'd', 'supervisorcreated', String.raw`\R{set.T}`, 'The creation slot of the supervisor, to detect a supervisor that was removed and replaced by a new service with the same index.'],
  ['supervisorBalance', 'x', 'supervisorbalance', String.raw`\R{set.balance}`, 'The protected balance: counted with the balance for storage limits, but transferable only by the supervisor.'],
  ['minAccumulateGas', 'g', 'minaccgas', String.raw`\R{set.gas}`, 'The minimum gas to accumulate, per work-item.'],
  ['minTransferGas', 'm', 'minmemogas', String.raw`\R{set.gas}`, 'The minimum gas to accumulate, per deferred transfer.'],
  ['created', 'r', 'created', String.raw`\R{set.T}`, 'The timeslot of creation.'],
  ['lastAccumulated', 'a', 'lastacc', String.raw`\R{set.T}`, 'The timeslot of the most recent accumulation.'],
  ['parent', 'p', 'parent', String.raw`\R{set.serviceId}`, 'The service that created this one.'],
]

const field = (name: string, sub: string, macro: string, type: string, summary: string, group: string, section: string): Def => ({
  id: `serviceAccount.${name}`,
  kind: 'field',
  of: 'serviceAccount',
  sub,
  sym: `${a}_{${sub}}`,
  name: String.raw`\mathsf{${name}}`,
  nameSource: 'ours',
  macro: `sa¬${macro}`,
  type,
  summary,
  group,
  source: s(section),
})

export const accounts: Def[] = [
  // ───────────────────────── accounts
  {
    id: 'set.serviceId',
    kind: 'set',
    sym: String.raw`\serviceid`,
    name: String.raw`\mathit{ServiceId}`,
    nameSource: 'macro+edited',
    macro: 'serviceid',
    body: String.raw`\R{set.serviceId} \equiv \R{set.N}_{2^{32}}`,
    paper: String.raw`\serviceid \equiv \Nbits{32}`,
    summary: 'Service identifiers: naturals below $2^{32}$.',
    group: G.accounts,
    source: s('9 Service Accounts'),
  },
  {
    id: 'state.delta',
    kind: 'state',
    sym: String.raw`\accounts`,
    name: String.raw`\mathit{accounts}`,
    nameSource: 'macro',
    macro: 'accounts',
    type: String.raw`\dictionary{\R{set.serviceId}}{\R{serviceAccount}}`,
    paper: String.raw`\accounts \in \dictionary{\serviceid}{\serviceaccount}`,
    summary: 'The service accounts, by service identifier.',
    notes: ['The balance of service $s$ is $\\F{serviceAccount.balance}{\\R{state.delta}[s]}$; its storage item under key $\\mathbf{k}$ is $\\F{serviceAccount.storage}{\\R{state.delta}[s]}[\\mathbf{k}]$.'],
    group: G.accounts,
    source: s('9 Service Accounts'),
  },
  {
    id: 'serviceAccount',
    kind: 'record',
    sym: String.raw`\mathbf{a}`,
    typeSym: String.raw`\serviceaccount`,
    name: String.raw`\mathbf{ServiceAccount}`,
    nameSource: 'ours',
    macro: 'serviceaccount',
    glyph: 'a',
    fields: accountFields.map(([n]) => `serviceAccount.${n}`),
    derived: ['serviceAccount.code', 'serviceAccount.items', 'serviceAccount.octets', 'serviceAccount.minBalance'],
    paper: String.raw`\serviceaccount \equiv \tuple{\begin{aligned}
    \sa¬storage &\in \dictionary{\blob}{\blob}\,,\ \sa¬preimages \in \dictionary{\hash}{\blob}\,,\\
    \sa¬requests &\in \dictionary{\tuple{\hash,\preimagelen}}{\sequence[:3]{\timeslot}}\,,\ \sa¬gratis \in \balance\,,\ \sa¬codehash \in \hash\,,\\
    \sa¬balance &\in \balance\,,\ \sa¬supervisor \in \serviceid\,,\ \sa¬supervisorcreated \in \timeslot\,,\ \sa¬supervisorbalance \in \balance\,,\\
    \sa¬minaccgas &\in \gas\,,\ \sa¬minmemogas \in \gas\,,\ \sa¬created \in \timeslot\,,\ \sa¬lastacc \in \timeslot\,,\ \sa¬parent \in \serviceid
  \end{aligned}}`,
    summary: 'A service account: storage, preimages, code, balances, supervisor, gas limits and bookkeeping.',
    notes: [
      'The code has two entry points: 0, refine (in-core, stateless) and 1, accumulate (on-chain, stateful).',
      'Four further values are derived from these fields: the code $\\F{serviceAccount.code}{\\mathbf{a}}$, and the footprint $\\F{serviceAccount.items}{\\mathbf{a}}$, $\\F{serviceAccount.octets}{\\mathbf{a}}$ with the threshold balance $\\F{serviceAccount.minBalance}{\\mathbf{a}}$.',
    ],
    remarks: ['Several fields share a letter with each other ($\\mathbf{p}$ and $p$) or with fields of $\\R{privileges}$ ($m$, $r$, $a$); the readable names tell them apart.'],
    group: G.accounts,
    source: s('9 Service Accounts'),
  },
  ...accountFields.map(([n, sub, m, t, su]) => field(n, sub, m, t, su, G.accounts, '9 Service Accounts')),
  {
    ...field('code', String.raw`\mathbf{c}`, 'code', String.raw`\optional{\R{set.B}}`, 'The service code: the preimage of the code hash, if it is in the preimage lookup.', G.accounts, '9.1 Code and Gas'),
    body: String.raw`\F{serviceAccount.code}{${a}} \equiv \F{serviceAccount.preimages}{${a}}[\F{serviceAccount.codeHash}{${a}}]`,
    paper: String.raw`\forall \mathbf{a} \in \serviceaccount : \mathbf{a}_\sa¬code \equiv \mathbf{a}_\sa¬preimages[\mathbf{a}_\sa¬codehash]`,
    typeInferred: true,
    notes: ['A missing preimage gives $\\R{const.none}$ (dictionary lookup, §3.5). To be functional, the code must be in the standard program format (Appendix A).'],
  },

  // ───────────────────────── lookups
  {
    id: 'set.preimageLen',
    kind: 'set',
    sym: String.raw`\preimagelen`,
    name: String.raw`\mathit{PreimageLength}`,
    nameSource: 'ours',
    macro: 'preimagelen',
    body: String.raw`\R{set.preimageLen} \equiv \R{set.N}_{2^{32} - 2}`,
    paper: String.raw`\preimagelen \text{ [is] equivalent to } \Nmax{2^{32} - 2}`,
    summary: 'The lengths under which a preimage may be requested.',
    group: G.lookups,
    source: idx,
  },
  {
    id: 'const.D',
    kind: 'constant',
    sym: String.raw`\Cexpungeperiod`,
    name: String.raw`\mathrm{EXPUNGE\_PERIOD}`,
    nameSource: 'ours',
    macro: 'Cexpungeperiod',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.D} \equiv 19200`,
    paper: String.raw`\Cexpungeperiod = 19,200`,
    summary: 'The number of timeslots after which an unreferenced preimage may be forgotten.',
    group: G.lookups,
    source: idx,
  },
  {
    id: 'pred.preimageInvariant',
    kind: 'predicate',
    sym: String.raw`V_{\mathbf{p}}`,
    name: String.raw`\mathit{preimagesConsistent}`,
    nameSource: 'ours',
    type: String.raw`\R{serviceAccount} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{pred.preimageInvariant}(${a}) \iff \forall (h \mapsto \mathbf{d}) \in \F{serviceAccount.preimages}{${a}} :`,
      String.raw`\quad h = \R{fn.blake2b}(\mathbf{d}) \wedge \tup{h, |\mathbf{d}|} \in \R{fn.keys}(\F{serviceAccount.requests}{${a}})`,
    ),
    paper: String.raw`\forall \mathbf{a} \in \serviceaccount, \kv{h}{\mathbf{d}} \in \mathbf{a}_\sa¬preimages \Rightarrow h = \blake{\mathbf{d}}\wedge \tup{h , \len{\mathbf{d}}} \in \keys{\mathbf{a}_\sa¬requests}`,
    summary: 'Every stored preimage matches its hash and has a request entry for its hash and length.',

    notes: ['An invariant: it holds of every account in every state, and the transitions are designed to keep it.', 'Blob argument: $\\mathbf{d}$ is a value of $\\F{serviceAccount.preimages}{\\mathbf{a}}$, a blob.'],
    remarks: ['Name ours: the paper states the invariant without a name.'],
    group: G.lookups,
    source: s('9.2.1 Invariants'),
  },
  {
    id: 'fn.histLookup',
    kind: 'function',
    sym: String.raw`\histlookup`,
    name: String.raw`\mathit{historicalLookup}`,
    nameSource: 'ours',
    macro: 'histlookup',
    type: String.raw`\tuple{\R{serviceAccount}, \R{set.T}, \R{set.H}} \to \optional{\R{set.B}}`,
    body: lines(
      cases(String.raw`\R{fn.histLookup}(${a}, t, h)`, [
        [String.raw`\F{serviceAccount.preimages}{${a}}[h]`, String.raw`\text{if } h \in \R{fn.keys}(\F{serviceAccount.preimages}{${a}}) \wedge \R{fn.histLookup.I}(\mathbf{l}, t)`],
        [String.raw`\R{const.none}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } \mathbf{l} = \F{serviceAccount.requests}{${a}}\big[h, |\F{serviceAccount.preimages}{${a}}[h]|\big]`,
    ),
    steps: ['fn.histLookup.I'],
    paper: String.raw`\begin{aligned}
    &\histlookup(\mathbf{a}, t, h) \equiv \begin{cases}
      \mathbf{a}_\sa¬preimages\subb{h} &\when h \in \keys{\mathbf{a}_\sa¬preimages} \wedge I(\mathbf{a}_\sa¬requests\subb{h, \len{\mathbf{a}_\sa¬preimages\subb{h}}}, t) \\
      \none &\otherwise
    \end{cases}\\
    &\where I(\mathbf{l}, t) = \begin{cases}
      \bot &\when \sq{} = \mathbf{l} \\
      x \le t &\when \sq{x} = \mathbf{l} \\
      x \le t < y &\when \sq{x, y} = \mathbf{l} \\
      x \le t < y \vee z \le t &\when \sq{x, y, z} = \mathbf{l}
    \end{cases}
  \end{aligned}`,
    paperNote: 'Eq. (historicallookup), accounts.tex:116. The paper first specifies $\\Lambda$ (accounts.tex:84) with a narrower domain; see the notes.',
    summary: 'The preimage of $h$ as it was available to the account at timeslot $t$, or $\\R{const.none}$: lets in-core code look up data deterministically against a recent, possibly unfinalized view.',
    notes: [
      'Specification (accounts.tex:84): it is used only with $t$ in the last $\\R{const.D}$ timeslots, $t \\in \\N_{(\\F{header.timeslot}{\\H} - \\mathsf{D}) \\dots \\F{header.timeslot}{\\H}}$, and it gives either the preimage or $\\R{const.none}$. Within that window a recently finalized view of the chain is enough to compute it.',
    ],
    group: G.lookups,
    source: s('9.2.2 Semantics'),
  },
  {
    id: 'fn.histLookup.I',
    kind: 'local',
    scope: 'fn.histLookup',
    sym: 'I',
    name: String.raw`\mathit{availableAt}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence[:3]{\R{set.T}}, \R{set.T}} \to \{\top, \bot\}`,
    body: lines(
      String.raw`\R{fn.histLookup.I}(\sq{}, t) \equiv \bot`,
      String.raw`\R{fn.histLookup.I}(\sq{x}, t) \equiv x \le t`,
      String.raw`\R{fn.histLookup.I}(\sq{x, y}, t) \equiv x \le t < y`,
      String.raw`\R{fn.histLookup.I}(\sq{x, y, z}, t) \equiv x \le t < y \vee z \le t`,
    ),
    summary: 'Whether an availability history says "available" at $t$.',
    notes: [
      'A history of length 0: requested, not yet supplied. 1: available since $x$. 2: available from $x$ until $y$. 3: available from $x$ until $y$, and again since $z$.',
    ],
    group: G.lookups,
    source: s('9.2.2 Semantics'),
  },

  // ───────────────────────── footprint
  ...(
    [
      ['const.BS', String.raw`\Cbasedeposit`, 'BASE\\_DEPOSIT', 'Cbasedeposit', '100', 'The minimum balance every service needs.'],
      ['const.BI', String.raw`\Citemdeposit`, 'ITEM\\_DEPOSIT', 'Citemdeposit', '10', 'The additional minimum balance per storage item.'],
      ['const.BL', String.raw`\Cbytedeposit`, 'BYTE\\_DEPOSIT', 'Cbytedeposit', '1', 'The additional minimum balance per storage octet.'],
    ] as const
  ).map(
    ([id, sym, name, macro, v, summary]): Def => ({
      id,
      kind: 'constant',
      sym,
      name: String.raw`\mathrm{${name}}`,
      nameSource: 'ours',
      macro,
      type: String.raw`\R{set.balance}`,
      body: String.raw`\R{${id}} \equiv ${v}`,
      paper: String.raw`${sym} = ${v}`,
      summary,
      remarks:
        id === 'const.BS'
          ? ['Corrected: [Q-NOT-22] §4.6 (overview.tex:114) says the values of the three deposit constants are left to be determined; the Index of Notation fixes them.']
          : undefined,
      group: G.footprint,
      source: idx,
    }),
  ),
  {
    ...field('items', 'i', 'items', String.raw`\R{set.N}`, 'The number of storage items: each request counts twice (request and preimage), each storage entry once.', G.footprint, '9.3 Account Footprint and Threshold Balance'),
    body: String.raw`\F{serviceAccount.items}{${a}} \equiv 2 \cdot |\F{serviceAccount.requests}{${a}}| + |\F{serviceAccount.storage}{${a}}|`,
    paper: String.raw`\mathbf{a}_\sa¬items \equiv 2\cdot\len{\,\mathbf{a}_\sa¬requests\,} + \len{\,\mathbf{a}_\sa¬storage\,}`,
    notes: ['Changes with storage; it is also stored explicitly in the Merklized state (Appendix D).'],
  },
  {
    ...field('octets', 'o', 'octets', String.raw`\R{set.N}`, 'The number of storage octets, with a fixed overhead per item.', G.footprint, '9.3 Account Footprint and Threshold Balance'),
    body: lines(
      String.raw`\F{serviceAccount.octets}{${a}} \equiv \sum_{\tup{h, z} \in \R{fn.keys}(\F{serviceAccount.requests}{${a}})} (81 + z)`,
      String.raw`\qquad + \sum_{\tup{x, y} \in \F{serviceAccount.storage}{${a}}} (34 + |y| + |x|)`,
    ),
    paper: String.raw`\mathbf{a}_\sa¬octets \equiv \sum\limits_{\,\tup{h, z} \in \keys{\mathbf{a}_\sa¬requests}\,} 81 + z + \sum\limits_{\tup{x, y} \in \mathbf{a}_\sa¬storage} 34 + \len{y} + \len{x}`,
    notes: ['Changes with storage; it is also stored explicitly in the Merklized state (Appendix D).'],
    remarks: ['The paper writes the summands without parentheses ($\\sum 81 + z$); the sums range over the whole summand, as the layout shows.'],
  },
  {
    ...field('minBalance', 't', 'minbalance', String.raw`\R{set.balance}`, 'The threshold balance: the minimum balance the account needs for its storage footprint.', G.footprint, '9.3 Account Footprint and Threshold Balance'),
    body: lines(
      String.raw`\F{serviceAccount.minBalance}{${a}} \equiv \max\big(0,\ \R{const.BS}`,
      String.raw`\qquad + \R{const.BI} \cdot \F{serviceAccount.items}{${a}}`,
      String.raw`\qquad + \R{const.BL} \cdot \F{serviceAccount.octets}{${a}}`,
      String.raw`\qquad - \F{serviceAccount.gratis}{${a}}\big)`,
    ),
    paper: String.raw`\mathbf{a}_\sa¬minbalance \equiv \max(0, \Cbasedeposit + \Citemdeposit \cdot \mathbf{a}_\sa¬items + \Cbytedeposit \cdot \mathbf{a}_\sa¬octets - \mathbf{a}_\sa¬gratis)`,
    notes: ['Checked against the balance plus the supervisor balance only in the host calls that grow storage or move balance (Appendix B).'],
  },

  // ───────────────────────── privileges and supervisors
  {
    id: 'privileges',
    kind: 'record',
    sym: String.raw`\chi`,
    typeSym: String.raw`\privilegestype`,
    name: String.raw`\mathbf{Privileges}`,
    nameSource: 'ours',
    macro: 'privilegestype',
    glyph: String.raw`\chi`,
    fields: ['privileges.manager', 'privileges.delegator', 'privileges.registrar', 'privileges.assigners', 'privileges.alwaysAccumulate'],
    paper: String.raw`\privilegestype \equiv \tuple{\isa{\pr¬manager}{\serviceid},\ \isa{\pr¬delegator}{\serviceid},\ \isa{\pr¬registrar}{\serviceid},\ \isa{\pr¬assigners}{\sequence[\Ccorecount]{\serviceid}},\ \isa{\pr¬alwaysaccers}{\dictionary{\serviceid}{\gas}}}`,
    summary: 'Which services hold privileges.',
    notes: ['The delegator, registrar and assigner privileges are owned: the holder may pass it on with the bless host call, but a change by the manager in the same block takes precedence (§12).'],
    group: G.privileges,
    source: s('9.4 Service Privileges'),
  },
  ...(
    [
      ['manager', 'm', 'manager', String.raw`\R{set.serviceId}`, 'The manager service: may change the privileges and grant storage deposit credits.'],
      ['delegator', 'v', 'delegator', String.raw`\R{set.serviceId}`, 'May set the staged validator keys $\\R{state.iota}$.'],
      ['registrar', 'r', 'registrar', String.raw`\R{set.serviceId}`, 'Alone may create services with indices in the protected range.'],
      ['assigners', String.raw`\mathbf{a}`, 'assigners', String.raw`\sequence[\R{const.C}]{\R{set.serviceId}}`, 'Per core, the service that may change its authorizer queue $\\R{state.authQueue}$.'],
      ['alwaysAccumulate', String.raw`\mathbf{z}`, 'alwaysaccers', String.raw`\dictionary{\R{set.serviceId}}{\R{set.gas}}`, 'Services that accumulate in every block, each with a basic amount of gas.'],
    ] as const
  ).map(
    ([n, sub, macro, type, summary]): Def => ({
      id: `privileges.${n}`,
      kind: 'field',
      of: 'privileges',
      sub,
      sym: String.raw`\chi_{${sub}}`,
      name: String.raw`\mathsf{${n}}`,
      nameSource: 'ours',
      macro: `pr¬${macro}`,
      type,
      summary,
      group: G.privileges,
      source: s('9.4 Service Privileges'),
    }),
  ),
  {
    id: 'state.chi',
    kind: 'state',
    sym: String.raw`\privileges`,
    name: String.raw`\mathit{privileges}`,
    nameSource: 'macro',
    macro: 'privileges',
    type: String.raw`\R{privileges}`,
    paper: String.raw`\privileges \in \privilegestype`,
    summary: 'The current holders of the privileges.',
    group: G.privileges,
    source: s('9.4 Service Privileges'),
  },
  {
    id: 'fn.effectiveSupervisor',
    kind: 'function',
    sym: String.raw`\mathbf{d}[s]_e`,
    ref: String.raw`\mathrm{sup}`,
    name: String.raw`\mathit{effectiveSupervisor}`,
    nameSource: 'ours',
    macro: 'effectivesupervisor',
    type: String.raw`\tuple{\dictionary{\R{set.serviceId}}{\R{serviceAccount}}, \R{set.serviceId}} \to \R{set.serviceId}`,
    body: lines(
      cases(String.raw`\R{fn.effectiveSupervisor}(\mathbf{d}, s)`, [
        ['u', String.raw`\text{if } u \in \R{fn.keys}(\mathbf{d}) \wedge \F{serviceAccount.created}{\mathbf{d}[u]} = c`],
        ['s', String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } u = \F{serviceAccount.supervisor}{\mathbf{d}[s]},\ c = \F{serviceAccount.supervisorCreated}{\mathbf{d}[s]}`,
    ),
    paper: String.raw`\begin{aligned}
    &\forall \mathbf{d} \in \dictionary{\serviceid}{\serviceaccount}, s \in \keys{\mathbf{d}} : \\
    &\quad \effectivesupervisor{\mathbf{d}}{s} \equiv \begin{cases}
        u &\when u \in \keys{\mathbf{d}} \land \mathbf{d}\subb{u}_\sa¬created = d \\
        s &\otherwise
      \end{cases} \where u = \mathbf{d}\subb{s}_\sa¬supervisor \also d = \mathbf{d}\subb{s}_\sa¬supervisorcreated
  \end{aligned}`,
    summary: 'The supervisor of service $s$ that is in effect: its designated supervisor, if that service exists and was created in the recorded slot; otherwise the service itself.',
    notes: ['Paper reorders: the condition reads the creation slot before the where-clause names the supervisor and its recorded slot; the body follows the paper.', 'Defined for $s \\in \\R{fn.keys}(\\mathbf{d})$. The creation-slot check keeps a new service that reuses a removed supervisor\'s index from inheriting its power.'],
    remarks: [
      'The paper writes $\\mathbf{d}[s]_e$; here it is written as a function of $\\mathbf{d}$ and $s$.',
      'The paper names the creation slot $d$, next to the dictionary $\\mathbf{d}$; here it is $c$.',
    ],
    group: G.privileges,
    source: s('9.5 Supervisors'),
  },
]
