import type { Def } from '../model/types'
import { cases, lines } from './layout'

/** Appendix F, Shuffling (utilities.tex). */
const source = { section: 'F Shuffling', file: 'text/utilities.tex' }
export const utilitiesGroups = ['Shuffling']

export const utilities: Def[] = [
  {
    id: 'fn.shuffle',
    kind: 'function',
    sym: String.raw`\fnfyshuffle`,
    name: String.raw`\mathit{shuffle}`,
    nameSource: 'ours',
    macro: 'fnfyshuffle',
    type: String.raw`\tuple{\sequence[l]{T}, \sequence[l:]{\R{set.N}} \cup \R{set.H}} \to \sequence[l]{T}`,
    body: lines(
      ...cases(String.raw`\R{fn.shuffle}(\mathbf{s}, \mathbf{r})`, [
        [String.raw`\sq{\mathbf{s}[\mathbf{r}_0 \rem l]} \concat \R{fn.shuffle}(\mathbf{s}'[\dots l - 1], \mathbf{r}[1 \dots])`, String.raw`\text{if } \mathbf{s} \ne \sq{}`],
        [String.raw`\sq{}`, String.raw`\text{otherwise}`],
      ]),
      String.raw`\quad \text{where } l = |\mathbf{s}|,\quad \mathbf{s}' = \mathbf{s} \exc \mathbf{s}'[\mathbf{r}_0 \rem l] = \mathbf{s}[l - 1]`,
      String.raw`\R{fn.shuffle}(\mathbf{s}, h) \equiv \R{fn.shuffle}(\mathbf{s}, \R{fn.seqFromHash}_{|\mathbf{s}|}(h)) \quad \text{for } h \in \R{set.H}`,
    ),
    paper: String.raw`\begin{aligned}
&\fnfyshuffle\colon \tup{\mathbf{s}, \mathbf{r}} \mapsto \begin{cases} \sq{\mathbf{s}_{\mathbf{r}_0 \bmod l}} \concat \fyshuffle{\mathbf{s}'\sub{\dots l-1}, \mathbf{r}\sub{1\dots}}\ \where \mathbf{s}' = \mathbf{s} \exc \mathbf{s'}\sub{\mathbf{r}_0 \bmod l} = \mathbf{s}\sub{l - 1} &\when \mathbf{s} \ne \sq{}\\ \sq{} &\otherwise \end{cases} \\
&\fnfyshuffle\colon \tup{\mathbf{s}, h} \mapsto \fyshuffle{\mathbf{s}, \seqfromhash{l}{h}}
\end{aligned}`,
    summary: 'The Fisher-Yates shuffle: repeatedly take the element at a random index and move the last element into its place. The randomness is a sequence of naturals, or a hash expanded into one.',
    remarks: ['The paper overloads $\\mathcal{F}$ on the type of the second argument; both forms are shown here as one definition.'],
    group: 'Shuffling',
    source,
  },
  {
    id: 'fn.seqFromHash',
    kind: 'function',
    sym: String.raw`\fnseqfromhash{l}`,
    ref: String.raw`\mathcal{Q}`,
    name: String.raw`\mathit{numbersFromHash}`,
    nameSource: 'ours',
    macro: 'fnseqfromhash',
    type: String.raw`\R{set.H} \to \sequence[l]{\R{set.N}_{2^{32}}}`,
    body: lines(
      String.raw`\R{fn.seqFromHash}_l(h) \equiv \big[\, \R{fn.decode}_4(\mathbf{x}_i[4i \rem 32 \dots+ 4]) \;\big\vert\; i \orderedin \R{set.N}_l \,\big]`,
      String.raw`\text{where } \mathbf{x}_i = \R{fn.blake2b}(h \concat \R{fn.encodeFixed}_4(\lfloor i \div 8 \rfloor))`,
    ),
    paper: String.raw`\fnseqfromhash{l}\colon h \mapsto \sq{\build{\decode[4]{\blake{h \concat \encode[4]{\floor{\nicefrac{i}{8}}}}\sub{4i \bmod 32 \dots+4}}}{i \orderedin \N\sub{l}}}`,
    summary: 'Expand a hash into $l$ 32-bit naturals: hash it with a counter, one new hash for every eight numbers.',
    notes: ['Bound: $\\lfloor i \\div 8 \\rfloor < 2^{32}$ for any sequence that fits in memory.'],
    group: 'Shuffling',
    source,
  },
]
