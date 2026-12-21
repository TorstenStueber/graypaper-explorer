/**
 * Rough visible width of a line of our TeX, in characters: links count as
 * short symbols, control words as one glyph, braces and spacing as nothing.
 * Good enough to tell a formula that fits the definition box (about 80)
 * from one that scrolls.
 */
export function visibleWidth(line: string): number {
  return line
    .replace(/\\R\{[^}]*\}/g, 'XX')
    .replace(/\\F\{[^}]*\}/g, 'X')
    .replace(/\\(begin|end)\{[^}]*\}/g, '')
    .replace(/\\(quad|qquad|left|right|big|Big|bigg|Bigg|mathrm|mathit|mathbf|mathsf|text|operatorname)\b/g, '')
    .replace(/\\[A-Za-z¬]+/g, 'x')
    .replace(/[{}&\s]|\\[,;:!]/g, '').length
}

/** The widest line of a formula, splitting at \\. */
export const maxLineWidth = (tex: string) => Math.max(...tex.split(/\\\\/).map(visibleWidth))
