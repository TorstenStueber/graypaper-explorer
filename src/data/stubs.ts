import type { Def } from '../model/types'

/**
 * Definitions the first slice refers to but which belong to later sections.
 * Each is `pending` (allowed while building, zero at the end); it carries
 * the paper's symbol so formulas typeset correctly, and its section.
 */
type Stub = [id: string, kind: Def['kind'], sym: string, name: string, summary: string, where: string, file: string]

const stubs: Stub[] = [
  ['fn.encode', 'function', String.raw`\fnencode`, String.raw`\mathit{encode}`, 'The serialization codec: turns any value of the paper into an octet sequence. A subscript fixes the octet length.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.shuffle', 'function', String.raw`\fnfyshuffle`, String.raw`\mathit{shuffle}`, 'Fisher-Yates shuffle of a sequence, driven by entropy (a sequence of naturals or a hash).', 'Appendix F, Shuffling (utilities.tex)', 'text/utilities.tex'],
  ['const.C', 'constant', String.raw`\Ccorecount`, String.raw`\mathrm{CORE\_COUNT}`, 'The number of cores: 341.', 'Index of Notation (definitions.tex:261)', 'text/definitions.tex'],
  ['set.coreIndex', 'set', String.raw`\coreindex`, String.raw`\coreindex`, 'Core indices $\\N_{\\mathsf{C}}$.', 'Index of Notation', 'text/definitions.tex'],
  ['state.pi', 'state', String.raw`\activity`, String.raw`\mathit{statistics}`, 'Validator, core and service activity statistics.', '§13 Statistics (statistics.tex)', 'text/statistics.tex'],
  ['state.omega', 'state', String.raw`\ready`, String.raw`\mathit{readyQueue}`, 'Work-reports ready to be accumulated, with their dependencies.', '§12 Accumulation (accumulation.tex)', 'text/accumulation.tex'],
  ['state.xi', 'state', String.raw`\accumulated`, String.raw`\mathit{accumulatedHistory}`, 'The work-packages accumulated in recent epochs.', '§12 Accumulation (accumulation.tex)', 'text/accumulation.tex'],
  ['pred.audited', 'predicate', String.raw`\isaudited`, String.raw`\mathit{isAudited}`, 'Whether a block is audited: all work-reports it made available are judged audited.', '§17 Auditing (auditing.tex)', 'text/auditing.tex'],
  ['fn.PsiI', 'function', String.raw`\Psi_I`, String.raw`\mathit{isAuthorized}`, 'The Is-Authorized invocation: runs a package\'s authorizer code; gives its trace or an error, and the gas used.', 'Appendix B.1 (pvm_invocations.tex)', 'text/pvm_invocations.tex'],
  ['fn.PsiR', 'function', String.raw`\Psi_R`, String.raw`\mathit{refine}`, 'The Refine invocation: runs a work-item\'s refine code; gives its result, exported segments and gas used.', 'Appendix B.2 (pvm_invocations.tex)', 'text/pvm_invocations.tex'],
  ['fn.merklizeCD', 'function', String.raw`\fnmerklizecd`, String.raw`\mathit{merklizeConstantDepth}`, 'The constant-depth binary Merkle root of a sequence of blobs.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.merkleJustPath', 'function', String.raw`\mathcal{J}`, String.raw`\mathit{justification}`, 'The Merkle justification path of a leaf in a constant-depth tree, down to a given subtree depth.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.merklePage', 'function', String.raw`\mathcal{L}`, String.raw`\mathit{leafPage}`, 'The page of leaf hashes of a subtree in a constant-depth tree.', 'Appendix E.1.2 (merklization.tex)', 'text/merklization.tex'],
  ['fn.erasureCode', 'function', String.raw`\mathcal{C}`, String.raw`\mathit{erasureCode}`, 'Erasure coding of data into one chunk per validator.', 'Appendix H (erasure_coding.tex)', 'text/erasure_coding.tex'],
  ['fn.ecOriginal', 'function', String.raw`\fnecoriginalshards`, String.raw`\mathit{originalChunks}`, 'The number of original (data) chunks of the erasure code for a validator count.', 'Appendix H (erasure_coding.tex)', 'text/erasure_coding.tex'],
  ['state.psi', 'state', String.raw`\disputes`, String.raw`\mathit{disputes}`, 'The judgments so far: good, bad and wonky reports, and the offending validators $\\psi_O$.', '§10 Disputes (judgments.tex)', 'text/judgments.tex'],
  ['state.theta', 'state', String.raw`\lastaccout`, String.raw`\mathit{lastAccumulationOutputs}`, 'The accumulation outputs of the most recent block: pairs of service and hash.', '§12 Accumulation (accumulation.tex)', 'text/accumulation.tex'],
  ['fn.merklizeState', 'function', String.raw`\fnmerklizestate`, String.raw`\mathit{merklizeState}`, 'State Merklization: the 32-octet commitment to a state.', 'Appendix D (merklization.tex)', 'text/merklization.tex'],
  ['fn.merklizeWB', 'function', String.raw`\fnmerklizewb`, String.raw`\mathit{merklizeWellBalanced}`, 'The well-balanced binary Merkle root of a sequence of blobs, under a given hash function.', 'Appendix E.1.1 (merklization.tex)', 'text/merklization.tex'],
  ['xt.preimages', 'local', String.raw`\xtpreimages`, String.raw`\mathit{preimagesExtrinsic}`, 'The preimages extrinsic: pairs of service and data.', '§12.7 Preimage integration (accumulation.tex)', 'text/accumulation.tex'],
  ['xt.guarantees', 'local', String.raw`\xtguarantees`, String.raw`\mathit{guaranteesExtrinsic}`, 'The guarantees extrinsic: guaranteed work-reports with timeslot and credentials.', '§11.4 Guarantees extrinsic (reporting_assurance.tex)', 'text/reporting_assurance.tex'],
  ['xt.assurances', 'local', String.raw`\xtassurances`, String.raw`\mathit{assurancesExtrinsic}`, 'The assurances extrinsic.', '§11.2 Assurances extrinsic (reporting_assurance.tex)', 'text/reporting_assurance.tex'],
  ['xt.disputes', 'local', String.raw`\xtdisputes`, String.raw`\mathit{disputesExtrinsic}`, 'The disputes extrinsic.', '§10.2 Extrinsic (judgments.tex)', 'text/judgments.tex'],
  ['fn.encodeTickets', 'function', String.raw`\fnencode[T]`, String.raw`\mathit{encodeTickets}`, 'Serialization of the tickets extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeAssurances', 'function', String.raw`\fnencode[A]`, String.raw`\mathit{encodeAssurances}`, 'Serialization of the assurances extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeDisputes', 'function', String.raw`\fnencode[D]`, String.raw`\mathit{encodeDisputes}`, 'Serialization of the disputes extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeCredentials', 'function', String.raw`\fnencode[C]`, String.raw`\mathit{encodeCredentials}`, 'Serialization of guarantee credentials.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeFixed', 'function', String.raw`\fnencode[n]`, String.raw`\mathit{encodeFixed}`, 'Fixed-width little-endian encoding of a natural below $2^{8n}$ into $n$ octets.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeOptional', 'function', String.raw`\maybe{x}`, String.raw`\mathit{encodeOptional}`, 'Serialization of an optional value: a discriminator octet, then the value if present.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeLength', 'function', String.raw`\var{x}`, String.raw`\mathit{encodeWithLength}`, 'Serialization of a sequence prefixed with its length.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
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
  ['guarantee', 'g', String.raw`\mathbf{Guarantee}`, 'A guarantee: a work-report with the timeslot and the guarantors\' signatures.', '§11.4 Guarantees (reporting_assurance.tex)', 'text/reporting_assurance.tex', [
    [String.raw`\g¬workreport`, 'report', 'The guaranteed work-report.'],
    [String.raw`\g¬timeslot`, 'slot', 'The timeslot of the guarantee.', String.raw`\R{set.T}`],
    [String.raw`\g¬credential`, 'signatures', 'The guarantors\' credential.'],
  ]],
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
