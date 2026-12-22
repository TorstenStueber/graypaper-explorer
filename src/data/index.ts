import type { Def } from '../model/types'
import { accounts, accountsGroups } from './accounts'
import { authorization } from './authorization'
import { bestChain } from './bestChain'
import { header } from './header'
import { headerEncoding } from './headerEncoding'
import { history } from './history'
import { merkle } from './merkle'
import { notation, notationGroups } from './notation'
import { overview, overviewGroups } from './overview'
import { safrole, safroleCompletions, safroleGroups } from './safrole'
import { pendingStubs } from './stubs'
import { work, workGroups } from './work'
import { reporting, reportingGroups } from './reporting'
import { accumulation, accumulationGroups } from './accumulation'
import { statistics, statisticsGroups } from './statistics'
import { disputes, disputesCompletions, disputesGroups } from './disputes'
import { auditing, auditingGroups } from './auditing'
import { utilities, utilitiesGroups } from './utilities'
import { serialization, serializationGroups } from './serialization'
import { merklization, merklizationGroups } from './merklization'
import { erasure, erasureGroups } from './erasure'
import { pvm, pvmGroups } from './pvm'
import { instructions, instructionGroups, gasCostGroups } from './instructions.gen'
import { gas, gasGroups } from './gas'
import { hostCalls, hostCallGroups } from './hostcalls.gen'
import { invocations, invocationGroups } from './invocations'

const raw: Def[] = [...overview, ...notation, ...header, ...headerEncoding, ...safrole, ...history, ...authorization, ...merkle, ...accounts, ...work, ...disputes, ...reporting, ...accumulation, ...statistics, ...auditing, ...bestChain, ...utilities, ...serialization, ...merklization, ...erasure, ...pvm, ...instructions, ...gas, ...invocations, ...hostCalls, ...pendingStubs]

/** Later sections complete definitions that earlier ones only declared. */
const completions: Record<string, Partial<Def>> = { ...safroleCompletions, ...disputesCompletions }

export const defs: Def[] = raw.map((d) => (completions[d.id] ? { ...d, ...completions[d.id] } : d))

/** Group order for the index, following the paper. */
export const groups = [...overviewGroups, ...notationGroups, 'Header', ...safroleGroups, 'Recent history', 'Authorization', 'Merkle mountain ranges', ...accountsGroups, ...workGroups, ...disputesGroups, ...reportingGroups, ...accumulationGroups, ...statisticsGroups, ...auditingGroups, 'Best chain', ...utilitiesGroups, ...serializationGroups, ...merklizationGroups, ...erasureGroups, ...pvmGroups, ...instructionGroups, ...gasGroups, ...gasCostGroups, ...invocationGroups, ...hostCallGroups]
