/** The first sentence of a remark (outside $math$), for the one-line view. */
export function firstSentence(text: string): string {
  let inMath = false
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '$' && text[i - 1] !== '\\') inMath = !inMath
    // A sentence ends at '. ' followed by a capital or a formula, so "eq. (5)" and "i.e. the" do not end one.
    else if (!inMath && text[i] === '.' && (i === text.length - 1 || /^ [A-Z$\\]/.test(text.slice(i + 1, i + 3)))) return text.slice(0, i + 1)
  }
  return text
}
