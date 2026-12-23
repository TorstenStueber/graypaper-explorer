/**
 * The reading path: the paper as parts, chapters and sections, in an order
 * meant for learning it, not the paper's own. A notation is introduced where
 * it is first needed; scripts/check.ts enforces that. A chapter opens with an
 * intro; a section takes top-level definitions (fields, locals and
 * intermediates are shown inside their parent) and may open with a text.
 * Texts are prose with $math$ and \R / \F links; blank lines separate
 * paragraphs.
 */
export interface Section {
  title: string
  text?: string
  /**
   * What the section shows: definition ids; '@Group' for the definitions of
   * a group that no section names by id; a RegExp for ids that match it.
   */
  items: (string | RegExp)[]
  /** Unstated conventions (conventions.ts) that are first needed here. */
  conventions?: string[]
}

export interface Chapter {
  slug: string
  title: string
  intro: string
  sections: Section[]
}

export interface Part {
  title: string
  /** One sentence for the table of contents. Plain text. */
  about: string
  chapters: Chapter[]
}

const t = String.raw
const ids = (s: string) => s.trim().split(/\s+/)

export const parts: Part[] = [
  {
    title: 'The big picture',
    about: 'What a block does to the state, and just enough notation to read on.',
    chapters: [
      {
        slug: 'overview',
        title: 'The chain at a glance',
        intro: t`A blockchain is an initial state and a state-transition function $\R{fn.Upsilon}$: given the prior state $\R{state.sigma}$ and a block $\R{block}$, it gives the posterior state $\R{state.sigma}'$. JAM has exactly one such function. Two networks may start from different states, but they follow the same rules.

The paper does not define $\R{fn.Upsilon}$ in one place. Here it only gets its name; everything that follows defines a piece of it, one component of the state at a time. Once all pieces are known, the chapter "The transition, assembled" puts them together.

What makes JAM special is where the work happens. Services, its counterpart of smart contracts, do their heavy computation off the chain, in cores: small groups of validators, the guarantors, run it and report the result. The chain takes in these work-reports, waits until their data is available, and then accumulates the results into the state of the services. Auditors re-run reports, and validators who vouched for a wrong one are recorded as offenders.

The chapters follow that story: who makes blocks, what services are, how work is packaged, computed, reported, made available and audited, and how its results change the state. The virtual machine that runs all code comes last; until then it is enough to know that it runs a program within a gas limit.

Take this chapter as a map. It names nearly everything that later chapters define, so do not expect to know the names yet.`,
        sections: [
          {
            title: 'A block and the state it changes',
            text: t`A block is a header and five kinds of extrinsic data: tickets, preimages, guarantees, assurances and disputes. The state has seventeen components, about services, validators, cores and recent history.`,
            items: ids('block extrinsic state.sigma fn.Upsilon'),
          },
          {
            title: 'The order of computation',
            text: t`The components of the new state depend on each other, and on values in between. The paper lists these dependencies, one line for each value. The Timeline page shows the graph they form, and the stages in which a block can be processed.`,
            items: [],
          },
        ],
      },
      {
        slug: 'first-notations',
        title: 'Reading the formulas',
        intro: t`This is the notation that nearly every definition uses, and no more. Whatever serves a single topic, such as sorting, signatures or Merkle trees, is introduced with that topic.

Two things differ from what you may expect. Looking up a missing key in a dictionary gives $\R{const.none}$, not an error. And $\R{op.append}$ appends one element to a sequence, while $\R{op.concat}$ joins two sequences.`,
        sections: [
          {
            title: 'Numbers, sets and missing values',
            text: t`Almost every number is a natural with an upper bound. A value that may be missing has an optional type: the set with $\R{const.none}$ added.`,
            items: ids('set.N set.Z fn.len fn.powerset const.none fn.optional'),
            conventions: ['nat-range'],
          },
          {
            title: 'Tuples and sequences',
            text: t`Records are tuples with named components. Sequences are indexed from zero, and are mostly built from other sequences, element by element.`,
            items: ids('set.tuple set.seq fn.seqIndex op.concat op.append op.seqBuild'),
            conventions: ['partial', 'repeat'],
          },
          {
            title: 'Dictionaries',
            text: t`A dictionary is a set of key-value pairs, so set notation applies to it as well.`,
            items: ids('set.kv set.dict fn.dictLookup fn.keys'),
          },
          { title: 'Booleans and octets', items: ids('set.bool set.B') },
        ],
      },
      {
        slug: 'encoding',
        title: 'From values to octets',
        intro: t`Whatever is hashed, signed, stored or handed to a program must first become a string of octets. One codec, $\R{fn.encode}$, does this for every type. The paper leaves it to an appendix, but the very first definition about blocks needs it, so it comes here.

The idea to keep: an encoding carries no type information. Whoever decodes must know the type, and therefore variable-length values need a length in front of them. The layouts of particular records are shown later, together with each record.`,
        sections: [
          {
            title: 'The codec',
            text: t`Naturals are written either in a fixed number of octets, least significant first, or in one to nine octets, depending on their size. Sequences come with or without a length in front, optional values with an octet saying whether there is one, bits packed eight to an octet, and dictionaries as pairs sorted by key.`,
            items: ids('op.mod set.bitstring op.not fn.orderBy rel.seqLess fn.encodeFixed fn.encodeNatural fn.encodeLength fn.encodeOptional fn.encodeBits fn.encodeDict fn.encode fn.decode'),
            conventions: ['mod', 'sort-ties'],
          },
          {
            title: 'Hashing',
            text: t`A hash names a piece of data and commits to it. Blake2b is used nearly everywhere; Keccak appears only where Ethereum has to check something, and is introduced there.`,
            items: ids('set.H fn.blake2b op.map fn.blakeMany'),
            conventions: ['hash-of-encoding'],
          },
        ],
      },
    ],
  },
  {
    title: 'Blocks and their authors',
    about: 'Time, the validators, the header, and how Safrole decides who may make each block.',
    chapters: [
      {
        slug: 'time',
        title: 'Slots and epochs',
        intro: t`Time is counted in slots of six seconds. A block belongs to one slot, given in its header, and a chain has at most one block per slot. Slots are grouped into epochs of $\R{const.E}$ slots, one hour. Whatever concerns the validators as a set changes only between epochs: who they are, and who may author which slot. So many definitions ask one question: is this block the first of a new epoch, that is, does $\R{derived.epochNext}$ differ from $\R{derived.epoch}$?

Not every slot has a block, and even whole epochs can be skipped. This is why the definitions compare epochs instead of counting blocks.`,
        sections: [
          { title: 'Slots', items: ids('set.T const.P fn.wallclock') },
          { title: 'Epochs', items: ids('const.E const.Y state.tau state.tau.next derived.epoch derived.phase derived.epochNext derived.phaseNext'), conventions: ['division'] },
        ],
      },
      {
        slug: 'validators',
        title: 'Validators, keys and cores',
        intro: t`Validators do everything: they author blocks, run work in cores, keep data available, and audit each other. The chain knows each one only as a bundle of keys, one per purpose.

Four sets of validators matter at any time. The staged set $\R{state.iota}$ is proposed by a privileged service, the pending set $\R{state.gamma.pending}$ takes over in the next epoch, the active set $\R{state.kappa}$ is on duty now, and the previous set $\R{state.lambda}$ was on duty in the last epoch.

At each epoch change every set moves on by one step: the staged set becomes pending, the pending one active, and the active one previous. The previous set is kept so that work begun before the change can still be checked. The pending set is part of the block-production state, and so is defined with it, in a later chapter.`,
        sections: [
          {
            title: 'Public keys',
            text: t`Ed25519 signs statements about work. Bandersnatch gives randomness and anonymity for block production. BLS signatures can be aggregated, which makes them cheap to check on other chains.`,
            items: ids('set.edKey set.bsKey set.blsKey'),
          },
          { title: 'Cores and validators', items: ids('const.C set.coreIndex set.valCount validatorKey const.nullKey') },
          { title: 'The validator sets', items: ids('state.iota state.kappa state.lambda') },
        ],
      },
      {
        slug: 'blocks',
        title: 'Blocks and headers',
        intro: t`Every block has a header $\R{header}$. It commits to the parent block, to the state before the block (not after it, unlike Ethereum), and to the block's extrinsic data; it names its timeslot and author; and it carries three markers announcing changes to the validator set and its sealing keys.

The markers, the seal and the entropy signature serve block production, which the next chapters explain. On a first reading, look at what the header commits to, and come back to the rest.`,
        sections: [
          { title: 'The header', items: ids('header fn.parent fn.authorKey pred.timeslotValid const.genesisHeader const.L set.ancestors') },
          {
            title: 'Encoding a block',
            text: t`The hash of the header, and so the whole chain, depends on the exact octets. Note that the encoding orders the fields differently from the header's definition. The seal signs the header without the seal itself, hence the unsigned form.`,
            items: ids('fn.encodeEpochMark fn.encodeUnsignedHeader fn.encodeHeader fn.encodeBlock'),
          },
        ],
      },
      {
        slug: 'randomness',
        title: 'Shared randomness',
        intro: t`Choosing block authors, assigning cores and selecting audits all need randomness that nobody can steer much. JAM takes it from verifiable random functions: a Bandersnatch signature has an output that looks random, that only the key's holder can compute, and that everyone can check.

Every author must include such a signature in the header, made so that its output leaves the author no choice. This output is hashed into the accumulator $\R{state.eta}$. The accumulator's value at each of the last three epoch changes is kept as well, so that a choice can rest on entropy that was fixed before anyone could react to it.`,
        sections: [
          {
            title: 'Verifiable random functions',
            text: t`A Bandersnatch signature is made with a secret key from two inputs, a context and a message, and proves that the key's holder signed both. It also has an output $\R{fn.vrfOutput}$ of 32 octets, which depends on the key and the context but not on the message. There is exactly one output for each key and context, so the signer cannot try for a better one. Only the signer can compute it in advance; everyone else can read it off the signature.`,
            items: ids('set.bsSignature fn.bsSign fn.vrfOutput'),
            conventions: ['vrf-output'],
          },
          { title: 'The entropy accumulator', text: t`The seal of a block, explained in the next chapters, also has an unbiasable output. It is no source of fresh randomness, though: with tickets it equals the ticket's identifier, which is public an epoch earlier. So the author makes a second signature, whose output nobody else knows before the block appears. Two limits remain. An author who dislikes its output can withhold the block, at the price of the slot. And without tickets, an author's output is the same in all its blocks of an epoch.`, items: ids('const.XE pred.vrfValid state.eta state.eta.next') },
        ],
      },
      {
        slug: 'tickets',
        title: 'Tickets: applying for a slot',
        intro: t`If everyone knew the author of the next slot, they could attack exactly that validator. Safrole hides it. During an epoch, validators of the next epoch submit tickets. A ticket comes with a proof that some validator made it, without saying which. Its identifier is a VRF output, and so a random number that its maker cannot choose. The $\R{const.E}$ tickets with the lowest identifiers win a slot each.

This chapter covers the submission of tickets; the next one, how they are turned into slots.`,
        sections: [
          { title: 'Anonymous proofs', text: t`A ring proof is the anonymous form of the signature in the previous chapter. It is made from the same inputs, but shows only that its maker holds one of a list of keys, not which one. The list is represented by a short commitment, its root. Both forms have the same output for the same key and context. So a validator can apply with a ring proof, and later prove with an ordinary signature that the ticket is theirs.`, items: ids('set.ringRoot fn.ringRoot set.ringProof') },
          { title: 'The state of Safrole', items: ids('set.ticket state.gamma') },
          { title: 'Submitting tickets', items: ids('const.K const.XT ticketProof xt.tickets pred.ticketLimit fn.orderUniqBy rel.disjoint derived.newTickets pred.ticketsValid') },
          { title: 'Encoding', items: ids('fn.encodeTicket fn.encodeTickets') },
        ],
      },
      {
        slug: 'sealing',
        title: 'Slots and seals',
        intro: t`For each epoch there is a slot-sealer sequence $\R{state.gamma.sealer.next}$ with one entry per slot, and a block must be sealed with the key behind the entry of its slot. If enough tickets arrived before slot $\R{const.Y}$, the entries are the winning tickets, and nobody can tell which validator holds which slot until it seals its block. Otherwise Safrole falls back to keys chosen by the on-chain entropy, which are known in advance.

All of this happens in the first block of an epoch, together with the rotation of the validator sets.`,
        sections: [
          { title: 'Rotating the validator sets', text: t`Validators found to have misbehaved are left out: their keys are replaced by zeros, so that everyone else keeps their index.`, items: ids('fn.Phi state.kappa.next state.lambda.next') },
          { title: 'Assigning the slots', items: ids('fn.cyclic fn.outsideIn fn.fallbackKeys fn.take state.gamma.next') },
          { title: 'The seal', text: t`The seal is the author's signature of the header. If the slot belongs to a ticket, its context is the one the ticket was made with, and its output must equal the ticket's identifier. Only the ticket's maker can achieve that.`, items: ids('const.XF pred.sealValid fn.isTicketed') },
        ],
      },
    ],
  },
  {
    title: 'Services',
    about: 'The accounts that hold code, storage and funds, and who may act for them.',
    chapters: [
      {
        slug: 'services',
        title: 'Service accounts',
        intro: t`Services are JAM's counterpart of smart contracts. Each has an account in $\R{state.delta}$ with code, key-value storage, a balance and a few limits. The code has two entry points: refine runs in a core and has no access to the current state; accumulate runs on the chain and may change it.

There are no transactions and no user accounts. Work reaches a service in work-packages, and services can send each other transfers.`,
        sections: [
          { title: 'Identifiers, balances and gas', items: ids('set.serviceId set.balance set.gas') },
          {
            title: 'The account',
            text: t`Storage costs a deposit: the balance may not fall below a threshold that grows with the number of items and octets stored.`,
            items: ids('set.preimageLen const.BS const.BI const.BL serviceAccount state.delta'),
          },
          {
            title: 'Preimages and their history',
            text: t`Besides storage, a service can request preimages: data identified by hash and length, which anyone may supply through a block. Code running in a core has no agreed current state, yet it must find the same data whenever it is re-run by an auditor. So the account records since when, and until when, each preimage was available, and the lookup takes a point in time.`,
            items: ids('const.D pred.preimageInvariant fn.histLookup'),
          },
        ],
      },
      {
        slug: 'privileges',
        title: 'Privileged services and supervisors',
        intro: t`JAM has no administrator of its own. The few powers that must exist are held by services, whose code decides how to use them: appointing the other privileged services, assigning the authorizers of a core, or staging the next validator keys. This is how staking or governance is built on top of the protocol.

Separately, each service has a supervisor, a service that may act on its behalf.`,
        sections: [{ title: 'Who may do what', items: ids('privileges state.chi fn.effectiveSupervisor') }],
      },
    ],
  },
  {
    title: 'Work in the cores',
    about: 'How computation is packaged, run off the chain, and summed up in a report.',
    chapters: [
      {
        slug: 'work-packages',
        title: 'Work-packages',
        intro: t`A work-package $\R{workPackage}$ bundles up to $\R{const.I}$ work-items, each a payload for the refine code of one service. It also carries an authorization: it names an authorizer, a small program that looks at the package and accepts or refuses it. A core only takes packages whose authorizer is in its current pool.

Packages pass data to each other in segments of fixed size, kept available for a while. A work-item lists the segments it imports, by the root of the exporting package's segments and an index, and declares how many it exports itself.`,
        sections: [
          { title: 'Packages and items', items: ids('workContext const.I const.WG set.segment workItem workPackage') },
          { title: 'Limits', text: t`A package must fit into what the validators of a core can fetch, run and store.`, items: ids('const.T const.J const.WX const.WM const.WF const.WI const.WB const.WC const.GA const.GR pred.packageDeps pred.packageBandwidth pred.packageSize pred.packageGas') },
          { title: 'Encoding', items: ids('fn.encodeContext fn.encodeImport fn.encodeItem fn.encodePackage') },
        ],
      },
      {
        slug: 'work-reports',
        title: 'Work-reports',
        intro: t`The chain never sees a work-package. It sees the work-report $\R{workReport}$: small, of bounded size, and enough for everything that follows. For each work-item it holds a digest with the result of refinement, which is either an output or an error; an error is a valid result too, and only concerns its own item.

The report also holds an availability specification: the hash of the package, and commitments to the data that an auditor needs to run it again.`,
        sections: [
          { title: 'Results', items: ids('set.blobLength set.workError workDigest') },
          { title: 'The report', items: ids('avspec workReport const.WR pred.reportDeps pred.reportSize') },
          { title: 'Encoding', items: ids('fn.encodeResult fn.encodeDigest fn.encodeAvspec fn.encodeReport') },
        ],
      },
      {
        slug: 'merkle-trees',
        title: 'Tool: Merkle trees',
        intro: t`A Merkle tree commits to a sequence with a single hash, such that one element can later be shown to belong to it by a short list of hashes. The next chapters use two kinds.

The well-balanced tree $\R{fn.merklizeWB}$ is as shallow as its number of items allows. The constant-depth tree $\R{fn.merklizeCD}$ pads the sequence to a power of two, so that aligned pages of items can be justified on their own. That suits exported segments, which are fetched a few at a time.`,
        sections: [
          { title: 'Nodes and paths', items: ids('const.zeroHash fn.merkleNode fn.merkleTrace') },
          { title: 'The two trees', items: ids('fn.merklizeWB fn.constancy fn.merklizeCD') },
          { title: 'Justifying a page', items: ids('fn.merkleJustPath fn.merklePage') },
        ],
      },
      {
        slug: 'erasure-coding',
        title: 'Tool: erasure coding',
        intro: t`Data that everyone may need, but nobody should have to store in full, is erasure-coded: cut into as many chunks as there are validators, such that any $\R{fn.ecOriginal}(v)$ of the $v$ chunks recover it. So the data survives as long as about a third of the validators keep their chunk.

The code is a systematic Reed-Solomon code over $\R{set.gf16}$: the first chunks are the data itself. A blob is cut into pieces of octet pairs, each piece is coded word by word, and the coded words are regrouped into one chunk per validator.`,
        sections: [
          { title: 'Cutting and regrouping', items: ids('fn.ecOriginal fn.split fn.join fn.transpose') },
          { title: 'Code words', items: ['@Code words'] },
          { title: 'Coding a blob', items: ids('fn.erasureCode fn.ecRecover') },
        ],
      },
      {
        slug: 'computing-reports',
        title: 'Computing a report',
        intro: t`The function $\R{fn.computeReport}$ gives the report of a package on a core. It first asks the package's authorizer. If that accepts, it runs refine for each work-item in turn, on the segments the item imports and the extra data it refers to, and collects results and exports. Finally it prepares the audit bundle, which holds all that is needed to repeat the computation, and commits to its chunks.

It is deterministic, and that is the point: an auditor who recomputes it must get exactly the same report. The two programs it runs, $\R{fn.PsiI}$ and $\R{fn.PsiR}$, are defined at the very end, with the machine; here they are functions from arguments to an output and the gas used.`,
        sections: [
          { title: 'Gathering the inputs', items: ids('op.concatAll fn.segRoot fn.importData fn.importJustifications fn.extrinsicData') },
          { title: 'Making the data available', items: ids('fn.bundle fn.zeroPad fn.pagedProofs fn.availSpec') },
          { title: 'The report', items: ids('const.error fn.itemToDigest fn.computeReport pred.srLookupValid') },
        ],
      },
    ],
  },
  {
    title: 'From report to availability',
    about: 'How a report gets onto the chain, and how the chain learns that its data can be had.',
    chapters: [
      {
        slug: 'core-assignments',
        title: 'Assigning guarantors to cores',
        intro: t`Validators work for cores three at a time. If they could choose their core, three dishonest ones could team up; so the assignment is shuffled by on-chain entropy once per epoch, and rotated by one core every $\R{const.R}$ slots.

A report may arrive just after a rotation, so the previous assignment stays valid for one more rotation.`,
        sections: [
          { title: 'Shuffling', text: t`The Fisher-Yates shuffle, driven by numbers derived from a hash, gives every node the same random order.`, items: ids('fn.seqFromHash fn.except fn.shuffle'), conventions: ['except'] },
          { title: 'The assignment', items: ids('const.R fn.rotate fn.permute derived.assignments derived.assignmentsPrev') },
        ],
      },
      {
        slug: 'guarantees',
        title: 'Guarantees',
        intro: t`Guarantors who computed the same report sign it. With two or three signatures it is a guarantee, and a block author may include it, at most one per core. A guarantor's signature is a promise at its own risk: if the report turns out to be wrong, the signature is the evidence.`,
        sections: [
          { title: 'Signing a report', items: ids('set.edSignature const.XG fn.guaranteePayload') },
          { title: 'Guarantees in a block', items: ids('guarantee xt.guarantees derived.incoming pred.guaranteesOrdered pred.guarantorsValid derived.reporters') },
          { title: 'Encoding', items: ids('fn.encodeCredentials fn.encodeGuarantee fn.encodeGuarantees') },
        ],
      },
      {
        slug: 'authorization',
        title: 'Authorizer pools',
        intro: t`A work-package may run on a core only if one of the core's authorizers accepts it. Each core has a small pool $\R{state.authPool}$ of current authorizers, refilled every timeslot from a longer queue $\R{state.authQueue}$. An authorizer that was used in this block is removed from the pool. The queues are filled by the privileged service that manages the core, so that core time can be sold or shared in whatever way that service decides.`,
        sections: [{ title: 'Pool and queue', items: ids('fn.takeLast const.O const.Q state.authPool state.authQueue fn.seqMinus fn.authPoolUsed state.authPool.next') }],
      },
      {
        slug: 'availability',
        title: 'Waiting for availability',
        intro: t`A guaranteed report is not yet acted upon. It waits in $\R{state.rho}$, one per core, until enough validators assure that they hold their chunk of its data. Once more than two thirds do, it is available, $\R{derived.available}$: whatever happens now, auditors will be able to obtain the data. A report that is not available within $\R{const.U}$ slots is dropped.

Within a block the core's entry is changed three times: first disputes may clear it, then availability or a timeout frees it, and finally a new report may take the place.`,
        sections: [
          { title: 'The pending reports', items: ids('assignment state.rho') },
          { title: 'Assurances', text: t`Each validator sends one bit per core: do I hold my chunk of the report pending there?`, items: ids('assurance xt.assurances const.XA pred.assurancesValid fn.encodeAssurances') },
          { title: 'Available, or too late', items: ids('derived.available const.U state.rho.ddagger') },
        ],
      },
      {
        slug: 'accepting-reports',
        title: 'Which reports a block may include',
        intro: t`The package itself never reaches the chain, so a block can only check what the report shows: that the core is free and the authorizer in its pool, that the gas and size limits hold, that the same work was not reported before, and that what the report depends on is known.

A report also names the recent block it was computed against, its anchor. That block must be one the chain still remembers, which is what the window of recent blocks is for.`,
        sections: [
          { title: 'The window of recent blocks', items: ids('const.H blockInfo state.recentHistory') },
          { title: 'The conditions', items: ['@Validity of reports'] },
        ],
      },
    ],
  },
  {
    title: 'Checking the work',
    about: 'Auditors re-run reports; disputes settle who was wrong.',
    chapters: [
      {
        slug: 'auditing',
        title: 'Auditing',
        intro: t`Two or three guarantors are not enough to trust a report. So each validator audits a random selection of the reports that become available. It picks them with its own VRF, so that nobody knows beforehand who will check what, while everyone can verify the choice afterwards.

Auditing goes in tranches. An auditor announces its selection, then rebuilds the package from the chunks and recomputes the report. If some auditors announce and do not answer, or someone judges a report invalid, more validators are drawn in with the next tranche. A block is audited, $\R{pred.audited}$, when all its reports are; only then does a validator vote to finalize it. None of this is visible on the chain unless something is wrong.`,
        sections: [
          { title: 'Choosing what to audit', items: ids('derived.auditReports const.XU const.XI const.A const.F fn.edSign derived.auditSeed0 derived.tranche0 derived.trancheIndex fn.auditSeed set.announcements fn.announced') },
          { title: 'Judging a report', items: ids('const.Xvalid const.Xinvalid fn.judgmentContext fn.judgedBy fn.candidateBundle fn.evaluate derived.auditJudgments') },
          { title: 'When is it enough?', items: ['pred.mustAudit', 'fn.tranche', 'pred.reportAudited', 'pred.audited'] },
        ],
      },
      {
        slug: 'disputes',
        title: 'Disputes',
        intro: t`When auditors disagree, all validators judge, and a block records the outcome as a verdict: good, bad, or impossible to judge ("wonky"). The disputes state $\R{state.psi}$ keeps these outcomes forever, so a bad report cannot come back and a good one cannot be disputed again.

A verdict against a report removes it from the pending reports, so it is not accumulated. Validators who signed a report found bad (culprits) or judged against the verdict (faults) are recorded as offenders, for a staking system to punish, and are left out of the validator set at the next epoch.

Disputes are the first thing a block processes, although they are the last resort in this story: everything after them should already know which reports are bad.`,
        sections: [
          { title: 'What the chain remembers', items: ['@Disputes state'] },
          { title: 'Evidence in a block', items: ['@Disputes extrinsic', 'fn.encodeDisputes'] },
          { title: 'Verdicts and offenders', items: ['@Verdicts and offenders'] },
        ],
      },
    ],
  },
  {
    title: 'Accumulation',
    about: 'Available results change the state of the services.',
    chapters: [
      {
        slug: 'accumulation-queue',
        title: 'Which reports are accumulated',
        intro: t`A report may depend on others that must be accumulated first. If they have not been, it waits in the ready queue $\R{state.omega}$; the history $\R{state.xi}$ records what was accumulated over the last epoch, which is how a dependency is recognised as done.

The definitions here edit the queue step by step. New reports without open dependencies go at once; the others join the queue; then whatever has become free is taken out in order. The result is the sequence $\R{derived.accumulatable}$.`,
        sections: [
          { title: 'History and queue', items: ids('state.xi derived.xiAll state.omega') },
          { title: 'Resolving dependencies', items: ['@History and queuing'] },
        ],
      },
      {
        slug: 'accumulating',
        title: 'Running accumulation',
        intro: t`Now the services named in the accumulatable reports run their accumulate code on the results, on the chain. This is where services change state: storage, balances, new services, and the privileged parts of the state.

Three functions are nested. $\R{fn.accOne}$ runs one service on all its inputs. $\R{fn.accPar}$ does so for every service involved, each starting from the same state, and combines the changes. $\R{fn.accSeq}$ repeats this in rounds within a gas budget. The rounds are needed because services may send each other deferred transfers, which the receivers process in a later round.`,
        sections: [
          { title: 'What goes in and comes out', items: ids('operand const.WT set.memo transfer partialState set.accOutputs set.gasUsage accOutput fn.encodeOperand fn.encodeTransfer') },
          { title: 'One service', items: ids('fn.dictRemove fn.dictUnion fn.subIfNone pred.providable fn.provide fn.accOne') },
          { title: 'All services, in rounds', items: ['fn.values', '@Accumulation execution'] },
        ],
      },
      {
        slug: 'accumulation-results',
        title: 'Storing the results',
        intro: t`The top-level call fixes the gas budget, runs the rounds, and spreads the outcome over the state: service accounts, privileges, staged validators and authorizer queues are taken from the final partial state; the outputs of the services are kept in $\R{state.theta}$ for other chains to verify; and the history and the queue move on.`,
        sections: [{ title: 'Integration into the state', items: ['@Final state integration'] }],
      },
      {
        slug: 'supplying-preimages',
        title: 'Supplying preimages',
        intro: t`The last change to the service accounts in a block: the preimages that came with it are added to the accounts that requested them. This runs after accumulation, so a preimage counts only if its request still stands by then.`,
        sections: [{ title: 'The preimages of a block', items: ['@Preimage integration', 'fn.encodePreimages'] }],
      },
    ],
  },
  {
    title: 'Closing the block',
    about: 'Records of what happened, the commitment to the state, and the choice of the chain.',
    chapters: [
      {
        slug: 'statistics',
        title: 'Statistics',
        intro: t`The chain does not pay validators itself; it records what they did, for a staking system to act on. The statistics $\R{state.pi}$ count each validator's blocks, tickets, preimages, guarantees and assurances over the current and the previous epoch, and each core's and service's activity in the latest block.`,
        sections: [
          { title: 'Validators', items: ids('validatorStats state.pi.V state.pi.L state.pi.V.dagger state.pi.L.next state.pi.V.ddagger state.pi.V.next') },
          { title: 'Cores and services', items: ids('coreStats serviceStats state.pi.C state.pi.S state.pi.C.next state.pi.S.next') },
          { title: 'All together', items: ids('state.pi state.pi.next') },
        ],
      },
      {
        slug: 'recent-history',
        title: 'Recent history',
        intro: t`We have met the window of recent blocks that reports are checked against. It is one half of $\R{state.recent}$. The other half is a log of the accumulation outputs of every block so far, from which other chains can verify what a service has said.

The window is updated in two steps around accumulation: first the parent's state root is filled in ($\R{state.recentHistory.dagger}$), since a header only gives the state before its block; then, after accumulation, this block's entry is appended ($\R{state.recentHistory.next}$).`,
        sections: [
          { title: 'Tool: Merkle mountain ranges', text: t`A list of ever larger Merkle trees: cheap to append to, with one commitment to everything so far.`, items: ['fn.keccak', '@Merkle mountain ranges'] },
          { title: 'The log and the window', items: ['@Recent history'] },
        ],
      },
      {
        slug: 'state-root',
        title: 'The state root',
        intro: t`The state root $\R{fn.merklizeState}$ commits to the whole state, and the next header must quote it. The state is first turned into one dictionary from 31-octet keys to octets: each component gets a key of its own, and so does every account, storage item and preimage. The dictionary is then placed in a binary Patricia trie of 64-octet nodes, so that a single entry can be proven, or changed, without touching the rest.`,
        sections: [
          { title: 'The state as a dictionary', items: ['@State serialization'] },
          { title: 'The trie', items: ['fn.bits', '@State trie'] },
        ],
      },
      {
        slug: 'transition',
        title: 'The transition, assembled',
        intro: t`The first chapter gave the state-transition function $\R{fn.Upsilon}$ a name, and a definition in two words: the new state, if the block is valid. Both can now be written out.

The new state is nothing but its seventeen components, each of which has been defined on the way. Whether a block is valid is a long list of conditions, which the paper states wherever they arise and never collects. So this chapter adds no new rules; it is the place to check that nothing is missing, and a starting point for anyone implementing the whole.`,
        sections: [
          { title: 'The new state', items: ids('state.sigma.next') },
          { title: 'When a block is valid', items: ids('pred.headerFieldsValid pred.blockValid') },
          {
            title: 'Building a block',
            text: t`The paper says which blocks are valid, but not how to make one. Still, the conditions leave little open: the author chooses the extrinsic, and the header follows. Only the order needs care, since the seal signs a header that already contains a signature made from the seal's output.`,
            items: ids('fn.authorBlock'),
          },
        ],
      },
      {
        slug: 'finality',
        title: 'The best chain and finality',
        intro: t`Headers form a tree, and a node must pick one head to build on: among the heads that extend the finalized block, are audited, and contain no equivocation, the best is the one with the most blocks sealed with a ticket.

Validators also sign each finalized block's commitment to the accumulation outputs with BLS. Another chain needs to check only one aggregated signature to trust the log; this is what BEEFY is for.`,
        sections: [
          {
            title: 'Choosing the best chain',
            text: t`Forks need no misbehaviour. Safrole fixes who may author in each slot, but not the parent to build on: if a block arrives late, the next author builds on an older one, and both blocks are valid. Two blocks by one author for the same slot are different. That is an equivocation, and once seen, neither block is built on.`,
            items: ['@Best chain'],
          },
          { title: 'Finality for other chains', items: ids('set.blsSignature fn.blsSign const.XB fn.beefyCommitment fn.last') },
        ],
      },
    ],
  },
  {
    title: 'The PVM',
    about: 'The virtual machine that runs all code of services and authorizers.',
    chapters: [
      {
        slug: 'pvm-machine',
        title: 'The machine and its programs',
        intro: t`All code runs on the Polkadot Virtual Machine, a simple register machine close to RISC-V. It has thirteen 64-bit registers, 4 GiB of memory divided into pages with access rights, a gas counter and an instruction counter.

A program is a blob, and $\R{fn.deblob}$ splits it into the code, a bitmask that marks where instructions begin, and a table of permitted jump targets. The code falls into basic blocks: runs of instructions that are only entered at the start. They matter because jumps may only go to the start of one, and because gas is paid block by block.`,
        sections: [
          { title: 'Registers and memory', items: ids('set.reg const.ZP ram fn.readable fn.writable') },
          { title: 'Programs', items: ['@PVM programs'], conventions: ['running-program'] },
        ],
      },
      {
        slug: 'pvm-execution',
        title: 'Running a program',
        intro: t`The machine $\R{fn.Psi}$ repeats a single step, $\R{fn.Psi1}$, until something stops it: a normal halt, a panic, lack of gas, access to a forbidden page, or a call to the host. The step looks up the instruction at the counter and applies its effect.

The gas for a whole basic block is charged when the block is entered. How much that is, $\R{fn.blockGas}$, is the subject of a chapter of its own.`,
        sections: [
          { title: 'Steps', items: ids('set.exitReason fn.Psi1 fn.Psi') },
          { title: 'Jumps', text: t`Static jumps name their target. Dynamic jumps go through the jump table, and one special address ends the program.`, items: ids('const.ZA const.haltAddress fn.sjump fn.branch fn.djump') },
          { title: 'Signed numbers and bits', text: t`Registers hold naturals. Instructions that work on signed numbers or on bits convert back and forth.`, items: ids('fn.signed fn.unsigned fn.toBits fn.toBitsRev fn.sext fn.smod fn.rtz'), conventions: ['abs'] },
        ],
      },
      {
        slug: 'pvm-control',
        title: 'Instructions: formats and control flow',
        intro: t`Each instruction is an opcode octet followed by its arguments. How these are decoded depends on the instruction's format: register indices from the octets after the opcode, then immediates of up to four octets (eight for one instruction), sign-extended, or offsets relative to the instruction.

The paper lists the instructions by format. Here the formats come first, and the instructions are grouped by what they do, beginning with those that decide where to go next. Each entry lists only what the instruction changes.`,
        sections: [
          { title: 'Argument formats', items: ['derived.ell', /^pvmfmt\./] },
          { title: 'Stopping and calling out', items: ids('instr.trap instr.ecalli') },
          { title: 'Jumps', items: ids('instr.fallthrough instr.unlikely instr.jump instr.jump_ind instr.load_imm_jump instr.load_imm_jump_ind') },
          { title: 'Branches', items: [/^instr\.branch_/] },
        ],
      },
      {
        slug: 'pvm-memory',
        title: 'Instructions: moving data',
        intro: t`Constants into registers, registers to registers, and both to and from memory. Loads come in widths of one to eight octets; the signed ones extend the sign, the unsigned ones fill up with zeros. An address is an immediate, or a register plus an immediate; an access without the needed right is a page fault, and any access to the lowest addresses a panic.`,
        sections: [
          { title: 'Constants and registers', items: [/^instr\.(load_imm(_64)?|move_reg|cmov_.*)$/] },
          { title: 'Loading', items: [/^instr\.load_(ind_)?[ui]\d+$/] },
          { title: 'Storing', items: [/^instr\.store_/] },
        ],
      },
      {
        slug: 'pvm-arithmetic',
        title: 'Instructions: arithmetic and logic',
        intro: t`Most operations exist in a 64-bit form and in a 32-bit form whose result is sign-extended, and many also with an immediate in place of the second register. Nothing here can fail: overflow wraps around, and division by zero has a defined result.`,
        sections: [
          { title: 'Adding, multiplying, dividing', items: [/^instr\.(neg_)?(add|sub|mul|div|rem)_/] },
          { title: 'Comparing', items: [/^instr\.(set_|min|max)/] },
          { title: 'Logic, shifts and rotations', items: [/^instr\.(and|or|xor|xnor|shlo|shar|rot)/] },
          { title: 'Counting and rearranging bits', items: [/^instr\.(count|leading|trailing|sign_extend|zero_extend|reverse)/] },
        ],
      },
      {
        slug: 'pvm-gas',
        title: 'What a basic block costs',
        intro: t`Gas should reflect the time that real hardware needs, and modern processors run several instructions at once. So the cost of a basic block is not a sum: $\R{fn.blockGas}$ simulates a simple out-of-order processor that decodes and executes the block, and charges the cycles it takes. Each instruction has a cost in cycles, decode slots and execution units, given by its cost class.`,
        sections: [
          { title: 'The simulated processor', items: ['fn.costCycles', 'fn.costDecode', 'fn.costUnits', '@PVM gas cost model'] },
          { title: 'Costs of the instructions', items: ['@PVM gas cost tables'] },
        ],
      },
      {
        slug: 'pvm-invocation',
        title: 'Host calls and running with arguments',
        intro: t`By itself the machine can only compute. To read storage or make a transfer, a program calls its host: the machine stops, a handler acts on registers, memory and a context of its own, and the machine goes on. $\R{fn.PsiH}$ adds this loop for any handler.

$\R{fn.programInit}$ lays out a program's memory, and $\R{fn.PsiM}$ puts everything together: load a program, pass it arguments, run it, and return its output and the gas used. This is the function the rest of the protocol calls.`,
        sections: [
          { title: 'Handling host calls', items: ids('set.contextMutator fn.PsiHStar fn.PsiH') },
          { title: 'Setting up and running', items: ['@PVM host calls and invocation'] },
        ],
      },
    ],
  },
  {
    title: 'What services can do',
    about: 'The three ways the protocol runs code, and the host calls each offers.',
    chapters: [
      {
        slug: 'host-interface',
        title: 'The host interface',
        intro: t`A host function takes the gas, registers, memory and the context of the invocation. Arguments are read from registers 7 to 12, and the result goes to register 7: a value, or one of a few codes at the top of the range of 64-bit numbers. Each definition lists only what it changes; $\R{fn.hostCallRules}$ gives what they all share.

Three host calls are available in every kind of invocation: asking for the remaining gas, growing the heap, and fetching the data about the current package or block.`,
        sections: [
          { title: 'Result codes', items: ['@Host-call results'] },
          { title: 'Common rules and calls', items: ['const.WA', '@Host calls: general'] },
          { title: 'What the calls cost', text: t`Every call has a constant price, and some also a rate per octet or item. These are tables to look things up in; each host call links to its entries.`, items: ids('const.gasG const.gasGeminiconst const.gasGeminilinear const.gasYc const.gasYl const.gasYunknown const.gasunknown') },
        ],
      },
      {
        slug: 'refine-runtime',
        title: 'Authorizing and refining',
        intro: t`The two programs that run in a core. Is-Authorized ($\R{fn.PsiI}$) decides whether a package may use the core, and has only the common host calls. Refine ($\R{fn.PsiR}$) does the real computation: it can look up preimages as of a given time, export segments, and run further programs in machines of its own, whose memory it controls page by page.

Neither can see the current state, which is what makes the results repeatable.`,
        sections: [
          { title: 'Is-Authorized', items: ids('fn.PsiI') },
          { title: 'Data in and out', items: ids('host.historical_lookup host.export') },
          { title: 'Machines within the machine', items: ['pvmInstance', '@Host calls: refine'] },
          { title: 'Refine', items: ids('fn.PsiR') },
          { title: 'What the calls cost', items: ids('const.gasHconst const.gasHlinear const.gasE const.gasGammamemconst const.gasGammamemlinear const.gasGammadbconst const.gasGammadblinear const.gasM const.gasPconst const.gasPlinear const.gasOconst const.gasOlinear const.gasZfreeconst const.gasZfreelinear const.gasZallocconst const.gasZalloclinear const.gasZsetmodeconst const.gasZsetmodelinear const.gasZinvalid const.gasK const.gasX') },
        ],
      },
      {
        slug: 'accumulate-runtime',
        title: 'Accumulating',
        intro: t`Accumulate ($\R{fn.PsiA}$) runs on the chain and has the largest set of host calls: storage, transfers, creating and removing services, preimages, and the privileged operations.

It works on two copies of its context, $\R{implications}$. If the program ends normally, the regular one counts. If it panics or runs out of gas, everything falls back to the exceptional one, which is a snapshot taken at the last checkpoint. A service can therefore save its progress before trying something risky.`,
        sections: [
          { title: 'The context', items: ids('const.S implications host.checkpoint') },
          { title: 'Storage and information', items: ids('host.lookup host.read host.write host.info') },
          { title: 'Services and transfers', items: ids('host.new host.supervisor host.upgrade host.transfer host.eject') },
          { title: 'Preimages', items: ids('host.query host.solicit host.forget host.provide') },
          { title: 'Privileged operations', items: ids('host.bless host.assign host.designate') },
          { title: 'Output and invocation', items: ids('host.yield fn.PsiA') },
          { title: 'What the calls cost', items: ['@Host-call gas costs'] },
        ],
      },
    ],
  },
]

export const chapters: Chapter[] = parts.flatMap((p) => p.chapters)
