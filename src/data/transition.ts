/**
 * The block's state transition, as the paper's dependency graph states it
 * (overview.tex:48–66, eq. transitionfunctioncomposition): each line says
 * which values a posterior or intermediate value is computed from. The
 * Timeline page lays these out in stages; scripts/check.ts compares them
 * with the dependencies the encoded definitions actually have.
 */

export type NodeKind = 'input' | 'prior' | 'intermediate' | 'posterior'

export interface TNode {
  /** The paper's symbol, paper macros allowed. */
  sym: string
  kind: NodeKind
  /** The definition, once encoded. Missing means not yet encoded. */
  def?: string
  /** Definitions of the value's components: a reference to one is a reference to the value. */
  parts?: string[]
}

/** Every value that appears in the graph, keyed by a short name of ours. */
export const nodes: Record<string, TNode> = {
  // Inputs: the block.
  H: { sym: String.raw`\theheader`, kind: 'input', def: 'header' },
  E_T: { sym: String.raw`\xttickets`, kind: 'input', def: 'xt.tickets' },
  E_D: { sym: String.raw`\xtdisputes`, kind: 'input', def: 'xt.disputes', parts: ['xt.verdicts', 'xt.culprits', 'xt.faults'] },
  E_A: { sym: String.raw`\xtassurances`, kind: 'input', def: 'xt.assurances' },
  E_G: { sym: String.raw`\xtguarantees`, kind: 'input', def: 'xt.guarantees' },
  E_P: { sym: String.raw`\xtpreimages`, kind: 'input', def: 'xt.preimages' },
  // Prior state.
  tau: { sym: String.raw`\thetime`, kind: 'prior', def: 'state.tau' },
  beta_H: { sym: String.raw`\recenthistory`, kind: 'prior', def: 'state.recentHistory' },
  beta_B: { sym: String.raw`\accoutbelt`, kind: 'prior', def: 'state.accOutLog' },
  gamma: { sym: String.raw`\safrole`, kind: 'prior', def: 'state.gamma' },
  eta: { sym: String.raw`\entropy`, kind: 'prior', def: 'state.eta' },
  iota: { sym: String.raw`\stagingset`, kind: 'prior', def: 'state.iota' },
  kappa: { sym: String.raw`\activeset`, kind: 'prior', def: 'state.kappa' },
  lambda: { sym: String.raw`\previousset`, kind: 'prior', def: 'state.lambda' },
  psi: { sym: String.raw`\disputes`, kind: 'prior', def: 'state.psi', parts: ['state.psi.G', 'state.psi.B', 'state.psi.W', 'state.psi.O'] },
  rho: { sym: String.raw`\availassignments`, kind: 'prior', def: 'state.rho' },
  omega: { sym: String.raw`\ready`, kind: 'prior', def: 'state.omega' },
  xi: { sym: String.raw`\accumulated`, kind: 'prior', def: 'state.xi' },
  delta: { sym: String.raw`\accountspre`, kind: 'prior', def: 'state.delta' },
  chi: { sym: String.raw`\privileges`, kind: 'prior', def: 'state.chi' },
  phi: { sym: String.raw`\authqueue`, kind: 'prior', def: 'state.authQueue' },
  alpha: { sym: String.raw`\authpool`, kind: 'prior', def: 'state.authPool' },
  pi: { sym: String.raw`\activity`, kind: 'prior', def: 'state.pi', parts: ['state.pi.V', 'state.pi.L', 'state.pi.C', 'state.pi.S'] },
  theta: { sym: String.raw`\lastaccout`, kind: 'prior', def: 'state.theta' },
  // Intermediate values.
  'beta_H+': { sym: String.raw`\recenthistorypostparentstaterootupdate`, kind: 'intermediate', def: 'state.recentHistory.dagger' },
  'rho+': { sym: String.raw`\availassignmentspostjudgment`, kind: 'intermediate', def: 'state.rho.dagger' },
  'rho++': { sym: String.raw`\availassignmentspostassurances`, kind: 'intermediate', def: 'state.rho.ddagger' },
  'R*': { sym: String.raw`\justbecameavailable^*`, kind: 'intermediate', def: 'derived.accumulatable' },
  'delta++': { sym: String.raw`\accountspostxfer`, kind: 'intermediate', def: 'state.delta.ddagger' },
  S: { sym: String.raw`\accumulationstatistics`, kind: 'intermediate', def: 'derived.accStats' },
  // Posterior state.
  "tau'": { sym: String.raw`\thetime'`, kind: 'posterior', def: 'state.tau.next' },
  "gamma'": { sym: String.raw`\safrole'`, kind: 'posterior', def: 'state.gamma.next' },
  "eta'": { sym: String.raw`\entropy'`, kind: 'posterior', def: 'state.eta.next' },
  "kappa'": { sym: String.raw`\activeset'`, kind: 'posterior', def: 'state.kappa.next' },
  "lambda'": { sym: String.raw`\previousset'`, kind: 'posterior', def: 'state.lambda.next' },
  "psi'": { sym: String.raw`\disputes'`, kind: 'posterior', def: 'state.psi.next' },
  "rho'": { sym: String.raw`\availassignments'`, kind: 'posterior', def: 'state.rho.next' },
  "omega'": { sym: String.raw`\ready'`, kind: 'posterior', def: 'state.omega.next' },
  "xi'": { sym: String.raw`\accumulated'`, kind: 'posterior', def: 'state.xi.next' },
  "chi'": { sym: String.raw`\privileges'`, kind: 'posterior', def: 'state.chi.next' },
  "iota'": { sym: String.raw`\stagingset'`, kind: 'posterior', def: 'state.iota.next' },
  "phi'": { sym: String.raw`\authqueue'`, kind: 'posterior', def: 'state.authQueue.next' },
  "theta'": { sym: String.raw`\lastaccout'`, kind: 'posterior', def: 'state.theta.next' },
  "beta_H'": { sym: String.raw`\recenthistory'`, kind: 'posterior', def: 'state.recentHistory.next' },
  "beta_B'": { sym: String.raw`\accoutbelt'`, kind: 'posterior', def: 'state.accOutLog.next' },
  "delta'": { sym: String.raw`\accountspostpreimage`, kind: 'posterior', def: 'state.delta.next' },
  "alpha'": { sym: String.raw`\authpool'`, kind: 'posterior', def: 'state.authPool.next' },
  "pi'": { sym: String.raw`\activity'`, kind: 'posterior', def: 'state.pi.next' },
}

export interface Edge {
  /** What is computed (one line of the paper may compute several values). */
  out: string[]
  /** What it is computed from. */
  from: string[]
  /** Set for a line that is not in the paper's graph: why it is added. */
  added?: string
}

/** The paper's lines, in its order, plus our additions (marked). */
export const edges: Edge[] = [
  { out: ["tau'"], from: ['H'] },
  { out: ['beta_H+'], from: ['H', 'beta_H'] },
  { out: ["gamma'"], from: ['H', 'tau', 'E_T', 'gamma', 'iota', "eta'", "kappa'", "psi'"] },
  { out: ["eta'"], from: ['H', 'tau', 'eta'] },
  { out: ["kappa'"], from: ['H', 'tau', 'kappa', 'gamma'] },
  { out: ["lambda'"], from: ['H', 'tau', 'lambda', 'kappa'] },
  { out: ["psi'"], from: ['E_D', 'psi'] },
  { out: ['rho+'], from: ['E_D', 'rho'] },
  { out: ['rho++'], from: ['E_A', 'rho+'] },
  { out: ["rho'"], from: ['E_G', 'rho++', 'kappa', "tau'"] },
  { out: ['R*'], from: ['E_A', 'rho+'] },
  { out: ["omega'", "xi'", 'delta++', "chi'", "iota'", "phi'", "theta'", 'S'], from: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"] },
  { out: ["beta_H'"], from: ['H', 'E_G', 'beta_H+', "theta'"] },
  {
    out: ["beta_B'"],
    from: ['beta_B', "theta'"],
    added: String.raw`The paper's graph has no line for $\accoutbelt'$, which recent_history.tex:32 computes from $\accoutbelt$ and $\lastaccout'$ (note Q-NOT-20).`,
  },
  { out: ["delta'"], from: ['E_P', 'delta++', "tau'"] },
  { out: ["alpha'"], from: ['H', 'E_G', "phi'", 'alpha'] },
  { out: ["pi'"], from: ['E_G', 'E_P', 'E_A', 'E_T', 'tau', "kappa'", 'pi', 'H', 'S'] },
]

/**
 * Known differences between a line of the paper's graph and what the
 * definitions compute. scripts/check.ts fails on any other difference.
 */
export const acknowledged: { out: string; extra?: string[]; missing?: string[]; why: string }[] = [
  {
    out: "beta_H'",
    extra: ['beta_B'],
    why: String.raw`$\recenthistory'$ uses $\R{fn.mmrSuperPeak}(\accoutbelt')$, and $\accoutbelt'$ is computed from $\accoutbelt$, which the paper's line does not list (note Q-NOT-20).`,
  },
  { out: "gamma'", extra: ["tau'"], missing: ['H'], why: String.raw`$\safrole'$: the epoch indices $\R{derived.epochNext}$ and $\R{derived.phaseNext}$ are computed from $\thetime'$, which is $\F{header.timeslot}{\H}$; the paper's line lists $\theheader$ for it.` },
  { out: "kappa'", extra: ["tau'"], missing: ['H'], why: String.raw`$\activeset'$: the epoch indices $\R{derived.epochNext}$ and $\R{derived.phaseNext}$ are computed from $\thetime'$, which is $\F{header.timeslot}{\H}$; the paper's line lists $\theheader$ for it.` },
  { out: "lambda'", extra: ["tau'"], missing: ['H'], why: String.raw`$\previousset'$: the epoch indices $\R{derived.epochNext}$ and $\R{derived.phaseNext}$ are computed from $\thetime'$, which is $\F{header.timeslot}{\H}$; the paper's line lists $\theheader$ for it.` },
  { out: "eta'", extra: ["tau'"], why: String.raw`$\entropy'$: the epoch indices $\R{derived.epochNext}$ and $\R{derived.phaseNext}$ are computed from $\thetime'$, which is $\F{header.timeslot}{\H}$; the paper's line lists $\theheader$ for it.` },
  {
    out: 'rho++',
    extra: ['H', 'kappa', "kappa'"],
    why: String.raw`$\availassignmentspostassurances$ drops reports that time out, against $\F{header.timeslot}{\H}$, and all reports when $|\activeset| \ne |\activeset'|$; and $\justbecameavailable$ counts assurances against $|\activeset|$. The paper's line lists only $\xtassurances$ and $\availassignmentspostjudgment$ (note Q-REP-14).`,
  },
  {
    out: "rho'",
    missing: ['kappa'],
    why: String.raw`$\availassignments'$ itself reads only $\xtguarantees$, $\availassignmentspostassurances$ and $\thetime'$. The validators enter through the validity of the guarantees, which reads $\activeset'$, not $\activeset$.`,
  },
  {
    out: 'R*',
    extra: ['omega', 'H', 'xi', 'kappa'],
    why: String.raw`$\justbecameavailable^*$ also takes the queued reports from $\ready$, edits them against $\accumulated$ and picks the queue by $\F{header.timeslot}{\H}$; and $\justbecameavailable$ counts assurances against $|\activeset|$. The paper's line lists only $\xtassurances$ and $\availassignmentspostjudgment$ (note Q-ACM-16, Q-REP-14).`,
  },
  {
    out: "omega'",
    extra: ["xi'", 'H', 'rho+', 'E_A', 'kappa'],
    missing: ['R*', 'delta', 'chi', 'iota', 'phi'],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$. It also reads $\accumulated'$ and $\F{header.timeslot}{\H}$, and $\R{derived.availQueued}$ (from $\xtassurances$ and $\availassignmentspostjudgment$).`,
  },
  {
    out: "xi'",
    missing: ['omega', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: 'delta++',
    extra: ['S'],
    missing: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau'],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$. $\accountspostxfer$ reads $\accumulationstatistics$, from the same line.`,
  },
  {
    out: "theta'",
    missing: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: "chi'",
    missing: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: "iota'",
    missing: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: "phi'",
    missing: ['R*', 'omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: 'S',
    missing: ['omega', 'xi', 'delta', 'chi', 'iota', 'phi', 'tau', "tau'"],
    why: String.raw`The paper's line gives the inputs of the whole tuple $\tup{\ready', \accumulated', \accountspostxfer, \privileges', \stagingset', \authqueue', \lastaccout', \accumulationstatistics}$; this component, defined on its own, uses only some of them, and the others through $\justbecameavailable^*$ and $\accumulationstatistics$.`,
  },
  {
    out: "pi'",
    extra: ['rho+', 'kappa', "tau'"],
    why: String.raw`The core statistics count the newly available reports $\justbecameavailable$, which are computed from $\availassignmentspostjudgment$ and $\xtassurances$ against $|\activeset|$ (Q-REP-14); and the epoch rollover compares $\thetime$ with $\thetime' = \F{header.timeslot}{\H}$.`,
  },
  {
    out: "psi'",
    extra: ['kappa', 'lambda', 'tau'],
    why: String.raw`Judgments are checked against the keys of $\activeset$ or $\previousset$, chosen by comparing the verdict's epoch with that of $\thetime$; offenders must be keys of $\activeset \cup \previousset$. The paper's line lists only $\xtdisputes$ and $\disputes$ (note Q-DIS-11).`,
  },
  {
    out: 'rho+',
    extra: ['kappa', 'lambda', 'tau'],
    why: String.raw`$\availassignmentspostjudgment$ uses the verdicts' outcomes, which count judgments against the size of $\activeset$ or $\previousset$, chosen by the epoch of $\thetime$ (note Q-DIS-11).`,
  },
]
