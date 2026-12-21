/**
 * KaTeX replacements for paper macros that use packages or primitives KaTeX
 * lacks (MnSymbol, mathabx, accents, nicefrac, box primitives, …). Each entry
 * replaces the macro's body; the reason is in the comment. Inventory:
 * inventory/00-macros.md, "Macros that need a KaTeX shim".
 */
import type { Macro } from "../src/model/paperTex"

/** Macros whose definitions are dropped (KaTeX's own command is used). */
export const skip = ['left', 'right', 'originalleft', 'originalright', 'superimpose', 'drawplusplus', 'fold', 'S']

const m = (body: string, n = 0, opt?: string): Macro => ({ n, opt, body })

export const shims: Record<string, Macro> = {
  // \vcenter/\scalebox stack of two tiny triangles: the "is" separator.
  tricolon: m('\\mathrel{\\vcenter{\\tiny\\blacktriangleright}}\\!'),
  // MnSymbol \lsem/\rsem: semantic brackets.
  sequence: m('\\llbracket #2\\rrbracket_{#1}', 2, ''),
  // mathabx \langlebar/\ranglebar.
  anglebar: m('\\left\\langle\\!\\!\\vert #1\\vert\\!\\!\\right\\rangle', 1),
  // ⧺ drawn with \vrule/\hrule.
  doubleplus: m('\\mathbin{\\mathrlap{+}\\mkern4mu+}'),
  // Not \\mkern-10mu: that puts <mspace/> inside <mo> (see src/model/mathmlSafe.ts).
  append: m('\\mathbin{\\mathrlap{+}\\mkern4mu+}'),
  // MnSymbol spoons.
  seqminusl: m('\\mathbin{\\multimap}'),
  seqminusr: m('\\mathbin{\\multimapinv}'),
  disjoint: m('\\mathrel{\\pitchfork}'),
  // \lightning (stmaryrd/mathabx).
  panic: m('\\text{↯}'),
  // rotated sans-serif F.
  fault: m('\\text{Ⅎ}'),
  // \nicefrac.
  twothirds: m('{}^2\\!/\\!{}_3'),
  onethird: m('{}^1\\!/\\!{}_3'),
  fnfrac: m('\\tfrac{#1}{#2}', 2),
  // mathabx \wideparen.
  concatall: m('\\overparen{#1}', 1),
  // xspace / \@ in text helpers.
  eg: m('e.g.\\ '),
  Eg: m('E.g.\\ '),
  ie: m('i.e.\\ '),
  Ie: m('I.e.\\ '),
  etc: m('\\&c.\\ '),
  nb: m('\\textsf{nb}\\ '),
  // \middle needs a real delimiter; MnSymbol's wavy bar is not one.
  orderby: m('#2\\,\\middle\\vert\\,\\wr\\,#1', 2),
  orderuniqby: m('#2\\,\\middle\\Vert\\,\\wr\\,#1', 2),
  // \scalebox (graphicx).
  orderedin: m('\\mathrel{\\mathrlap{<}{-}}'),
  // TeX primitive to span table columns; KaTeX has no column spanning.
  span: m(''),
  multicolumn: m('#3', 3),
  // LaTeX builtins and package commands the paper uses directly.
  ensuremath: m('#1', 1),
  nicefrac: m('{}^{#1}\\!/\\!{}_{#2}', 2),
  accentset: m('\\overset{#1}{#2}', 2),
  textsc: m('\\textsf{#1}', 1),
  overparen: m('\\overgroup{#1}', 1),
  lwavy: m('\\wr'),
  rwavy: m('\\wr'),
  lWavy: m('\\wr\\!\\wr'),
  rWavy: m('\\wr\\!\\wr'),
  Aries: m('\\text{♈}'),
  Taurus: m('\\text{♉}'),
  Gemini: m('\\text{♊}'),
  ref: m('\\text{(ref)}', 1),
  cite: m('\\text{[cite]}', 1),
  // array with @{} column spec and \\[14pt].
  abracegrouptwo: m('\\left\\{\\begin{aligned}#1\\\\[1em]&\\hspace{8pt}\\begin{aligned}#2\\end{aligned}\\end{aligned}\\right.', 2),
}
