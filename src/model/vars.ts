import { globalVars, vars } from '../data/vars'
import { get } from './graph'
import type { VarMap } from './notation'
import type { Def } from './types'

const cache = new Map<string, VarMap>()

/** Readable names of the variables in a definition: its own, then those of the definition it is local to. */
export function varsOf(d?: Def | string): VarMap {
  if (!d) return globalVars
  if (typeof d === 'string') return { ...globalVars, ...vars[d] }
  const hit = cache.get(d.id)
  if (hit) return hit
  const outer = d.scope ?? d.of
  const family = d.id.startsWith('instr.') || d.id.startsWith('pvmfmt.') ? vars['instr.*'] : d.id.startsWith('host.') ? vars['host.*'] : d.id.startsWith('const.gas') ? vars['const.*'] : undefined
  const m = { ...(outer ? varsOf(get(outer)) : globalVars), ...family, ...vars[d.id] }
  cache.set(d.id, m)
  return m
}

/**
 * Prose as text and formulas. A formula in a clause about the paper's own
 * notation ("the paper writes $…$") is quoted: its variables keep the
 * paper's letters also in names mode.
 */
export function proseParts(text: string): { s: string; math: boolean; quoted: boolean }[] {
  const out: { s: string; math: boolean; quoted: boolean }[] = []
  // Clauses end at . ; or "here" outside formulas.
  const pieces = text.split(/(\$[^$]+\$)/g)
  let clause: number[] = []
  let words = ''
  const close = () => { const q = /\b(papers?|prose|footnote|overloaded|our symbol|symbol|written|writes|font|letters?|the general|case of|reused|garbled|differ only|are ours|is ours)\b/i.test(words); for (const i of clause) out[i].quoted = q; clause = []; words = '' }
  for (const p of pieces) {
    if (p.startsWith('$') && p.length > 1) { clause.push(out.length); out.push({ s: p.slice(1, -1), math: true, quoted: false }); continue }
    for (const seg of p.split(/(?<=[.;])(?=\s)|(?=\bhere\b)/)) {
      if (!seg) continue
      if (/^\s?here\b/.test(seg)) close()
      words += seg
      out.push({ s: seg, math: false, quoted: false })
      if (/[.;]$/.test(seg)) close()
    }
  }
  close()
  return out
}
