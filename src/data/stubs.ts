import type { Def } from '../model/types'

/**
 * Definitions the first slice refers to but which belong to later sections.
 * Each is `pending` (allowed while building, zero at the end); it carries
 * the paper's symbol so formulas typeset correctly, and its section.
 */
type Stub = [id: string, kind: Def['kind'], sym: string, name: string, summary: string, where: string, file: string]

const stubs: Stub[] = [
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
