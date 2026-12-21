import type { Def } from '../model/types'

/**
 * Definitions the first slice refers to but which belong to later sections.
 * Each is `pending` (allowed while building, zero at the end); it carries
 * the paper's symbol so formulas typeset correctly, and its section.
 */
type Stub = [id: string, kind: Def['kind'], sym: string, name: string, summary: string, where: string, file: string]

const stubs: Stub[] = [
  ['const.C', 'constant', String.raw`\Ccorecount`, String.raw`\mathrm{CORE\_COUNT}`, 'The number of cores: 341.', 'Index of Notation (definitions.tex:261)', 'text/definitions.tex'],
  ['set.coreIndex', 'set', String.raw`\coreindex`, String.raw`\coreindex`, 'Core indices $\\N_{\\mathsf{C}}$.', 'Index of Notation', 'text/definitions.tex'],
  ['fn.PsiI', 'function', String.raw`\Psi_I`, String.raw`\mathit{isAuthorized}`, 'The Is-Authorized invocation: runs a package\'s authorizer code; gives its trace or an error, and the gas used.', 'Appendix B.1 (pvm_invocations.tex)', 'text/pvm_invocations.tex'],
  ['fn.PsiA', 'function', String.raw`\Psi_A`, String.raw`\mathit{accumulate}`, 'The Accumulate invocation: runs a service\'s Accumulate code on its operands and transfers.', 'Appendix B.4 (pvm_invocations.tex)', 'text/pvm_invocations.tex'],
  ['fn.PsiR', 'function', String.raw`\Psi_R`, String.raw`\mathit{refine}`, 'The Refine invocation: runs a work-item\'s refine code; gives its result, exported segments and gas used.', 'Appendix B.2 (pvm_invocations.tex)', 'text/pvm_invocations.tex'],
  ['fn.merklizeCD', 'function', String.raw`\fnmerklizecd`, String.raw`\mathit{merklizeConstantDepth}`, 'The constant-depth binary Merkle root of a sequence of blobs.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.merkleJustPath', 'function', String.raw`\mathcal{J}`, String.raw`\mathit{justification}`, 'The Merkle justification path of a leaf in a constant-depth tree, down to a given subtree depth.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.merklePage', 'function', String.raw`\mathcal{L}`, String.raw`\mathit{leafPage}`, 'The page of leaf hashes of a subtree in a constant-depth tree.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.erasureCode', 'function', String.raw`\mathcal{C}`, String.raw`\mathit{erasureCode}`, 'Erasure coding of data into one chunk per validator.', 'Appendix H (erasure_coding.tex)', 'text/erasure_coding.tex'],
  ['fn.ecRecover', 'function', String.raw`\fnecrecover{}{}`, String.raw`\mathit{erasureRecover}`, 'Erasure-code recovery: the original data from enough chunks.', 'Appendix H (erasure_coding.tex)', 'text/erasure_coding.tex'],
  ['fn.ecOriginal', 'function', String.raw`\fnecoriginalshards`, String.raw`\mathit{originalChunks}`, 'The number of original (data) chunks of the erasure code for a validator count.', 'Appendix H (erasure_coding.tex)', 'text/erasure_coding.tex'],
  ['fn.merklizeState', 'function', String.raw`\fnmerklizestate`, String.raw`\mathit{merklizeState}`, 'State Merklization: the 32-octet commitment to a state.', 'Appendix D (merklization.tex)', 'text/merklization.tex'],
  ['fn.merklizeWB', 'function', String.raw`\fnmerklizewb`, String.raw`\mathit{merklizeWellBalanced}`, 'The well-balanced binary Merkle root of a sequence of blobs, under a given hash function.', 'Appendix E.1.1 (merklization.tex)', 'text/merklization.tex'],
]

const stubDefs: Def[] = stubs.map(([id, kind, sym, name, summary, where, file]) => ({
  id,
  kind,
  sym,
  name,
  summary,
  pending: `${where}.`,
  group: 'Not yet encoded',
  source: { section: where, file },
}))

/** Records of later sections whose fields the slice projects. */
type RecordStub = [id: string, sym: string, name: string, summary: string, where: string, file: string, fields: [sub: string, name: string, summary: string, type?: string][]]

const recordStubs: RecordStub[] = [
]

const fieldId = (rec: string, name: string) => `${rec}.${name}`

const recordStubDefs: Def[] = recordStubs.flatMap(([id, sym, name, summary, where, file, fields]) => [
  {
    id,
    kind: 'record' as const,
    sym,
    name,
    summary,
    pending: `${where}.`,
    fields: fields.map(([, n]) => fieldId(id, n)),
    group: 'Not yet encoded',
    source: { section: where, file },
  },
  ...fields.map(([sub, n, s, type]) => ({
    id: fieldId(id, n),
    kind: 'field' as const,
    of: id,
    sub,
    sym: `${sym}_{${sub}}`,
    name: String.raw`\mathsf{${n}}`,
    type,
    summary: s,
    pending: `${where}.`,
    group: 'Not yet encoded',
    source: { section: where, file },
  })),
])

/** Typeset in formulas the way the paper applies them: ℰ_4(x), ¿x, ↕x. */
const refs: Record<string, string> = {
  'fn.encodeFixed': String.raw`\fnencode`,
  'fn.encodeOptional': String.raw`\mathord{\text{¿}}`,
  'fn.encodeLength': String.raw`{\updownarrow}`,
}

export const pendingStubs: Def[] = [...stubDefs, ...recordStubDefs].map((d) => (refs[d.id] ? { ...d, ref: refs[d.id] } : d))
