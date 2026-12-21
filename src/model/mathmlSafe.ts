/**
 * KaTeX's MathML can put an <mspace/> (from \mkern, \kern, \hspace, \,)
 * inside a token element such as <mo>. Browsers parse the inside of a token
 * element as HTML, where <mspace/> is an unknown element whose self-closing
 * slash is ignored: it stays open and swallows the rest of the formula,
 * including KaTeX's visible HTML, which then lands far off-screen.
 * Returns a description of the first such nesting, or null.
 */
export function unsafeMathml(html: string): string | null {
  const tokens = new Set(['mo', 'mi', 'mn', 'mtext', 'ms'])
  const open: string[] = []
  for (const m of html.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    const [, close, tag, self] = m
    if (tag === 'annotation') break
    if (close) {
      const i = open.lastIndexOf(tag)
      if (i >= 0) open.length = i
    } else if (self) {
      if (open.some((t) => tokens.has(t))) return `<${tag}/> inside <${open.filter((t) => tokens.has(t)).join('><')}>`
    } else open.push(tag)
  }
  return null
}
