import type { Def } from '../model/types'

/**
 * Definitions the first slice refers to but which belong to later sections.
 * Each is `pending` (allowed while building, zero at the end); it carries
 * the paper's symbol so formulas typeset correctly, and its section.
 */
type Stub = [id: string, kind: Def['kind'], sym: string, name: string, summary: string, where: string, file: string]

const stubs: Stub[] = [
  ['const.P', 'constant', String.raw`\Cslotseconds`, String.raw`\mathrm{SLOT\_PERIOD}`, 'The slot period: 6 seconds.', 'Index of Notation (definitions.tex:280)', 'text/definitions.tex'],
  ['const.E', 'constant', String.raw`\Cepochlen`, String.raw`\mathrm{EPOCH\_LENGTH}`, 'The length of an epoch: 600 timeslots.', 'Index of Notation (definitions.tex:263)', 'text/definitions.tex'],
  ['const.C', 'constant', String.raw`\Ccorecount`, String.raw`\mathrm{CORE\_COUNT}`, 'The number of cores: 341.', 'Index of Notation (definitions.tex:261)', 'text/definitions.tex'],
  ['set.coreIndex', 'set', String.raw`\coreindex`, String.raw`\coreindex`, 'Core indices $\\N_{\\mathsf{C}}$.', 'Index of Notation', 'text/definitions.tex'],
  ['fn.wallclock', 'function', String.raw`\wallclock`, String.raw`\mathit{now}`, 'The current time in seconds since the start of the JAM Common Era.', '§4.4 Time (overview.tex)', 'text/overview.tex'],
  ['state.sigma', 'state', String.raw`\thestate`, String.raw`\mathit{state}`, 'The state of the system.', '§4.2 The State (overview.tex)', 'text/overview.tex'],
  ['state.kappa', 'state', String.raw`\activeset`, String.raw`\mathit{activeValidators}`, 'The validator keys active in the current epoch.', '§6 Safrole (safrole.tex)', 'text/safrole.tex'],
  ['state.theta', 'state', String.raw`\lastaccout`, String.raw`\mathit{lastAccumulationOutputs}`, 'The accumulation outputs of the most recent block: pairs of service and hash.', '§12 Accumulation (accumulation.tex)', 'text/accumulation.tex'],
  ['fn.merklizeState', 'function', String.raw`\fnmerklizestate`, String.raw`\mathit{merklizeState}`, 'State Merklization: the 32-octet commitment to a state.', 'Appendix D (merklization.tex)', 'text/merklization.tex'],
  ['fn.merklizeWB', 'function', String.raw`\fnmerklizewb`, String.raw`\mathit{merklizeWellBalanced}`, 'The well-balanced binary Merkle root of a sequence of blobs, under a given hash function.', 'Appendix E.1.1 (merklization.tex)', 'text/merklization.tex'],
  ['fn.blakeMany', 'function', String.raw`\fnblake^\#`, String.raw`\mathit{blake2bEach}`, 'Blake2b applied to each element of a sequence.', '§3.8.1 Hashing (notation.tex)', 'text/notation.tex'],
  ['set.ticket', 'set', String.raw`\safroleticket`, String.raw`\safroleticket`, 'Seal-key tickets.', '§6 Safrole (safrole.tex)', 'text/safrole.tex'],
  ['set.edKey', 'set', String.raw`\edkey`, String.raw`\edkey`, 'Ed25519 public keys.', '§3.8.2 Signing (notation.tex)', 'text/notation.tex'],
  ['set.bsKey', 'set', String.raw`\bskey`, String.raw`\bskey`, 'Bandersnatch public keys.', '§3.8.2 Signing (notation.tex)', 'text/notation.tex'],
  ['set.bsSignature', 'set', String.raw`\bssignaturebase`, String.raw`\bssignaturebase`, 'Bandersnatch signatures.', '§3.8.2 Signing and Appendix G (notation.tex, bandersnatch.tex)', 'text/notation.tex'],
  ['set.valCount', 'set', String.raw`\valcount`, String.raw`\valcount`, 'Validator key-set sizes.', '§6 Safrole (safrole.tex)', 'text/safrole.tex'],
  ['xt.tickets', 'local', String.raw`\xttickets`, String.raw`\mathit{ticketsExtrinsic}`, 'The tickets extrinsic.', '§6.7 Tickets extrinsic (safrole.tex)', 'text/safrole.tex'],
  ['xt.preimages', 'local', String.raw`\xtpreimages`, String.raw`\mathit{preimagesExtrinsic}`, 'The preimages extrinsic: pairs of service and data.', '§12.7 Preimage integration (accumulation.tex)', 'text/accumulation.tex'],
  ['xt.guarantees', 'local', String.raw`\xtguarantees`, String.raw`\mathit{guaranteesExtrinsic}`, 'The guarantees extrinsic: guaranteed work-reports with timeslot and credentials.', '§11.4 Guarantees extrinsic (reporting_assurance.tex)', 'text/reporting_assurance.tex'],
  ['xt.assurances', 'local', String.raw`\xtassurances`, String.raw`\mathit{assurancesExtrinsic}`, 'The assurances extrinsic.', '§11.2 Assurances extrinsic (reporting_assurance.tex)', 'text/reporting_assurance.tex'],
  ['xt.disputes', 'local', String.raw`\xtdisputes`, String.raw`\mathit{disputesExtrinsic}`, 'The disputes extrinsic.', '§10.2 Extrinsic (judgments.tex)', 'text/judgments.tex'],
  ['fn.encodeTickets', 'function', String.raw`\fnencode[T]`, String.raw`\mathit{encodeTickets}`, 'Serialization of the tickets extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeAssurances', 'function', String.raw`\fnencode[A]`, String.raw`\mathit{encodeAssurances}`, 'Serialization of the assurances extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeDisputes', 'function', String.raw`\fnencode[D]`, String.raw`\mathit{encodeDisputes}`, 'Serialization of the disputes extrinsic.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeCredentials', 'function', String.raw`\fnencode[C]`, String.raw`\mathit{encodeCredentials}`, 'Serialization of guarantee credentials.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
  ['fn.encodeFixed', 'function', String.raw`\fnencode[n]`, String.raw`\mathit{encodeFixed}_n`, 'Fixed-width little-endian encoding of a natural below $2^{8n}$ into $n$ octets.', 'Appendix C (serialization.tex)', 'text/serialization.tex'],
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
  ['workReport', 'r', String.raw`\mathbf{WorkReport}`, 'A work-report.', '§11.1.1 Work report (reporting_assurance.tex)', 'text/reporting_assurance.tex', [
    [String.raw`\wr¬avspec`, 'packageSpec', 'The availability specification of the work-package.'],
    [String.raw`\¬core`, 'coreIndex', 'The core the report is for.'],
    [String.raw`\wr¬authorizer`, 'authorizerHash', 'The hash of the authorizer that authorized the package.'],
  ]],
  ['avspec', 's', String.raw`\mathbf{AvailabilitySpec}`, 'An availability specification of a work-package.', '§14 Work packages (work_packages_and_reports.tex)', 'text/work_packages_and_reports.tex', [
    [String.raw`\as¬packagehash`, 'hash', 'The work-package hash.'],
    [String.raw`\as¬segroot`, 'exportsRoot', 'The root of the exported segments.'],
  ]],
  ['validatorKey', 'k', String.raw`\mathbf{ValidatorKey}`, 'A validator key set.', '§6 Safrole (safrole.tex)', 'text/safrole.tex', [
    [String.raw`\vk¬bs`, 'bandersnatch', 'The Bandersnatch key.'],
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
