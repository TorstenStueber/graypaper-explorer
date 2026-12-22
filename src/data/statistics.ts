import type { Def } from '../model/types'
import { cases, lines } from './layout'

/** §13 Statistics (statistics.tex): validator, core and service activity. */
const file = 'text/statistics.tex'
const s = (section: string) => ({ section, file })

const G = {
  validators: 'Validator statistics',
  cores: 'Core and service statistics',
}

type FieldRow = [name: string, sub: string, macro: string, type: string, summary: string]
const fieldsOf = (rec: string, sym: string, rows: FieldRow[], group: string, section: string): Def[] =>
  rows.map(([n, sub, macro, type, summary]) => ({
    id: `${rec}.${n}`,
    kind: 'field',
    of: rec,
    sub,
    sym: `${sym}_{${sub}}`,
    name: String.raw`\mathsf{${n}}`,
    nameSource: 'ours',
    macro,
    type,
    summary,
    group,
    source: s(section),
  }))

const N = String.raw`\R{set.N}`
const valRows: FieldRow[] = [
  ['blocks', 'b', 'vs¬blocks', N, 'The number of blocks produced.'],
  ['tickets', 't', 'vs¬tickets', N, 'The number of tickets introduced.'],
  ['preimages', 'p', 'vs¬preimagecount', N, 'The number of preimages introduced.'],
  ['preimageOctets', 'd', 'vs¬preimagesize', N, 'The total size of the preimages introduced, in octets.'],
  ['guarantees', 'g', 'vs¬guarantees', N, 'The number of reports guaranteed.'],
  ['assurances', 'a', 'vs¬assurances', N, 'The number of availability assurances made.'],
]
const coreRows: FieldRow[] = [
  ['daLoad', 'd', 'cs¬daload', N, 'The octets of reports that became available on the core, with their exported segments and proofs.'],
  ['popularity', 'p', 'cs¬popularity', N, 'The number of assurances of the core\'s pending report.'],
  ['imports', 'i', 'cs¬importcount', N, 'Segments imported by the reports guaranteed.'],
  ['extrinsicCount', 'x', 'cs¬xtcount', N, 'Extrinsic blobs used by the reports guaranteed.'],
  ['extrinsicSize', 'z', 'cs¬xtsize', N, 'Octets of extrinsic used by the reports guaranteed.'],
  ['exports', 'e', 'cs¬exportcount', N, 'Segments exported by the reports guaranteed.'],
  ['bundleLength', 'l', 'cs¬bundlelen', N, 'Octets of the audit bundles of the reports guaranteed.'],
  ['gasUsed', 'u', 'cs¬gasused', String.raw`\R{set.gas}`, 'Gas used by refinement in the reports guaranteed.'],
]
const serviceRows: FieldRow[] = [
  ['provided', 'p', 'ss¬provision', String.raw`\tuple{${N}, ${N}}`, 'Preimages provided to the service: count and octets.'],
  ['refined', 'r', 'ss¬refinement', String.raw`\tuple{${N}, \R{set.gas}}`, 'Work-digests of the service in reports guaranteed: count and refinement gas.'],
  ['imports', 'i', 'ss¬importcount', N, 'Segments imported.'],
  ['extrinsicCount', 'x', 'ss¬xtcount', N, 'Extrinsic blobs used.'],
  ['extrinsicSize', 'z', 'ss¬xtsize', N, 'Octets of extrinsic used.'],
  ['exports', 'e', 'ss¬exportcount', N, 'Segments exported.'],
  ['accumulated', 'a', 'ss¬accumulation', String.raw`\tuple{${N}, ${N}, \R{set.gas}}`, 'Accumulation: digests and transfers accumulated, and gas used.'],
]

const V = String.raw`\R{state.pi.V}`
const I = String.raw`\F{header.authorIndex}{\H}`
const d = String.raw`\mathbf{d}`
const r = String.raw`\mathbf{r}`

export const statistics: Def[] = [
  {
    id: 'state.pi',
    kind: 'state',
    sym: String.raw`\activity`,
    name: String.raw`\mathit{statistics}`,
    nameSource: 'ours',
    macro: 'activity',
    type: String.raw`\tuple{\sequence[\R{set.valCount}]{\R{validatorStats}}, \sequence[\R{set.valCount}]{\R{validatorStats}}, \sequence[\R{const.C}]{\R{coreStats}}, \dictionary{\R{set.serviceId}}{\R{serviceStats}}}`,
    body: lines(String.raw`\R{state.pi} \equiv \big(\R{state.pi.V}, \R{state.pi.L},`, String.raw`\quad \R{state.pi.C}, \R{state.pi.S}\big)`),
    paper: String.raw`\activity \equiv \tup{\valstatsaccumulator, \valstatsprevious, \corestats, \servicestats}`,
    summary: 'Activity statistics, for the staking system to reward validators: per validator over this and the last epoch, and per core and per service for the latest block.',
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },
  {
    id: 'validatorStats',
    kind: 'record',
    sym: 'v',
    name: String.raw`\mathbf{ValidatorStats}`,
    nameSource: 'ours',
    fields: valRows.map(([n]) => `validatorStats.${n}`),
    paper: String.raw`\tuple{\isa{\vs¬blocks}{\N}, \isa{\vs¬tickets}{\N}, \isa{\vs¬preimagecount}{\N}, \isa{\vs¬preimagesize}{\N}, \isa{\vs¬guarantees}{\N}, \isa{\vs¬assurances}{\N}}`,
    summary: 'One validator\'s activity over an epoch.',
    notes: ['Only on-chain activity is counted; GRANDPA, BEEFY and auditing work are not visible to the chain.'],
    remarks: ['Name ours: the paper writes the tuple type inline.'],
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },
  ...fieldsOf('validatorStats', 'v', valRows, G.validators, '13.1 Validator Activity'),
  ...(
    [
      ['state.pi.V', String.raw`\valstatsaccumulator`, 'validatorStats', 'valstatsaccumulator', String.raw`|\R{state.pi.V}| = |\R{state.kappa}|`, 'The validators\' activity in the current epoch so far.'],
      ['state.pi.L', String.raw`\valstatsprevious`, 'previousValidatorStats', 'valstatsprevious', String.raw`|\R{state.pi.L}| = |\R{state.lambda}|`, 'The validators\' activity in the previous epoch.'],
    ] as const
  ).map(
    ([id, sym, name, macro, size, summary]): Def => ({
      id,
      kind: 'state',
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      macro,
      type: String.raw`\sequence[\R{set.valCount}]{\R{validatorStats}}`,
      notes: [`It has one entry per validator: $${size}$.`],
      paper: String.raw`\tuple{\valstatsaccumulator, \valstatsprevious} \in \sequence{\tuple{\isa{\vs¬blocks}{\N}, \dots}}^2 ,\quad \len{\valstatsaccumulator} = \len{\activeset} ,\ \len{\valstatsprevious} = \len{\previousset}`,
      summary,
      group: G.validators,
      source: s('13.1 Validator Activity'),
    }),
  ),
  {
    id: 'state.pi.V.dagger',
    kind: 'intermediate',
    sym: String.raw`\valstatsaccumulator^\dagger`,
    name: String.raw`\mathit{validatorStats}^\dagger`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{set.valCount}]{\R{validatorStats}}`,
    body: lines(
      String.raw`\R{state.pi.V.dagger} \equiv ${V} \text{ except } \forall v \in \R{set.N}_{|\R{state.kappa}|} :`,
      String.raw`\quad \F{validatorStats.assurances}{\R{state.pi.V.dagger}[v]} = \F{validatorStats.assurances}{${V}[v]}`,
      String.raw`\qquad + (\exists a \in \R{xt.assurances} : \F{assurance.validator}{a} = v)`,
    ),
    paper: String.raw`\valstatsaccumulator^\dagger \equiv \valstatsaccumulator \text{ except } \forall v \in \Nmax{\len{\activeset}}: \valstatsaccumulator^\dagger\subb{v}_\vs¬assurances = \valstatsaccumulator\subb{v}_\vs¬assurances + (\exists a \in \xtassurances : a_\xa¬assurer = v)`,
    summary: 'Credit assurances first, to the validators of the epoch in which they were made.',
    notes: ['A Boolean added to a number counts as 1 when true, 0 when false (Conventions).'],
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },
  {
    id: 'state.pi.L.next',
    kind: 'function',
    sym: String.raw`\tup{\valstatsaccumulator^\ddagger, \valstatsprevious'}`,
    name: String.raw`\mathit{epochRollover}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence[\R{set.valCount}]{\R{validatorStats}}, \sequence[\R{set.valCount}]{\R{validatorStats}}}`,
    body: lines(
      ...cases(String.raw`\tup{\R{state.pi.V.ddagger}, \R{state.pi.L.next}}`, [
        [String.raw`\tup{\R{state.pi.V.dagger}, \R{state.pi.L}}`, String.raw`\text{if } \R{derived.epochNext} = \R{derived.epoch}`],
        [String.raw`\tup{\sq{\tup{0, 0, 0, 0, 0, 0}}_{|\R{state.kappa.next}|}, \R{state.pi.V.dagger}}`, String.raw`\text{otherwise}`],
      ]),
    ),
    paper: String.raw`\tup{\valstatsaccumulator^\ddagger, \valstatsprevious'} \equiv \begin{cases} \tup{\valstatsaccumulator^\dagger, \valstatsprevious} &\when e' = e \\ \tup{\sq{\tup{0, \dots}, \dots}, \valstatsaccumulator^\dagger} &\otherwise \end{cases} \where e = \ffrac{\thetime}{\Cepochlen} ,\ e' = \ffrac{\thetime'}{\Cepochlen}`,
    summary: 'At a new epoch, the current statistics become the previous ones and counting restarts from zero.',
    remarks: ['Open issue: [Q-STA-3] The length of the fresh, all-zero sequence is not stated. Read here: one entry per validator of the new epoch, $|\\R{state.kappa.next}|$, as the update after it requires.'],
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },
  {
    id: 'state.pi.V.ddagger',
    kind: 'intermediate',
    sym: String.raw`\valstatsaccumulator^\ddagger`,
    name: String.raw`\mathit{validatorStats}^\ddagger`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{set.valCount}]{\R{validatorStats}}`,
    body: String.raw`\R{state.pi.V.ddagger} \equiv \text{the first component of } \R{state.pi.L.next}`,
    summary: 'The validator statistics after the epoch rollover; defined together with $\\R{state.pi.L.next}$ by $\\R{state.pi.L.next}$.',
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },
  {
    id: 'state.pi.V.next',
    kind: 'function',
    sym: String.raw`\valstatsaccumulator'`,
    name: String.raw`\mathit{validatorStats}'`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{set.valCount}]{\R{validatorStats}}`,
    body: lines(
      String.raw`\R{state.pi.V.next} \equiv \R{state.pi.V.ddagger} \text{ except } \forall v \in \R{set.N}_{|\R{state.kappa.next}|} :`,
      String.raw`\quad \F{validatorStats.blocks}{\mathbf{w}'} = \F{validatorStats.blocks}{\mathbf{w}} + a`,
      String.raw`\quad \F{validatorStats.tickets}{\mathbf{w}'} = \F{validatorStats.tickets}{\mathbf{w}} + a \cdot |\R{xt.tickets}|`,
      String.raw`\quad \F{validatorStats.preimages}{\mathbf{w}'} = \F{validatorStats.preimages}{\mathbf{w}} + a \cdot |\R{xt.preimages}|`,
      String.raw`\quad \F{validatorStats.preimageOctets}{\mathbf{w}'} = \F{validatorStats.preimageOctets}{\mathbf{w}}`,
      String.raw`\qquad + a \cdot \textstyle\sum_{\tup{s, \mathbf{p}} \in \R{xt.preimages}} |\mathbf{p}|`,
      String.raw`\quad \F{validatorStats.guarantees}{\mathbf{w}'} = \F{validatorStats.guarantees}{\mathbf{w}}`,
      String.raw`\qquad + (\F{validatorKey.ed25519}{\R{state.kappa.next}[v]} \in \R{derived.reporters})`,
      String.raw`\text{where } \mathbf{w} = \R{state.pi.V.ddagger}[v],\quad \mathbf{w}' = \R{state.pi.V.next}[v]`,
      String.raw`\quad a = [v = ${I}]`,
    ),
    paper: String.raw`\begin{aligned}
&\valstatsaccumulator' \equiv \valstatsaccumulator^\ddagger \text{ except } \forall v \in \Nmax{\len{\activeset'}}: \\
&\valstatsaccumulator'\subb{v}_\vs¬blocks = \valstatsaccumulator^\ddagger\subb{v}_\vs¬blocks + (v = \H_\¬authorindex) ,\quad \valstatsaccumulator'\subb{v}_\vs¬tickets = \valstatsaccumulator^\ddagger\subb{v}_\vs¬tickets + \begin{cases} \len{\xttickets} &\when v = \H_\¬authorindex \\ 0 &\otherwise \end{cases} \\
&\valstatsaccumulator'\subb{v}_\vs¬preimagecount = \valstatsaccumulator^\ddagger\subb{v}_\vs¬preimagecount + \begin{cases} \len{\xtpreimages} &\when v = \H_\¬authorindex \\ 0 &\otherwise \end{cases} ,\quad \valstatsaccumulator'\subb{v}_\vs¬preimagesize = \valstatsaccumulator^\ddagger\subb{v}_\vs¬preimagesize + \begin{cases} \sum_{\mathbf{p} \in \xtpreimages}\len{\mathbf{p}_\xp¬data} &\when v = \H_\¬authorindex \\ 0 &\otherwise \end{cases} \\
&\valstatsaccumulator'\subb{v}_\vs¬guarantees = \valstatsaccumulator^\ddagger\subb{v}_\vs¬guarantees + (\activeset'\subb{v}_\vk¬ed \in \reporters)
\end{aligned}`,
    summary: 'Credit this block\'s author with the block, its tickets and preimages, and every validator who signed a guarantee in it.',
    notes: [
      '$a = [v = I]$ is 1 if $v$ is the author and 0 otherwise; the paper writes these as cases.',
      'Reporters of the previous epoch are not credited, since only keys of $\\R{state.kappa.next}$ are checked (Q-REP-9).',
    ],
    remarks: ['$\\mathbf{w}$ and $\\mathbf{w}\'$ abbreviate the validator\'s entry before and after this update; the paper writes them out.'],
    group: G.validators,
    source: s('13.1 Validator Activity'),
  },

  // ───────────────────────── cores and services
  {
    id: 'coreStats',
    kind: 'record',
    sym: 'c',
    name: String.raw`\mathbf{CoreStats}`,
    nameSource: 'ours',
    fields: coreRows.map(([n]) => `coreStats.${n}`),
    paper: String.raw`\tuple{\isa{\cs¬daload}{\N}, \isa{\cs¬popularity}{\N}, \isa{\cs¬importcount}{\N}, \isa{\cs¬xtcount}{\N}, \isa{\cs¬xtsize}{\N}, \isa{\cs¬exportcount}{\N}, \isa{\cs¬bundlelen}{\N}, \isa{\cs¬gasused}{\gas}}`,
    summary: 'One core\'s activity in the latest block.',
    remarks: ['Name ours: the paper writes the tuple type inline.'],
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  ...fieldsOf('coreStats', 'c', coreRows, G.cores, '13.2 Cores and Services'),
  {
    id: 'serviceStats',
    kind: 'record',
    sym: 's',
    name: String.raw`\mathbf{ServiceStats}`,
    nameSource: 'ours',
    fields: serviceRows.map(([n]) => `serviceStats.${n}`),
    paper: String.raw`\tuple{\isa{\ss¬provision}{\tup{\N, \N}}, \isa{\ss¬refinement}{\tup{\N, \gas}}, \isa{\ss¬importcount}{\N}, \isa{\ss¬xtcount}{\N}, \isa{\ss¬xtsize}{\N}, \isa{\ss¬exportcount}{\N}, \isa{\ss¬accumulation}{\tup{\N, \N, \gas}}}`,
    summary: 'One service\'s activity in the latest block.',
    remarks: ['Name ours: the paper writes the tuple type inline.'],
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  ...fieldsOf('serviceStats', 's', serviceRows, G.cores, '13.2 Cores and Services'),
  {
    id: 'state.pi.C',
    kind: 'state',
    sym: String.raw`\corestats`,
    name: String.raw`\mathit{coreStats}`,
    nameSource: 'ours',
    macro: 'corestats',
    type: String.raw`\sequence[\R{const.C}]{\R{coreStats}}`,
    paper: String.raw`\corestats \in \sequence[\Ccorecount]{\tuple{\isa{\cs¬daload}{\N}, \dots}}`,
    summary: 'The cores\' activity in the latest block.',
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  {
    id: 'state.pi.S',
    kind: 'state',
    sym: String.raw`\servicestats`,
    name: String.raw`\mathit{serviceStats}`,
    nameSource: 'ours',
    macro: 'servicestats',
    type: String.raw`\dictionary{\R{set.serviceId}}{\R{serviceStats}}`,
    paper: String.raw`\servicestats \in \dictionary{\serviceid}{\tuple{\isa{\ss¬provision}{\tup{\N, \N}}, \dots}}`,
    summary: 'The activity of the services active in the latest block.',
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  {
    id: 'state.pi.C.next',
    kind: 'function',
    sym: String.raw`\corestats'`,
    name: String.raw`\mathit{coreStats}'`,
    nameSource: 'ours',
    type: String.raw`\sequence[\R{const.C}]{\R{coreStats}}`,
    body: lines(
      String.raw`\forall c \in \R{set.coreIndex} : \R{state.pi.C.next}[c] \equiv \tup{D(c), p, i, x, z, e, L(c), u}`,
      String.raw`\text{where } p = \textstyle\sum_{a \in \R{xt.assurances}} \F{assurance.bits}{a}[c]`,
      String.raw`\quad \tup{i, x, z, e, u} = \textstyle\sum_{${d} \in \F{workReport.digests}{${r}},\ ${r} \in \R{derived.incoming},\ \F{workReport.coreIndex}{${r}} = c}`,
      String.raw`\qquad \big(\F{workDigest.importCount}{${d}}, \F{workDigest.extrinsicCount}{${d}}, \F{workDigest.extrinsicSize}{${d}},`,
      String.raw`\qquad\ \ \F{workDigest.exportCount}{${d}}, \F{workDigest.gasUsed}{${d}}\big)`,
      String.raw`\quad L(c) = \textstyle\sum_{${r} \in \R{derived.incoming},\ \F{workReport.coreIndex}{${r}} = c} \F{avspec.bundleLength}{\F{workReport.packageSpec}{${r}}}`,
      String.raw`\quad D(c) = \textstyle\sum_{${r} \in \R{derived.available},\ \F{workReport.coreIndex}{${r}} = c}`,
      String.raw`\qquad \big(\F{avspec.bundleLength}{\mathbf{s}} + \R{const.WG} \lceil \F{avspec.exportCount}{\mathbf{s}} \cdot \tfrac{65}{64} \rceil\big)`,
      String.raw`\qquad \text{with } \mathbf{s} = \F{workReport.packageSpec}{${r}}`,
    ),
    paper: String.raw`\begin{aligned}
&\forall c \in \coreindex : \corestats'\subb{c} \equiv \tup{\is{\cs¬importcount}{R(c)_\¬importcount}, \is{\cs¬xtcount}{R(c)_\¬xtcount}, \is{\cs¬xtsize}{R(c)_\¬xtsize}, \is{\cs¬exportcount}{R(c)_\¬exportcount}, \is{\cs¬gasused}{R(c)_\¬gasused}, \is{\cs¬bundlelen}{L(c)}, \is{\cs¬daload}{D(c)}, \is{\cs¬popularity}{\textstyle \sum_{a \in \xtassurances} a_\xa¬availabilities\subb{c}}} \\
&\where R(c \in \coreindex) \equiv \sum_{\wdX \in \wrX_\wr¬digests, \wrX \in \incomingreports, \wrX_\wr¬core = c} \tup{\wdX_\¬importcount, \wdX_\¬xtcount, \wdX_\¬xtsize, \wdX_\¬exportcount, \wdX_\¬gasused,} \\
&\also L(c \in \coreindex) \equiv \sum_{\wrX \in \incomingreports, \wrX_\wr¬core = c} (\wrX_\wr¬avspec)_\as¬bundlelen ,\quad D(c \in \coreindex) \equiv \sum_{\wrX \in \justbecameavailable, \wrX_\wr¬core = c} (\wrX_\wr¬avspec)_\as¬bundlelen + \Csegmentsize\ceil{(\wrX_\wr¬avspec)_\as¬segcount\nicefrac{65}{64}}
\end{aligned}`,
    summary: 'Each core\'s activity in this block: the data that became available on it, its assurances, and the totals of the reports guaranteed on it.',
    notes: [
      'A sum of tuples is taken component by component.',
      'Paper reorders: the paper lists the components imports first and the availability load last; here they follow the record.',
      'Exported segments are counted with their proof pages: one page of 64 hashes for every 64 segments.',
    ],
    remarks: [
      'Corrected: [Q-STA-1] The paper\'s tuple in $R(c)$ has a stray trailing comma, and its components are named by fields of no record; here they are destructured as $\\tup{i, x, z, e, u}$.',
      'Corrected: [Q-STA-2] The paper\'s $D(c)$ has no parentheses around the summand, so the segment term would be outside the sum; the reading is that each report contributes both.',
    ],
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  {
    id: 'state.pi.S.next',
    kind: 'function',
    sym: String.raw`\servicestats'`,
    name: String.raw`\mathit{serviceStats}'`,
    nameSource: 'ours',
    type: String.raw`\dictionary{\R{set.serviceId}}{\R{serviceStats}}`,
    body: lines(
      String.raw`\R{state.pi.S.next} \equiv \set{\build{s \mapsto \tup{\mathbf{p}(s), \tup{n, u}, i, x, z, e, \mathbf{a}(s)}}{s \in \mathbf{s}}}`,
      String.raw`\text{where } \tup{n, u, i, x, z, e} = \textstyle\sum_{${d} \in \F{workReport.digests}{${r}},\ ${r} \in \R{derived.incoming},\ \F{workDigest.service}{${d}} = s}`,
      String.raw`\qquad \big(1, \F{workDigest.gasUsed}{${d}}, \F{workDigest.importCount}{${d}},`,
      String.raw`\qquad\ \ \F{workDigest.extrinsicCount}{${d}}, \F{workDigest.extrinsicSize}{${d}}, \F{workDigest.exportCount}{${d}}\big)`,
      String.raw`\quad \mathbf{p}(s) = \textstyle\sum_{\tup{s', \mathbf{d}} \in \R{xt.preimages},\ s' = s} \tup{1, |\mathbf{d}|}`,
      String.raw`\quad \mathbf{a}(s) = \R{fn.subIfNone}(\R{derived.accStats}[s], \tup{0, 0, 0})`,
      String.raw`\quad \mathbf{s} = \mathbf{s}^R \cup \mathbf{s}^P \cup \R{fn.keys}(\R{derived.accStats})`,
      String.raw`\quad \mathbf{s}^R = \set{\build{\F{workDigest.service}{${d}}}{${d} \in \F{workReport.digests}{${r}},\ ${r} \in \R{derived.incoming}}}`,
      String.raw`\quad \mathbf{s}^P = \set{\build{s}{\exists x : \tup{s, x} \in \R{xt.preimages}}}`,
    ),
    paper: String.raw`\begin{aligned}
&\forall s \in \local¬servicesactive : \servicestats'\subb{s} \equiv \tup{\is{\ss¬importcount}{R(s)_\¬importcount}, \is{\ss¬xtcount}{R(s)_\¬xtcount}, \is{\ss¬xtsize}{R(s)_\¬xtsize}, \is{\ss¬exportcount}{R(s)_\¬exportcount}, \is{\ss¬refinement}{\tup{R(s)_\local¬counter, R(s)_\¬gasused}}, \is{\ss¬provision}{\sum_{\mathbf{p} \in \xtpreimages, \mathbf{p}_\xp¬serviceindex = s}\tup{1, \len{\mathbf{p}_\xp¬data}}}, \is{\ss¬accumulation}{\subifnone{\accumulationstatistics\subb{s}, \tup{0, 0, 0}}}} \\
&\where \local¬servicesactive = \local¬servicesreported \cup \local¬servicesprovided \cup \keys{\accumulationstatistics} ,\quad \local¬servicesreported = \set{\build{\wdX_\wd¬serviceindex}{\wdX \in \wrX_\wr¬digests, \wrX \in \incomingreports}} ,\quad \local¬servicesprovided = \set{\build{s}{\exists x: \tup{s, x} \in \xtpreimages}} \\
&\also R(s \in \serviceid) \equiv \sum_{\wdX \in \wrX_\wr¬digests, \wrX \in \incomingreports, \wdX_\wd¬serviceindex = s} \tup{\is{\local¬counter}{1}, \wdX_\wd¬gasused, \wdX_\wd¬importcount, \wdX_\wd¬xtcount, \wdX_\wd¬xtsize, \wdX_\wd¬exportcount}
\end{aligned}`,
    summary: 'Each service active in this block: reported, provided a preimage, or accumulated, with its totals.',
    notes: ['Paper reorders: the paper lists the components imports first and provisions and accumulation last; here they follow the record.'],
    remarks: ['Open issue: [Q-STA-4] The paper defines $\\R{state.pi.S.next}[s]$ for $s \\in \\mathbf{s}$ and does not say whether other services keep their entries. Read here: the dictionary holds exactly the services in $\\mathbf{s}$, as for the per-block core statistics.'],
    group: G.cores,
    source: s('13.2 Cores and Services'),
  },
  {
    id: 'state.pi.next',
    kind: 'function',
    sym: String.raw`\activity'`,
    name: String.raw`\mathit{statistics}'`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence[\R{set.valCount}]{\R{validatorStats}}, \sequence[\R{set.valCount}]{\R{validatorStats}}, \sequence[\R{const.C}]{\R{coreStats}}, \dictionary{\R{set.serviceId}}{\R{serviceStats}}}`,
    body: lines(String.raw`\R{state.pi.next} \equiv \big(\R{state.pi.V.next}, \R{state.pi.L.next},`, String.raw`\quad \R{state.pi.C.next}, \R{state.pi.S.next}\big)`),
    summary: 'The posterior statistics.',
    group: G.cores,
    source: s('13.1 Validator Activity'),
  },
]
