import type { Def } from '../model/types'
import { cases, lines } from './layout'

/**
 * §11 Reporting and Assurance, after the work-report (reporting_assurance.tex):
 * assurances and newly available reports, guarantor assignments, guarantees
 * and their validity, and the transitions of ρ. Also §15 Guaranteeing.
 */
const file = 'text/reporting_assurance.tex'
const s = (section: string) => ({ section, file })
const idx = { section: 'Index of Notation', file: 'text/definitions.tex' }

const G = {
  assurances: 'Assurances',
  assignments: 'Guarantor assignments',
  guarantees: 'Guarantees',
  validity: 'Validity of reports',
}

const r = String.raw`\mathbf{r}`
const g = String.raw`\mathbf{g}`
const d = String.raw`\mathbf{d}`
const I = String.raw`\R{derived.incoming}`
const forallR = String.raw`\forall ${r} \in ${I} :`

const constant = (id: string, sym: string, name: string, macro: string, value: string, summary: string, group: string, source: Def['source'] = idx): Def => ({
  id,
  kind: 'constant',
  sym,
  name: String.raw`\mathrm{${name}}`,
  nameSource: 'ours',
  macro,
  type: String.raw`\R{set.N}`,
  body: String.raw`\R{${id}} \equiv ${value}`,
  paper: String.raw`${sym} = ${value}`,
  summary,
  group,
  source,
})

const token = (id: string, sym: string, name: string, macro: string, value: string, summary: string, group: string, source: Def['source']): Def => ({
  ...constant(id, sym, name, macro, value, summary, group, source),
  nameSource: 'macro+edited',
  type: String.raw`\R{set.B}`,
  notes: ['The ASCII octets of the string shown.'],
})

const pred = (id: string, sym: string, name: string, body: string, paper: string, summary: string, group: string, section: string, extra: Partial<Def> = {}): Def => ({
  id,
  kind: 'predicate',
  sym,
  name: String.raw`\mathit{${name}}`,
  nameSource: 'ours',
  body,
  paper,
  summary,
  remarks: ['Name ours: the paper states the condition without a name.', ...(extra.remarks ?? [])],
  group,
  source: s(section),
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'remarks')),
})

export const reporting: Def[] = [
  // ───────────────────────── assurances
  {
    id: 'assurance',
    kind: 'record',
    sym: 'a',
    name: String.raw`\mathbf{Assurance}`,
    nameSource: 'ours',
    fields: ['assurance.bits', 'assurance.validator', 'assurance.signature'],
    paper: String.raw`\tuple{\isa{\xa¬availabilities}{\bitstring[\Ccorecount]},\, \isa{\xa¬assurer}{\Nmax{\len{\activeset}}},\, \isa{\xa¬signature}{\edsignaturebase}}`,
    summary: 'An assurance: one validator\'s statement, per core, of whether it holds its chunk of the pending report\'s data.',
    notes: ['A set bit is a soft claim: nothing happens on-chain if it is dishonest (§16).'],
    remarks: ['Name ours: the paper writes the tuple type inline in the type of $\\R{xt.assurances}$.'],
    group: G.assurances,
    source: s('11.2.1 The Assurances Extrinsic'),
  },
  ...(
    [
      ['bits', 'f', 'xa¬availabilities', String.raw`\R{set.bitstring}_{\R{const.C}}`, 'One bit per core: whether the validator assures availability of that core\'s pending report.'],
      ['validator', 'v', 'xa¬assurer', String.raw`\R{set.N}_{|\R{state.kappa}|}`, 'The assuring validator\'s index.'],
      ['signature', 's', 'xa¬signature', String.raw`\R{set.edSignature}`, 'The validator\'s Ed25519 signature.'],
    ] as const
  ).map(
    ([n, sub, macro, type, summary]): Def => ({
      id: `assurance.${n}`,
      kind: 'field',
      of: 'assurance',
      sub,
      sym: `a_{${sub}}`,
      name: String.raw`\mathsf{${n}}`,
      nameSource: 'ours',
      macro,
      type,
      summary,
      group: G.assurances,
      source: s('11.2.1 The Assurances Extrinsic'),
    }),
  ),
  {
    id: 'xt.assurances',
    kind: 'parameter',
    sym: String.raw`\xtassurances`,
    name: String.raw`\mathit{assurancesExtrinsic}`,
    nameSource: 'ours',
    macro: 'xtassurances',
    type: String.raw`\sequence{\R{assurance}}`,
    paper: String.raw`\xtassurances \in \sequence{\tuple{\isa{\xa¬availabilities}{\bitstring[\Ccorecount]},\, \isa{\xa¬assurer}{\Nmax{\len{\activeset}}},\, \isa{\xa¬signature}{\edsignaturebase}}}`,
    summary: 'The assurances in this block, at most one per validator.',
    notes: ['An input, not computed: the author of the block puts it in, as part of $\\R{extrinsic}$. It must satisfy $\\R{pred.assurancesValid}$.'],
    group: G.assurances,
    source: s('11.2.1 The Assurances Extrinsic'),
  },
  token('const.XA', String.raw`\Xavailable`, 'X\\_AVAILABLE', 'Xavailable', String.raw`\token{\$jam\_available}`, 'The signing context of assurances.', G.assurances, s('11.2.1 The Assurances Extrinsic')),
  pred(
    'pred.assurancesValid',
    String.raw`V_{\mathbf{E}_A}`,
    'assurancesValid',
    lines(
      String.raw`\R{xt.assurances} = \sqorderuniqby{\F{assurance.validator}{a}}{a \in \R{xt.assurances}}`,
      String.raw`\wedge\ \forall a \in \R{xt.assurances} :`,
      String.raw`\quad \F{assurance.signature}{a} \in \R{set.edSignature}_{k}\langle m \rangle`,
      String.raw`\quad \text{where } k = \F{validatorKey.ed25519}{\R{state.kappa}[\F{assurance.validator}{a}]}`,
      String.raw`\quad\phantom{\text{where }} m = \R{const.XA} \concat \R{fn.blake2b}(\R{fn.encode}(\F{header.parent}{\H}, \F{assurance.bits}{a}))`,
      String.raw`\wedge\ \forall a \in \R{xt.assurances}, c \in \R{set.coreIndex} :`,
      String.raw`\quad \F{assurance.bits}{a}[c] \Rightarrow \R{state.rho.dagger}[c] \ne \R{const.none}`,
    ),
    String.raw`\begin{aligned}
  &\xtassurances = \sqorderuniqby{a_\xa¬assurer}{a \in \xtassurances} \\
  &\forall a \in \xtassurances : a_\xa¬signature \in \edsignature{\activeset\subb{a_\xa¬assurer}_\vk¬ed}{\Xavailable \concat \blake{\encode{\H_\¬parent, a_\xa¬availabilities}}} \\
  &\forall a \in \xtassurances, \cX \in \coreindex : a_\xa¬availabilities\subb{\cX} \Rightarrow \availassignmentspostjudgment\subb{\cX} \ne \none
\end{aligned}`,
    'Assurances are ordered by validator without duplicates, signed by that validator over the parent hash and the bits, and set bits only for cores with a pending report.',
    G.assurances,
    '11.2.1 The Assurances Extrinsic',
    { notes: ['Paper reorders: the signature check reads the validator, then the bits, as the paper writes it.'] },
  ),
  constant('const.U', String.raw`\Cassurancetimeoutperiod`, 'ASSURANCE\\_TIMEOUT', 'Cassurancetimeoutperiod', '5', 'The number of timeslots after which a reported but unavailable work-report is dropped.', G.assurances),
  {
    id: 'derived.available',
    kind: 'intermediate',
    sym: String.raw`\justbecameavailable`,
    name: String.raw`\mathit{availableReports}`,
    nameSource: 'ours',
    macro: 'justbecameavailable',
    type: String.raw`\sequence[:\R{const.C}]{\R{workReport}}`,
    body: lines(
      String.raw`\R{derived.available} \equiv \big[\, \F{guarantee.report}{\F{assignment.guarantee}{\R{state.rho.dagger}[c]}} \;\big\vert\; c \orderedin \R{set.coreIndex},`,
      String.raw`\qquad \textstyle\sum_{a \in \R{xt.assurances}} \F{assurance.bits}{a}[c] > \tfrac{2}{3}|\R{state.kappa}| \,\big]`,
    ),
    paper: String.raw`\justbecameavailable \equiv \sq{\build{(\availassignmentspostjudgment\subb{\cX}_\aa¬guarantee)_\g¬workreport}{\cX \orderedin \coreindex,\; \sum_{a \in \xtassurances}a_\xa¬availabilities\subb{\cX}\,>\,\twothirds\,\len{\activeset}}}`,
    summary: 'The work-reports that became available in this block: those whose core more than two thirds of the validators assured. They go on to accumulation.',
    notes: ['A bit counts as 1 when set and 0 otherwise (Conventions).', 'Only cores with a pending report can have assurances, so $\\R{state.rho.dagger}[c]$ is not $\\R{const.none}$ here.'],
    group: G.assurances,
    source: s('11.2.2 Available Reports'),
  },
  {
    id: 'state.rho.ddagger',
    kind: 'intermediate',
    sym: String.raw`\availassignmentspostassurances`,
    name: String.raw`\mathit{pendingReports}^\ddagger`,
    nameSource: 'ours',
    macro: 'availassignmentspostassurances',
    type: String.raw`\sequence[\R{const.C}]{\optional{\R{assignment}}}`,
    body: lines(
      cases(String.raw`\R{state.rho.ddagger}[c]`, [
        [String.raw`\R{const.none}`, String.raw`\text{if } p = \R{const.none} \vee r \in \R{derived.available}`],
        [String.raw`\R{const.none}`, String.raw`\text{if } \F{header.timeslot}{\H} \ge \F{assignment.reportedAt}{p} {+} \R{const.U}`],
        [String.raw`\R{const.none}`, String.raw`\text{if } |\R{state.kappa}| \ne |\R{state.kappa.next}|`],
        ['p', String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } p = \R{state.rho.dagger}[c]`,
      String.raw`\quad r = \F{guarantee.report}{\F{assignment.guarantee}{p}}`,
    ),
    paper: String.raw`\forall \cX \in \coreindex: \availassignmentspostassurances\subb{\cX} \equiv \begin{cases}
      \none &\when p = \none \vee (p_\aa¬guarantee)_\g¬workreport \in \justbecameavailable \vee \H_\¬timeslot \ge p_\aa¬timestamp + \Cassurancetimeoutperiod \vee \len{\activeset} \ne \len{\activeset'} \\
      p &\otherwise
    \end{cases} \where p = \availassignmentspostjudgment\subb{\cX}`,
    summary: 'The pending reports after assurances: those that became available or timed out are removed. All are removed when the validator set changes size.',
    group: G.assurances,
    source: s('11.2.2 Available Reports'),
  },

  // ───────────────────────── guarantor assignments
  constant('const.R', String.raw`\Crotationperiod`, 'ROTATION\\_PERIOD', 'Crotationperiod', '10', 'The number of timeslots between rotations of validators over cores.', G.assignments),
  {
    id: 'fn.rotate',
    kind: 'function',
    sym: 'R',
    name: String.raw`\mathit{rotate}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence[v]{\R{set.N}}, \R{set.N}} \to \sequence[v]{\R{set.N}_{v \div 3}} \qquad (v \in \R{set.valCount})`,
    body: String.raw`\R{fn.rotate}(\mathbf{c}, n) \equiv \sq{\build{(x + n) \bmod (|\mathbf{c}| \div 3)}{x \orderedin \mathbf{c}}}`,
    paper: String.raw`R(\mathbf{c}, n) \equiv \sq{\build{(x + n) \bmod \frac{\len{\mathbf{c}}}{3}}{x \orderedin \mathbf{c}}}`,
    summary: 'Shift every core index by $n$, modulo the number of active cores.',
    notes: ['$|\\mathbf{c}| \\div 3$ is a natural: validator counts are multiples of 3 (Q-REP-2).'],
    remarks: ['Name ours: the paper calls it $R$, like the rotation period $\\mathsf{R}$ and the available reports $\\mathbf{R}$.'],
    group: G.assignments,
    source: s('11.3 Guarantor Assignments'),
  },
  {
    id: 'fn.permute',
    kind: 'function',
    sym: 'P',
    name: String.raw`\mathit{coreAssignment}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{set.valCount}, \R{set.H}, \R{set.T}} \to \sequence{\R{set.coreIndex}}`,
    body: lines(
      String.raw`\R{fn.permute}(v, e, t) \equiv \R{fn.rotate}\big(\R{fn.shuffle}(\sq{\build{\lfloor i \div 3 \rfloor}{i \orderedin \R{set.N}_v}}, e),`,
      String.raw`\qquad \lfloor (t \rem \R{const.E}) \div \R{const.R} \rfloor\big)`,
    ),
    paper: String.raw`P(v, e, t) \equiv R\left(\fyshuffle{\sq{\build{\ffrac{i}{3}}{i \orderedin \Nmax{v}}}, e}, \ffrac{t \bmod \Cepochlen}{\Crotationperiod}\right)`,
    summary: 'The core of each of $v$ validators at time $t$: three per core, shuffled with the epoch entropy $e$, rotated every $\\R{const.R}$ slots.',
    remarks: ['Name ours: the paper calls it $P$.'],
    group: G.assignments,
    source: s('11.3 Guarantor Assignments'),
  },
  {
    id: 'derived.assignments',
    kind: 'intermediate',
    sym: String.raw`\guarantorassignments`,
    name: String.raw`\mathit{guarantorAssignments}`,
    nameSource: 'ours',
    macro: 'guarantorassignments',
    type: String.raw`\tuple{\sequence[|\R{state.kappa.next}|]{\R{set.coreIndex}}, \sequence[|\R{state.kappa.next}|]{\R{validatorKey}}}`,
    body: lines(
      String.raw`\R{derived.assignments} \equiv \big(`,
      String.raw`\quad \R{fn.permute}(|\R{state.kappa.next}|, \R{state.eta.next}_2, \R{state.tau.next}),`,
      String.raw`\quad \R{fn.Phi}(\R{state.kappa.next}) \,\big)`,
    ),
    paper: String.raw`\guarantorassignments \equiv \tup{P(\len{\activeset'}, \entropy'_2, \thetime'), \Phi(\activeset')}`,
    summary: 'For this block: each validator\'s core, and the validator keys with offenders nulled.',
    notes: ['Uses $\\eta_2$, not $\\eta_1$, so that uncertainty at an epoch\'s end cannot split the network into two forks.'],
    group: G.assignments,
    source: s('11.3 Guarantor Assignments'),
  },
  {
    id: 'derived.assignmentsPrev',
    kind: 'intermediate',
    sym: String.raw`\guarantorassignmentsunderlastrotation`,
    name: String.raw`\mathit{previousGuarantorAssignments}`,
    nameSource: 'ours',
    macro: 'guarantorassignmentsunderlastrotation',
    type: String.raw`\tuple{\sequence[\R{set.valCount}]{\R{set.coreIndex}}, \sequence[\R{set.valCount}]{\R{validatorKey}}}`,
    body: lines(
      String.raw`\R{derived.assignmentsPrev} \equiv \big(`,
      String.raw`\quad \R{fn.permute}(|\mathbf{k}|, e, \R{state.tau.next} - \R{const.R}),`,
      String.raw`\quad \R{fn.Phi}(\mathbf{k}) \,\big)`,
      ...cases(String.raw`\text{where } \tup{\mathbf{k}, e}`, [
        [String.raw`\tup{\R{state.kappa.next}, \R{state.eta.next}_2}`, String.raw`\text{if } \lfloor t \div \R{const.E} \rfloor = n`],
        [String.raw`\tup{\R{state.lambda.next}, \R{state.eta.next}_3}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{and } t = \R{state.tau.next} - \R{const.R}`,
      String.raw`\phantom{\text{and }} n = \lfloor \R{state.tau.next} \div \R{const.E} \rfloor`,
    ),
    paper: String.raw`\using \tup{\mathbf{k}, e} = \begin{cases} \tup{\activeset', \entropy'_2} &\when \ffrac{\thetime' - \Crotationperiod}{\Cepochlen} = \ffrac{\thetime'}{\Cepochlen}\\ \tup{\previousset', \entropy'_3} &\otherwise \end{cases} ,\quad \guarantorassignmentsunderlastrotation \equiv \tup{P(\len{\mathbf{k}}, e, \thetime' - \Crotationperiod), \Phi(\mathbf{k})}`,
    summary: 'The assignments as they were one rotation ago: with the previous epoch\'s validators and entropy if that rotation was in the previous epoch.',
    notes: ['Time arithmetic is in the integers; near genesis the "otherwise" case applies (Q-REP-7).'],
    group: G.assignments,
    source: s('11.3 Guarantor Assignments'),
  },

  // ───────────────────────── guarantees
  {
    id: 'guarantee',
    kind: 'record',
    sym: g,
    typeSym: String.raw`\guarantee`,
    name: String.raw`\mathbf{Guarantee}`,
    nameSource: 'ours',
    macro: 'guarantee',
    fields: ['guarantee.report', 'guarantee.slot', 'guarantee.signatures'],
    paper: String.raw`\guarantee \equiv \tuple{\isa{\g¬workreport}{\workreport},\, \isa{\g¬timeslot}{\timeslot},\, \isa{\g¬credential}{\sequence[2:3]{\tuple{\N, \edsignaturebase}}}}`,
    summary: 'A guarantee: a work-report, the timeslot it was guaranteed in, and two or three guarantors\' signatures.',
    group: G.guarantees,
    source: s('11.4 Work Report Guarantees'),
  },
  ...(
    [
      ['report', String.raw`\mathbf{r}`, 'g¬workreport', String.raw`\R{workReport}`, 'The guaranteed work-report.'],
      ['slot', 't', 'g¬timeslot', String.raw`\R{set.T}`, 'The timeslot of the guarantee; determines which guarantor assignment applies.'],
      ['signatures', 'a', 'g¬credential', String.raw`\sequence[2:3]{\tuple{\R{set.N}, \R{set.edSignature}}}`, 'The credential: validator indices and their signatures, two or three.'],
    ] as const
  ).map(
    ([n, sub, macro, type, summary]): Def => ({
      id: `guarantee.${n}`,
      kind: 'field',
      of: 'guarantee',
      sub,
      sym: `${g}_{${sub}}`,
      name: String.raw`\mathsf{${n}}`,
      nameSource: 'ours',
      macro,
      type,
      summary,
      group: G.guarantees,
      source: s('11.4 Work Report Guarantees'),
    }),
  ),
  {
    id: 'xt.guarantees',
    kind: 'parameter',
    sym: String.raw`\xtguarantees`,
    name: String.raw`\mathit{guaranteesExtrinsic}`,
    nameSource: 'ours',
    macro: 'xtguarantees',
    type: String.raw`\sequence[:\R{const.C}]{\R{guarantee}}`,
    paper: String.raw`\xtguarantees \in \sequence[:\Ccorecount]{\guarantee}`,
    summary: 'The guarantees in this block, at most one per core.',
    notes: ['An input, not computed: the author of the block puts it in, as part of $\\R{extrinsic}$. It must satisfy $\\R{pred.guaranteesOrdered}$, $\\R{pred.guarantorsValid}$ and the conditions on the reports in it.'],
    group: G.guarantees,
    source: s('11.4 Work Report Guarantees'),
  },
  token('const.XG', String.raw`\Xguarantee`, 'X\\_GUARANTEE', 'Xguarantee', String.raw`\token{\$jam\_guarantee}`, 'The signing context of guarantees.', G.guarantees, s('11.4 Work Report Guarantees')),
  pred(
    'pred.guaranteesOrdered',
    String.raw`V_{\mathbf{E}_G}`,
    'guaranteesOrdered',
    lines(
      String.raw`\R{xt.guarantees} = \sqorderuniqby{\F{workReport.coreIndex}{\F{guarantee.report}{${g}}}}{${g} \in \R{xt.guarantees}}`,
      String.raw`\wedge\ \forall ${g} \in \R{xt.guarantees} : \F{guarantee.signatures}{${g}} = \sqorderuniqby{v}{\tup{v, s} \in \F{guarantee.signatures}{${g}}}`,
    ),
    String.raw`\xtguarantees = \sqorderuniqby{(\gX_\g¬workreport)_\wr¬core}{\gX \in \xtguarantees} ,\quad \forall g \in \xtguarantees : g_\g¬credential = \sqorderuniqby{v}{\tup{v, s} \in g_\g¬credential}`,
    'Guarantees are in ascending order of core, one per core; each credential is in ascending order of validator, without duplicates.',
    G.guarantees,
    '11.4 Work Report Guarantees',
  ),
  pred(
    'pred.guarantorsValid',
    String.raw`V_{\mathbf{a}}`,
    'guarantorsValid',
    lines(
      String.raw`\forall \tup{${r}, t, \mathbf{a}} \in \R{xt.guarantees}, \forall \tup{v, s} \in \mathbf{a} :`,
      String.raw`\quad v < |\mathbf{k}|`,
      String.raw`\quad \wedge\ \mathbf{c}[v] = \F{workReport.coreIndex}{${r}} < |\R{state.kappa.next}| \div 3`,
      String.raw`\quad \wedge\ s \in \R{set.edSignature}_{\F{validatorKey.ed25519}{\mathbf{k}[v]}}\langle m \rangle`,
      String.raw`\quad \wedge\ \R{const.R}(n - 1) \le t \le \R{state.tau.next}`,
      String.raw`\text{where } m = \R{const.XG} \concat \R{fn.blake2b}(\R{fn.encode}(${r}))`,
      String.raw`\quad \tup{\mathbf{c}, \mathbf{k}} = \R{derived.assignments} \text{ if } \lfloor t \div \R{const.R} \rfloor = n,`,
      String.raw`\quad \phantom{\tup{\mathbf{c}, \mathbf{k}}} = \R{derived.assignmentsPrev} \text{ otherwise}`,
      String.raw`\quad n = \lfloor \R{state.tau.next} \div \R{const.R} \rfloor`,
    ),
    String.raw`\begin{aligned}
  &\forall \tup{\g¬workreport, \g¬timeslot, \g¬credential} \in \xtguarantees, \forall \tup{v, s} \in \g¬credential : \\
  &\quad v < \len{\mathbf{k}} \wedge \mathbf{c}\sub{v} = \g¬workreport_\wr¬core < \frac{\len{\activeset'}}{3},\ s \in \edsignature{(\mathbf{k}\sub{v})_\vk¬ed}{\Xguarantee\concat\blake{\g¬workreport}},\ \Crotationperiod(\floor{\nicefrac{\thetime'}{\Crotationperiod}} - 1) \le \g¬timeslot \le \thetime' \\
  &\quad\where \tup{\mathbf{c}, \mathbf{k}} = \begin{cases} \guarantorassignments &\when \ffrac{\thetime'}{\Crotationperiod} = \ffrac{t}{\Crotationperiod} \\ \guarantorassignmentsunderlastrotation &\otherwise \end{cases}
\end{aligned}`,
    'Each signer was assigned to the report\'s core, which is active, at the guarantee\'s timeslot; that timeslot is in this rotation or the previous one; and the signature is over the report\'s hash.',
    G.guarantees,
    '11.4 Work Report Guarantees',
    {
      notes: [
        'Only the first $|\\kappa\'| \\div 3$ cores are active; a core that was active in the previous rotation cannot be used if it is not now.',
        'The $t$ in the case condition is the guarantee\'s timeslot (Q-REP-12).',
        'The report is signed as the hash of its encoding (Conventions).',
      ],
    },
  ),
  {
    id: 'derived.reporters',
    kind: 'intermediate',
    sym: String.raw`\reporters`,
    name: String.raw`\mathit{reporters}`,
    nameSource: 'ours',
    macro: 'reporters',
    type: String.raw`\R{fn.powerset}(\R{set.edKey})`,
    typeInferred: true,
    body: lines(
      String.raw`k \in \R{derived.reporters} \iff \exists \tup{${r}, t, \mathbf{a}} \in \R{xt.guarantees}, \exists \tup{v, s} \in \mathbf{a} :`,
      String.raw`\quad k = \F{validatorKey.ed25519}{\mathbf{k}[v]}`,
      String.raw`\text{where } \tup{\mathbf{c}, \mathbf{k}} = \R{derived.assignments}`,
      String.raw`\qquad \text{if } \lfloor t \div \R{const.R} \rfloor = \lfloor \R{state.tau.next} \div \R{const.R} \rfloor,`,
      String.raw`\quad \phantom{\text{where }} \tup{\mathbf{c}, \mathbf{k}} = \R{derived.assignmentsPrev} \text{ otherwise}`,
    ),
    summary: 'The Ed25519 keys of the validators who signed guarantees in this block; used for statistics.',
    notes: ['The assignment is chosen as in $\\R{pred.guarantorsValid}$, so a reporter may be a validator of the previous epoch (Q-REP-9).'],
    group: G.guarantees,
    source: s('11.4 Work Report Guarantees'),
  },
  {
    id: 'derived.incoming',
    kind: 'intermediate',
    sym: String.raw`\incomingreports`,
    name: String.raw`\mathit{incomingReports}`,
    nameSource: 'ours',
    macro: 'incomingreports',
    type: String.raw`\R{fn.powerset}(\R{workReport})`,
    body: String.raw`\R{derived.incoming} \equiv \set{\build{\F{guarantee.report}{${g}}}{${g} \in \R{xt.guarantees}}}`,
    paper: String.raw`\using\incomingreports = \set{ \build { \gX_\g¬workreport }{ \gX \in \xtguarantees } }`,
    summary: 'The work-reports guaranteed in this block.',
    group: G.guarantees,
    source: s('11.4 Work Report Guarantees'),
  },

  // ───────────────────────── validity of reports
  constant('const.GI', String.raw`\Cpackageauthgas`, 'PACKAGE\\_AUTH\\_GAS', 'Cpackageauthgas', '235000000', 'The gas for the Is-Authorized invocation of a work-package.', G.validity),
  pred(
    'pred.reportsOnFreeCores',
    String.raw`V_{\mathbf{I}c}`,
    'reportsOnFreeCores',
    lines(
      String.raw`${forallR} \F{avspec.shardCount}{\F{workReport.packageSpec}{${r}}} = |\R{state.kappa.next}|`,
      String.raw`\quad \wedge\ \R{state.rho.ddagger}[\F{workReport.coreIndex}{${r}}] = \R{const.none}`,
      String.raw`\quad \wedge\ \F{workReport.authorizerHash}{${r}} \in \R{state.authPool}[\F{workReport.coreIndex}{${r}}]`,
    ),
    String.raw`\forall \wrX \in \incomingreports : (\wrX_\wr¬avspec)_\as¬erasureshards = \len{\activeset'} ,\quad \forall \wrX \in \incomingreports : \availassignmentspostassurances\subb{\wrX_\wr¬core} = \none \wedge \wrX_\wr¬authorizer \in \authpool\subb{\wrX_\wr¬core}`,
    'Each report is erasure-coded for the current validators, its core has no pending report, and its authorizer is in the core\'s pool.',
    G.validity,
    '11.4 Work Report Guarantees',
  ),
  pred(
    'pred.reportsGas',
    String.raw`V_{\mathbf{I}g}`,
    'reportsGasValid',
    lines(
      String.raw`${forallR}`,
      String.raw`\quad \textstyle\sum_{${d} \in \F{workReport.digests}{${r}}} \F{workDigest.accumulateGas}{${d}} \le \R{const.GA}`,
      String.raw`\quad \wedge\ \forall ${d} \in \F{workReport.digests}{${r}} : \F{workDigest.accumulateGas}{${d}} \ge \F{serviceAccount.minAccumulateGas}{a}`,
      String.raw`\text{where } a = \R{state.delta}[\F{workDigest.service}{${d}}]`,
    ),
    String.raw`\forall \wrX \in \incomingreports: \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬gaslimit) \le \Creportaccgas \wedge \forall \wdX \in \wrX_\wr¬digests: \wdX_\wd¬gaslimit \ge \accounts\subb{\wdX_\wd¬serviceindex}_\sa¬minaccgas`,
    'The accumulation gas of a report fits the per-report limit, and each digest gets at least its service\'s minimum.',
    G.validity,
    '11.4 Work Report Guarantees',
    { remarks: ['Open issue: [Q-REP-4] If the digest\'s service does not exist, $\\R{state.delta}[s]$ is $\\R{const.none}$ and the minimum is undefined. Read here: the report is then invalid, as with a wrong code hash.'] },
  ),
  pred(
    'pred.reportsLoad',
    String.raw`V_{\mathbf{I}l}`,
    'reportsWithinLimits',
    lines(
      String.raw`${forallR}`,
      String.raw`\quad \textstyle\sum_{${d}} \F{workDigest.gasUsed}{${d}} \le \R{const.GR}`,
      String.raw`\quad \wedge\ \textstyle\sum_{${d}} \F{workDigest.importCount}{${d}} \le \R{const.WM}`,
      String.raw`\quad \wedge\ \F{avspec.exportCount}{\F{workReport.packageSpec}{${r}}}`,
      String.raw`\qquad = \textstyle\sum_{${d}} \F{workDigest.exportCount}{${d}} \le \R{const.WX}`,
      String.raw`\quad \wedge\ \textstyle\sum_{${d}} \F{workDigest.extrinsicCount}{${d}} \le \R{const.T}`,
      String.raw`\quad \wedge\ \textstyle\sum_{${d}} \big(\F{workDigest.extrinsicSize}{${d}}`,
      String.raw`\qquad + \F{workDigest.importCount}{${d}} \cdot \R{const.WF}\big) \le \R{const.WI}`,
      String.raw`\quad \wedge\ \F{avspec.bundleLength}{\F{workReport.packageSpec}{${r}}} \le \R{const.WB}`,
      String.raw`\quad \wedge\ \F{workReport.authGasUsed}{${r}} \le \R{const.GI}`,
      String.raw`\text{where each sum is over } ${d} \in \F{workReport.digests}{${r}}`,
    ),
    String.raw`\forall \wrX \in \incomingreports: \bigwedge \begin{cases} \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬gasused) \le \Cpackagerefgas \\ \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬importcount) \le \Cmaxpackageimports \\ (\wrX_\wr¬avspec)_\as¬segcount = \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬exportcount) \le \Cmaxpackageexports \\ \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬xtcount) \le \Cmaxpackagexts \\ \sum_{\wdX \in \wrX_\wr¬digests}(\wdX_\wd¬xtsize + \wdX_\wd¬importcount \cdot \Csegmentfootprint) \le \Cmaxinputsize \\ (\wrX_\wr¬avspec)_\as¬bundlelen \le \Cmaxbundlesize \\ \wrX_\wr¬authgasused \le \Cpackageauthgas \end{cases}`,
    'The values in each report respect the limits on every work-package. This is all that can be checked on-chain: the package itself is checked by auditors.',
    G.validity,
    '11.4 Work Report Guarantees',
    { notes: ['Paper reorders: the digest fields appear in the order of the package limits they mirror.', 'The input-size bound is looser than the package\'s own, as reports carry only the import counts and extrinsic sizes.'] },
  ),
  pred(
    'pred.reportsUnique',
    String.raw`V_{\mathbf{p}}`,
    'reportsUnique',
    lines(
      String.raw`|\mathbf{p}| = |${I}|`,
      String.raw`\text{where } \mathbf{p} = \set{\build{\F{avspec.hash}{\F{workReport.packageSpec}{${r}}}}{${r} \in ${I}}}`,
    ),
    String.raw`\using \local¬incomingpackagehashes \equiv \set{ \build { (\wrX_\wr¬avspec)_\as¬packagehash }{ \wrX \in \incomingreports } } ,\quad \len{\local¬incomingpackagehashes} = \len{\incomingreports}`,
    'No two reports in the block are of the same work-package.',
    G.validity,
    '11.4.1 Contextual Validity of Reports',
  ),
  pred(
    'pred.anchorsValid',
    String.raw`V_{\mathbf{x}}`,
    'anchorsValid',
    lines(
      String.raw`\forall \mathbf{x} \in \mathbf{X} : \exists y \in \R{state.recentHistory.dagger} :`,
      String.raw`\quad \F{workContext.anchorHash}{\mathbf{x}} = \F{blockInfo.headerHash}{y}`,
      String.raw`\quad \wedge\ \F{workContext.anchorStateRoot}{\mathbf{x}} = \F{blockInfo.stateRoot}{y}`,
      String.raw`\quad \wedge\ \F{workContext.anchorAccOutRoot}{\mathbf{x}} = \F{blockInfo.accOutLogSuperPeak}{y}`,
      String.raw`\quad \wedge\ \F{workContext.anchorSlot}{\mathbf{x}} = \F{blockInfo.timeslot}{y}`,
      String.raw`\wedge\ \forall \mathbf{x} \in \mathbf{X} :`,
      String.raw`\quad \F{workContext.lookupAnchorSlot}{\mathbf{x}}`,
      String.raw`\qquad \ge \F{header.timeslot}{\H} - \R{const.L}`,
      String.raw`\wedge\ \forall \mathbf{x} \in \mathbf{X} : \exists h, h' \in \R{set.ancestors}(\H) :`,
      String.raw`\quad \F{header.timeslot}{h} = \F{workContext.lookupAnchorSlot}{\mathbf{x}}`,
      String.raw`\quad \wedge\ \R{fn.blake2b}(\R{fn.encode}(h)) = \F{workContext.lookupAnchorHash}{\mathbf{x}}`,
      String.raw`\quad \wedge\ \F{header.parent}{h'} = \R{fn.blake2b}(\R{fn.encode}(h))`,
      String.raw`\quad \wedge\ \F{header.priorStateRoot}{h'}`,
      String.raw`\qquad = \F{workContext.lookupAnchorStateRoot}{\mathbf{x}}`,
      String.raw`\text{where } \mathbf{X} = \set{\build{\F{workReport.context}{${r}}}{${r} \in ${I}}}`,
    ),
    String.raw`\begin{aligned}
  &\forall x \in \local¬incomingcontexts : \exists y \in \recenthistorypostparentstaterootupdate : x_\wc¬anchorhash = y_\rh¬headerhash \wedge x_\wc¬anchorpoststate = y_\rh¬stateroot \wedge x_\wc¬anchoraccoutlog = y_\rh¬accoutlogsuperpeak \wedge x_\wc¬anchortime = y_\rh¬timeslot \\
  &\forall x \in \local¬incomingcontexts :\ x_\wc¬lookupanchortime \ge \H_\¬timeslot - \Cmaxlookupanchorage \\
  &\forall x \in \local¬incomingcontexts : \exists h, h' \in \ancestors : h_\¬timeslot = x_\wc¬lookupanchortime \wedge \blake{h} = x_\wc¬lookupanchorhash \wedge h'_\¬parent = \blake{h} \wedge h'_\¬priorstateroot = x_\wc¬lookupanchorpoststate
\end{aligned}`,
    'Each report\'s anchor is one of the recent blocks, with matching details; its lookup anchor is at most $\\R{const.L}$ slots old and an ancestor, with the state root its child records.',
    G.validity,
    '11.4.1 Contextual Validity of Reports',
    {
      notes: [
        'Paper reorders: the anchor fields and the header fields are compared in the order the paper writes them.',
        'The lookup-anchor check needs the headers of the last $\\R{const.L}$ slots, not only the state; it is still deterministic.',
        'The posterior state root of $h$ is the prior state root of its child $h\'$.',
      ],
      remarks: ['The paper names the set of contexts $\\mathbf{x}$, like its elements $x$; here the set is $\\mathbf{X}$.'],
    },
  ),
  pred(
    'pred.reportsNew',
    String.raw`V_{\mathbf{q}}`,
    'reportsNew',
    lines(
      String.raw`\forall p \in \mathbf{p} : p \notin \textstyle\bigcup_{x \in \R{state.recentHistory}} \R{fn.keys}(\F{blockInfo.reportedPackages}{x})`,
      String.raw`\qquad \cup \textstyle\bigcup_{x \in \R{state.xi}} x \cup \mathbf{q} \cup \mathbf{a}`,
      String.raw`\text{where } \mathbf{p} = \set{\build{\F{avspec.hash}{\F{workReport.packageSpec}{${r}}}}{${r} \in ${I}}}`,
      String.raw`\quad \mathbf{q} = \set{\build{\F{avspec.hash}{\F{workReport.packageSpec}{${r}}}}{\tup{${r}, \mathbf{d}} \in \R{op.concatAll}\,\R{state.omega}}}`,
      String.raw`\quad \mathbf{a} = \big\{\, \F{avspec.hash}{\F{workReport.packageSpec}{\F{guarantee.report}{\F{assignment.guarantee}{a}}}}`,
      String.raw`\qquad \;\big\vert\; a \in \R{state.rho},\ a \ne \R{const.none} \,\big\}`,
    ),
    String.raw`\using \mathbf{q} = \set{\build{(\wrX_\wr¬avspec)_\as¬packagehash}{\tup{\wrX, \mathbf{d}} \in \concatall{\ready}}} ,\ \using \mathbf{a} = \set{\build{(((\aaX_\aa¬guarantee)_\g¬workreport)_\wr¬avspec)_\as¬packagehash}{\aaX \in \availassignments, \aaX \ne \none}} ,\ \forall p \in \local¬incomingpackagehashes, p \not\in \bigcup_{x \in \recenthistory}\keys{x_\rh¬reportedpackagehashes} \cup \bigcup_{x \in \accumulated}x \cup \mathbf{q} \cup \mathbf{a}`,
    'No reported package was reported before: not in recent blocks, recently accumulated, queued for accumulation, or pending availability.',
    G.validity,
    '11.4.1 Contextual Validity of Reports',
  ),
  pred(
    'pred.dependenciesKnown',
    String.raw`V_{\mathbf{d}}`,
    'dependenciesKnown',
    lines(
      String.raw`${forallR} \forall p \in \F{workContext.prerequisites}{\F{workReport.context}{${r}}}`,
      String.raw`\qquad \cup \R{fn.keys}(\F{workReport.srLookup}{${r}}) :`,
      String.raw`\quad p \in \mathbf{p} \cup \set{\build{x}{x \in \R{fn.keys}(\F{blockInfo.reportedPackages}{b}),\ b \in \R{state.recentHistory}}}`,
      String.raw`\wedge\ ${forallR}`,
      String.raw`\quad \F{workReport.srLookup}{${r}} \subseteq \mathbf{e} \cup \textstyle\bigcup_{b \in \R{state.recentHistory}} \F{blockInfo.reportedPackages}{b}`,
      String.raw`\text{where } \mathbf{p} = \set{\build{\F{avspec.hash}{\F{workReport.packageSpec}{${r}}}}{${r} \in ${I}}}`,
      String.raw`\quad \mathbf{e} = \big\{\, \F{avspec.hash}{\mathbf{s}} \mapsto \F{avspec.exportsRoot}{\mathbf{s}}`,
      String.raw`\qquad \;\big\vert\; ${g} \in \R{xt.guarantees},\ \mathbf{s} = \F{workReport.packageSpec}{\F{guarantee.report}{${g}}} \,\big\}`,
    ),
    String.raw`\begin{aligned}
  &\forall \wrX \in \incomingreports, \forall p \in (\wrX_\wr¬context)_\wc¬prerequisites \cup \keys{\wrX_\wr¬srlookup} : p \in \local¬incomingpackagehashes \cup \set{\build{x}{x \in \keys{b_\rh¬reportedpackagehashes},\, b \in \recenthistory}} \\
  &\using \local¬incomingpackagehashes = \set{ \build { \kv{((g_\g¬workreport)_\wr¬avspec)_\as¬packagehash}{((g_\g¬workreport)_\wr¬avspec)_\as¬segroot} }{ g \in \xtguarantees } } \\
  &\forall \wrX \in \incomingreports: \wrX_\wr¬srlookup \subseteq \local¬incomingpackagehashes \cup \bigcup_{b \in \recenthistory} b_\rh¬reportedpackagehashes
\end{aligned}`,
    'Prerequisites and packages imported from are reported in this block or in recent blocks, and the segment roots claimed for them are the ones reported.',
    G.validity,
    '11.4.1 Contextual Validity of Reports',
    {
      notes: ['Paper reorders: the context\'s prerequisites come before the report\'s segment-root lookup, as in the paper.', 'Dependency loops can pass these checks; such reports simply never accumulate.'],
      remarks: ['The paper names the dictionary of reported segment roots $\\mathbf{p}$, the name it gave the set of package hashes just before (Q-REP-3); here it is $\\mathbf{e}$.'],
    },
  ),
  pred(
    'pred.codeHashesValid',
    String.raw`V_{c}`,
    'codeHashesCorrect',
    lines(
      String.raw`${forallR} \forall ${d} \in \F{workReport.digests}{${r}} :`,
      String.raw`\quad \F{workDigest.codeHash}{${d}} = \F{serviceAccount.codeHash}{\R{state.delta}[\F{workDigest.service}{${d}}]}`,
    ),
    String.raw`\forall \wrX \in \incomingreports, \forall \wdX \in \wrX_\wr¬digests : \wdX_\wd¬codehash = \accounts\subb{\wdX_\wd¬serviceindex}_\sa¬codehash`,
    'Every digest predicted its service\'s current code hash.',
    G.validity,
    '11.4.1 Contextual Validity of Reports',
  ),
  {
    id: 'state.rho.next',
    kind: 'function',
    sym: String.raw`\availassignments'`,
    name: String.raw`\mathit{pendingReports}'`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{const.C}]{\optional{\R{assignment}}}`,
    body: lines(
      cases(String.raw`\R{state.rho.next}[c]`, [
        [String.raw`\tup{${g}, \R{state.tau.next}}`, String.raw`\text{if } \exists ${g} \in \R{xt.guarantees} :`],
        ['', String.raw`\quad \F{workReport.coreIndex}{\F{guarantee.report}{${g}}} = c`],
        [String.raw`\R{state.rho.ddagger}[c]`, String.raw`\text{otherwise}`],
      ]),
    ),
    paper: String.raw`\forall \cX \in \coreindex : \availassignmentspostguarantees\subb{\cX} \equiv \begin{cases} \tup{\aa¬guarantee,\,\is{\aa¬timestamp}{\thetime'}} &\when \exists \aa¬guarantee \in \xtguarantees, (\aa¬guarantee_\g¬workreport)_\wr¬core = \cX \\ \availassignmentspostassurances\subb{\cX} &\otherwise \end{cases}`,
    summary: 'The pending reports after this block: each newly guaranteed report replaces its core\'s entry, stamped with the current time.',
    notes: ['Cores from $|\\kappa\'| \\div 3$ on are always empty, so there are never more reports to audit than the validators can handle.'],
    group: G.validity,
    source: s('11.5 Transitioning for Reports'),
  },
]
