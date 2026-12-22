import type { Def } from '../model/types'

/**
 * What the Ed25519 signatures held in records are made with and on. The paper
 * says it only where it checks them. (Bandersnatch: src/data/header.ts.)
 */
const note = (key: string, message: string, pred: string): Partial<Def> => ({
  notes: [String.raw`Key: ${key}. Message: ${message}. Checked by $\R{${pred}}$.`],
})
const judged = String.raw`the token $\R{fn.judgmentContext}$ gives for the judgment, then the report hash`

export const signatureNotes: Record<string, Partial<Def>> = {
  'judgment.signature': note(String.raw`the Ed25519 key of the validator with this index in $\R{fn.judges}$`, judged, 'pred.verdictsValid'),
  'culprit.signature': note('the one in this culprit', String.raw`$\R{const.XG}$, then the report hash, as in the guarantee itself`, 'pred.offensesValid'),
  'fault.signature': note('the one in this fault', judged, 'pred.offensesValid'),
  'assurance.signature': note(String.raw`the Ed25519 key of the validator with this index in $\R{state.kappa}$`, String.raw`$\R{const.XA}$, then the hash of the parent hash and the availability bits`, 'pred.assurancesValid'),
  'guarantee.signatures': note('for each signature, the Ed25519 key of the validator with that index in the guarantor assignment', String.raw`$\R{const.XG}$, then the hash of the report`, 'pred.guarantorsValid'),
}
