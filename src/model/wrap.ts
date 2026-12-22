/**
 * Breaks long formulas like a source-code formatter: a row that fits stays as
 * it is; one that does not is split at its loosest operator, and where there
 * is none, inside its widest bracket, one step deeper. Bodies are laid out by
 * hand for the paper's notation (data/layout.ts); readable names are longer
 * and need this.
 *
 * Works on rewritten TeX (model/notation.ts), before links are expanded.
 * `visible` expands a piece to what KaTeX gets, for estimating its width.
 */
import { globalMacros } from '../data/paperMacros.gen'
import { group } from './notation'

type Node =
  | { t: 'atom'; tex: string; w: number }
  | { t: 'space'; tex: string; w: number }
  | { t: 'op'; tex: string; w: number; level: number }
  | { t: 'group'; open: string; kids: Node[]; close: string; script: string; tex: string; w: number }
  | { t: 'env'; name: string; rows: Node[][][]; tex: string; w: number }

const REL = '= \\equiv \\in \\notin \\ni \\not \\ne \\neq \\le \\ge \\leq \\geq \\subseteq \\subset < > \\to \\mapsto \\approx \\R{rel.seqLess}'.split(' ')
/** Separators from the loosest to the tightest. */
const LEVELS: string[][] = [
  ['\\mid', '\\with', '\\middle\\vert', '\\big\\vert'],
  [':', '\\colon'],
  [',', ';'],
  ['\\iff', '\\Leftrightarrow', '\\Longleftrightarrow', '\\implies', '\\Rightarrow', '\\equiv'],
  ['\\vee', '\\lor'],
  ['\\wedge', '\\land'],
  REL.filter((r) => r !== '\\equiv' && r !== '\\not'),
  ['\\cup', '\\cap', '\\setminus', '\\R{fn.dictRemove}', '\\R{fn.dictUnion}'],
  ['+', '-', '\\concat', '\\append', '\\R{op.concat}', '\\R{op.append}'],
  ['\\cdot', '\\times', '\\div', '\\R{op.mod}', '\\rem', '\\bmod'],
]
const levelOf = new Map(LEVELS.flatMap((l, i) => l.map((o) => [o, i] as const)))
const TRAILING = new Set([1, 2])

const brackets: Record<string, [string, string]> = {
  tup: ['(', ')'], set: ['\\{', '\\}'], sq: ['[', ']'], tuple: ['\\big\\lgroup ', '\\big\\rgroup '], order: ['[', ']'],
}
const OPEN = /^(?:\\left|\\bigl?|\\Bigl?)?\s*(\(|\[|\\\{|\\langle(?![A-Za-z])|\\lfloor(?![A-Za-z])|\\lceil(?![A-Za-z]))/
const CLOSE = /^(?:\\right|\\bigr?|\\Bigr?)?\s*(\)|\]|\\\}|\\rangle(?![A-Za-z])|\\rfloor(?![A-Za-z])|\\rceil(?![A-Za-z]))/

/** Split at `sep` (a row break or &) outside braces and environments. */
function split(s: string, sep: string): string[] {
  const out: string[] = []
  let depth = 0
  let from = 0
  for (let i = 0; i < s.length; i++) {
    if (depth === 0 && s.startsWith(sep, i)) { out.push(s.slice(from, i)); i += sep.length - 1; from = i + 1; continue }
    if (s.startsWith('\\begin{', i)) depth++
    else if (s.startsWith('\\end{', i)) depth--
    if (s[i] === '\\') { i++; continue }
    if (s[i] === '{') depth++
    else if (s[i] === '}') depth--
  }
  out.push(s.slice(from))
  return out
}

/** End of the environment that begins at i. */
function envEnd(s: string, i: number): number {
  let d = 0
  const re = /\\(begin|end)\{[a-z*]+\}/g
  re.lastIndex = i
  for (let m = re.exec(s); m; m = re.exec(s)) { d += m[1] === 'begin' ? 1 : -1; if (d === 0) return m.index }
  return -1
}

export function wrapFormula(tex: string, limit: number, visible: (t: string) => string, names = false): string {
  const cache = new Map<string, number>()
  const width = (t: string) => { let w = cache.get(t); if (w === undefined) cache.set(t, (w = estimate(visible(t)))); return w }

  const parse = (s: string): Node[] => {
    const root: Node[] = []
    const stack: { open: string; kids: Node[] }[] = []
    const top = () => (stack.length ? stack[stack.length - 1].kids : root)
    let i = 0
    while (i < s.length) {
      const rest = s.slice(i)
      let m: RegExpExecArray | null
      if ((m = /^(\s+|\\[ ,;:!]|\\q?quad(?![A-Za-z])|~)/.exec(rest))) { top().push({ t: 'space', tex: m[0], w: /^\s/.test(m[0]) ? 0 : width(m[0]) }); i += m[0].length; continue }
      if ((m = /^\\begin\{([a-z*]+)\}/.exec(rest))) {
        const e = envEnd(s, i)
        if (e > 0) {
          const inner = s.slice(i + m[0].length, e)
          const end = e + `\\end{${m[1]}}`.length
          const t = s.slice(i, end)
          top().push({ t: 'env', name: m[1], rows: split(inner, '\\\\').map((r) => split(r, '&').map(parse)), tex: t, w: width(t) })
          i = end; continue
        }
      }
      if ((m = /^\\abracegroup\{/.exec(rest))) {
        const [a, n] = group(s, i + m[0].length - 1)
        top().push({ t: 'env', name: 'braced', rows: split(a, '\\\\').map((r) => split(r, '&').map(parse)), tex: s.slice(i, n), w: width(s.slice(i, n)) })
        i = n; continue
      }
      if ((m = /^[_^]/.exec(rest)) || rest[0] === "'") {
        // Scripts and primes belong to what they follow.
        let n = i + 1
        if (rest[0] !== "'") {
          while (s[n] === ' ') n++
          if (s[n] === '{') n = group(s, n)[1]
          else { const c = /^\\[A-Za-z]+(\{[^{}]*\})*|^[\s\S]/.exec(s.slice(n)); n += c ? c[0].length : 1 }
        }
        const sc = s.slice(i, n)
        const k = top()
        while (k.length && k[k.length - 1].t === 'space' && k[k.length - 1].w === 0) k.pop()
        const last = k[k.length - 1]
        if (!last) k.push({ t: 'atom', tex: sc, w: width(sc) })
        else if (last.t === 'group') { last.script += sc; last.tex += sc; last.w += width(sc) }
        else k[k.length - 1] = { t: 'atom', tex: last.tex + sc, w: last.w + width('{}' + sc) }
        i = n; continue
      }
      const c = CLOSE.exec(rest)
      if (c && stack.length) {
        const g = stack.pop()!
        const t = g.open + g.kids.map((k) => k.tex).join('') + c[0]
        top().push({ t: 'group', open: g.open, kids: g.kids, close: c[0], script: '', tex: t, w: width(g.open.replace('\\left', '')) + sum(g.kids) + width(c[0].replace('\\right', '')) })
        i += c[0].length; continue
      }
      const o = OPEN.exec(rest)
      if (o) { stack.push({ open: o[0], kids: [] }); i += o[0].length; continue }
      if ((m = /^\\([A-Za-z¬]+)/.exec(rest))) {
        const k = m[1]
        let n = i + m[0].length
        if (names && k === 'F' && s[n] === '{') {
          // f(…).field can still be broken inside its brackets.
          const [f, e1] = group(s, n)
          const [x, e] = group(s, e1)
          const kids = parse(x)
          const last = kids[kids.length - 1]
          if (last?.t === 'group') {
            const sc = `.\\Fd{${f}}`
            last.script += sc; last.tex += sc; last.w += width(sc)
            top().push(...kids); i = e; continue
          }
        }
        const b = brackets[k]
        if (b && s[n] === '{') {
          const [a, e] = group(s, n)
          const kids = parse(a)
          const t = s.slice(i, e)
          top().push({ t: 'group', open: b[0], kids, close: b[1], script: '', tex: t, w: width(t) })
          i = e; continue
        }
        if (k === 'build' && s[n] === '{') {
          const [x, e1] = group(s, n)
          const [y, e2] = group(s, e1)
          top().push(...parse(x), { t: 'op', tex: '\\;\\big\\vert\\; ', w: 0.9, level: 0 }, ...parse(y))
          i = e2; continue
        }
        if (/^(big|Big|middle|not)$/.test(k)) {
          const f = /^\s*(\\[A-Za-z]+|\\?.)/.exec(s.slice(n))!
          n += f[0].length
        }
        const macro = globalMacros[k]
        if (macro?.opt !== undefined && s[n] === '[') n = group(s, n, '[', ']')[1]
        let args = macro ? macro.n - (macro.opt !== undefined ? 1 : 0) : 9
        while (args-- > 0 && s[n] === '{') n = group(s, n)[1]
        let t = s.slice(i, n)
        if (/^\\[A-Za-z¬]+$/.test(t) && /[A-Za-z]/.test(s[n] ?? '')) t += ' '
        push(top(), t); i = n; continue
      }
      if (rest[0] === '{') { const n = group(s, i)[1]; push(top(), s.slice(i, n)); i = n; continue }
      const t = rest[0] === '\\' ? rest.slice(0, 2) : rest[0]
      push(top(), t); i += t.length
    }
    // Brackets that close on another row: their contents are part of this row.
    while (stack.length) { const g = stack.pop()!; top().push({ t: 'atom', tex: g.open, w: width(g.open.replace('\\left', '')) }, ...g.kids) }
    return root
  }
  const push = (k: Node[], t: string) => {
    const key = t.trim()
    const inner = /^\\math(?:bin|rel)\{\\Lk\{([^}]*)\}/.exec(key)
    const level = key.startsWith('\\not') && !key.startsWith('\\notin') ? 6 : inner ? (/^op\.(concat|append|concatAll)$|seqMinus/.test(inner[1]) ? 8 : inner[1] === 'op.mod' ? 9 : inner[1] === 'op.seqBuild' ? 6 : 6) : levelOf.get(key)
    if (level !== undefined) k.push({ t: 'op', tex: t, w: width(t), level })
    else k.push({ t: 'atom', tex: t, w: width(t) })
  }
  const text = (ns: Node[]) => ns.map((n) => n.tex).join('')

  /** Lay nodes out in at most `avail` em; each line is [indent, tex]. `cont`: indent of continuation lines. */
  const fmt = (ns: Node[], avail: number, cont: number): [number, string][] => {
    while (ns.length && ns[0].t === 'space' && ns[0].w === 0) ns = ns.slice(1)
    // The margin absorbs rounding: the same widths added in another order (below)
    // may just fit where this sum just does not, and we would recurse forever.
    if (sum(ns) <= avail + 1e-6) return [[0, text(ns)]]
    // An operator that ends the row (its right side is on the next one) stays on the last line.
    let z = ns.length - 1
    while (z > 0 && ns[z].t === 'space') z--
    if (z > 0 && ns[z].t === 'op') {
      const out = fmt(ns.slice(0, z), avail, cont)
      out[out.length - 1] = [out[out.length - 1][0], out[out.length - 1][1] + text(ns.slice(z))]
      return out
    }
    // A case distinction goes under its head, on lines of its own.
    const e = ns.findIndex((n) => n.t === 'env')
    if (e >= 0) {
      const head = ns.slice(0, e)
      const env = ns[e] as Extract<Node, { t: 'env' }>
      const tail = ns.slice(e + 1)
      const headed = head.some((n) => n.t !== 'space')
      const at = headed ? 1 : 0
      // The = or ≡ before it stays on the last line of the head.
      const op: Node[] = []
      while (headed && head.length && (head[head.length - 1].t === 'space' || (head[head.length - 1].t === 'op' && !op.some((n) => n.t === 'op')))) op.unshift(head.pop()!)
      const out: [number, string][] = headed ? (head.length ? fmt(head, avail - sum(op), cont) : [[0, '']]) : []
      if (op.length) out[out.length - 1] = [out[out.length - 1][0], out[out.length - 1][1] + text(op)]
      out.push([at, fmtEnv(env, avail - at)])
      if (tail.some((n) => n.t !== 'space')) out.push(...fmt(tail, avail - at, 0).map(([a, l]) => [a + at, l] as [number, string]))
      return out
    }
    // A wide gap separates statements, or a statement from a remark: break there first.
    const gap = (n: Node) => n.t === 'space' && /quad/.test(n.tex)
    const solid = (g: Node[]) => g.some((n) => n.t !== 'space')
    const parts: Node[][] = [[]]
    for (const n of ns) if (gap(n) && solid(parts[parts.length - 1])) parts.push([n]); else parts[parts.length - 1].push(n)
    if (parts.filter(solid).length > 1) {
      const out: [number, string][] = []
      let cur: Node[] = []
      const flush = () => {
        const ind = out.length ? cont : 0
        if (out.length) cur = cur.filter((n, i) => !(gap(n) && !solid(cur.slice(0, i))))
        out.push(...fmt(cur, avail - ind, 1).map(([a, l]) => [a + ind, l] as [number, string]))
        cur = []
      }
      for (const p of parts.filter(solid)) {
        if (cur.length && sum(cur) + sum(p) > avail - (out.length ? cont : 0)) flush()
        cur = [...cur, ...p]
      }
      flush()
      return out
    }
    const levels = ns.flatMap((n, i) => (n.t === 'op' && i > 0 ? [n.level] : []))
    // A separator only helps if both sides are something.
    for (const level of [...new Set(levels)].sort((a, b) => a - b)) {
      const segs: Node[][] = [[]]
      ns.forEach((n, i) => {
        if (n.t === 'op' && n.level === level && i > 0 && segs[segs.length - 1].some((x) => x.t !== 'space')) {
          if (TRAILING.has(level)) { segs[segs.length - 1].push(n); segs.push([]) } else segs.push([n])
        } else segs[segs.length - 1].push(n)
      })
      const real = segs.filter((g) => g.some((n) => n.t !== 'space'))
      if (real.length < 2) continue
      const out: [number, string][] = []
      let cur: Node[] = []
      const each = level === 4 || level === 5
      const flush = () => {
        if (!cur.length) return
        const last = out[out.length - 1]
        // After a line that only closes a bracket there is room to go on.
        if (last && /^(\\big|\\Big)?(\)|\]|\\\}|\\rangle)/.test(last[1]) && last[0] + width(last[1]) + sum(cur) <= avail) last[1] += text(cur)
        else {
          const ind = out.length ? cont : 0
          const lines = fmt(cur, avail - ind, 1).map(([a, l]) => [a + ind, l] as [number, string])
          // A binary operator that starts a line needs something before it to keep its spacing.
          if (out.length && cur[0].t === 'op') lines[0][1] = '{}' + lines[0][1]
          out.push(...lines)
        }
        cur = []
      }
      for (const g of real) {
        const ind = out.length ? cont : 0
        if (cur.length && (each || sum(cur) + sum(g) > avail - ind)) flush()
        cur = [...cur, ...g]
      }
      flush()
      return out
    }
    // No separator here: open the widest bracket.
    let g = -1
    ns.forEach((n, i) => { if (n.t === 'group' && (g < 0 || n.w > ns[g].w)) g = i })
    if (g < 0) {
      // Only juxtaposed pieces, e.g. text beside a formula: fill the line.
      const out: [number, string][] = []
      let cur: Node[] = []
      for (const n of ns) {
        const ind = out.length ? cont : 0
        if (cur.length && sum(cur) + n.w > avail - ind) { out.push([ind, text(cur)]); cur = n.t === 'space' ? [] : [n] } else cur.push(n)
      }
      if (cur.length) out.push([out.length ? cont : 0, text(cur)])
      return out
    }
    const b = ns[g] as Extract<Node, { t: 'group' }>
    const plain = (d: string) => d.replace(/\\(left|right)/, '')
    return [
      [0, text(ns.slice(0, g)) + plain(b.open)],
      ...fmt(b.kids, avail - 1, 0).map(([a, l]) => [a + 1, l] as [number, string]),
      [0, plain(b.close) + b.script + text(ns.slice(g + 1))],
    ]
  }
  const pad = ([a, l]: [number, string]) => '\\quad '.repeat(a) + l
  const fmtEnv = (env: Extract<Node, { t: 'env' }>, avail: number): string => {
    if (env.w <= avail) return env.tex
    const room = avail - 1
    if (env.name === 'cases') {
      const rows = env.rows.filter((r) => r.some((c) => c.some((n) => n.t !== 'space')))
      const w0 = Math.max(...rows.map((r) => (r.length > 1 ? sum(r[0]) : 0)))
      const under = w0 > room * 0.55 || rows.some((r) => sum(r[0]) > room) || rows.some((r) => r.length > 1 && r[1].some((n) => n.t === 'env'))
      const out = rows.flatMap((r) => {
        const [v, c = []] = r
        if (under) return [...fmt(v, room, 1).map(pad), ...(c.some((n) => n.t !== 'space') ? fmt(c, room - 2, 1).map((l) => '\\qquad ' + pad(l)) : [])]
        const cs = fmt(c, room - w0 - 1, 1).map(pad)
        return cs.map((l, i) => `${i ? '' : text(v)} & ${l}`)
      })
      return `\\begin{cases}${out.join(' \\\\ ')}\\end{cases}`
    }
    const inner = env.rows.flatMap((r) => {
      const { ind, ns } = indentOf(r.flat())
      return fmt(ns, room - ind, 1).map((l) => '&' + '\\quad '.repeat(ind) + pad(l))
    }).join(' \\\\ ')
    const al = `\\begin{aligned}${inner}\\end{aligned}`
    return env.name === 'braced' ? `\\left\\{${al}\\right.` : al
  }
  /** The hand-made indentation of a row, in quads. */
  const indentOf = (ns: Node[]) => {
    let ind = 0
    let i = 0
    for (; i < ns.length && ns[i].t === 'space'; i++) ind += /qquad/.test(ns[i].tex) ? 2 : /quad/.test(ns[i].tex) ? 1 : 0
    return { ind, ns: ns.slice(i) }
  }

  const outer = /^\s*\\begin\{aligned\}([\s\S]*)\\end\{aligned\}\s*$/.exec(tex)
  const whole = outer && envEnd(tex, tex.indexOf('\\begin')) === tex.lastIndexOf('\\end') ? outer[1] : undefined
  if (whole === undefined) {
    if (width(tex) <= limit) return tex
    return `\\begin{aligned}${fmt(parse(tex), limit, 1).map((l) => '&' + pad(l)).join(' \\\\ ')}\\end{aligned}`
  }
  let changed = false
  const rows = split(whole, '\\\\').flatMap((row) => {
    const { ind, ns } = indentOf(split(row, '&').flatMap(parse))
    if (ind + sum(ns) <= limit) return [row]
    changed = true
    return fmt(ns, limit - ind, 1).map((l) => '&' + '\\quad '.repeat(ind) + pad(l))
  })
  return changed ? `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}` : tex
}

const sum = (ns: Node[]) => ns.reduce((a, n) => a + n.w, 0)

const WIDE: Record<string, number> = {
  quad: 1, qquad: 2, left: 0, right: 0, big: 0.05, Big: 0.1, bigl: 0, bigr: 0, displaystyle: 0, textstyle: 0, sum: 1.6, bigcup: 1.3, dots: 1.3, ldots: 1.3, cdots: 1.3,
  langle: 0.39, rangle: 0.39, lfloor: 0.45, rfloor: 0.45, lceil: 0.45, rceil: 0.45, vert: 0.28, lvert: 0.28, rvert: 0.28, infty: 1, max: 1.95, min: 1.8, log: 1.4, forall: 0.6, exists: 0.6, neg: 0.67, not: 0, mathrlap: 0, phantom: 0,
  llbracket: 0.45, rrbracket: 0.45, bigwedge: 1.3, mkern: 0, mskip: 0, text: 0, begin: 0,
}
const RELS = new Set('equiv in notin ni ne neq le ge leq geq subseteq subset to mapsto iff Leftrightarrow Longleftrightarrow implies Rightarrow approx mid pitchfork'.split(' '))
const BINS = new Set('wedge vee land lor cup cap setminus cdot times div circ bmod'.split(' '))

/** Rough width, in em, of expanded TeX as KaTeX sets it. */
export function estimate(s: string): number {
  let w = 0
  let i = 0
  const arg = (): string => {
    while (s[i] === ' ') i++
    if (s[i] === '{') { const [a, n] = group(s, i); i = n; return a }
    const m = /^\\[A-Za-z]+|^[\s\S]/.exec(s.slice(i))
    i += m ? m[0].length : 1
    return m ? m[0] : ''
  }
  const words = (t: string, f = 1) => [...t.replace(/\\text[a-z]+|\\scriptsize|\\footnotesize|\\small|[{}$]/g, '').replace(/\\_/g, '_').replace(/\\[ ,;]/g, ' ')].reduce((a, c) => a + (c === ' ' ? 0.3 : /[A-Z]/.test(c) ? 0.72 : /[ijltf.,']/.test(c) ? 0.34 : /[mw]/.test(c) ? 0.82 : 0.51), 0) * f
  while (i < s.length) {
    const c = s[i]
    if (c === '\\') {
      const m = /^\\([A-Za-z]+)/.exec(s.slice(i))
      if (!m) { const t = s[i + 1]; w += t === ' ' ? 0.33 : t === ',' ? 0.17 : t === ';' || t === ':' ? 0.28 : t === '!' ? -0.17 : t === '\\' ? 0 : 0.5; i += 2; continue }
      const k = m[1]
      i += m[0].length
      if (/^(left|right|big|Big|bigl|bigr)$/.test(k) && s[i] === '.') { i++; continue }
      if (k === 'htmlData') { arg(); w += estimate(arg()) }
      else if (k === 'begin') {
        const env = arg()
        let d = 1
        const from = i
        while (d && i < s.length) { if (s.startsWith('\\begin{', i)) d++; if (s.startsWith('\\end{', i)) d--; i++ }
        const inner = s.slice(from, i - 1)
        const close = s.indexOf('}', i)
        i = close < 0 ? s.length : close + 1
        const rows = split(inner, '\\\\').map((r) => split(r, '&').map(estimate))
        const cols = Math.max(...rows.map((r) => r.length))
        let t = 0
        for (let a = 0; a < cols; a++) t += Math.max(...rows.map((r) => r[a] ?? 0))
        w += t + (env === 'cases' ? 0.9 + (cols - 1) : 0)
      } else if (/^(text|textsf|textbf|textit|textrm|mathit|mathrm|mathsf|mathbf|mathfrak|mathcal|mathbb)$/.test(k)) { const a = arg(); w += /\\(?!_|text|small|script|foot|[ ,;])[A-Za-z]/.test(a) ? estimate(a) : words(a) }
      else if (/^(texttt|mathtt)$/.test(k)) w += arg().replace(/\\/g, '').length * 0.525
      else if (/^(frac|tfrac|nicefrac)$/.test(k)) { const a = estimate(arg()); w += Math.max(a, estimate(arg())) * (k === 'tfrac' ? 0.7 : 1) + 0.24 }
      else if (k === 'mathbin') w += estimate(arg()) + 0.45
      else if (k === 'mathrel') w += estimate(arg()) + 0.56
      else if (/^(overset|underset)$/.test(k)) { arg(); w += estimate(arg()) }
      else if (/^(mathrlap|phantom)$/.test(k)) { const a = arg(); w += k === 'phantom' ? estimate(a) : 0 }
      else if (/^m?kern$/.test(k)) i += /^-?[\d.]+(mu|em|pt)/.exec(s.slice(i))?.[0].length ?? 0
      else if (RELS.has(k)) w += 1.34
      else if (BINS.has(k)) w += 1.2
      else w += WIDE[k] ?? 0.62
      continue
    }
    if (c === '_' || c === '^') { i++; w += 0.72 * estimate(arg()) + 0.05; continue }
    if (c === '{') { const [a, n] = group(s, i); w += estimate(a); i = n; continue }
    w += c === ' ' || c === '&' || c === '}' ? 0 : c === "'" ? 0.3 : c === ',' ? 0.45 : /[=<>]/.test(c) ? 1.34 : /[+-]/.test(c) ? 1.2 : c === ':' ? 0.84 : /[()]/.test(c) ? 0.39 : /[[\]|]/.test(c) ? 0.28 : /\d/.test(c) ? 0.5 : 0.56
    i++
  }
  return w
}
