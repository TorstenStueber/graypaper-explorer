import type { Def } from '../model/types'
import { authorization } from './authorization'
import { basics } from './basics'
import { header } from './header'
import { headerEncoding } from './headerEncoding'
import { history } from './history'
import { merkle } from './merkle'
import { pendingStubs } from './stubs'

const raw: Def[] = [...basics, ...header, ...headerEncoding, ...history, ...authorization, ...merkle, ...pendingStubs]

/** Later sections complete definitions that earlier ones only declared. */
const completions: Record<string, Partial<Def>> = {}

export const defs: Def[] = raw.map((d) => (completions[d.id] ? { ...d, ...completions[d.id] } : d))

/** Group order for the index, following the paper. */
export const groups = ['Notation', 'Header', 'Recent history', 'Authorization', 'Merkle mountain ranges', 'Not yet encoded']
