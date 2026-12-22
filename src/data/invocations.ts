import type { Def } from '../model/types'
import { cases, lines } from './layout'

/**
 * Appendix B.1–B.5: the result constants, the three invocations (Is-Authorized,
 * Refine, Accumulate) with their host-call handlers, the Accumulate context,
 * and the rules every host function follows. The host functions themselves
 * are generated (hostcalls.gen.ts).
 */

const G = { results: 'Host-call results', inv: 'PVM invocations', acc: 'Accumulate invocation', rules: 'Host calls: general' }
const src = (sub: string) => ({ section: `B.${sub}`, file: 'text/pvm_invocations.tex' })
const idx = { section: 'Index of Notation: constants', file: 'text/definitions.tex' }

const cont = String.raw`\blacktriangleright`
const pvm = String.raw`\varrho, \varphi, \mu`
/** The arguments every host function takes, abbreviated in the dispatch tables. */
const args = String.raw`\dots`
const argsNote = 'Each host function is passed $\\varrho, \\varphi, \\mu, \\mathfrak{x}$, written $\\dots$, and the further arguments shown.'
const what = String.raw`\varphi' = \varphi \text{ except } \varphi'_7 = \R{const.WHAT}`
const fallback = (ctx: string): [string, string][] => [
  [String.raw`\tup{\oog, 0, \varphi', \mu, ${ctx}}`, String.raw`\text{else if } \varrho < \R{const.gasunknown}`],
  [String.raw`\tup{${cont}, \varrho - \R{const.gasunknown}, \varphi', \mu, ${ctx}}`, String.raw`\text{otherwise}`],
]

const result = (id: string, name: string, value: string, summary: string, group = G.results): Def => ({
  id,
  kind: 'constant',
  sym: String.raw`\mathtt{${name}}`,
  name: String.raw`\mathtt{${name}}`,
  nameSource: 'paper',
  type: String.raw`\R{set.reg}`,
  body: String.raw`\R{${id}} \equiv ${value}`,
  paper: String.raw`\mathtt{${name}} = ${value}`,
  summary,
  group,
  source: src('1 Host-Call Result Constants'),
})

type FieldRow = [id: string, sub: string, name: string, macro: string, type: string, summary: string]
const fieldsOf = (rec: string, sym: string, rows: FieldRow[], group: string, source: Def['source']): Def[] =>
  rows.map(([id, sub, n, macro, type, summary]) => ({
    id,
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
    source,
  }))

const instRows: FieldRow[] = [
  ['pvmInstance.code', String.raw`\mathfrak{p}`, 'code', 'pg¬code', String.raw`\R{set.B}`, 'The PVM program blob.'],
  ['pvmInstance.ram', String.raw`\mathbf{u}`, 'ram', 'pg¬ram', String.raw`\R{ram}`, 'Its RAM.'],
  ['pvmInstance.pc', 'i', 'pc', 'pg¬pc', String.raw`\R{set.reg}`, 'Its instruction counter.'],
  ['pvmInstance.gasCharged', String.raw`\tilde{g}`, 'gasCharged', 'pg¬gaschargedflag', String.raw`\R{set.bool}`, 'Whether gas was already charged for the basic block it is in (the flag $\\tilde\\varrho$ of $\\R{fn.Psi}$, Q-INV-6).'],
  ['pvmInstance.handle', 'h', 'module', 'pg¬handle', String.raw`\R{set.N}`, 'The handle of the compiled module it was made from.'],
]

const imRows: FieldRow[] = [
  ['implications.id', 's', 'service', 'im¬id', String.raw`\R{set.serviceId}`, 'The accumulating service.'],
  ['implications.state', String.raw`\mathbf{e}`, 'state', 'im¬state', String.raw`\R{partialState}`, 'The partial state as altered so far.'],
  ['implications.modified', String.raw`\mathbf{w}`, 'modified', 'im¬modifiedaccounts', String.raw`\protoset{\R{set.serviceId}}`, 'The services it has changed.'],
  ['implications.nextId', 'i', 'nextFreeId', 'im¬nextfreeid', String.raw`\R{set.serviceId}`, 'The index the next new service will get.'],
  ['implications.transfers', String.raw`\mathbf{t}`, 'transfers', 'im¬xfers', String.raw`\sequence{\R{transfer}}`, 'The transfers it has made.'],
  ['implications.output', 'y', 'output', 'im¬yield', String.raw`\optional{\R{set.H}}`, 'The output it has yielded, if any.'],
  ['implications.provisions', String.raw`\mathbf{p}`, 'provisions', 'im¬provisions', String.raw`\protoset{\tuple{\R{set.serviceId}, \R{set.B}}}`, 'The preimages it has provided to services.'],
]

const x = (f: string, of = String.raw`\mathbf{x}`) => String.raw`\F{implications.${f}}{${of}}`
const ctx = String.raw`\mathfrak{x}`

export const invocations: Def[] = [
  // ───────────────────────── result constants
  result('const.NONE', 'NONE', String.raw`2^{64} - 1`, 'The item does not exist.'),
  result('const.WHAT', 'WHAT', String.raw`2^{64} - 2`, 'Name unknown: returned for an unknown host call.'),
  result('const.OOB', 'OOB', String.raw`2^{64} - 3`, 'The inner PVM memory to read or write is not accessible.'),
  result('const.WHO', 'WHO', String.raw`2^{64} - 4`, 'Index unknown.'),
  result('const.FULL', 'FULL', String.raw`2^{64} - 5`, 'Storage full, or the resource is already allocated.'),
  result('const.CORE', 'CORE', String.raw`2^{64} - 6`, 'Core index unknown.'),
  result('const.CASH', 'CASH', String.raw`2^{64} - 7`, 'Insufficient funds.'),
  result('const.LOW', 'LOW', String.raw`2^{64} - 8`, 'Gas limit too low.'),
  result('const.HUH', 'HUH', String.raw`2^{64} - 9`, 'The operation is invalid: for example the item is already solicited, cannot be forgotten, or the service lacks the privilege.'),
  { ...result('const.OK', 'OK', '0', 'General success.'), notes: ['Results of a host call that are not errors are any value below $2^{64} - 13$; the top thirteen values are reserved for these codes (Q-INV-1).'] },
  result('const.HALT', 'HALT', '0', 'An inner PVM invocation halted normally.'),
  result('const.PANIC', 'PANIC', '1', 'An inner PVM invocation panicked.'),
  result('const.FAULT', 'FAULT', '2', 'An inner PVM invocation hit a page fault.'),
  result('const.HOST', 'HOST', '3', 'An inner PVM invocation made a host call.'),
  result('const.OOG', 'OOG', '4', 'An inner PVM invocation ran out of gas.'),

  // ───────────────────────── host-call rules
  {
    id: 'fn.memGas',
    kind: 'function',
    sym: String.raw`\fnmemgas`,
    name: String.raw`\mathit{memoryGas}`,
    nameSource: 'ours',
    macro: 'fnmemgas',
    type: String.raw`\tuple{\R{set.N}, \R{set.N}} \to \R{set.gas}`,
    body: String.raw`\R{fn.memGas}(L, \ell) \equiv \lceil L \cdot \ell \div 1024 \rceil`,
    paper: String.raw`\fnmemgas(L, \ell) \equiv \ceil{\frac{L \cdot \ell}{1024}}`,
    summary: 'The gas for $\\ell$ octets at a rate of $L$ gas per 1024 octets.',
    notes: ['The rates of $\\R{host.bless}$ and $\\R{host.designate}$ are per record and per validator, and are used without $\\R{fn.memGas}$ (Q-INV-13).'],
    group: G.rules,
    source: src('5 Host Functions'),
  },
  {
    id: 'fn.hostCallRules',
    kind: 'intermediate',
    sym: String.raw`\Omega_\square`,
    name: String.raw`\mathit{hostCall}`,
    nameSource: 'ours',
    body: lines(
      String.raw`\tup{\varepsilon^*, \varrho^*, \varphi^*, \mu^*, ${ctx}^*} = \Omega_\square(\varrho, \varphi, \mu, ${ctx}, \dots)`,
      String.raw`\varrho^* \equiv \max(\varrho - g, 0) \quad \text{unless the host function defines it}`,
      ...cases(String.raw`\tup{\varepsilon^*, \varphi^*, \mu^*, ${ctx}^*}`, [
        [String.raw`\tup{\oog, \varphi, \mu, ${ctx}}`, String.raw`\text{if } \varrho < g`],
        [String.raw`\tup{\varepsilon', \varphi', \mu', ${ctx}'}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\varepsilon' \equiv ${cont},\quad \varphi' \equiv \varphi,\quad \mu' \equiv \mu,\quad ${ctx}' \equiv ${ctx} \quad \text{except as the host function says}`,
    ),
    paper: String.raw`\gascounter^* \equiv \max(\gascounter - g, 0) ,\quad \tup{\execst^*, \registers^*, \memory^*, \context^*} \equiv \begin{cases} \tup{\oog, \registers, \memory, \context} &\when \gascounter < g \\ \tup{\execst', \registers', \memory', \context'} &\otherwise \end{cases} ,\quad \execst' \equiv \continue,\quad \registers' \equiv \registers,\quad \memory' \equiv \memory,\quad \context' \equiv \context`,
    summary: 'What every host function shares: it costs $g$ gas, and without enough gas it stops the machine out of gas and changes nothing else; otherwise the machine continues, and registers, RAM and context are unchanged except as the host function says.',
    notes: [
      'A host function\'s body gives its changes $\\varepsilon\'$, $\\varphi\'$, $\\mu\'$, $\\mathfrak{x}\'$ and its cost $g$; $\\R{host.invoke}$ also gives $\\varrho^*$.',
      'Several cases under one "except" are independent updates; all that hold apply (Q-INV-16).',
      'A $\\using$ binding is evaluated only where it is used (Q-HOST-6).',
    ],
    remarks: ['Name ours: the paper writes $\\Omega_\\square$ for any host function.'],
    group: G.rules,
    source: src('5 Host Functions'),
  },

  // ───────────────────────── Is-Authorized
  {
    id: 'const.WA',
    kind: 'constant',
    sym: String.raw`\Cmaxauthcodesize`,
    name: String.raw`\mathrm{MAX\_AUTH\_CODE\_SIZE}`,
    nameSource: 'ours',
    macro: 'Cmaxauthcodesize',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.WA} \equiv 196\,608`,
    paper: String.raw`\Cmaxauthcodesize = 196,608`,
    summary: 'The largest Is-Authorized code, in octets.',
    group: G.inv,
    source: idx,
  },
  {
    id: 'fn.PsiI',
    kind: 'function',
    sym: String.raw`\Psi_I`,
    name: String.raw`\mathit{isAuthorized}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{workPackage}, \R{set.coreIndex}} \to \tuple{\R{set.B} \cup \R{set.workError}, \R{set.gas}}`,
    body: lines(
      ...cases(String.raw`\R{fn.PsiI}(\mathbf{p}, c)`, [
        [String.raw`\tup{\token{BAD}, 0}`, String.raw`\text{if } \F{workPackage.authCode}{\mathbf{p}} = \R{const.none}`],
        [String.raw`\tup{\token{BIG}, 0}`, String.raw`\text{else if } |\F{workPackage.authCode}{\mathbf{p}}| > \R{const.WA}`],
        [String.raw`\tup{\mathbf{r}, u}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } \tup{u, \mathbf{r}, \R{const.none}} = \R{fn.PsiM}(\F{workPackage.authCode}{\mathbf{p}}, 0, \R{const.GI},`,
      String.raw`\qquad \R{fn.encodeFixed}_2(c), \R{fn.PsiI.F}, \R{const.none})`,
    ),
    paper: String.raw`\Psi_I \colon \tup{\wpX, c} \mapsto \begin{cases} \tup{\token{BAD}, 0} &\when \wpX_\wp¬authcode = \none \\ \tup{\token{BIG}, 0} &\otherwhen \len{\wpX_\wp¬authcode} > \Cmaxauthcodesize \\ \tup{\mathbf{r}, u} &\otherwise \end{cases} \where \tup{u, \mathbf{r}, \none} = \Psi_M(\wpX_\wp¬authcode, 0, \Cpackageauthgas, \encode[2]{c}, F, \none)`,
    notes: ['Bound: $c$ is a core index, below $\\R{const.C} < 2^{16}$.'],
    summary: 'The Is-Authorized invocation: run the package\'s authorizer code on the core index, statelessly, with a gas limit of $\\R{const.GI}$. Gives its output (the authorizer trace) or an error, and the gas used.',
    group: G.inv,
    source: src('2 Is-Authorized Invocation'),
  },
  {
    id: 'fn.PsiI.F',
    kind: 'local',
    scope: 'fn.PsiI',
    sym: 'F',
    name: String.raw`\mathit{authorizeHandler}`,
    nameSource: 'ours',
    type: String.raw`\R{set.contextMutator}\langle \set{\R{const.none}} \rangle`,
    body: lines(
      ...cases(String.raw`\R{fn.PsiI.F}(n, ${pvm}, \R{const.none})`, [
        [String.raw`\R{host.gas}(${pvm}, \R{const.none})`, String.raw`n = \mathtt{gas}`],
        [String.raw`\R{host.grow_heap}(${pvm}, \R{const.none}, \F{workPackage.authCode}{\mathbf{p}})`, String.raw`n = \mathtt{grow\_heap}`],
        [String.raw`\R{host.fetch}(${pvm}, \R{const.none}, \mathbf{p}, \R{const.none}^6)`, String.raw`n = \mathtt{fetch}`],
        ...fallback(String.raw`\R{const.none}`),
      ]),
      String.raw`\text{where } ${what}`,
    ),
    paper: String.raw`F \in \contextmutator{\set{\none}} \colon \tup{n, \gascounter, \registers, \memory, \none} \mapsto \begin{cases} \Omega_G(\gascounter, \registers, \memory, \none) &\when n = \mathtt{gas} \\ \Omega_\Gemini(\gascounter, \registers, \memory, \none, \wpX_\wp¬authcode) &\when n = \mathtt{grow\_heap} \\ \Omega_Y(\gascounter, \registers, \memory, \none, \wpX, \none, \none, \none, \none, \none, \none) &\when n = \mathtt{fetch} \\ \tup{\oog, 0, \registers', \memory, \none} &\otherwhen \gascounter < \Cgasunknown \\ \tup{\continue, \gascounter - \Cgasunknown, \registers', \memory, \none} &\otherwise \end{cases} \where \registers' = \registers \exc \registers'_7 = \mathtt{WHAT}`,
    summary: 'The host calls Is-Authorized may make: gas, growing the heap and fetching the package. Any other costs $\\R{const.gasunknown}$ and returns $\\R{const.WHAT}$.',
    notes: ['$\\R{const.none}^6$ stands for the six further arguments, all $\\R{const.none}$.'],
    group: G.inv,
    source: src('2 Is-Authorized Invocation'),
  },

  // ───────────────────────── Refine
  {
    id: 'pvmInstance',
    kind: 'record',
    sym: String.raw`\mathbf{m}[n]`,
    typeSym: String.raw`\mathbb{I}`,
    ref: String.raw`\mathbb{I}`,
    name: String.raw`\mathbf{InnerPvm}`,
    nameSource: 'ours',
    macro: 'pvm¬instance',
    fields: instRows.map(([id]) => id),
    paper: String.raw`\pvm¬instance \equiv \tuple{\isa{\pg¬code}{\blob}, \isa{\pg¬ram}{\ram}, \isa{\pg¬pc}{\pvmreg}, \isa{\pg¬gaschargedflag}{\bool}, \isa{\pg¬handle}{\N}}`,
    summary: 'An inner PVM, made and run by Refine code through host calls: its program, RAM, instruction counter, gas-charged flag and the module it was made from.',
    notes: ['The prose lists the fields in another order; the tuple is authoritative (Q-INV-17).'],
    group: G.inv,
    source: src('3 Refine Invocation'),
  },
  ...fieldsOf('pvmInstance', String.raw`\mathbf{m}[n]`, instRows, G.inv, src('3 Refine Invocation')),
  {
    id: 'fn.PsiR',
    kind: 'function',
    sym: String.raw`\Psi_R`,
    name: String.raw`\mathit{refine}`,
    nameSource: 'ours',
    type: lines(
      String.raw`\tuple{\R{set.coreIndex}, \R{set.N}, \R{workPackage}, \R{set.B}, \sequence{\sequence{\R{set.segment}}}, \R{set.N}}`,
      String.raw`\to \tuple{\R{set.B} \cup \R{set.workError}, \sequence{\R{set.segment}}, \R{set.gas}}`,
    ),
    body: lines(
      ...cases(String.raw`\R{fn.PsiR}(c, i, \mathbf{p}, \mathbf{r}, \overline{\mathbf{i}}, \varsigma)`, [
        [String.raw`\tup{\token{BAD}, \sq{}, 0}`, String.raw`\text{if } \F{workItem.service}{w} \notin \R{fn.keys}(\R{state.delta}) \vee \mathfrak{j} = \R{const.none}`],
        [String.raw`\tup{\token{BIG}, \sq{}, 0}`, String.raw`\text{else if } |\mathfrak{j}| > \R{const.WC}`],
        [String.raw`\tup{\mathbf{o}, \sq{}, u}`, String.raw`\text{else if } \mathbf{o} \in \set{\oog, \panic}`],
        [String.raw`\tup{\mathbf{o}, \mathbf{e}, u}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } w = \F{workPackage.items}{\mathbf{p}}[i]`,
      String.raw`\quad \mathfrak{j} = \R{fn.histLookup}(\R{state.delta}[\F{workItem.service}{w}], t, \F{workItem.codeHash}{w})`,
      String.raw`\quad t = \F{workContext.lookupAnchorSlot}{(\F{workPackage.context}{\mathbf{p}})}`,
      String.raw`\quad \mathbf{a} = \R{fn.encode}(c, i, \F{workItem.service}{w}, \R{fn.encodeLength}\,\F{workItem.payload}{w}, \R{fn.blake2b}(\mathbf{p}))`,
      String.raw`\quad \tup{u, \mathbf{o}, \tup{\mathbf{m}, \mathbf{c}, \mathbf{e}}} = \R{fn.PsiM}(\mathfrak{j}, 0, \F{workItem.refineGas}{w}, \mathbf{a}, \R{fn.PsiR.F}, \tup{\emptyset, \emptyset, \sq{}})`,
    ),
    paper: String.raw`\Psi_R \colon \tup{c, i, p, \mathbf{r}, \overline{\mathbf{i}}, \segoff} \mapsto \begin{cases} \tup{\token{BAD}, \sq{}, 0} &\when w_\wi¬serviceindex \not\in \keys{\accounts} \vee \jam¬blob = \none \\ \tup{\token{BIG}, \sq{}, 0} &\otherwhen \len{\jam¬blob} > \Cmaxservicecodesize \\ &\otherwise: \using \mathbf{a} = \encode{c, i, w_\wi¬serviceindex, \var{w_\wi¬payload}, \blake{p}} \also \tup{u, \mathbf{o}, \tup{\mathbf{m}, \pvm¬module¬map, \mathbf{e}}} = \Psi_M(\jam¬blob, 0, w_\wi¬refgaslimit, \mathbf{a}, F, \tup{\emptyset, \emptyset, \sq{}}) \colon \\ \tup{\mathbf{o}, \sq{}, u} &\quad\when \mathbf{o} \in \set{ \oog, \panic } \\ \tup{\mathbf{o}, \mathbf{e}, u} &\quad\otherwise \end{cases} \where w = p_\wp¬workitems\subb{i}\;,\ \jam¬blob = \histlookup(\accounts\subb{w_\wi¬serviceindex}, (p_\wp¬context)_\wc¬lookupanchortime, w_\wi¬codehash)`,
    summary: 'The Refine invocation: run work-item $i$ of package $\\mathbf{p}$ on core $c$, with the authorizer trace $\\mathbf{r}$, all items\' imports $\\overline{\\mathbf{i}}$ and the number $\\varsigma$ of segments exported before it. The code is looked up historically at the lookup anchor. Gives the refinement output or an error, the exported segments, and the gas used.',
    notes: [
      'The accounts $\\R{state.delta}$ are those of some recent state, no earlier than the package\'s lookup-anchor block.',
      'Blob argument: $\\R{fn.blake2b}(\\mathbf{p})$ hashes the encoded package (Q-INV-8).',
    ],
    group: G.inv,
    source: src('3 Refine Invocation'),
  },
  {
    id: 'fn.PsiR.F',
    kind: 'local',
    scope: 'fn.PsiR',
    sym: 'F',
    name: String.raw`\mathit{refineHandler}`,
    nameSource: 'ours',
    type: String.raw`\R{set.contextMutator}\langle \tuple{\dictionary{\R{set.N}}{\R{pvmInstance}}, \dictionary{\R{set.N}}{\R{set.B}}, \sequence{\R{set.segment}}} \rangle`,
    body: lines(
      ...cases(String.raw`\R{fn.PsiR.F}(n, ${pvm}, ${ctx})`, [
        [String.raw`\R{host.gas}(${args})`, String.raw`n = \mathtt{gas}`],
        [String.raw`\R{host.grow_heap}(${args}, \mathfrak{j})`, String.raw`n = \mathtt{grow\_heap}`],
        [String.raw`\R{host.fetch}(${args}, \mathbf{p}, \R{const.zeroHash}, \mathbf{r}, i,`, String.raw`n = \mathtt{fetch}`],
        [String.raw`\qquad \overline{\mathbf{i}}, \overline{\mathbf{x}}, \R{const.none})`, ''],
        [String.raw`\R{host.historical_lookup}(${args}, s, \mathbf{d}, t)`, String.raw`n = \mathtt{historical\_lookup}`],
        [String.raw`\R{host.export}(${args}, \varsigma)`, String.raw`n = \mathtt{export}`],
        [String.raw`\R{host.compile}(${args}, s, \mathbf{d}, t)`, String.raw`n = \mathtt{compile}`],
        [String.raw`\R{host.machine}(${args})`, String.raw`n = \mathtt{machine}`],
        [String.raw`\R{host.peek}(${args})`, String.raw`n = \mathtt{peek}`],
        [String.raw`\R{host.poke}(${args})`, String.raw`n = \mathtt{poke}`],
        [String.raw`\R{host.pages}(${args})`, String.raw`n = \mathtt{pages}`],
        [String.raw`\R{host.invoke}(${args})`, String.raw`n = \mathtt{invoke}`],
        [String.raw`\R{host.expunge}(${args})`, String.raw`n = \mathtt{expunge}`],
        ...fallback(ctx),
      ]),
      String.raw`\text{where } ${ctx} = \tup{\mathbf{m}, \mathbf{c}, \mathbf{e}},\quad ${what}`,
      String.raw`\quad s = \F{workItem.service}{w},\quad \mathbf{d} = \R{state.delta}`,
      String.raw`\quad \overline{\mathbf{x}} = \big[\, \sq{\mathbf{x} \mid \tup{\R{fn.blake2b}(\mathbf{x}), |\mathbf{x}|} \in \F{workItem.extrinsics}{w}}`,
      String.raw`\qquad \;\big\vert\; w \in \F{workPackage.items}{\mathbf{p}} \,\big]`,
    ),
    paper: String.raw`F \in \contextmutator{\tuple{\dictionary{\N}{\pvm¬instance}, \dictionary{\N}{\pvm¬module}, \sequence{\segment}}} \colon (n, \gascounter, \registers, \memory, \tup{\mathbf{m}, \pvm¬module¬map, \mathbf{e}}) \mapsto \begin{cases} \Omega_G(\dots) &\when n = \mathtt{gas} \\ \Omega_\Gemini(\dots, \jam¬blob) &\when n = \mathtt{grow\_heap} \\ \Omega_Y(\dots, p, \zerohash, \mathbf{r}, i, \overline{\mathbf{i}}, \overline{\mathbf{x}}, \none) &\when n = \mathtt{fetch}\\ \Omega_H(\dots, w_\wi¬serviceindex, \accounts, (p_\wp¬context)_\wc¬lookupanchortime) &\when n = \mathtt{historical\_lookup}\\ \Omega_E(\dots, \segoff) &\when n = \mathtt{export}\\ \Omega_\Gamma(\dots, w_\wi¬serviceindex, \accounts, (p_\wp¬context)_\wc¬lookupanchortime) &\when n = \mathtt{compile}\\ \Omega_M(\dots) &\when n = \mathtt{machine}\\ \Omega_P(\dots) &\when n = \mathtt{peek}\\ \Omega_O(\dots) &\when n = \mathtt{poke}\\ \Omega_Z(\dots) &\when n = \mathtt{pages}\\ \Omega_K(\dots) &\when n = \mathtt{invoke}\\ \Omega_X(\dots) &\when n = \mathtt{expunge}\\ \tup{\oog, 0, \registers', \memory, \dots} &\otherwhen \gascounter < \Cgasunknown\\ \tup{\continue, \gascounter - \Cgasunknown, \registers', \memory, \dots} &\otherwise \end{cases} \where \registers' = \registers \exc \registers'_7 = \mathtt{WHAT} ,\ \overline{\mathbf{x}} = \sq{\build{ \sq{\build{ \mathbf{x} }{ \tup{\blake{\mathbf{x}}, \len{\mathbf{x}}} \orderedin \wiX_\wi¬extrinsics }} }{ \wiX \orderedin p_\wp¬workitems }}`,
    paperNote: 'Abridged: $\\dots$ stands for $\\gascounter, \\registers, \\memory, \\tup{\\mathbf{m}, \\pvm¬module¬map, \\mathbf{e}}$, written out in the paper.',
    summary: 'The host calls Refine may make: gas, heap, fetch, historical lookup, export, and those that make, run and drop inner PVMs. The context is the inner PVMs $\\mathbf{m}$, the compiled modules $\\mathbf{c}$ and the exported segments $\\mathbf{e}$.',
    notes: [
      argsNote,
      'The fetch host call is given the zero hash as entropy, deliberately (Q-INV-9).',
      '$\\overline{\\mathbf{x}}$ is the extrinsic data of every item: the supplied data with each listed hash (Q-INV-10).',
      'Blob argument: each $\\mathbf{x}$ is a blob of extrinsic data.',
    ],
    group: G.inv,
    source: src('3 Refine Invocation'),
  },

  // ───────────────────────── Accumulate
  {
    id: 'implications',
    kind: 'record',
    sym: String.raw`\mathbf{x}`,
    typeSym: String.raw`\mathbb{L}`,
    name: String.raw`\mathbf{Implications}`,
    nameSource: 'ours',
    macro: 'implications',
    fields: [...imRows.map(([id]) => id), 'implications.self'],
    paper: String.raw`\implications \equiv \tuple{\isa{\im¬id}{\serviceid}, \isa{\im¬state}{\partialstate}, \isa{\im¬modifiedaccounts}{\protoset{\serviceid}}, \isa{\im¬nextfreeid}{\serviceid}, \isa{\im¬xfers}{\defxfers}, \isa{\im¬yield}{\optional{\hash}}, \isa{\im¬provisions}{\protoset{\tuple{\serviceid, \blob}}}}`,
    summary: 'The context of an Accumulate invocation: the accumulating service, the state as it alters it, and what else it has done. Accumulate keeps two: the regular dimension $\\mathbf{x}$ and the exceptional $\\mathbf{y}$, the state to fall back to on a panic or lack of gas, which only $\\R{host.checkpoint}$ updates.',
    notes: ['For a type $X$, $X^2$ is $\\tuple{X, X}$, and for a value $x$, $x^2$ is $\\tup{x, x}$ (Q-INV-18).'],
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  ...fieldsOf('implications', String.raw`\mathbf{x}`, imRows, G.acc, src('4 Accumulate Invocation')),
  {
    id: 'implications.self',
    kind: 'field',
    of: 'implications',
    sub: String.raw`\mathbf{s}`,
    sym: String.raw`\mathbf{x}_{\mathbf{s}}`,
    name: String.raw`\mathsf{self}`,
    nameSource: 'ours',
    macro: 'im¬self',
    type: String.raw`\R{serviceAccount}`,
    body: String.raw`${x('self')} \equiv \F{partialState.accounts}{(${x('state')})}[${x('id')}]`,
    paper: String.raw`\imX_\im¬self \equiv (\imX_\im¬state)_\ps¬accounts\subb{\imX_\im¬id}`,
    summary: 'The accumulating service\'s account, as altered so far.',
    remarks: ['Paper reorders: the body is a lookup, not a tuple.'],
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  {
    id: 'const.S',
    kind: 'constant',
    sym: String.raw`\Cminpublicindex`,
    name: String.raw`\mathrm{MIN\_PUBLIC\_INDEX}`,
    nameSource: 'ours',
    macro: 'Cminpublicindex',
    type: String.raw`\R{set.N}`,
    body: String.raw`\R{const.S} \equiv 2^{16}`,
    paper: String.raw`\Cminpublicindex = 2^{16}`,
    summary: 'The least public service index. Only the registrar may create services with smaller indices.',
    group: G.acc,
    source: idx,
  },
  {
    id: 'fn.PsiA',
    kind: 'function',
    sym: String.raw`\Psi_A`,
    name: String.raw`\mathit{accumulate}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{partialState}, \R{set.T}, \R{set.serviceId}, \R{set.gas}, \sequence{\R{operand} \cup \R{transfer}}} \to \R{accOutput}`,
    body: lines(
      ...cases(String.raw`\R{fn.PsiA}(\mathbf{e}, t, s, g, \mathbf{i})`, [
        [String.raw`\tup{\mathbf{e}, \emptyset, \sq{}, \R{const.none}, 0, \emptyset}`, String.raw`\text{if } s \notin \R{fn.keys}(\F{partialState.accounts}{\mathbf{e}})`],
        [String.raw`\tup{\mathbf{s}, \mathbf{w}, \sq{}, \R{const.none}, 0, \emptyset}`, String.raw`\text{else if } \mathfrak{c} = \R{const.none}`],
        ['', String.raw`\quad \vee |\mathfrak{c}| > \R{const.WC}`],
        [String.raw`\R{fn.PsiA.C}(\mathbf{r})`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\text{where } \mathfrak{c} = \F{serviceAccount.code}{\mathbf{b}},\quad \mathbf{b} = \F{partialState.accounts}{\mathbf{e}}[s]`,
      String.raw`\quad \mathbf{r} = \R{fn.PsiM}(\mathfrak{c}, 5, g, \mathbf{a}, \R{fn.PsiA.F}, \mathbf{x}_0^2)`,
      String.raw`\quad \mathbf{a} = \R{fn.encode}(t, s, |\mathbf{i}|),\quad \mathbf{x}_0 = \R{fn.PsiA.I}(\mathbf{s}, \mathbf{w}, s)`,
      String.raw`\quad \mathbf{s} = \mathbf{e} \text{ except:}`,
      String.raw`\qquad \F{serviceAccount.balance}{\F{partialState.accounts}{\mathbf{s}}[s]} = \F{serviceAccount.balance}{\mathbf{b}}`,
      String.raw`\qquad\qquad + \textstyle\sum_{r \in \mathbf{x}, \neg \F{transfer.toSupervisorBalance}{r}} \F{transfer.amount}{r}`,
      String.raw`\qquad \F{serviceAccount.supervisorBalance}{\F{partialState.accounts}{\mathbf{s}}[s]} = \F{serviceAccount.supervisorBalance}{\mathbf{b}}`,
      String.raw`\qquad\qquad + \textstyle\sum_{r \in \mathbf{x}, \F{transfer.toSupervisorBalance}{r}} \F{transfer.amount}{r}`,
      String.raw`\quad \mathbf{w} = \set{s \mid r \in \mathbf{x}},\quad \mathbf{x} = \sq{i \mid i \in \mathbf{i}, i \in \R{transfer}}`,
    ),
    paper: String.raw`\Psi_A \colon \tup{\ao¬poststate, t, s, g, \mathbf{i}} \mapsto \begin{cases} \tup{ \ao¬poststate, \is{\ao¬modifiedaccounts}{\emset}, \is{\ao¬defxfers}{\sq{}}, \is{\ao¬yield}{\none}, \is{\ao¬gasused}{0}, \is{\ao¬provisions}{\sq{}} } &\when s \not\in \keys{\ao¬poststate_\ps¬accounts} \\ \tup{ \is{\ao¬poststate}{\mathbf{s}}, \ao¬modifiedaccounts, \is{\ao¬defxfers}{\sq{}}, \is{\ao¬yield}{\none}, \is{\ao¬gasused}{0}, \is{\ao¬provisions}{\sq{}} } &\otherwhen \jam¬blob = \none \vee \len{\jam¬blob} > \Cmaxservicecodesize \\ C(\Psi_M(\jam¬blob, 5, g, \encode{t, s, \len{\mathbf{i}}}, F, I(\mathbf{s}, \ao¬modifiedaccounts, s)^2)) &\otherwise \end{cases} \where \jam¬blob = \ao¬poststate_\ps¬accounts\subb{s}_\sa¬code \also \mathbf{s} = \ao¬poststate \exc \mathbf{s}_\ps¬accounts\subb{s}_\sa¬balance = \ao¬poststate_\ps¬accounts\subb{s}_\sa¬balance + \sum_{r \in \mathbf{x}, r_\dx¬destsupervisor = \bot} r_\dx¬amount ,\ \mathbf{s}_\ps¬accounts\subb{s}_\sa¬supervisorbalance = \ao¬poststate_\ps¬accounts\subb{s}_\sa¬supervisorbalance + \sum_{r \in \mathbf{x}, r_\dx¬destsupervisor = \top} r_\dx¬amount \also \ao¬modifiedaccounts = \set{\build{s}{r \in \mathbf{x}}} \also \mathbf{x} = \sq{\build{i}{ i \orderedin \mathbf{i} , i \in \defxfer }}`,
    summary: 'The Accumulate invocation: credit the service with the transfers among its inputs, then run its code at entry point 5 on the timeslot, its index and the number of inputs. Gives the altered state, the services changed, transfers made, output, gas used and preimages provided; a panic or lack of gas reverts to the last checkpoint.',
    notes: [
      'The transfers among the inputs are all addressed to $s$; the caller selects them (Q-INV-12).',
      '$\\mathbf{w}$ is $\\set{s}$ when there are transfers, else empty.',
      'The sums of credited amounts may exceed the balance type $\\R{set.balance}$ (Q-INV-11).',
    ],
    remarks: ['Corrected: [Q-INV-3] The paper gives the provisions, a set, as the empty sequence $\\sq{}$; it is $\\emptyset$.', 'Name ours: $\\mathfrak{c}$ for the code, which the paper calls $\\mathfrak{j}$; $\\mathbf{a}$, $\\mathbf{b}$, $\\mathbf{r}$ and $\\mathbf{x}_0$.'],
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  {
    id: 'fn.PsiA.I',
    kind: 'local',
    scope: 'fn.PsiA',
    sym: 'I',
    name: String.raw`\mathit{initContext}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{partialState}, \protoset{\R{set.serviceId}}, \R{set.serviceId}} \to \R{implications}`,
    body: lines(
      String.raw`\R{fn.PsiA.I}(\mathbf{e}, \mathbf{w}, s) \equiv \tup{s, \mathbf{e}, \mathbf{w}, i, \sq{}, \R{const.none}, \emptyset}`,
      String.raw`\text{where } i = \R{fn.PsiA.check}((\R{fn.decode}_4(h) \rem n) + \R{const.S})`,
      String.raw`\quad n = 2^{32} - \R{const.S} - 2^8`,
      String.raw`\quad h = \R{fn.blake2b}(\R{fn.encode}(s, \R{state.eta.next}_0, \R{header.timeslot}))_{\dots 4}`,
    ),
    paper: String.raw`I\colon \tup{\im¬state, \im¬modifiedaccounts, \im¬id} \mapsto \tup{ \im¬id, \im¬state, \im¬modifiedaccounts, \im¬nextfreeid, \is{\im¬xfers}{\sq{}}, \is{\im¬yield}{\none}, \is{\im¬provisions}{\sq{}} } \where \im¬nextfreeid = \text{check}((\decode[4]{\blake{\encode{\im¬id, \entropyaccumulator', \H_\¬timeslot}}} \bmod (2^{32}-\Cminpublicindex-2^8)) + \Cminpublicindex)`,
    summary: 'The initial context: nothing done yet, and a first candidate index for a new service, derived from the service, the fresh entropy and the timeslot, so that it is practically unique.',
    remarks: [
      'Corrected: [Q-INV-4] The paper decodes four octets from the whole 32-octet hash; the first four are meant.',
      'Corrected: [Q-INV-3] The provisions are the empty set, not the empty sequence.',
      'Name ours: $h$ and $n$, the size of the public range.',
    ],
    notes: ['$\\R{header.timeslot}$ is the same value as the $t$ passed to $\\R{fn.PsiA}$ (Q-INV-5).'],
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  {
    id: 'fn.PsiA.check',
    kind: 'local',
    scope: 'fn.PsiA',
    sym: String.raw`\text{check}`,
    name: String.raw`\mathit{nextFreeId}`,
    nameSource: 'ours',
    type: String.raw`\R{set.serviceId} \to \R{set.serviceId}`,
    body: lines(...cases(String.raw`\R{fn.PsiA.check}(i)`, [
      ['i', String.raw`\text{if } i \notin \R{fn.keys}(\F{partialState.accounts}{\mathbf{e}})`],
      [String.raw`\R{fn.PsiA.check}(j)`, String.raw`\text{otherwise}`],
    ]), String.raw`\text{where } j = k \rem n + \R{const.S}`, String.raw`\quad k = i - \R{const.S} + 1`, String.raw`\quad n = 2^{32} - 2^8 - \R{const.S}`),
    remarks: ['Name ours: $n$, the size of the public range, $j$ and $k$.'],
    paper: String.raw`\text{check}(i \in \serviceid) \equiv \begin{cases} i &\when i \not\in \keys{\ao¬poststate_\ps¬accounts} \\ \text{check}((i - \Cminpublicindex + 1) \bmod (2^{32}-2^8-\Cminpublicindex) + \Cminpublicindex)&\otherwise \end{cases}`,
    summary: 'The first index from $i$ on, cycling through the public range, that is not a service in the state $\\mathbf{e}$ the invocation started from.',
    notes: [
      'It reads the starting state $\\mathbf{e}$, so services created earlier in the same invocation are not seen (Q-INV-7).',
      'Should a block nonetheless give one index to two services, it is invalid.',
    ],
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  {
    id: 'fn.PsiA.F',
    kind: 'local',
    scope: 'fn.PsiA',
    sym: 'F',
    name: String.raw`\mathit{accumulateHandler}`,
    nameSource: 'ours',
    type: String.raw`\R{set.contextMutator}\langle \tuple{\R{implications}, \R{implications}} \rangle`,
    body: lines(
      ...cases(String.raw`\R{fn.PsiA.F}(n, ${pvm}, ${ctx})`, [
        [String.raw`\R{host.gas}(${args})`, String.raw`n = \mathtt{gas}`],
        [String.raw`\R{host.grow_heap}(${args}, \mathfrak{c})`, String.raw`n = \mathtt{grow\_heap}`],
        [String.raw`\R{host.fetch}(${args}, \R{const.none}, \R{state.eta.next}_0, \R{const.none}^4, \mathbf{i})`, String.raw`n = \mathtt{fetch}`],
        ...(['read', 'write', 'lookup', 'info', 'bless', 'assign', 'designate', 'checkpoint', 'new', 'supervisor', 'upgrade', 'transfer', 'eject', 'query', 'solicit', 'forget', 'yield', 'provide'].map((n): [string, string] => {
          const t = ['new', 'eject', 'solicit', 'forget'].includes(n) ? String.raw`, \R{header.timeslot}` : ''
          return [String.raw`\R{host.${n}}(${args}${t})`, String.raw`n = \mathtt{${n}}`]
        })),
        ...fallback(ctx),
      ]),
      String.raw`\text{where } ${ctx} = \tup{\mathbf{x}, \mathbf{y}},\quad ${what}`,
    ),
    paper: String.raw`F \in \contextmutator{\implicationspair} \colon \tup{n, \gascounter, \registers, \memory, \imXY} \mapsto \begin{cases} \Omega_G(\dots) &\when n = \mathtt{gas} \\ \Omega_\Gemini(\dots, \jam¬blob) &\when n = \mathtt{grow\_heap} \\ \Omega_Y(\dots, \none, \entropyaccumulator', \none, \none, \none, \none, \mathbf{i}) &\when n = \mathtt{fetch}\\ \Omega_R(\dots) &\when n = \mathtt{read} \\ \dots \\ \Omega_N(\dots, \H_\¬timeslot) &\when n = \mathtt{new} \\ \dots \\ \Omega_\Aries(\dots) &\when n = \mathtt{provide} \\ \tup{\oog, 0, \registers', \memory, \imXY} &\otherwhen \gascounter < \Cgasunknown\\ \tup{\continue, \gascounter - \Cgasunknown, \registers', \memory, \imXY} &\otherwise \end{cases} \where \registers' = \registers \exc \registers'_7 = \mathtt{WHAT}`,
    paperNote: 'Abridged: the paper lists all 21 host calls, each passed $\\gascounter, \\registers, \\memory, \\imXY$, and the timeslot $\\H_\\¬timeslot$ for new, eject, solicit and forget.',
    notes: [argsNote],
    summary: 'The host calls Accumulate may make: the general ones, and those that read and change accounts, privileges, transfers and the output. The context is the pair of regular and exceptional implications.',
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
  {
    id: 'fn.PsiA.C',
    kind: 'local',
    scope: 'fn.PsiA',
    sym: 'C',
    name: String.raw`\mathit{collapse}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\R{set.gas}, \R{set.B} \cup \set{\oog, \panic}, \tuple{\R{implications}, \R{implications}}} \to \R{accOutput}`,
    body: lines(
      String.raw`\R{fn.PsiA.C}(u, \mathbf{o}, \tup{\mathbf{x}, \mathbf{y}}) \equiv \big\langle ${x('state', 'z')}, ${x('modified', 'z')}, ${x('transfers', 'z')},`,
      String.raw`\qquad v, u, ${x('provisions', 'z')} \big\rangle`,
      ...cases(String.raw`\text{where } \tup{z, v}`, [
        [String.raw`\tup{\mathbf{y}, ${x('output', String.raw`\mathbf{y}`)}}`, String.raw`\text{if } \mathbf{o} \in \set{\oog, \panic}`],
        [String.raw`\tup{\mathbf{x}, \mathbf{o}}`, String.raw`\text{else if } \mathbf{o} \in \R{set.H}`],
        [String.raw`\tup{\mathbf{x}, ${x('output')}}`, String.raw`\text{otherwise}`],
      ]),
    ),
    paper: String.raw`C\colon \tup{\ao¬gasused, \mathbf{o}, \imXY} \mapsto \begin{cases} \tup{ \imY_\im¬state, \imY_\im¬modifiedaccounts, \imY_\im¬xfers, \imY_\im¬yield, \ao¬gasused, \imY_\im¬provisions } & \when \mathbf{o} \in \set{\oog, \panic} \\ \tup{ \imX_\im¬state, \imX_\im¬modifiedaccounts, \imX_\im¬xfers, \mathbf{o}, \ao¬gasused, \imX_\im¬provisions } & \otherwhen \mathbf{o} \in \hash \\ \tup{ \imX_\im¬state, \imX_\im¬modifiedaccounts, \imX_\im¬xfers, \imX_\im¬yield, \ao¬gasused, \imX_\im¬provisions } & \otherwise \end{cases}`,
    remarks: ['Name ours: $z$ and $v$; the paper writes the three tuples out in full.', 'Paper reorders: no; the output $v$ is chosen in the where-clause, after the tuple that holds it.'],
    summary: 'Collapse the two dimensions into the result: the exceptional one after a panic or lack of gas, else the regular one. An output of 32 octets that the code returns becomes the service\'s output.',
    group: G.acc,
    source: src('4 Accumulate Invocation'),
  },
]

export const invocationGroups = [G.results, G.inv, G.acc]
