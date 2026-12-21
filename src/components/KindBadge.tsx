import type { Kind } from '../model/types'
import { kindColor, kindLabel } from './meta'

export function KindBadge({ kind }: { kind: Kind }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${kindColor[kind]}`}>
      {kindLabel[kind]}
    </span>
  )
}
