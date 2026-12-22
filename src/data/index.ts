import type { Def } from '../model/types'
import { forms, typeOf, types } from './typings'
import { assembled } from './assembled'
import { accounts } from './accounts'
import { authorization } from './authorization'
import { bestChain } from './bestChain'
import { header } from './header'
import { headerEncoding } from './headerEncoding'
import { history } from './history'
import { merkle } from './merkle'
import { notation } from './notation'
import { overview } from './overview'
import { safrole, safroleCompletions } from './safrole'
import { pendingStubs } from './stubs'
import { work } from './work'
import { reporting } from './reporting'
import { accumulation } from './accumulation'
import { statistics } from './statistics'
import { disputes, disputesCompletions } from './disputes'
import { signatureNotes } from './signatures'
import { auditing } from './auditing'
import { utilities } from './utilities'
import { serialization } from './serialization'
import { merklization } from './merklization'
import { erasure } from './erasure'
import { pvm } from './pvm'
import { instructions } from './instructions.gen'
import { gas } from './gas'
import { hostCalls } from './hostcalls.gen'
import { invocations } from './invocations'

const raw: Def[] = [...overview, ...notation, ...header, ...headerEncoding, ...safrole, ...history, ...authorization, ...merkle, ...accounts, ...work, ...disputes, ...reporting, ...accumulation, ...statistics, ...auditing, ...bestChain, ...utilities, ...serialization, ...merklization, ...erasure, ...pvm, ...instructions, ...gas, ...invocations, ...hostCalls, ...assembled, ...pendingStubs]

/** Later sections complete definitions that earlier ones only declared. */
const completions: Record<string, Partial<Def>> = { ...safroleCompletions, ...disputesCompletions, ...signatureNotes }

export const defs: Def[] = raw.map((d) => {
  const own = completions[d.id] ? { ...d, ...completions[d.id] } : d
  return { ...own, type: own.type ?? typeOf(d), forms: forms[d.id] }
})
/** Typings must not hide a type that an entry states itself. */
export const typedTwice = Object.keys(types).filter((id) => raw.find((d) => d.id === id)?.type || completions[id]?.type)
export const typedUnknown = [...Object.keys(types), ...Object.keys(forms)].filter((id) => !raw.some((d) => d.id === id))
