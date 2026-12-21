import type { Kind } from '../model/types'

export const kindLabel: Record<Kind, string> = {
  set: 'set',
  record: 'record',
  field: 'field',
  function: 'function',
  predicate: 'predicate',
  constant: 'constant',
  local: 'local',
  parameter: 'parameter',
  instruction: 'instruction',
  state: 'state',
  intermediate: 'intermediate state',
}

export const kindColor: Record<Kind, string> = {
  set: 'bg-slate-100 text-slate-700',
  record: 'bg-violet-100 text-violet-800',
  field: 'bg-sky-100 text-sky-800',
  function: 'bg-emerald-100 text-emerald-800',
  predicate: 'bg-amber-100 text-amber-800',
  constant: 'bg-rose-100 text-rose-800',
  local: 'bg-zinc-100 text-zinc-600',
  parameter: 'bg-teal-100 text-teal-800',
  instruction: 'bg-orange-100 text-orange-800',
  state: 'bg-indigo-100 text-indigo-800',
  intermediate: 'bg-indigo-50 text-indigo-700',
}

/** Strip LaTeX to a plain searchable string. */
export function plain(tex: string): string {
  return tex
    .replace(/\\(mathit|mathsf|mathrm|mathbf|mathbb|texttt|mathtt|textit|text)\{([^}]*)\}/g, '$2')
    .replace(/\\R\{[^}]*\}/g, '')
    .replace(/[{}_^\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
