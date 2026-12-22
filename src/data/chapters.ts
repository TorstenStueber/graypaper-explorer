import { instructionGroups } from './instructions.gen'
/**
 * The reading path: the paper as chapters to be read in order. Each chapter
 * takes the top-level definitions of some groups (fields, locals and
 * intermediates are shown inside their parent) and opens with an intro.
 * Intros are prose with $math$ and \R / \F links; blank lines separate
 * paragraphs. Only the first slice is encoded so far.
 */
export interface Chapter {
  slug: string
  title: string
  /** Groups whose top-level definitions belong here, in this order. */
  groups: string[]
  /** Definitions moved here from another group's chapter. */
  extra?: string[]
  intro: string
}

export const chapters: Chapter[] = [
  {
    slug: 'overview',
    title: 'Overview',
    groups: ['Block and state', 'Time, tokens and gas', 'The PVM in brief'],
    intro: String.raw`A blockchain is an initial state and a state-transition function $\R{fn.Upsilon}$: given the prior state $\R{state.sigma}$ and a block $\R{block}$, it gives the posterior state $\R{state.sigma}'$. The rest of the paper defines $\R{fn.Upsilon}$, one state component at a time; the Timeline shows in which order the components can be computed.

A block is a header and five kinds of extrinsic data. The state has seventeen components: about services, validators, cores, and recent history.

This chapter also fixes the basic types used everywhere: time, balances, gas, and the PVM's registers and memory. The PVM itself is defined in an appendix.`,
  },
  {
    slug: 'notation',
    title: 'Notation',
    groups: ['Functions and sets', 'Numbers', 'Dictionaries', 'Tuples and sequences', 'Bits and octets', 'Cryptography'],
    intro: String.raw`The paper's §3 fixes the notation used everywhere else: sets and optional values, numbers and ranges, dictionaries, tuples and sequences with their many operators, bits and octets, and the cryptographic primitives. Much of it is standard; the parts worth reading closely are those where the paper's notation is its own.

Three things to note. A dictionary lookup of a missing key gives $\R{const.none}$, not an error. Sequence comprehensions use $\orderedin$ when order matters and $\in$ when it does not. And $\R{op.append}$ appends one element, while $\R{op.concat}$ concatenates two sequences.

A few conventions the paper uses without stating them (how $\rem$ treats negative numbers, what a range $\N_{a\dots b}$ is) are collected on the Conventions page.`,
  },
  {
    slug: 'header',
    title: 'The header and the best chain',
    groups: ['Header', 'Best chain'],
    intro: String.raw`Every block has a header $\R{header}$. It commits to the parent block, to the state before the block (not after it, unlike Ethereum), and to the block's extrinsic data; it names its timeslot and author; and it carries three markers announcing changes to the validator set and its sealing keys.

The serialization of the header is given in the appendix but placed here, since the header's hash, and so the whole chain, depends on it. Note that it orders the fields differently from the header's definition.

Headers form a tree, and a node must pick one head to build on. That choice, from §19 at the end of the paper, is placed here too: among the heads that extend the finalized block, are audited, and contain no equivocation, the best is the one with the most blocks sealed with a ticket.`,
  },
  {
    slug: 'safrole',
    title: 'Block production: Safrole',
    groups: ['Time and epochs', 'Safrole state', 'Validator keys', 'Sealing and entropy', 'Tickets'],
    intro: String.raw`Safrole decides who may author the block in each six-second slot. Time is divided into epochs of $\R{const.E}$ slots. For each epoch there is a slot-sealer sequence $\R{state.gamma.sealer.next}$ with one entry per slot; the block of a slot must be sealed with the key behind that entry.

Normally the entries are tickets. During an epoch, validators of the next epoch submit tickets with anonymous ring proofs; the $\R{const.E}$ tickets with the lowest identifiers are kept. If enough arrive before slot $\R{const.Y}$, they become the next epoch's sealers, ordered outside-in, and nobody can tell which validator holds which slot until it seals its block. Otherwise Safrole falls back to keys chosen from on-chain entropy.

Each block also feeds a VRF output into the entropy accumulator $\R{state.eta}$, and at each epoch change the validator sets rotate: staged keys become pending, pending ones active, active ones previous.`,
  },
  {
    slug: 'recent-history',
    title: 'Recent history',
    groups: ['Recent history', 'Merkle mountain ranges'],
    intro: String.raw`The state $\R{state.recent}$ keeps a short window of the most recent blocks and a log of every block's accumulation outputs. The window lets the chain reject work-reports that are duplicates or anchored too far back; the log is a Merkle mountain range, a structure that is cheap to append to and gives a single commitment to everything so far.

The update happens in two steps around accumulation: first the parent's state root is filled in ($\R{state.recentHistory.dagger}$), then, after accumulation, this block's entry is appended ($\R{state.recentHistory.next}$).`,
  },
  {
    slug: 'authorization',
    title: 'Authorization',
    groups: ['Authorization'],
    intro: String.raw`A work-package may run on a core only if one of the core's authorizers allows it. Each core has a small pool $\R{state.authPool}$ of current authorizers, refilled every timeslot from a longer queue $\R{state.authQueue}$. An authorizer that was used in this block is removed from the pool.`,
  },
  {
    slug: 'services',
    title: 'Services',
    groups: ['Service accounts', 'Preimage lookups', 'Footprint and deposits', 'Privileges and supervisors'],
    intro: String.raw`Services are JAM's counterpart of smart contracts. Each has an account in $\R{state.delta}$ with code, key-value storage, a balance and a few limits. The code has two entry points: refine runs in-core and is stateless; accumulate runs on-chain and may change state.

Besides storage, a service can request preimages: data identified by hash and length, supplied by anyone through the block's extrinsic. Their availability is recorded as a short history of timeslots, so that in-core code, which has no agreed current state, can still look data up deterministically with $\R{fn.histLookup}$.

Storage costs a deposit: the threshold balance grows with the number of items and octets stored. A few services hold privileges, such as managing the others or setting the next validator keys; and each service has a supervisor that may act on its behalf.`,
  },
  {
    slug: 'work',
    title: 'Work: packages and reports',
    groups: ['Work reports', 'Work packages and items', 'Work limits', 'Computing a work report', 'Availability specifier'],
    intro: String.raw`Cores do the heavy computation. A work-package $\R{workPackage}$ bundles an authorization with up to $\R{const.I}$ work-items, each a payload for one service's refine code. Validators acting as guarantors run it on a core and attest to the result: a work-report $\R{workReport}$, with a digest per item.

Work-packages pass data to each other through segments in a long-term data lake: a work-item imports segments, by segment root and index, and declares how many it exports. The report commits to everything an auditor needs, through an availability specification: an erasure root over chunks of the audit bundle and of the exported segments, one chunk per validator.

The function $\R{fn.computeReport}$ defines the report of a package, deterministically, so that auditors can recompute it.`,
  },
  {
    slug: 'disputes',
    title: 'Disputes',
    groups: ['Disputes state', 'Disputes extrinsic', 'Verdicts and offenders'],
    intro: String.raw`Auditors judge work-reports. When they disagree, all validators judge, and a block records the outcome as a verdict: good, bad, or impossible to judge ("wonky"). The disputes state $\R{state.psi}$ keeps these outcomes forever, so a bad report cannot come back and a good one cannot be disputed again.

A verdict against a report removes it from the pending reports, so it is not accumulated. Validators who signed a report found bad (culprits) or judged against the verdict (faults) are recorded as offenders, for a staking system to punish, and are excluded from the validator set at the next epoch.`,
  },
  {
    slug: 'reporting',
    title: 'Reporting and assurance',
    groups: ['Assurances', 'Guarantor assignments', 'Guarantees', 'Validity of reports'],
    intro: String.raw`A work-report reaches the chain in two steps. First, guarantors assigned to its core sign it, and a block includes it in the guarantees extrinsic $\R{xt.guarantees}$; it then waits, one per core, in $\R{state.rho}$. Then validators assure that they hold their chunks of its data; once more than two thirds do, it is available, $\R{derived.available}$, and goes on to accumulation. A report that is not made available within $\R{const.U}$ slots is dropped.

Validators are assigned to cores three at a time, shuffled once per epoch and rotated every $\R{const.R}$ slots. Since the package itself never reaches the chain, a block checks only what it can: the signatures, the limits, and that the report's context names recent blocks and new work.`,
  },
  {
    slug: 'accumulation',
    title: 'Accumulation',
    groups: ['History and queuing', 'Accumulation values', 'Accumulation execution', 'Final state integration', 'Preimage integration'],
    intro: String.raw`Once a work-report is available, the services it names run their Accumulate code on its results, on-chain. This is where services change state: storage, balances, new services, and the privileged parts of the state such as the next validators and the authorizer queues.

A report whose dependencies are not yet accumulated waits in the ready queue $\R{state.omega}$; the history $\R{state.xi}$ records what was accumulated over the last epoch. The reports that can go, $\R{derived.accumulatable}$, are accumulated in rounds by $\R{fn.accSeq}$ within a gas budget. Within a round, $\R{fn.accPar}$ runs each service once, on its own, and combines the results; services may send each other deferred transfers, which the receivers process in a later round.`,
  },
  {
    slug: 'statistics',
    title: 'Statistics',
    groups: ['Validator statistics', 'Core and service statistics'],
    intro: String.raw`The chain does not pay validators itself; it records what they did, for a staking system to act on. The statistics $\R{state.pi}$ count each validator's blocks, tickets, preimages, guarantees and assurances over the current and the previous epoch, and each core's and service's activity in the latest block.`,
  },
  {
    slug: 'off-chain',
    title: 'Guaranteeing, availability, auditing and BEEFY',
    groups: ['Guaranteeing', 'Audit selection', 'Audit judgments', 'BEEFY'],
    intro: String.raw`These are the validators' duties off the chain. Guarantors compute work-reports and sign them. Every validator holds its erasure-coded chunks of the pending reports' bundles until they are audited, and of their exported segments for 28 days, and says so in its assurances.

Each validator also audits a random selection of the reports that become available, chosen by its own VRF so that others can check the choice. If auditors announce and do not show up, or someone judges a report invalid, more validators are drawn in, tranche by tranche. A block is audited, $\R{pred.audited}$, when all its reports are; only then does a validator vote to finalize it. Validators also sign each finalized block's accumulation commitment with BLS, for BEEFY.`,
  },
  {
    slug: 'appendix-utilities',
    title: 'Appendix: shuffling',
    groups: ['Shuffling'],
    intro: String.raw`Deterministic randomness: the Fisher-Yates shuffle $\R{fn.shuffle}$, driven by a sequence of numbers or by a hash. It assigns validators to cores and orders fallback block authors.`,
  },
  {
    slug: 'appendix-serialization',
    title: 'Appendix: serialization',
    groups: ['Codec', 'Block and record encodings'],
    intro: String.raw`The codec $\R{fn.encode}$ turns values into octets, for hashing, signing, the state trie and the PVM. It is chosen by type: naturals in one to nine octets or in a fixed width, sequences with or without a length prefix, optionals with a presence octet, bits packed eight to an octet. Blocks and the records they carry each have an explicit layout.`,
  },
  {
    slug: 'appendix-merklization',
    title: 'Appendix: Merklization',
    groups: ['State serialization', 'State trie', 'Binary Merkle trees'],
    intro: String.raw`The state root $\R{fn.merklizeState}$ commits to the whole state. The state is first serialized into a dictionary from 31-octet keys to octets, then placed in a binary Patricia trie of fixed-size 64-octet nodes.

Two binary Merkle trees commit to sequences: the well-balanced $\R{fn.merklizeWB}$, for short items, and the constant-depth $\R{fn.merklizeCD}$, whose aligned pages can be justified on their own. The Merkle mountain ranges of the recent history are in their own chapter.`,
  },
  {
    slug: 'appendix-erasure',
    title: 'Appendix: erasure coding',
    groups: ['Erasure coding', 'Code words'],
    intro: String.raw`Data availability rests on a systematic Reed-Solomon code over $\R{set.gf16}$: any $\R{fn.ecOriginal}(v)$ of the $v$ chunks recover the data. Blobs are cut into pieces of octet pairs, each piece coded word by word, and the coded words regrouped into one chunk per validator.`,
  },
  {
    slug: 'appendix-pvm',
    title: 'Appendix: the PVM',
    groups: ['PVM programs', 'PVM single step', 'PVM integers and jumps', 'PVM host calls and invocation'],
    intro: String.raw`The Polkadot Virtual Machine $\R{fn.Psi}$ runs a program blob step by step. $\R{fn.deblob}$ splits the blob into code, opcode bitmask and jump table; the code is divided into basic blocks, each paid for in gas before it runs. A step either continues, or stops with a halt, a panic, a lack of gas, a page fault or a host call.

Host calls are handled by $\R{fn.PsiH}$ with a handler for the calling context; $\R{fn.programInit}$ lays out a JAM program's RAM and registers, and $\R{fn.PsiM}$ runs it on arguments and returns its output.`,
  },
  {
    slug: 'appendix-pvm-instructions',
    title: 'Appendix: PVM instructions',
    groups: instructionGroups,
    intro: String.raw`Each instruction is an opcode octet followed by its arguments, decoded according to the instruction's class: register indices from the octets after the opcode, then immediates of up to four octets (eight for one instruction), sign-extended, or offsets relative to the instruction. Each instruction's entry lists only what it changes.`,
  },
  {
    slug: 'appendix-pvm-gas',
    title: 'Appendix: PVM gas cost model',
    groups: ['PVM gas cost model', 'PVM gas cost tables'],
    intro: String.raw`Gas is charged per basic block, before the block runs: $\R{fn.blockGas}$ simulates a simple out-of-order CPU decoding and executing the block, and charges the cycles it takes. Each instruction has a cost in cycles, decode slots and execution units, given by its cost class.`,
  },
  {
    slug: 'appendix-invocations',
    title: 'Appendix: PVM invocations',
    groups: ['Host-call results', 'PVM invocations', 'Accumulate invocation'],
    intro: String.raw`The protocol runs code in three places: Is-Authorized ($\R{fn.PsiI}$) and Refine ($\R{fn.PsiR}$) in guaranteeing, and Accumulate ($\R{fn.PsiA}$) on chain. Each runs a program through $\R{fn.PsiM}$ with a handler that dispatches its host calls; Accumulate keeps two contexts, so that a panic or lack of gas can revert to the last checkpoint.`,
  },
  {
    slug: 'appendix-host-calls',
    title: 'Appendix: host calls',
    groups: ['Host calls: general', 'Host calls: refine', 'Host calls: accumulate', 'Host-call gas costs'],
    intro: String.raw`Each host function takes gas, registers, RAM and the invocation's context, and lists only what it changes; $\R{fn.hostCallRules}$ gives what they share. Arguments are read from registers 7 to 12, and the result goes to register 7.`,
  },
]
