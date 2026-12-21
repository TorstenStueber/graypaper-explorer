/**
 * Layout helpers for long bodies: break a formula the way source code is
 * broken, one argument or element per line, indented under its head.
 * Each helper returns lines; `lines` joins them into one left-aligned
 * formula. Bodies must fit the definition box in both notations (STYLE.md).
 */

const IND = String.raw`\quad `

/** Join lines into one formula, every line left-aligned. */
export const lines = (...ls: (string | string[])[]) =>
  String.raw`\begin{aligned}` + ls.flat().map((l) => '&' + l).join(String.raw` \\ `) + String.raw`\end{aligned}`

/** Indent lines by n steps. */
export const indent = (ls: string[], n = 1) => ls.map((l) => IND.repeat(n) + l)

/**
 * A bracketed list with one item per line:
 *   head(            head[
 *     a,               a,
 *     b                b
 *   )tail            ]tail
 */
export function block(head: string, items: (string | string[])[], open = String.raw`\big(`, close = String.raw`\big)`, tail = ''): string[] {
  const body = items.flatMap((it, i) => {
    const ls = typeof it === 'string' ? [it] : it
    return indent(i < items.length - 1 ? [...ls.slice(0, -1), ls[ls.length - 1] + ','] : ls)
  })
  return [head + open, ...body, close + tail]
}

/** A function call with one argument per line. */
export const call = (head: string, args: (string | string[])[], tail = '') => block(head, args, String.raw`\big(`, String.raw`\big)`, tail)

/**
 * Case distinction with the definiendum on its own line:
 *   lhs ≡
 *     { v1   if c1
 *       v2   otherwise
 */
export const cases = (lhs: string, rows: [value: string, cond: string][]) => [
  lhs + String.raw` \equiv`,
  IND + String.raw`\begin{cases}` + rows.map(([v, c]) => `${v} & ${c}`).join(String.raw` \\ `) + String.raw`\end{cases}`,
]
