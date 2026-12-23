/**
 * What names mode does with notation that is not an \R or \F link: the
 * paper's own macros, its operators and type brackets, and variables.
 *
 * `rewrite` runs before links are expanded. It walks a formula and
 *  - in both modes, turns a bare paper macro that is some definition's symbol
 *    into a link to that definition;
 *  - in names mode, also writes operators and type brackets as named, linked
 *    calls, and each variable as the readable name given in data/vars.ts.
 * `\P{…}` marks notation that is quoted from the paper and stays as it is.
 */
import { defs } from '../data'
import { globalMacros } from '../data/paperMacros.gen'
import type { Mode } from './expand'
import { expandPaper } from './paperTex'

export type VarMap = Record<string, string>

/** Where several definitions share a symbol, the one a bare use means. */
const preferred: Record<string, string> = { fnencode: 'fn.encode', emset: '' }

const byMacro = new Map<string, string>()
{
  const all = new Map<string, string[]>()
  for (const d of defs) {
    const m = /^\\([A-Za-z¬]+)$/.exec(d.sym.trim())
    if (m && m[1] in globalMacros && !d.pending && (!d.scope || d.id.startsWith('state.'))) all.set(m[1], [...(all.get(m[1]) ?? []), d.id])
    if (d.kind === 'field' && d.macro?.includes('¬')) all.set(d.macro, [d.id])
    const ty = d.kind === 'record' && /^\\([A-Za-z]+)$/.exec(d.typeSym ?? '')
    if (ty && ty[1] in globalMacros) all.set(ty[1], [d.id])
  }
  for (const [k, ids] of all) if (preferred[k] ?? (ids.length === 1 ? ids[0] : '')) byMacro.set(k, preferred[k] || ids[0])
  for (const k of ['continue', 'halt', 'panic', 'oog', 'fault', 'host']) byMacro.delete(k)
}
/** Constants by the letters they are written with: \\mathsf{E}, \\mathsf{M}_I. */
const byConst = new Map<string, string>()
for (const d of defs) if (d.kind === 'constant' && !d.scope) {
  const m = /^\\mathsf\{([A-Z])\}(?:_\{?([A-Z])\}?)?$/.exec(expandPaper(d.sym).trim().replace(/^\{([\s\S]*)\}$/, '$1'))
  if (m) byConst.set(m[1] + (m[2] ?? ''), d.id)
}
export const macroLink = (k: string) => byMacro.get(k)

const isField = new Set(defs.filter((d) => d.kind === 'field').map((d) => d.id))

const lk = (id: string, tex: string) => `\\Lk{${id}}{${tex}}`
const it = (s: string) => `\\mathit{${s}}`
const nameOf = new Map(defs.map((d) => [d.id, d.name]))
/** A notation's word in formulas: always the name its definition is headed with. */
export const word = (id: string): string => {
  const m = /^\\mathit\{([A-Za-z]+)\}/.exec(nameOf.get(id) ?? '')
  if (!m) throw new Error(`no plain name for ${id}`)
  return m[1]
}
const named = (id: string) => lk(id, it(word(id)))

const codes = new Set(defs.flatMap((d) => /^const\.([A-Z]+)$/.exec(d.id)?.[1] ?? []).filter((c) => nameOf.get(`const.${c}`) !== undefined && defs.find((d) => d.id === `const.${c}`)!.sym === `\\mathtt{${c}}`))

/** Exit reasons: elements of set.exitReason without definitions of their own. */
const exits: Record<string, string> = {
  halt: 'HALT', panic: 'PANIC', oog: 'OUT\\_OF\\_GAS', fault: 'PAGE\\_FAULT', host: 'HOST\\_CALL', continue: 'CONTINUE', blacktriangleright: 'CONTINUE',
  badexports: 'BAD\\_EXPORTS', oversize: 'OVERSIZE',
}

/** Infix operators, by macro. */
const infix: Record<string, string> = {
  concat: 'op.concat', rem: 'op.mod', append: 'op.append', seqminusl: 'fn.seqMinus', disjoint: 'rel.disjoint',
}
export const infixIds: Record<string, string> = Object.fromEntries([...Object.values(infix), 'op.seqBuild', 'fn.dictRemove', 'fn.dictUnion', 'rel.seqLess'].map((id) => [id, word(id)]))

type Form = { opt?: boolean; n: number; f: (a: string[], opt: string) => string }
const sub = (o: string) => (o.trim() ? `_{${o}}` : '')
const angle = (s: string) => `\\langle ${s}\\rangle`
/** Macros with arguments, as named calls. Arguments are already rewritten. */
const forms: Record<string, Form> = {
  len: { n: 1, f: ([x]) => `\\R{fn.len}(${x})` },
  sequence: { opt: true, n: 1, f: ([t], o) => named('set.seq') + sub(o) + angle(t) },
  tuple: { n: 1, f: ([t]) => named('set.tuple') + angle(t) },
  dictionary: { n: 2, f: ([k, v]) => named('set.dict') + angle(`${k}, ${v}`) },
  keyvalue: { n: 2, f: ([k, v]) => named('set.kv') + angle(`${k}, ${v}`) },
  optional: { n: 1, f: ([t]) => named('fn.optional') + angle(t) },
  protoset: { n: 1, f: ([t]) => named('fn.powerset') + angle(t) },
  bitstring: { opt: true, n: 0, f: (_, o) => '\\R{set.bitstring}' + sub(o) },
  blob: { opt: true, n: 0, f: (_, o) => '\\R{set.B}' + sub(o) },
  hash: { opt: true, n: 0, f: (_, o) => '\\R{set.H}' + sub(o) },
  sqorderby: { n: 2, f: ([k, x]) => named('fn.orderBy') + `_{${k}}[${x}]` },
  sqorderuniqby: { n: 2, f: ([k, x]) => named('fn.orderUniqBy') + `_{${k}}[${x}]` },
  order: { n: 1, f: ([x]) => named('fn.orderBy') + `[${x}]` },
  concatall: { n: 1, f: ([x]) => (x.trim() && x.trim() !== '\\' ? `\\R{op.concatAll}(${x})` : '\\R{op.concatAll}') },
  cyclic: { n: 1, f: ([x]) => named('fn.cyclic') + `(${x})` },
  var: { n: 1, f: ([x]) => `\\R{fn.encodeLength}(${x})` },
  maybe: { n: 1, f: ([x]) => `\\R{fn.encodeOptional}(${x})` },
  encode: { opt: true, n: 1, f: ([x], o) => (o.trim() ? `\\R{fn.encodeFixed}_{${o}}` : '\\R{fn.encode}') + `(${x})` },
  decode: { opt: true, n: 1, f: ([x], o) => '\\R{fn.decode}' + sub(o) + `(${x})` },
  blake: { n: 1, f: ([x]) => `\\R{fn.blake2b}(${x})` },
  keys: { n: 1, f: ([x]) => `\\R{fn.keys}(${x})` },
  values: { n: 1, f: ([x]) => `\\R{fn.values}(${x})` },
  Nmax: { n: 1, f: ([x]) => `\\R{set.N}_{${x}}` },
  Nbits: { n: 1, f: ([x]) => `\\R{set.N}_{2^{${x}}}` },
  Nrange: { n: 2, f: ([a, b]) => `\\R{set.N}_{${a} \\dots+ ${b}}` },
  Nclamp: { n: 2, f: ([a, b]) => `\\R{set.N}_{${a} \\dots ${b}}` },
  subrange: { n: 2, f: ([a, b]) => `[${a} \\dots+ ${b}]` },
  interval: { n: 2, f: ([a, b]) => `[${a} \\dots ${b}]` },
  sub: { n: 1, f: ([a]) => `_{${a}}` },
  subb: { n: 1, f: ([a]) => `[${a}]` },
  rnp: { n: 1, f: ([x]) => `\\R{fn.pageRound}(${x})` },
  rnq: { n: 1, f: ([x]) => `\\R{fn.zoneRound}(${x})` },
  zeropad: { n: 2, f: ([n, x]) => `\\R{fn.zeroPad}_{${n}}(${x})` },
  effectivesupervisor: { n: 2, f: ([d, s]) => `\\R{fn.effectiveSupervisor}(${d}, ${s})` },
  is: { n: 2, f: ([a, b]) => `${a}\\!: ${b}` },
}
const truth = (t: string) => lk('set.bool', `\\mathrm{${t}}`)
/** Signs written as words. */
const signs: Record<string, () => string> = {
  top: () => truth('TRUE'), bot: () => truth('FALSE'),
  neg: () => named('op.not') + '\\;', lnot: () => named('op.not') + '\\;',
  // Marks on a value: of the candidate or the final block, of a package hash, of any host call.
  flat: () => it('candidate'), natural: () => it('final'), boxplus: () => it('package'),
}
/** The same macros in paper mode: only the link is added. */
const linkOnly: Record<string, string> = {
  sqorderby: 'fn.orderBy', sqorderuniqby: 'fn.orderUniqBy', concatall: 'op.concatAll', cyclic: 'fn.cyclic', effectivesupervisor: 'fn.effectiveSupervisor',
}

/** Macros whose argument is text or an upright name, copied as it is. */
const verbatim = new Set(['text', 'textbf', 'textit', 'texttt', 'mathtt', 'mathit', 'mathrm', 'mathsf', 'token', 'begin', 'end', 'htmlData', 'operatorname', 'color', 'raisebox', 'small', 'mathop'])
/** Alphabets: \mathbf{x} is one variable. */
const alphabets = new Set(['mathbf', 'mathfrak', 'mathcal', 'mathbb', 'boldsymbol'])

export function group(s: string, i: number, open = '{', close = '}'): [string, number] {
  let depth = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue }
    if (s[j] === open) depth++
    else if (s[j] === close && --depth === 0) return [s.slice(i + 1, j), j + 1]
  }
  throw new Error(`unbalanced ${open}${close} in: ${s.slice(i, i + 60)}`)
}

const GREEK = new Set('alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega ell imath jmath nabla'.split(' '))

/** Index and type variables that carry no meaning of their own; they stay letters. */
export const GENERIC = new Set(['i', 'j', 'k', 'n', 'x', 'y', 'T', 'X'])

/** The end of a |…| that opens at i: the next | at the same bracket depth. */
function bar(s: string, i: number): number {
  let depth = 0
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue }
    if ('{(['.includes(s[j])) depth++
    else if ('})]'.includes(s[j])) { if (--depth < 0) return -1 }
    else if (s[j] === '|' && depth === 0) return j
  }
  return -1
}

export function rewrite(tex: string, mode: Mode, vars: VarMap, left?: (token: string) => void): string {
  // Notation made of upright letters: transposition, RAM access, key and value sets.
  if (mode === 'names')
    tex = tex
      .replace(/\{\}\^\{\\text\{T\}\}(_(?:\{[^{}]*\}|\w))?(?:\\ )?/g, (_, sub) => `\\R{fn.transpose}${sub ?? ''}\\ `)
      .replace(/\\(?:text|mathrm)\{([WRKV])\}/g, (_, l: 'W' | 'R' | 'K' | 'V') => ({ W: '\\mathrm{WRITE}', R: '\\mathrm{READ}', K: '\\mathit{Key}', V: '\\mathit{Value}' })[l])
  const go = (t: string) => rewrite(t, mode, vars, left)
  const names = mode === 'names'
  let out = ''
  let i = 0
  /** Append a name, kept apart from what precedes it and grouped as a script. */
  const name = (s: string) => {
    if (/[_^]\s*$/.test(out)) out += `{${s}}`
    else out += (/[A-Za-z0-9})\]']\s*$/.test(out) && !/\\[A-Za-z]+\s*$/.test(out) ? '\\,' : ' ') + s
  }
  const variable = (tok: string) => {
    const link = /^('*)_(\{[A-Za-z0-9]+\}|[A-Za-z0-9])/.exec(tex.slice(i))
    const whole0 = link && vars[tok + '_' + link[2].replace(/[{}]/g, '')]
    if (whole0?.startsWith('\\')) { i += link![0].length; name(whole0 + link![1]); return }
    if (vars[tok]?.startsWith('\\')) { name(vars[tok]); return }
    if (!names) { out += /[_^]\s*$/.test(out) && tok.length > 1 ? `{${tok}}` : tok; if (/\\[A-Za-z]+$/.test(tok) && /[A-Za-z]/.test(tex[i] ?? '')) out += ' '; return }
    // A variable with a fixed subscript may have a name of its own (r_A).
    const m = /^('*)_(\{[A-Za-z0-9]+\}|[A-Za-z0-9]|\\square)/.exec(tex.slice(i))
    const whole = m && vars[tok + '_' + m[2].replace(/[{}]/g, '')]
    if (whole) { i += m![0].length; name(it(whole) + m![1]); return }
    const v = vars[tok]
    if (v) name(v.startsWith('\\') ? v : it(v))
    else {
      if (!GENERIC.has(tok)) left?.(tok)
      out += /[_^]\s*$/.test(out) && tok.length > 1 ? `{${tok}}` : tok
      if (/\\[A-Za-z]+$/.test(tok) && /[A-Za-z]/.test(tex[i] ?? '')) out += ' '
    }
  }
  while (i < tex.length) {
    const c = tex[i]
    if (c === '\\') {
      const m = /^\\([A-Za-z¬]+)/.exec(tex.slice(i))
      if (!m) {
        if (names && tex.startsWith('\\#', i)) { out += /\^\s*$/.test(out) ? `{${named('op.map')}}` : /\^\s*\{\s*$/.test(out) ? named('op.map') : `\\,${named('op.map')}`; i += 2; continue }
        out += tex.slice(i, i + 2); i += 2; continue
      }
      const k = m[1]
      let j = i + m[0].length
      const dim = /^\\m?kern-?[\d.]+(mu|em|pt)/.exec(tex.slice(i))
      if (dim) { out += dim[0]; i += dim[0].length; continue }
      if (k === 'P') { const [a, n] = group(tex, j); out += `{${a}}`; i = n; continue }
      if (k === 'R' || k === 'Fd') { const [a, n] = group(tex, j); out += `\\${k}{${a}}`; i = n; continue }
      if (k === 'F') { const [a, n1] = group(tex, j); const [e, n2] = group(tex, n1); out += `\\F{${a}}{${go(e)}}`; i = n2; continue }
      const cm = k === 'mathsf' && /^\\mathsf\{([A-Z])\}(?:_(?:\{([A-Z])\}|([A-Z])))?/.exec(tex.slice(i))
      if (cm) {
        const whole = byConst.get(cm[1] + (cm[2] ?? cm[3] ?? '')), bare = byConst.get(cm[1])
        const id = whole ?? bare
        if (id) { const r = `\\R{${id}}`; out += /[_^]\s*$/.test(out) ? `{${r}}` : r; i += whole ? cm[0].length : `\\mathsf{${cm[1]}}`.length; continue }
        if (names) left?.(cm[0])
      }
      // Result codes of host calls.
      const code = k === 'mathtt' && /^\\mathtt\{([A-Z]+)\}/.exec(tex.slice(i))
      if (code && codes.has(code[1])) { out += /[_^]\s*$/.test(out) ? `{\\R{const.${code[1]}}}` : `\\R{const.${code[1]}}`; i += code[0].length; continue }
      if (verbatim.has(k)) {
        out += m[0]
        while (tex[j] === '[') { const n = tex.indexOf(']', j) + 1; out += tex.slice(j, n); j = n }
        if (tex[j] === '{') { const [a, n] = group(tex, j); out += `{${a}}`; j = n }
        if (k === 'begin' && tex[j] === '{') { const [a, n] = group(tex, j); out += `{${a}}`; j = n }
        i = j; continue
      }
      // An accented variable (\tilde\varrho) has a name of its own.
      const acc = names && /^\\(?:tilde|bar|hat|overline|widetilde)\s*(\{(?:[^{}]|\{[^{}]*\})*\}|\\[A-Za-z]+(?:\{[A-Za-z]\})?|[A-Za-z])/.exec(tex.slice(i))
      if (acc) {
        const inner = acc[1].replace(/^\{([\s\S]*)\}$/, '$1').trim()
        i += acc[0].length
        const tok = `\\bar ${inner}`
        if (vars[tok]) name(it(vars[tok]))
        else { if (/^(\\[A-Za-z]+(\{[A-Za-z]\})?|[A-Za-z])$/.test(inner) && !GENERIC.has(inner)) left?.(tok); out += `\\${k}{${go(inner)}}` }
        continue
      }
      if (alphabets.has(k) && tex[j] === '{') {
        const [a, n] = group(tex, j)
        i = n
        if (/^[A-Za-z0-9]$/.test(a)) variable(`${m[0]}{${a}}`)
        else if (/^\\[A-Za-z¬]+$/.test(a) && macroLink(a.slice(1))) name(`\\R{${macroLink(a.slice(1))}}`)
        else out += `${m[0]}{${a}}`
        continue
      }
      // Signs the paper gives a meaning of its own; ordinary signs (∪, ∧, ∀) stay.
      if (names && signs[k]) { const r = signs[k](); out += /[_^]\s*$/.test(out) ? `{${r}}` : r; i = j; continue }
      // \As{id}{paper}{args}: the paper's way of writing id(args), where it is no plain macro.
      if (k === 'As') {
        const [id, n1] = group(tex, j), [paper, n2] = group(tex, n1), [args, n3] = group(tex, n2)
        out += names ? `\\R{${id}}(${go(args)})` : lk(id, go(paper)); i = n3; continue
      }
      // The first or last n elements: an arrow over the sequence, n as a superscript.
      const arrow = ({ overrightarrow: 'fn.take', overleftarrow: 'fn.takeLast' } as Record<string, string>)[k]
      if (arrow && tex[j] === '{') {
        const [seq, n1] = group(tex, j)
        if (tex[n1] === '^') {
          const [n, n2] = tex[n1 + 1] === '{' ? group(tex, n1 + 1) : [tex[n1 + 1], n1 + 2]
          out += names ? `\\R{${arrow}}_{${go(n)}}(${go(seq)})` : lk(arrow, `\\${k}{${go(seq)}}^{${go(n)}}`); i = n2; continue
        }
      }
      const form = names ? forms[k] : undefined
      if (form) {
        while (tex[j] === ' ') j++
        let opt = ''
        if (form.opt && tex[j] === '[') { const [a, n] = group(tex, j, '[', ']'); opt = go(a); j = n }
        const as: string[] = []
        for (let a = 0; a < form.n; a++) {
          while (tex[j] === ' ') j++
          if (tex[j] === '{') { const [x, n] = group(tex, j); as.push(go(x)); j = n }
          else { const mm = /^(\\[A-Za-z¬]+|.)/.exec(tex.slice(j))!; as.push(go(mm[0])); j += mm[0].length }
        }
        const r = form.f(as, opt)
        out += /^[_[]/.test(r) ? r : /[_^]\s*$/.test(out) ? `{${r}}` : r
        i = j; continue
      }
      if (!names && linkOnly[k] && tex[j] === '{') {
        let n = j
        while (tex[n] === '{') n = group(tex, n)[1]
        out += lk(linkOnly[k], tex.slice(i, n)); i = n; continue
      }
      if (names && infix[k]) { out += `\\mathbin{${named(infix[k])}}`; i = j; continue }
      if (names && k === 'orderedin') { out += `\\mathrel{${named('op.seqBuild')}}`; i = j; continue }
      if (names && k === 'circlearrowleft') { out += named('fn.cyclic'); i = j; continue }
      if (exits[k]) {
        const t = lk(k === 'badexports' || k === 'oversize' ? 'set.workError' : 'set.exitReason', names ? `\\mathrm{${exits[k]}}` : k === 'continue' ? '\\blacktriangleright' : m[0])
        out += /[_^]\s*$/.test(out) ? `{${t}}` : t; i = j; continue
      }
      if (names && k === 'exc') { out += lk('fn.except', `\\text{ ${word('fn.except')} }`); i = j; continue }
      if (vars[m[0]] || GREEK.has(k)) { i = j; variable(m[0]); continue }
      const id = byMacro.get(k)
      if (id) {
        // A primed macro is the posterior value, where that has a definition.
        if (tex[j] === "'" && nameOf.has(`${id}.next`)) { out += /[_^]\s*$/.test(out) ? `{\\R{${id}.next}}` : `\\R{${id}.next}`; i = j + 1; continue }
        const r = isField.has(id) ? `\\Fd{${id}}` : `\\R{${id}}`
        out += /[_^]\s*$/.test(out) ? `{${r}}` : r
        i = j; continue
      }
      if (names && k in globalMacros && !SILENT.has(k) && globalMacros[k].n === 0) left?.(m[0])
      out += m[0]; i = j; continue
    }
    if (names && c === '|' && !/\\(left|right|big[lrm]?|Big|middle)\s*$/.test(out)) {
      const e = bar(tex, i)
      if (e > 0) { out += `\\R{fn.len}(${go(tex.slice(i + 1, e))})`; i = e + 1; continue }
    }
    if (/[A-Za-z]/.test(c) && !/\\[A-Za-z]*$/.test(out)) { i++; variable(c); continue }
    out += c; i++
  }
  return out
}

/** Paper macros that are layout or standard notation, not notions. */
const SILENT = new Set(['using', 'where', 'also', 'when', 'otherwise', 'otherwhen', 'emset', 'with', 'twothirds', 'onethird', 'ie', 'eg', 'Taurus', 'Aries', 'Gemini'])

/** The text a link or an upright macro shows: whether it starts and ends as a name. */
const NAMELESS = /\\(?:mathit|mathbf|mathrm|mathsf|mathtt|text|texttt|textsf|operatorname|mathbb|mathcal|mathfrak|boldsymbol)(?![A-Za-z])|\\_|[{}\s]/g
const edges = (tex: string): [boolean, boolean] => {
  const t = tex.replace(/[_^](?:\{(?:[^{}]|\{[^{}]*\})*\}|\w)|'/g, '').replace(NAMELESS, '')
  return [/^[A-Za-z]/.test(t), /[A-Za-z]$/.test(t)]
}
const GAP = '\\;'

/**
 * In names mode, put a word space between names that stand next to each other
 * without a sign: `withLength sort`, not `withLengthsort`. Works on the
 * output of `rewrite`, so it does not matter where a name comes from: a link,
 * a macro, or a variable. `show` gives the readable name of a definition.
 */
export function separate(tex: string, show: (id: string) => string): string {
  /** Whether a name, or a single letter, stands last. */
  let last: '' | 'name' | 'letter' = ''
  let script = 0
  const walk = (s: string): string => {
    let out = ''
    let i = 0
    /** An atom: with a space before it if two names, or a name and a letter, would touch. */
    const atom = (text: string, starts: boolean, ends: boolean, kind: 'name' | 'letter' = 'name') => {
      if (last && starts && (last === 'name' || kind === 'name')) out = out.replace(/(?:\\,|\s)+$/, '') + GAP
      out += (/\\[A-Za-z]+$/.test(out) && /^[A-Za-z]/.test(text) ? ' ' : '') + text
      last = ends ? kind : ''
    }
    /** Something on a line of its own, such as a script. */
    const apart = (t: string) => { const keep = last; last = ''; const r = walk(t); last = keep; return r }
    /** An operator written as a word. TeX leaves out the space around operators in scripts. */
    const operator = (text: string) => { out += script ? GAP + text + GAP : text; last = '' }
    while (i < s.length) {
      const c = s[i]
      if (/\s/.test(c)) { out += c; i++; continue }
      if (c === '_' || c === '^') {
        let j = i + 1
        while (s[j] === ' ') j++
        if (s[j] === '{') { const [a, n] = group(s, j); script++; out += `${c}{${apart(a)}}`; script--; i = n }
        else { const m = /^(\\[A-Za-z¬]+|\\.|.)/.exec(s.slice(j))!; out += c + m[0]; i = j + m[0].length; while (m[0].length > 2 && s[i] === '{') { const n = group(s, i)[1]; out += s.slice(i, n); i = n } if (/^\\[A-Za-z]/.test(m[0]) && /[A-Za-z]/.test(s[i] ?? '')) out += ' ' }
        continue
      }
      if (c === "'") { out += c; i++; continue }
      if (c === '{') {
        // A group is transparent, but a name in it may need its space outside.
        const [a, n] = group(s, i)
        out += `{${walk(a)}}`; i = n; continue
      }
      if (c === '\\') {
        const m = /^\\([A-Za-z¬]+)/.exec(s.slice(i))
        if (!m) { const two = s.slice(i, i + 2); out += two; if (two !== '\\,') last = ''; i += 2; continue }
        const k = m[1]
        let j = i + m[0].length
        if (k === 'R' || k === 'Fd') { const [a, n] = group(s, j); i = n
          if (k === 'R' && infixIds[a]) { operator(`\\R{${a}}`); continue }
          const [starts, ends] = edges(show(a))
          atom(`\\${k}{${a}}`, starts, ends); continue
        }
        if (k === 'Lk') { const [, n1] = group(s, j), [t, n2] = group(s, n1); atom(s.slice(i, n2), ...edges(t)); i = n2; continue }
        if (k === 'F') {
          const [id, n1] = group(s, j), [e, n2] = group(s, n1)
          const starts = edges(e.replace(/^\s*\\(?:R|Fd)\{([^{}]*)\}/, (_, x) => show(x)).replace(/^\s*\\Lk\{[^{}]*\}/, '').replace(/^\s*\\F\{[^{}]*\}/, 'x'))[0] || /^\s*\\[a-z]*(alpha|beta|gamma|sigma|kappa|rho|pi|tau)/.test(e)
          atom(`\\F{${id}}{${apart(e)}}`, starts, true); i = n2; continue
        }
        if ((k === 'mathbin' || k === 'mathrel') && s[j] === '{') { const n = group(s, j)[1]; operator(s.slice(i, n)); i = n; continue }
        if (k === 'begin' || k === 'end') { const n = s[j] === '{' ? group(s, j)[1] : j; out += s.slice(i, n); last = ''; i = n; continue }
        if (/^(mathit|mathrm|mathbf|mathsf|mathtt|textsf|texttt|text|operatorname|token)$/.test(k) && s[j] === '{') {
          const [a, n] = group(s, j)
          const plain = edges(a.replace(/^\s+/, '-').replace(/\s+$/, '-'))
          atom(s.slice(i, n), ...plain, a.length === 1 ? 'letter' : 'name'); i = n; continue
        }
        if (/^(mathbb|mathcal|mathfrak|boldsymbol)$/.test(k) && s[j] === '{') { const n = group(s, j)[1]; atom(s.slice(i, n), true, true, 'letter'); i = n; continue }
        if (GREEK.has(k)) { atom(m[0], true, true, 'letter'); i = j; continue }
        // Any other command: a sign, or a layout command whose arguments stand apart.
        const dim = /^\\(?:m?kern-?[\d.]+(?:mu|em|pt)|color\{[^{}]*\}|raisebox\{[^{}]*\})/.exec(s.slice(i))
        if (dim) { out += dim[0]; i += dim[0].length; last = ''; continue }
        out += m[0]; last = ''
        while (s[j] === '{') { const [a, n] = group(s, j); out += `{${apart(a)}}`; j = n; last = '' }
        i = j; continue
      }
      if (/[A-Za-z]/.test(c)) { atom(c, true, true, 'letter'); i++; continue }
      out += c; last = ''; i++
    }
    return out
  }
  return walk(tex)
}
