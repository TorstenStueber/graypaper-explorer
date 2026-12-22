/**
 * Uses that neither links nor notation show, and definitions without any.
 * src/model/usage.ts reads and checks this.
 */

/** Notation so basic that a list of its uses would name nearly every definition. */
export const throughout: Record<string, string> = {
  'set.tuple': 'Used throughout: every record and every function of several arguments.',
  'fn.seqIndex': 'Used throughout, wherever a sequence is indexed.',
  'fn.dictLookup': 'Used throughout, wherever a dictionary is read.',
}

/** Notation recognised by its TeX. */
export const detected: Record<string, RegExp> = {
  'op.not': /\\(neg|lnot)(?![A-Za-z])/,
  'fn.take': /\\over(left|right)arrow\{(?!\\mathcal|\\fnoctetstobits)/,
}

/** Definitions used by a bare letter or an overloaded sign: definition → its users. */
export const bareUses: Record<string, string[]> = {
  // The results n, e′, b, u, t of a block's accumulation.
  'derived.accResult': ['state.delta.dagger', 'state.iota.next', 'state.authQueue.next', 'state.chi.next', 'state.theta.next', 'derived.accStats', 'state.xi.next'],
  // a₀ and n of the tranches.
  'derived.tranche0': ['set.announcements', 'fn.evaluate', 'derived.auditJudgments'],
  'derived.trancheIndex': ['set.announcements', 'fn.tranche', 'derived.auditJudgments'],
  // The tilde.
  'fn.toField': ['fn.ecWords'],
  // d ∖ s and d ∪ e on dictionaries.
  'fn.dictRemove': ['fn.dictUnion', 'fn.accPar', 'host.expunge'],
  'fn.dictUnion': ['fn.accPar', 'host.machine'],
  // < on octet strings.
  'rel.seqLess': ['fn.orderBy'],
  'block.final': ['pred.acceptable'],
}

/** Definitions that nothing else uses, and why they are there. */
export const endResults: [RegExp, string][] = [
  [/^fn\.Upsilon$/, 'An end result: this is what the whole paper defines.'],
  [/^pred\.acceptable$/, 'An end result: which blocks a validator may build on.'],
  [/^pred\.srLookupValid$/, 'An end result: a condition that guarantors must meet. No formula refers to it.'],
  [/^pred\.preimageInvariant$/, 'An end result: a property that every state has. No formula refers to it.'],
  [/^pred\.package/, 'An end result: a condition that guarantors check before they work on a package. No formula refers to it.'],
  [/^fn\.guaranteePayload$/, 'An end result: what a guarantor signs and sends out.'],
  [/^(set\.announcements|derived\.auditJudgments)$/, 'An end result: what an auditor signs and publishes.'],
  [/^fn\.beefyCommitment$/, 'An end result: what a validator signs for other chains to check.'],
  [/^fn\.ticketedAncestors$/, 'An end result: the number by which the best chain is chosen.'],
  [/^fn\.encode[A-Z]/, 'No formula names it: it is what $\\R{fn.encode}$ does to a value of this type.'],
]
