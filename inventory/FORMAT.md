# Inventory format

Source: graypaper repo (`../graypaper`), VERSION 0.8.0, commit 561d3c5.

One file per group of sections, `inventory/NN-name.md`. Within a file, one
`## ` heading per paper section/subsection, in paper order. Under it, one
entry per symbol the paper defines or introduces there (sets, records/tuple
types, record components, functions, predicates, constants, state
components, intermediate states, where-clause locals, notational
conventions/operators):

```
### <paper LaTeX symbol, as typeset>  — `\macroname` (if a macro)
- **Kind:** set | record | field | function | predicate | constant | state component | intermediate state | local | operator/notation | external
- **Defined:** file.tex:line, eq label (eq:...) if any
- **Type:** as stated by the paper; if not stated, our inference marked "(inferred)"
- **Definition:** the formula in LaTeX (verbatim, or abridged with "…" if long, then say where the full text is), or for external things a pointer to the spec
- **Depends on:** symbols used in the definition (paper notation, comma-separated)
- **Meaning:** one or two sentences, in our words
- **Overloading:** other meanings of the same glyph anywhere in the paper (if known), or "—"
- **Notes:** anything else (prose-only definitions, completions defined elsewhere, partiality, …); omit if none
```

Questions (`questions/NN-name.md`): numbered entries `Q-<group>-<n>`, each with
- location (file:line), category (suspected error | type mismatch | undefined symbol | partial function out of domain | ambiguity | overloading hazard | inconsistency | presentation),
- quoted paper text (short),
- the issue, and a proposed resolution / what to ask.
Be precise and conservative: separate "definitely wrong" from "possibly wrong".
