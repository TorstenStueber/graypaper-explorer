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
    slug: 'notation',
    title: 'Notation used so far',
    groups: ['Notation'],
    intro: String.raw`The few sets and primitives the first chapters need: naturals, blobs, hashes, timeslots, and the two hash functions. The paper's whole notation chapter (§3) will be encoded later; until then, unencoded symbols are marked pending.`,
  },
  {
    slug: 'header',
    title: 'The header',
    groups: ['Header'],
    intro: String.raw`Every block has a header $\R{header}$. It commits to the parent block, to the state before the block (not after it, unlike Ethereum), and to the block's extrinsic data; it names its timeslot and author; and it carries three markers announcing changes to the validator set and its sealing keys.

The serialization of the header is given in the appendix but placed here, since the header's hash, and so the whole chain, depends on it. Note that it orders the fields differently from the header's definition.`,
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
    slug: 'not-yet-encoded',
    title: 'Not yet encoded',
    groups: ['Not yet encoded'],
    intro: String.raw`Symbols that the chapters above use but that belong to later sections of the paper. Each is marked pending and names the section that will define it.`,
  },
]
