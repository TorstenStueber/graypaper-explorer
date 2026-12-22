import { Link } from 'react-router-dom'
import type { Def } from '../model/types'
import { issuesOf, type Issue } from '../model/graph'
import { Prose } from './Tex'

export const issueStyle = {
  correction: { label: 'Correction', box: 'border-red-300 bg-red-50 text-red-950', badge: 'bg-red-100 text-red-800' },
  open: { label: 'Open issue', box: 'border-amber-300 bg-amber-50 text-amber-950', badge: 'bg-amber-100 text-amber-800' },
} as const

export function IssueBadge({ issue }: { issue: Issue }) {
  const st = issueStyle[issue.kind]
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${st.badge}`}>
      {st.label} · {issue.tid}
    </span>
  )
}

/** A definition's corrections and open issues, each in its own box. */
export function IssueBoxes({ d, compact = false }: { d: Def; compact?: boolean }) {
  const list = issuesOf(d)
  if (!list.length) return null
  return (
    <div className={compact ? 'mt-1 space-y-1' : 'space-y-2'}>
      {list.map((iss) => (
        <div key={`${iss.tid} ${iss.text}`} className={`rounded-lg border-l-4 ${issueStyle[iss.kind].box} ${compact ? 'px-2 py-1 text-sm' : 'px-4 py-2'}`}>
          <Link to={`/issues#${iss.tid}`} className="hover:underline">
            <IssueBadge issue={iss} />
          </Link>
          <div className="mt-1">
            <Prose of={iss.def} text={iss.text} />
          </div>
        </div>
      ))}
    </div>
  )
}
