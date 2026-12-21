/**
 * Conventions the paper relies on without stating them (triage category B).
 * They are not defects: each is stated once here and assumed everywhere.
 * `triage` names the triage entries that led to it (triage/*.md).
 */
export interface Convention {
  id: string
  title: string
  /** Prose with $math$ and \R links. */
  text: string
  triage: string[]
}

export const conventions: Convention[] = [
  {
    id: 'hash-of-encoding',
    title: 'Hashing a structured value hashes its encoding',
    text: String.raw`The hash functions take octet sequences. Where the paper applies a hash to a structured value $x$ (a header, a work-report, a work-package), it means the hash of the value's serialization: $\R{fn.blake2b}(x)$ stands for $\R{fn.blake2b}(\R{fn.encode}(x))$. The paper says so itself (notation.tex:159: hash inputs are passed through the codec $\\mathcal{E}$), and writes it both ways: $\\mathcal{H}(\\mathcal{E}(\\mathbf{r}))$ in the guarantee signature, $\\mathcal{H}(\\mathbf{r})$ in the judgments.`,
    triage: ['Q-HDR-2', 'C2-1', 'C2-2', 'Q-INV-8'],
  },
]
