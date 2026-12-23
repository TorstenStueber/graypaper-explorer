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
    text: String.raw`The hash functions take octet sequences. Where the paper applies a hash to a structured value $x$ (a header, a work-report, a work-package), it means the hash of the value's serialization: $\R{fn.blake2b}(x)$ stands for $\R{fn.blake2b}(\R{fn.encode}(x))$. The paper says so itself (notation.tex:159: hash inputs are passed through the codec $\mathcal{E}$), and writes it both ways: $\mathcal{H}(\mathcal{E}(\mathbf{r}))$ in the guarantee signature, $\mathcal{H}(\mathbf{r})$ in the judgments.`,
    triage: ['Q-HDR-2', 'Q-INV-8'],
  },
  {
    id: 'nat-range',
    title: 'Ranges of naturals are half-open',
    text: String.raw`The paper defines the ranges $\R{set.Z}_{a\dots b}$ and $\R{set.Z}_{a\dots+b}$ of integers, and uses the same notation on the naturals without defining it: $\N_{a\dots b}$ is $\R{set.Z}_{a\dots b} \cap \N$, the naturals $x$ with $a \le x < b$, and $\N_{a\dots+b}$ is $\N_{a\dots a+b}$. An open end, as in $\N_{1\dots}$, means no upper bound. This is the only reading that fits every use, e.g. validator counts $\set{\build{3c}{c \in \N_{2\dots 342}}}$ end at $1023$, the maximum.`,
    triage: ['Q-NOT-2', 'C6-1'],
  },
  {
    id: 'mod',
    title: 'Modulo is Euclidean, and "mod" is the same operator',
    text: String.raw`$a \rem b$ (written $\bmod$ in places) is the remainder in $\N_b$, also for negative $a$: $a \rem b = a - b\lfloor a \div b \rfloor$. The paper does not say which modulo it means for negative numbers; in the one place where the operand can be negative, every common definition gives the same result.`,
    triage: ['Q-NOT-7', 'C6-2'],
  },
  {
    id: 'division',
    title: 'Division is exact; rounding is explicit',
    text: String.raw`$a \div b$ is the rational quotient. Wherever an integer is needed, the paper rounds explicitly, with $\lfloor\cdot\rfloor$, $\lceil\cdot\rceil$ or rounding towards zero. The form $\P{q \remainder r}$ in the paper is only a way of writing quotient and remainder together; here they are written separately.`,
    triage: ['C6-3'],
  },
  {
    id: 'abs',
    title: 'Absolute value and sign',
    text: String.raw`On a number, $\lvert x \rvert$ is the absolute value and $\mathrm{sgn}(x)$ its sign, as usual. (On a set or sequence, $|\cdot|$ is its size, $\R{fn.len}$.)`,
    triage: ['C6-4'],
  },
  {
    id: 'except',
    title: '"except" is a functional update',
    text: String.raw`"$\mathbf{x}$ except $\mathbf{x}_i = v$" is the value $\mathbf{x}$ changed at one place; nothing is mutated. Defined here as $\R{fn.except}$.`,
    triage: ['C6-5'],
  },
  {
    id: 'partial',
    title: 'Partial operations are used only where defined',
    text: String.raw`Indexing a sequence, taking its last element, or dividing are partial. The paper uses them without guards; each use is meant only where the precondition holds, which the surrounding definition (a type, a case condition, an invariant) establishes. Definitions here say how, where it is not obvious.`,
    triage: ['Q-NOT-11'],
  },
  {
    id: 'sort-ties',
    title: 'Sorting is applied only where order is total',
    text: String.raw`$\R{fn.orderBy}$ does not say how elements with equal keys are ordered. The paper sorts only where the keys are distinct or the order of equal ones does not matter; a definition where neither holds is recorded as an open issue.`,
    triage: ['Q-NOT-12'],
  },
  {
    id: 'repeat',
    title: '[x]ₙ is n copies of x',
    text: String.raw`$\sq{x}_n$ is the sequence of $n$ copies of $x$, e.g. $\R{const.zeroHash} = \sq{0}_{32}$. Not to be confused with $\sq{\mathbf{x}_0, \mathbf{x}_1, \dots}_{\dots n}$.`,
    triage: ['Q-NOT-13'],
  },
  {
    id: 'running-program',
    title: 'The running program and the machine state are not arguments',
    text: String.raw`The definitions that make up a step of the machine, $\R{fn.Psi1}$, do not name them as arguments. In them, $\mathbf{c}$, $\mathbf{k}$ and $\mathbf{j}$ are the code, the opcode bitmask and the jump table of the program being run, and $\imath$, $\varphi$ and $\mu$ the instruction counter, the registers and the RAM before the instruction. With a prime they are the values after it.`,
    triage: ['Q-PVM-5'],
  },
  {
    id: 'vrf-output',
    title: 'The VRF output of a set of signatures',
    text: String.raw`The paper applies $\R{fn.vrfOutput}$ to the set of valid signatures or proofs, e.g. $\R{fn.vrfOutput}(\R{set.bsSignature}_k^m\langle x\rangle)$. It means the output of any element of that set; all of them have the same output.`,
    triage: ['Q-NOT-18'],
  },
]
