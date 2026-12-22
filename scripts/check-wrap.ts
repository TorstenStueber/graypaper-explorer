/** Every formula must break into lines at every width a box can have; an exception here blanks the whole app. */
import { defs } from '../src/data'
import { expand } from '../src/model/expand'
import { get } from '../src/model/graph'
import { formTex } from '../src/model/types'
import { varsOf } from '../src/model/vars'

const bad: string[] = []
for (const d of defs)
  for (const mode of ['paper', 'names'] as const)
    for (const t of [d.body, d.type, ...formTex(d)])
      if (t)
        for (let limit = 14; limit <= 80; limit++)
          try {
            expand(t, mode, get, varsOf(d), undefined, limit)
          } catch (e) {
            bad.push(`${d.id} (${mode}, ${limit} em): ${(e as Error).message.slice(0, 80)}`)
          }
console.log(bad.length ? bad.join('\n') : 'ok: every formula breaks at every width')
process.exit(bad.length ? 1 : 0)
