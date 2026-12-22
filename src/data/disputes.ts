import type { Def } from '../model/types'
import { cases, lines } from './layout'

/** §10 Disputes, Verdicts and Judgments (judgments.tex). */
const file = 'text/judgments.tex'
const s = (section: string) => ({ section, file })
const idx = { section: 'Index of Notation', file: 'text/definitions.tex' }

const G = {
  state: 'Disputes state',
  extrinsic: 'Disputes extrinsic',
  verdicts: 'Verdicts and offenders',
}

type FieldRow = [name: string, sub: string, macro: string, type: string, summary: string]
const record = (id: string, sym: string, name: string, rows: FieldRow[], paper: string, summary: string, section: string, extra: Partial<Def> = {}): Def[] => [
  {
    id,
    kind: 'record',
    sym,
    name: String.raw`\mathbf{${name}}`,
    nameSource: 'ours',
    fields: rows.map(([n]) => `${id}.${n}`),
    paper,
    summary,
    remarks: ['Name ours: the paper writes the tuple type inline, with no names for its components.'],
    group: G.extrinsic,
    source: s(section),
    ...extra,
  },
  ...rows.map(
    ([n, sub, macro, type, summ]): Def => ({
      id: `${id}.${n}`,
      kind: 'field',
      of: id,
      sub,
      sym: `${sym}_{${sub}}`,
      name: String.raw`\mathsf{${n}}`,
      nameSource: 'ours',
      macro,
      type,
      summary: summ,
      group: G.extrinsic,
      source: s(section),
    }),
  ),
]

const H = String.raw`\R{set.H}`
const bool = String.raw`\R{set.bool}`
const sig = String.raw`\R{set.edSignature}`
const edKey = String.raw`\R{set.edKey}`
const v = String.raw`\R{derived.verdicts}`
const psi = (x: string) => String.raw`\R{state.psi.${x}}`

const setNext = (x: string, sym: string, name: string, val: string, summary: string): Def => ({
  id: `state.psi.${x}.next`,
  kind: 'function',
  sym: `${sym}'`,
  name: String.raw`\mathit{${name}}'`,
  nameSource: 'ours',
  type: String.raw`\R{fn.powerset}(${H})`,
  body: String.raw`\R{state.psi.${x}.next} \equiv ${psi(x)} \cup \set{\build{r}{\tup{r, ${val}} \in ${v}}}`,
  paper: String.raw`${sym}' \equiv ${sym} \cup \set{\build{\vs¬reporthash}{\tup{\vs¬reporthash, ${val === String.raw`\R{const.none}` ? String.raw`\none` : val}} \in \verdicts}}`,
  summary,
  group: G.verdicts,
  source: s('10.3 Verdicts'),
})

export const disputes: Def[] = [
  // ───────────────────────── state
  {
    id: 'state.psi',
    kind: 'state',
    sym: String.raw`\disputes`,
    name: String.raw`\mathit{disputes}`,
    nameSource: 'macro',
    macro: 'disputes',
    type: String.raw`\tuple{\R{fn.powerset}(${H}), \R{fn.powerset}(${H}), \R{fn.powerset}(${H}), \R{fn.powerset}(${edKey})}`,
    body: String.raw`\R{state.psi} \equiv \tup{${psi('G')}, ${psi('B')}, ${psi('W')}, ${psi('O')}}`,
    paper: String.raw`\disputes \equiv \tup{\goodset, \badset, \wonkyset, \offenders}`,
    summary: 'The judgments so far: reports judged good, bad or impossible to judge, and the validators found to have misjudged.',
    remarks: ['Type stated by us: the paper gives the component types in prose only (Q-DIS-6).'],
    group: G.state,
    source: s('10.1 The State'),
  },
  ...(
    [
      ['G', String.raw`\goodset`, 'goodReports', 'goodset', H, 'The hashes of the work-reports judged valid.'],
      ['B', String.raw`\badset`, 'badReports', 'badset', H, 'The hashes of the work-reports judged invalid.'],
      ['W', String.raw`\wonkyset`, 'wonkyReports', 'wonkyset', H, 'The hashes of the work-reports it appears impossible to judge.'],
      ['O', String.raw`\offenders`, 'offenders', 'offenders', edKey, 'The Ed25519 keys of the validators found to have misjudged a report or guaranteed an invalid one.'],
    ] as const
  ).map(
    ([x, sym, name, macro, el, summary]): Def => ({
      id: `state.psi.${x}`,
      kind: 'state',
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      macro,
      type: String.raw`\R{fn.powerset}(${el})`,
      summary,
      remarks: ['Type stated by us: the paper gives it in prose only (Q-DIS-6).'],
      group: G.state,
      source: s('10.1 The State'),
    }),
  ),

  // ───────────────────────── extrinsic
  {
    id: 'xt.disputes',
    kind: 'parameter',
    sym: String.raw`\xtdisputes`,
    name: String.raw`\mathit{disputesExtrinsic}`,
    nameSource: 'ours',
    macro: 'xtdisputes',
    type: String.raw`\tuple{\sequence[:\R{const.NV}]{\R{verdict}}, \sequence[:\R{const.NO}]{\R{culprit}}, \sequence[:\R{const.NO}]{\R{fault}}}`,
    body: String.raw`\R{xt.disputes} \equiv \tup{\R{xt.verdicts}, \R{xt.culprits}, \R{xt.faults}}`,
    paper: String.raw`\xtdisputes \equiv \tuple{\xtverdicts, \xtculprits, \xtfaults}`,
    summary: 'The disputes extrinsic: verdicts, and proofs of offenses (culprits and faults).',
    notes: ['An input, not computed: the author of the block puts it in, as part of $\\R{extrinsic}$. It is empty in most blocks.'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  },
  ...(
    [
      ['const.NV', String.raw`\Cmaxextrinsicverdicts`, 'MAX\\_VERDICTS', 'Cmaxextrinsicverdicts', 'The maximum number of verdicts in a block.'],
      ['const.NO', String.raw`\Cmaxextrinsicoffenses`, 'MAX\\_OFFENSES', 'Cmaxextrinsicoffenses', 'The maximum number of culprits, and of faults, in a block.'],
    ] as const
  ).map(
    ([id, sym, name, macro, summary]): Def => ({
      id,
      kind: 'constant',
      sym,
      name: String.raw`\mathrm{${name}}`,
      nameSource: 'ours',
      macro,
      type: String.raw`\R{set.N}`,
      body: String.raw`\R{${id}} \equiv 16`,
      paper: String.raw`${sym} = 16`,
      summary,
      group: G.extrinsic,
      source: idx,
    }),
  ),
  ...record(
    'judgment',
    'j',
    'Judgment',
    [
      ['valid', 'v', 'xvj¬validity', bool, 'Whether the validator judged the report valid.'],
      ['index', 'i', 'xvj¬judgeindex', String.raw`\R{set.N}`, 'The judging validator\'s index in the verdict\'s validator set.'],
      ['signature', 's', 'xvj¬signature', sig, 'The validator\'s signature.'],
    ],
    String.raw`\tuple{\set{\top, \bot}, \N, \edsignaturebase}`,
    'One validator\'s judgment of a report.',
    '10.2 Extrinsic',
  ),
  ...record(
    'verdict',
    String.raw`\mathbf{v}`,
    'Verdict',
    [
      ['reportHash', 'r', 'xv¬reporthash', H, 'The hash of the work-report judged.'],
      ['epoch', 'a', 'xv¬epochindex', String.raw`\R{set.N}`, 'The epoch whose validators judged: the prior state\'s epoch or the one before.'],
      ['judgments', String.raw`\mathbf{j}`, 'xv¬judgments', String.raw`\sequence{\R{judgment}}`, 'The judgments.'],
    ],
    String.raw`\tuple{\hash, \ffrac{\thetime}{\Cepochlen} - \N_2, \sequence{\tuple{\set{\top, \bot}, \N, \edsignaturebase}}}`,
    'A verdict: a report hash and the judgments of two thirds plus one of an epoch\'s validators.',
    '10.2 Extrinsic',
    { notes: ['The epoch is $\\lfloor \\R{state.tau} \\div \\R{const.E} \\rfloor$ or one less; in epoch 0 only the former, as the value must be a natural (Q-DIS-7).'] },
  ),
  ...record(
    'culprit',
    'c',
    'Culprit',
    [
      ['reportHash', 'r', 'xc¬reporthash', H, 'The hash of the invalid work-report.'],
      ['key', 'f', 'xc¬offenderindex', edKey, 'The Ed25519 key of the guarantor who signed it.'],
      ['signature', 's', 'xc¬signature', sig, 'The guarantor\'s signature on the report.'],
    ],
    String.raw`\tuple{\hash, \edkey, \edsignaturebase}`,
    'A culprit: proof that a validator guaranteed a report found invalid.',
    '10.2 Extrinsic',
    { notes: ['The paper\'s macro calls the key an index; it is a key (Q-DIS-10).'] },
  ),
  ...record(
    'fault',
    'f',
    'Fault',
    [
      ['reportHash', 'r', 'xf¬reporthash', H, 'The hash of the work-report.'],
      ['valid', 'v', 'xf¬validity', bool, 'The validator\'s judgment of it.'],
      ['key', 'f', 'xf¬offenderindex', edKey, 'The Ed25519 key of the validator.'],
      ['signature', 's', 'xf¬signature', sig, 'The validator\'s signature on the judgment.'],
    ],
    String.raw`\tuple{\hash, \set{\top,\bot}, \edkey, \edsignaturebase}`,
    'A fault: proof that a validator judged a report contrary to its verdict.',
    '10.2 Extrinsic',
  ),
  ...(
    [
      ['xt.verdicts', String.raw`\xtverdicts`, 'verdicts', 'xtverdicts', String.raw`\sequence[:\R{const.NV}]{\R{verdict}}`, String.raw`\xtverdicts \in \sequence[:\Cmaxextrinsicverdicts]{\tuple{\hash, \ffrac{\thetime}{\Cepochlen} - \N_2, \sequence{\tuple{\set{\top, \bot}, \N, \edsignaturebase}}}}`, 'The verdicts in this block: for each disputed report, the judgments that settle whether it is valid.', 'An input, not computed: the author of the block puts it in, as part of $\\R{xt.disputes}$. It must satisfy $\\R{pred.verdictsValid}$.'],
      ['xt.culprits', String.raw`\xtculprits`, 'culprits', 'xtculprits', String.raw`\sequence[:\R{const.NO}]{\R{culprit}}`, String.raw`\xtculprits \in \sequence[:\Cmaxextrinsicoffenses]{\tuple{\hash, \edkey, \edsignaturebase}}`, 'The culprits in this block: proofs that validators guaranteed a report that was found invalid.', 'An input, not computed: the author of the block puts it in, as part of $\\R{xt.disputes}$. It must satisfy $\\R{pred.offensesValid}$.'],
      ['xt.faults', String.raw`\xtfaults`, 'faults', 'xtfaults', String.raw`\sequence[:\R{const.NO}]{\R{fault}}`, String.raw`\xtfaults \in \sequence[:\Cmaxextrinsicoffenses]{\tuple{\hash, \set{\top,\bot}, \edkey, \edsignaturebase}}`, 'The faults in this block: proofs that validators judged a report contrary to its verdict.', 'An input, not computed: the author of the block puts it in, as part of $\\R{xt.disputes}$. It must satisfy $\\R{pred.offensesValid}$ and $\\R{pred.goodVerdictsFaulted}$.'],
    ] as const
  ).map(
    ([id, sym, name, macro, type, paper, summary, note]): Def => ({
      id,
      kind: 'parameter',
      sym,
      name: String.raw`\mathit{${name}}`,
      nameSource: 'ours',
      macro,
      type,
      paper,
      summary,
      notes: [note],
      group: G.extrinsic,
      source: s('10.2 Extrinsic'),
    }),
  ),
  {
    id: 'fn.judges',
    kind: 'function',
    sym: 'K',
    name: String.raw`\mathit{judges}`,
    nameSource: 'ours',
    type: String.raw`\R{set.N} \to \sequence{\R{validatorKey}}`,
    body: lines(
      ...cases(String.raw`\R{fn.judges}(a)`, [
        [String.raw`\R{state.kappa}`, String.raw`\text{if } a = \lfloor \R{state.tau} \div \R{const.E} \rfloor`],
        [String.raw`\R{state.lambda}`, String.raw`\text{otherwise}`],
      ]),
    ),
    paper: String.raw`K(\xv¬epochindex) \equiv \begin{cases} \activeset &\when \xv¬epochindex = \ffrac{\thetime}{\Cepochlen}\\ \previousset &\otherwise \end{cases}`,
    summary: 'The validators who judge in a verdict of epoch $a$: the current ones, or the previous ones.',
    remarks: ['Name ours: the paper calls it $K$ (Q-DIS-8).'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  },
  token('const.Xvalid', String.raw`\Xvalid`, 'X\\_VALID', 'Xvalid', String.raw`\token{\$jam\_valid}`, 'The signing context of a positive judgment.'),
  token('const.Xinvalid', String.raw`\Xinvalid`, 'X\\_INVALID', 'Xinvalid', String.raw`\token{\$jam\_invalid}`, 'The signing context of a negative judgment.'),
  {
    id: 'fn.judgmentContext',
    kind: 'function',
    sym: String.raw`\mathsf{X}_v`,
    name: String.raw`\mathit{judgmentContext}`,
    nameSource: 'ours',
    macro: 'Xvalidif',
    type: String.raw`${bool} \to \R{set.B}`,
    body: lines(
      ...cases(String.raw`\R{fn.judgmentContext}(v)`, [
        [String.raw`\R{const.Xvalid}`, String.raw`\text{if } v = \top`],
        [String.raw`\R{const.Xinvalid}`, String.raw`\text{if } v = \bot`],
      ]),
    ),
    summary: 'The signing context of a judgment, by its value.',
    remarks: ['The paper writes $\\mathsf{X}_v$, indexing the two contexts by the judgment.'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  },
  {
    id: 'pred.verdictsValid',
    kind: 'predicate',
    sym: String.raw`V_{\mathbf{E}_V}`,
    name: String.raw`\mathit{verdictsValid}`,
    nameSource: 'ours',
    body: lines(
      String.raw`\forall \tup{r, a, \mathbf{j}} \in \R{xt.verdicts} :`,
      String.raw`\quad |\mathbf{j}| = \lfloor \tfrac{2}{3}|\mathbf{k}| \rfloor + 1`,
      String.raw`\quad \wedge\ \forall \tup{v, i, s} \in \mathbf{j} : i < |\mathbf{k}|`,
      String.raw`\qquad \wedge\ s \in ${sig}_{\F{validatorKey.ed25519}{\mathbf{k}[i]}}\langle \R{fn.judgmentContext}(v) \concat r \rangle`,
      String.raw`\quad \wedge\ \mathbf{j} = \sqorderuniqby{i}{\tup{v, i, s} \in \mathbf{j}}`,
      String.raw`\quad \text{where } \mathbf{k} = \R{fn.judges}(a)`,
      String.raw`\wedge\ \R{xt.verdicts} = \sqorderuniqby{r}{\tup{r, a, \mathbf{j}} \in \R{xt.verdicts}}`,
      String.raw`\wedge\ \set{\build{r}{\tup{r, a, \mathbf{j}} \in \R{xt.verdicts}}}`,
      String.raw`\qquad \R{rel.disjoint} ${psi('G')} \cup ${psi('B')} \cup ${psi('W')}`,
    ),
    paper: String.raw`\begin{aligned}
&\forall \tup{\xv¬reporthash, \xv¬epochindex, \xv¬judgments} \in \xtverdicts : \len{\xv¬judgments} = \floor{\twothirds\len{\mathbf{k}}} + 1 ,\ \forall \tup{\xvj¬validity, \xvj¬judgeindex, \xvj¬signature} \in \xv¬judgments : \xvj¬judgeindex < \len{\mathbf{k}} \wedge \xvj¬signature \in \edsignature{\mathbf{k}[\xvj¬judgeindex]_\vk¬ed}{\Xvalidif{v} \concat \xv¬reporthash} \where \mathbf{k} = K(\xv¬epochindex) \\
&\xtverdicts = \sqorderuniqby{\xv¬reporthash}{\tup{\xv¬reporthash, \xv¬epochindex, \xv¬judgments} \in \xtverdicts} ,\quad \set{\build{\xv¬reporthash}{\tup{\xv¬reporthash, \xv¬epochindex, \xv¬judgments} \in \xtverdicts}} \disjoint \goodset \cup \badset \cup \wonkyset \\
&\forall \tup{\xv¬reporthash, \xv¬epochindex, \xv¬judgments} \in \xtverdicts : \xv¬judgments = \sqorderuniqby{\xvj¬judgeindex}{\tup{\xvj¬validity, \xvj¬judgeindex, \xvj¬signature} \in \xv¬judgments}
\end{aligned}`,
    summary: 'Each verdict has exactly two thirds plus one judgments, validly signed by distinct judges in order; verdicts are ordered by report, and no report was judged before.',
    notes: ['Paper reorders: the paper states the ordering of judgments after the ordering of verdicts.'],
    remarks: ['Name ours: the paper states the conditions without a name.'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  },
  {
    id: 'pred.offensesValid',
    kind: 'predicate',
    sym: String.raw`V_{\mathbf{E}_O}`,
    name: String.raw`\mathit{offensesValid}`,
    nameSource: 'ours',
    body: lines(
      String.raw`\forall \tup{r, f, s} \in \R{xt.culprits} :`,
      String.raw`\quad r \in \R{state.psi.B.next} \wedge f \in \mathbf{k} \wedge s \in ${sig}_{f}\langle \R{const.XG} \concat r \rangle`,
      String.raw`\wedge\ \forall \tup{r, v, f, s} \in \R{xt.faults} :`,
      String.raw`\quad (r \in \R{state.psi.B.next} \Leftrightarrow r \notin \R{state.psi.G.next})`,
      String.raw`\quad \wedge\ (r \notin \R{state.psi.G.next} \Leftrightarrow v)`,
      String.raw`\quad \wedge\ f \in \mathbf{k} \wedge s \in ${sig}_{f}\langle \R{fn.judgmentContext}(v) \concat r \rangle`,
      String.raw`\wedge\ \R{xt.culprits} = \sqorderuniqby{f}{\tup{r, f, s} \in \R{xt.culprits}}`,
      String.raw`\wedge\ \R{xt.faults} = \sqorderuniqby{f}{\tup{r, v, f, s} \in \R{xt.faults}}`,
      String.raw`\text{where } \mathbf{k} = \set{\build{\F{validatorKey.ed25519}{i}}{i \in \R{state.lambda} \cup \R{state.kappa}}}`,
      String.raw`\qquad \setminus ${psi('O')}`,
    ),
    paper: String.raw`\begin{aligned}
&\forall \tup{\xc¬reporthash, \xc¬offenderindex, \xc¬signature} \in \xtculprits : \xc¬reporthash \in \badset' ,\ \xc¬offenderindex \in \mathbf{k} ,\ \xc¬signature \in \edsignature{\xc¬offenderindex}{\Xguarantee \concat \xc¬reporthash} \\
&\forall \tup{\xf¬reporthash, \xf¬validity, \xf¬offenderindex, \xf¬signature} \in \xtfaults : \xf¬reporthash \in \badset' \Leftrightarrow \xf¬reporthash \not\in \goodset' \Leftrightarrow \xf¬validity ,\ \xf¬offenderindex \in \mathbf{k} ,\ \xf¬signature \in \edsignature{\xf¬offenderindex}{\Xvalidif{v} \concat \xf¬reporthash} \\
&\where \mathbf{k} = \set{\build{i_\vk¬ed}{i \in \previousset \cup \activeset}} \setminus \offenders \\
&\xtculprits = \sqorderuniqby{\xc¬offenderindex}{\tup{\xc¬reporthash, \xc¬offenderindex, \xc¬signature} \in \xtculprits} ,\ \xtfaults = \sqorderuniqby{\xf¬offenderindex}{\tup{\xf¬reporthash, \xf¬validity, \xf¬offenderindex, \xf¬signature} \in \xtfaults}
\end{aligned}`,
    summary: 'A culprit guaranteed a report now judged bad; a fault judged a report against its verdict. Each is signed by a current or previous validator not already punished, and each list is ordered by key.',
    notes: [
      'The chained $\\Leftrightarrow$ is read as two equivalences, like chained relations (Q-DIS-3): the report is bad exactly when it is not good, and a fault\'s judgment $v$ was positive exactly when the report is not good.',
      'A bad verdict does not require culprits (Q-DIS-4).',
      'A culprit\'s signature is on the report hash, as a guarantor signs the hash of the report (Q-DIS-9).',
    ],
    remarks: ['Name ours: the paper states the conditions without a name.'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  },

  // ───────────────────────── verdicts
  {
    id: 'derived.verdicts',
    kind: 'intermediate',
    sym: String.raw`\mathbf{v}`,
    name: String.raw`\mathit{verdicts}`,
    nameSource: 'ours',
    type: String.raw`\sequence{\tup{${H}, \set{\top, \bot, \R{const.none}}}}`,
    body: String.raw`${v} \equiv \sq{\build{\tup{r, \R{fn.verdictValue}(a, \mathbf{j})}}{\tup{r, a, \mathbf{j}} \orderedin \R{xt.verdicts}}}`,
    paper: String.raw`\verdicts \in \sequence{\tup{\hash, \set{\top, \bot, \none}}} ,\quad \verdicts \equiv \sq{\build{\tup{\xv¬reporthash, V(\xv¬epochindex, \xv¬judgments)}}{\tup{\xv¬reporthash, \xv¬epochindex, \xv¬judgments} \orderedin \xtverdicts}}`,
    summary: 'The outcome of each verdict: good ($\\top$), bad ($\\bot$) or wonky ($\\R{const.none}$).',
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
  {
    id: 'fn.verdictValue',
    kind: 'function',
    sym: 'V',
    name: String.raw`\mathit{verdictOutcome}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{set.N}, \sequence{\R{judgment}}} \to \set{\top, \bot, \R{const.none}}`,
    body: lines(
      ...cases(String.raw`\R{fn.verdictValue}(a, \mathbf{j})`, [
        [String.raw`\top`, String.raw`\text{if } t = \lfloor \tfrac{2}{3}|\mathbf{k}| \rfloor + 1`],
        [String.raw`\bot`, String.raw`\text{if } t = 0`],
        [String.raw`\R{const.none}`, String.raw`\text{if } t = \lfloor \tfrac{1}{3}|\mathbf{k}| \rfloor`],
      ]),
      String.raw`\text{where } t = \textstyle\sum_{\tup{v, i, s} \in \mathbf{j}} v,\quad \mathbf{k} = \R{fn.judges}(a)`,
    ),
    paper: String.raw`V(\xv¬epochindex, \xv¬judgments) \equiv \begin{cases} \top &\when t = \floor{\twothirds\len{\mathbf{k}}} + 1 \\ \bot &\when t = 0 \\ \none &\when t = \floor{\onethird\len{\mathbf{k}}} \end{cases} \where t = \sum_{\tup{\xvj¬validity, \xvj¬judgeindex, \xvj¬signature} \in \xv¬judgments} \xvj¬validity ,\ \mathbf{k} = K(\xv¬epochindex)`,
    summary: 'A verdict\'s outcome from its number of positive judgments: all of them, none, or exactly one third.',
    notes: [
      'Any other count makes the extrinsic invalid (Q-DIS-5).',
      'These are the decision thresholds, acceptable since at least two thirds plus one validators are assumed live.',
    ],
    remarks: ['Name ours: the paper calls it $V$.'],
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
  {
    id: 'pred.goodVerdictsFaulted',
    kind: 'predicate',
    sym: String.raw`V_{\top}`,
    name: String.raw`\mathit{goodVerdictsHaveFaults}`,
    nameSource: 'ours',
    body: String.raw`\forall \tup{r, \top} \in ${v} : \exists \tup{r, \dots} \in \R{xt.faults}`,
    paper: String.raw`\forall \tup{\¬reporthash, \top} \in \verdicts : \exists \tup{\¬reporthash, \dots} \in \xtfaults`,
    summary: 'A verdict of good must come with at least one fault for the same report: someone who judged it bad.',
    notes: ['A good verdict needs a dispute, that is a negative judgment, to have been raised; that judgment is a fault.'],
    remarks: ['Name ours: the paper states the condition without a name.'],
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
  {
    id: 'state.rho.dagger',
    kind: 'intermediate',
    sym: String.raw`\availassignmentspostjudgment`,
    name: String.raw`\mathit{pendingReports}^\dagger`,
    nameSource: 'ours',
    macro: 'availassignmentspostjudgment',
    type: String.raw`\sequence[\R{const.C}]{\optional{\R{assignment}}}`,
    body: lines(
      ...cases(String.raw`\forall c \in \R{set.coreIndex} : \R{state.rho.dagger}[c]`, [
        [String.raw`\R{const.none}`, String.raw`\text{if } \tup{h, v} \in ${v},\ v \in \set{\bot, \R{const.none}}`],
        [String.raw`\R{state.rho}[c]`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } h = \R{fn.blake2b}(\R{fn.encode}(\F{guarantee.report}{\F{assignment.guarantee}{\R{state.rho}[c]}}))`,
    ),
    paper: String.raw`\forall c \in \coreindex : \availassignmentspostjudgment\subb{c} = \begin{cases} \none &\when \tup{\blake{(\availassignments\subb{c}_\aa¬guarantee)_\g¬workreport}, \vs¬valid} \in \verdicts, \vs¬valid \in \set{\bot, \none} \\ \availassignments\subb{c} &\otherwise \end{cases}`,
    summary: 'The pending reports with any judged bad or wonky removed, cancelling their accumulation.',
    notes: ['An empty core stays empty: the condition is false for it (Q-DIS-2).', 'The report hash is the hash of its encoding (Q-DIS-9).'],
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
  setNext('G', String.raw`\goodset`, 'goodReports', String.raw`\top`, 'Add the reports judged good.'),
  setNext('B', String.raw`\badset`, 'badReports', String.raw`\bot`, 'Add the reports judged bad.'),
  setNext('W', String.raw`\wonkyset`, 'wonkyReports', String.raw`\R{const.none}`, 'Add the reports judged wonky.'),
  {
    id: 'state.psi.O.next',
    kind: 'function',
    sym: String.raw`\offenders'`,
    name: String.raw`\mathit{offenders}'`,
    nameSource: 'ours',
    type: String.raw`\R{fn.powerset}(${edKey})`,
    body: lines(
      String.raw`\R{state.psi.O.next} \equiv ${psi('O')} \cup \set{\build{\F{culprit.key}{c}}{c \in \R{xt.culprits}}}`,
      String.raw`\qquad \cup \set{\build{\F{fault.key}{f}}{f \in \R{xt.faults}}}`,
    ),
    paper: String.raw`\offenders' \equiv \offenders \cup \set{\build{\¬offenderindex}{\tup{\¬offenderindex, \dots} \in \xtculprits}} \cup \set{\build{\¬offenderindex}{\tup{\¬offenderindex, \dots} \in \xtfaults}}`,
    summary: 'Add the keys of the new culprits and faults.',
    remarks: ['Corrected: [Q-DIS-1] The paper\'s pattern $\\tup{f, \\dots}$ binds the first component of a culprit or fault, which is the report hash; the intent is the offender\'s key.'],
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
  {
    id: 'state.psi.next',
    kind: 'function',
    sym: String.raw`\disputes'`,
    name: String.raw`\mathit{disputes}'`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{fn.powerset}(${H}), \R{fn.powerset}(${H}), \R{fn.powerset}(${H}), \R{fn.powerset}(${edKey})}`,
    body: String.raw`\R{state.psi.next} \equiv \tup{\R{state.psi.G.next}, \R{state.psi.B.next}, \R{state.psi.W.next}, \R{state.psi.O.next}}`,
    summary: 'The posterior disputes state.',
    group: G.verdicts,
    source: s('10.3 Verdicts'),
  },
]

function token(id: string, sym: string, name: string, macro: string, value: string, summary: string): Def {
  return {
    id,
    kind: 'constant',
    sym,
    name: String.raw`\mathrm{${name}}`,
    nameSource: 'macro+edited',
    macro,
    type: String.raw`\R{set.B}`,
    body: String.raw`\R{${id}} \equiv ${value}`,
    paper: String.raw`${sym} \equiv ${value}`,
    summary,
    notes: ['The ASCII octets of the string shown.'],
    group: G.extrinsic,
    source: s('10.2 Extrinsic'),
  }
}

/** The offenders marker of the header (§10.4), merged into header.offendersMark. */
export const disputesCompletions: Record<string, Partial<Def>> = {
  'header.offendersMark': {
    body: lines(
      String.raw`\F{header.offendersMark}{\H} \equiv \sq{\build{\F{culprit.key}{c}}{c \orderedin \R{xt.culprits}}}`,
      String.raw`\qquad \concat \sq{\build{\F{fault.key}{f}}{f \orderedin \R{xt.faults}}}`,
    ),
    paper: String.raw`\H_\¬offendersmark \equiv \sq{\build{\¬offenderindex}{\tup{\¬offenderindex,\dots} \orderedin \xtculprits}} \concat \sq{\build{\¬offenderindex}{\tup{\¬offenderindex,\dots} \orderedin \xtfaults}}`,
    source: s('10.4 Header'),
    notes: ['The keys of the offenders that this block\'s disputes extrinsic $\\R{xt.disputes}$ gives proof against: first the culprits, then the faults.'],
    remarks: ['Corrected: [Q-HDR-1] The paper\'s pattern $\\tup{f, \\dots}$ binds the first component, which is the report hash; the intent is the offender\'s key.'],
  },
}
