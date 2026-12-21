import type { Def } from '../model/types'
import { call, cases, lines } from './layout'

const file = 'text/merklization.tex'
const sec = { section: 'E.2 Merkle Mountain Ranges and Belts', file }
const group = 'Merkle mountain ranges'

const paperAppend = String.raw`\begin{aligned}
    \fnmmrappend&\colon\deffunc{
      \tuple{\sequence{\optional{\hash}}, \hash, \blob\to\hash} &\to \sequence{\optional{\hash}}\\
      \tup{\mathbf{r}, l, H} &\mapsto P(\mathbf{r}, l, 0, H)
    }\\
    \where P&\colon\deffunc{
      \tuple{\sequence{\optional{\hash}}, \hash, \N, \blob\to\hash} &\to \sequence{\optional{\hash}}\\
      \tup{\mathbf{r}, l, n, H} &\mapsto \begin{cases}
        \mathbf{r} \append l &\when n \ge \len{\mathbf{r}}\\
        R(\mathbf{r}, n, l) &\when n < \len{\mathbf{r}} \wedge \mathbf{r}\sub{n} = \none\\
        P(R(\mathbf{r}, n, \none), H(\mathbf{r}\sub{n} \concat l), n + 1, H) &\otherwise
      \end{cases}
    }\\
    \also R&\colon\deffunc{
      \tuple{\sequence{T}, \N, T} &\to \sequence{T}\\
      \tup{\mathbf{s}, i, v} &\mapsto \mathbf{s}'\ \where \mathbf{s}' = \mathbf{s} \exc \mathbf{s}'\sub{i} = v
    }
  \end{aligned}`

const MMR = String.raw`\R{set.mmr}`
const HASHFN = String.raw`(\R{set.B} \to \R{set.H})`

export const merkle: Def[] = [
  {
    id: 'set.mmr',
    kind: 'set',
    sym: String.raw`\sequence{\optional{\hash}}`,
    name: String.raw`\mathbf{MMR}`,
    nameSource: 'ours',
    body: String.raw`\R{set.mmr} \equiv \sequence{\optional{\R{set.H}}}`,
    summary: 'Merkle mountain ranges: sequences of peaks, where the peak at index $i$ is the root of a Merkle tree over $2^i$ items, or $\\none$ if there is no such tree.',
    remarks: ['Name ours: the paper uses the type $\\sequence{\\optional{\\hash}}$ directly and gives it no name.'],
    group,
    source: sec,
  },
  {
    id: 'fn.mmrAppend',
    kind: 'function',
    sym: String.raw`\fnmmrappend`,
    name: String.raw`\mathit{mmrAppend}`,
    nameSource: 'ours',
    macro: 'fnmmrappend',
    type: String.raw`\tuple{${MMR}, \R{set.H}, ${HASHFN}} \to ${MMR}`,
    body: String.raw`\R{fn.mmrAppend}(\mathbf{r}, l, H) \equiv \R{fn.mmrAppend.P}(\mathbf{r}, l, 0, H)`,
    paper: paperAppend,
    paperNote: 'The first function.',
    summary: 'Append a leaf hash $l$ to a Merkle mountain range, merging equal-height peaks with the hash function $H$.',
    remarks: [
      'The paper calls this the "MMB append function" (merklization.tex:283), but the section and the function are about Merkle mountain *ranges*; the recent-history section uses the same word. Kept as is.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.mmrAppend.P',
    kind: 'function',
    scope: 'fn.mmrAppend',
    sym: 'P',
    name: String.raw`\mathit{carry}`,
    nameSource: 'ours',
    type: String.raw`\tuple{${MMR}, \R{set.H}, \R{set.N}, ${HASHFN}} \to ${MMR}`,
    body: lines(cases(String.raw`\R{fn.mmrAppend.P}(\mathbf{r}, l, n, H)`, [[String.raw`\mathbf{r} \append \sq{l}`, String.raw`\text{if } n \ge |\mathbf{r}|`], [String.raw`\R{fn.mmrAppend.R}(\mathbf{r}, n, l)`, String.raw`\text{if } n < |\mathbf{r}| \wedge \mathbf{r}_n = \none`], [String.raw`\R{fn.mmrAppend.P}\big(\R{fn.mmrAppend.R}(\mathbf{r}, n, \none),\ H(\mathbf{r}_n \concat l),\ n + 1,\ H\big)`, String.raw`\text{otherwise}`]])),
    paper: paperAppend,
    paperNote: 'The second function.',
    summary: 'Place hash $l$ at peak $n$: in an empty slot, past the end, or merged with the occupant and carried to the next peak, like binary addition.',
    remarks: [
      'Name ours: the paper calls it $P$, overloading the parent function and the slot period.',
      'The paper writes $\\mathbf{r} \\append l$, appending an element where $\\append$ concatenates sequences; this is the usual shorthand for $\\mathbf{r} \\append \\sq{l}$.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.mmrAppend.R',
    kind: 'function',
    scope: 'fn.mmrAppend',
    sym: 'R',
    name: String.raw`\mathit{replace}`,
    nameSource: 'ours',
    type: String.raw`\tuple{\sequence{T}, \R{set.N}, T} \to \sequence{T}`,
    body: String.raw`\R{fn.mmrAppend.R}(\mathbf{s}, i, v) \equiv \mathbf{s} \exc \mathbf{s}_i = v`,
    paper: paperAppend,
    paperNote: 'The third function.',
    summary: 'Replace the element at index $i$ of a sequence by $v$.',
    remarks: ['Name ours: the paper calls it $R$.'],
    group,
    source: sec,
  },
  {
    id: 'fn.mmrEncode',
    kind: 'function',
    sym: String.raw`\fnmmrencode`,
    name: String.raw`\mathit{encodeMmr}`,
    nameSource: 'ours',
    macro: 'fnmmrencode',
    type: String.raw`${MMR} \to \R{set.B}`,
    body: String.raw`\R{fn.mmrEncode}(\mathbf{b}) \equiv \R{fn.encode}\big(\R{fn.encodeLength}\sq{\build{\R{fn.encodeOptional}(x)}{x \orderedin \mathbf{b}}}\big)`,
    paper: String.raw`\fnmmrencode\colon\deffunc{
    \sequence{\optional{\hash}} &\to \blob \\
    \mathbf{b} &\mapsto \encode{\var{\sq{\build{\maybe{x}}{x \orderedin \mathbf{b}}}}}
  }`,
    summary: 'The serialization of a Merkle mountain range: length-prefixed, each peak as an optional hash.',
    group,
    source: sec,
  },
  {
    id: 'fn.mmrSuperPeak',
    kind: 'function',
    sym: String.raw`\fnmmrsuperpeak`,
    name: String.raw`\mathit{mmrSuperPeak}`,
    nameSource: 'ours',
    macro: 'fnmmrsuperpeak',
    type: String.raw`${MMR} \to \R{set.H}`,
    body: lines(cases(String.raw`\R{fn.mmrSuperPeak}(\mathbf{b})`, [[String.raw`\R{const.zeroHash}`, String.raw`\text{if } |\R{fn.mmrSuperPeak.h}| = 0`], [String.raw`\R{fn.mmrSuperPeak.h}_0`, String.raw`\text{if } |\R{fn.mmrSuperPeak.h}| = 1`], [lines(call(String.raw`\R{fn.keccak}`, [String.raw`\token{\$peak}`, String.raw`\concat \R{fn.mmrSuperPeak}(\R{fn.mmrSuperPeak.h}_{\dots|\R{fn.mmrSuperPeak.h}|-1})`, String.raw`\concat \R{fn.mmrSuperPeak.h}_{|\R{fn.mmrSuperPeak.h}|-1}`])), String.raw`\text{otherwise}`]])),
    paper: String.raw`\fnmmrsuperpeak\colon\deffunc{
    \sequence{\optional{\hash}} &\to \hash \\
    \mathbf{b} &\mapsto \begin{cases}
      \zerohash &\when \len{\mathbf{h}} = 0\\
      \mathbf{h}_0 &\when \len{\mathbf{h}} = 1\\
      \keccak{\token{\$peak} \concat \mmrsuperpeak{\mathbf{h}_{\dots\len{\mathbf{h}}-1}} \concat \mathbf{h}_{\len{\mathbf{h}}-1}} &\otherwise \\
      \multicolumn{2}{l}{\where \mathbf{h} = \sq{\build{h}{h \orderedin \mathbf{b}, h \ne \none}}}
    \end{cases}
  }`,
    steps: ['fn.mmrSuperPeak.h'],
    summary: 'A single hash committing to a Merkle mountain range: the non-empty peaks folded from the lowest up, with Keccak and the tag $\\texttt{\\textdollar peak}$.',
    notes: ['$\\token{\\textdollar peak}$ is the octet sequence of the ASCII string $\\texttt{\\textdollar peak}$.'],
    remarks: [
      'The recursion is applied to $\\mathbf{h}_{\\dots|\\mathbf{h}|-1}$, a sequence of hashes, although the function is typed on $\\sequence{\\optional{\\hash}}$; read each hash as a present optional. Recomputing $\\mathbf{h}$ from it changes nothing.',
    ],
    group,
    source: sec,
  },
  {
    id: 'fn.mmrSuperPeak.h',
    kind: 'local',
    scope: 'fn.mmrSuperPeak',
    sym: String.raw`\mathbf{h}`,
    name: String.raw`\mathit{peaks}`,
    nameSource: 'ours',
    type: String.raw`\sequence{\R{set.H}}`,
    typeInferred: true,
    body: String.raw`\R{fn.mmrSuperPeak.h} \equiv \sq{\build{h}{h \orderedin \mathbf{b}, h \ne \none}}`,
    summary: 'The non-empty peaks, in order.',
    group,
    source: sec,
  },
]
