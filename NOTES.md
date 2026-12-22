# Gray Paper explorer — phase 1 (inventory, no code yet)

Source: `../graypaper`, VERSION 0.8.0, commit 561d3c5.

- `inventory/` — symbol inventory, per FORMAT.md, in paper order:
  00 macros (all 660, with KaTeX status), 01 notation + overview,
  02 header → judgments, 03 reports / accumulation / statistics,
  04 work packages → best chain, 05 PVM (+ 05b instruction table, 139 rows),
  06 PVM invocations and host calls, 07 serialization / Merklization /
  Bandersnatch / erasure coding, 99 cross-check against the Index of Notation.
- `questions/` — 00-cross-cutting.md first (classes and top items), then one
  file per inventory group.
- `PLAN.md` — scaffold and first vertical slice (for review).
- `NAMING.md` — options and recommendation for readable names.
- `LESSONS.md`, `STYLE.md`, `BUILDING.md` — copied from yp-explorer; Gray
  Paper lessons are appended to LESSONS.md.
