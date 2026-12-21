# Cross-cutting questions (start here)

The per-section files (01–07) hold 245 questions. Many are instances of a few
classes. Per "fix the class, not the instance", each class below needs one
decision from you, one paper-wide sweep, and one automated check in the
app. The sweeps have **not** been run yet; the instances listed are the ones
the section passes found.

Verified against the source by me (not only by the section pass):
Q-WP-1, Q-SER-1, Q-NOT-10, and the missing-key convention (notation.tex:84).

## Top items for review

| Id | Status | Summary |
|----|--------|---------|
| Q-WP-1 | verified, definitely wrong | C destructures a work-item as 7 components; 𝕎 has 8 (refine gas limit missing) |
| Q-SER-1 | verified, definitely wrong | unsigned header encoding puts H_O after H_I, H_V; eq:header puts it before |
| Q-NOT-10 | verified, definitely wrong | Σ over 𝒱(χ_Z) is a sum over a *set*: equal gas allowances counted once |
| Q-HDR-1 / Q-DIS-1 | definitely wrong (positional) | ⟨f, …⟩ pattern picks the report hash, not the offender key, in H_O and ψ_O′ |
| Q-PVM-19 | definitely wrong | Ψ_M's R unpacks Ψ_H's result as 6 components, it has 7 (ϱ̃ missing) |
| Q-PVM-4 | definitely wrong | gas model compares register *values* φ_A = φ_D where indices are meant |
| Q-ACM-1 | definitely wrong | θ′ built as a sequence from an unordered set, then Merklized |
| Q-ACM-2 | definitely wrong | effective supervisor applied outside its domain K(d) |
| Q-AUD-1 | undefined | A_n (announced auditors) has a type but no definition (TODO #445) |
| Q-AUD-2 | possibly wrong | U(r) vacuously true when some tranche has no announcers |
| Q-SER-3 | ambiguous | ↕ applied to dictionaries that already carry a length prefix |
| Q-NOT-23 | undefined in body | ℕ_P defined only in the Index of Notation |
| Q-NOT-20 | inconsistent | overview's dependency graph misses edges the body has |

## Classes

**C1. Positional tuple patterns don't match the record.** Wrong arity
(Q-WP-1, Q-PVM-19), wrong position (Q-HDR-1, Q-DIS-1), field order differs
between definition and encoding (Q-SER-1, Q-SER-4, Q-WP-2). *Decision:* are
records positional (order normative) or named? *Check:* every destructuring
and every encoding of a record matches its field list in count and order.

**C2. Hashing / encoding non-octet values.** 𝓗(H), 𝓗(g_𝐫), 𝓗(ρ[c]_𝐫)
without ℰ, while elsewhere 𝓗(ℰ(·)) (Q-HDR-2, Q-INV-8, Q-DIS-9); fixed-width
ℰ_n applied to unbounded ℕ (Q-SER-5); 32-octet hash decoded as 4 octets
without a slice (Q-INV-4); tranche n appended to a blob (Q-AUD-4).
*Decision:* read 𝓗(x) for non-blob x as 𝓗(ℰ(x))? *Check:* hash/encoder
arguments are blob-typed (YP lesson: "a record is never an argument to a
serialisation function").

**C3. Projections of possibly-∅ values.** Dictionary lookup is total
(d[k] = ∅ for a missing key), so the defect is projecting a field of the
result: ρ[c]_𝐫 for an empty core (Q-DIS-2, Q-AUD-3), δ[d_s]_c (Q-REP-4),
d[s]_l[…] (Q-ACM-7). *Check:* every projection on a lookup result is
guarded or proven non-∅.

**C4. Partial sequence operations.** last/ℓ, indexing, slices, s^↺, prefix
on possibly-short sequences (Q-NOT-11, Q-HIS-1, Q-BEE-1, Q-HOST-7, Q-MRK-5).
Same as the YP's ℓ lesson. *Check:* each use carries a domain argument.

**C5. Non-integer arithmetic.** |κ′|/3, mod |c|/3 (Q-REP-2), W_G/z (Q-WP-10),
rtz on fractions (Q-PVM-17), 32-bit functions fed 64-bit values (Q-PVM-6).
*Decision:* assume 3 | V (true for the parameters) and state it, or floor?

**C6. Range and set notation never defined.** ℕ_{a…b} (Q-SAF-1), [0]_32 /
ℍ₀ (Q-NOT-13), ᵀ_v (Q-WP-9), bits⁻¹ (Q-NOT-16), `\bmod` vs `\rem`, ∈ for ≡
(Q-REP-1). *Check:* every operator has a definition in our notation chapter.

**C7. Error-check ordering in host calls** (Q-HOST-3/4): normative but
inconsistent between calls; we must encode the order exactly as written.

**C8. Glyph overloading** is far heavier than in the YP. Every section pass
lists overloads (single capitals R, P, L, C, E, T, …; 𝕍, 𝕊, 𝔼, ℝ redefined
locally in the PVM gas model; α typeset with `\authpool` in erasure coding;
single-letter fields shared across records). Unique ids are mandatory; the
macro name is the natural disambiguator (see NAMING.md).

**C9. Constants defined only in the Index of Notation.** Most 𝖦, 𝖬, 𝖷
constants have their value only in definitions.tex. *Decision:* treat the
index as their definition site (proposed).

## Not yet done (by design, for this phase)

- Class sweeps C1–C6 across the whole paper.
- Some inventory entries are grouped (service-account fields, verdict/culprit
  fields, record fields in 03) rather than one per symbol; they must be split
  when encoding.
- The KaTeX column in 00-macros.md is inferred from tokens, not rendered.
- Erasure-coding Cantor basis table not verified (Q-EC-7).
- Bundle-size codec claims (214 / 62 octets) not verified (Q-WP).
