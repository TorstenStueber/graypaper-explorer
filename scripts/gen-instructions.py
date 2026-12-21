#!/usr/bin/env python3
"""Generate src/data/instructions.gen.ts from the PVM instruction tables.

    python3 scripts/gen-instructions.py [path to graypaper checkout]   (default ../graypaper)

Reads text/pvm.tex, section "Instruction Tables": for each subsubsection, the
argument-decoding equation and the table rows (opcode, name, mutation). The
paper's LaTeX is kept verbatim as `paper`; the body is the same formula with
the file's local macros spelled out and links to the definitions they use.
Corrections are applied from CORRECTIONS below, each with its triage id.
"""
import re, sys, json

root = sys.argv[1] if len(sys.argv) > 1 else '../graypaper'
tex = open(f'{root}/text/pvm.tex').read()
start = tex.index(r'\subsection{Instruction Tables}')
end = tex.index(r'Note that the two signed modulo operations')
part = tex[start:end]

def arg(s, i, open_='{', close='}'):
    """Read a balanced group starting at s[i] == open_; return (content, next index)."""
    assert s[i] == open_, (s[i:i+30])
    depth = 0
    j = i
    while j < len(s):
        c = s[j]
        if c == '\\':
            j += 2; continue
        if c == open_: depth += 1
        elif c == close:
            depth -= 1
            if depth == 0: return s[i+1:j], j+1
        j += 1
    raise ValueError('unbalanced')

def sub_macro(s, name, fn, nargs=1, opt=False):
    out = ''
    i = 0
    pat = '\\' + name
    while True:
        k = s.find(pat, i)
        if k < 0: return out + s[i:]
        after = k + len(pat)
        if after < len(s) and (s[after].isalpha()):
            out += s[i:after]; i = after; continue
        j = after
        while j < len(s) and s[j] == ' ': j += 1
        o = None
        if opt and j < len(s) and s[j] == '[':
            o, j = arg(s, j, '[', ']')
        args = []
        for _ in range(nargs):
            while j < len(s) and s[j] == ' ': j += 1
            a, j = arg(s, j)
            args.append(a)
        out += s[i:k] + fn(o, *[convert(a) for a in args])
        i = j

def convert(s):
    s = sub_macro(s, 'sext', lambda o, n, x: r'\R{fn.sext}_{%s}(%s)' % (n, x), 2)
    s = sub_macro(s, 'signedn', lambda o, n, x: r'\R{fn.signed}_{%s}(%s)' % (n, x), 2)
    s = sub_macro(s, 'signed', lambda o, x: r'\R{fn.signed}_{8}(%s)' % x, 1)
    s = sub_macro(s, 'unsigned', lambda o, x: r'\R{fn.unsigned}_{8}(%s)' % x, 1)
    s = sub_macro(s, 'decode', lambda o, x: (r'\R{fn.decode}_{%s}(%s)' % (o, x)) if o else (r'\R{fn.decode}(%s)' % x), 1, True)
    s = sub_macro(s, 'encode', lambda o, x: (r'\R{fn.encodeFixed}_{%s}(%s)' % (o, x)) if o else (r'\R{fn.encode}(%s)' % x), 1, True)
    s = sub_macro(s, 'bitsfunc', lambda o, n: r'\R{fn.toBits}_{%s}' % n, 1)
    s = sub_macro(s, 'revbitsfunc', lambda o, n: r'\R{fn.toBitsRev}_{%s}' % n, 1)
    s = sub_macro(s, 'bits', lambda o, x: r'\R{fn.toBits}_{8}(%s)' % x, 1)
    s = sub_macro(s, 'signfunc', lambda o, n: r'\R{fn.signed}_{%s}' % n, 1)
    s = sub_macro(s, 'ffrac', lambda o, a, b: r'\lfloor %s \div %s \rfloor' % (a, b), 2)
    s = sub_macro(s, 'floor', lambda o, a: r'\lfloor %s \rfloor' % a, 1)
    reps = [
        (r'\token{sjump}', r'\R{fn.sjump}'), (r'\token{branch}', r'\R{fn.branch}'), (r'\token{djump}', r'\R{fn.djump}'),
        (r'\memwr', r"{\mu'}^{\circlearrowleft}"), (r'\memr', r'\mu^{\circlearrowleft}'),
        (r'\instructions', r'\R{derived.instructions}'), (r'\immed', r'\nu'), (r'\reg', r'\varphi'),
        (r'\smod', r'\R{fn.smod}'), (r'\rtz', r'\R{fn.rtz}'), (r'\Fskip', r'\R{fn.skip}'), (r'\continue', r'\blacktriangleright'),
        (r'\ell', r'\R{derived.ell}'), (r'\bmod', r'\rem'), (r'\displaystyle', ''),
    ]
    for a, b in reps:
        s = re.sub(re.escape(a) + r'(?![A-Za-z])', lambda m: b, s)
    return s

# Corrections: (opcode, old, new, remark)
CORRECTIONS = [
    (160, r'\bitsfunc{4}(\reg_B)', r'\bitsfunc{4}(\reg_B \bmod 2^{32})', 'Q-PVM-6'),
    (161, r'\bitsfunc{4}(\immed_X)', r'\bitsfunc{4}(\immed_X \bmod 2^{32})', 'Q-PVM-6'),
    (221, r'\bitsfunc{4}(\reg_A)', r'\bitsfunc{4}(\reg_A \bmod 2^{32})', 'Q-PVM-6'),
    (223, r'\bitsfunc{4}(\reg_A)', r'\bitsfunc{4}(\reg_A \bmod 2^{32})', 'Q-PVM-6'),
]
REMARKS = {
    'Q-PVM-6': r'Corrected: [Q-PVM-6] The paper applies $\R{fn.toBits}_4$ to the full 64-bit register value, outside its domain; the value is reduced $\rem 2^{32}$ first, as the 32-bit bit counts do.',
}
NOTES = {
    141: [r'The operand of $\rem$ may be negative; $\rem$ is the Euclidean remainder, so the result is in range (Q-PVM-12).'],
    151: [r'$\R{fn.sext}_8$ is the identity on a 64-bit value (Q-PVM-14).'],
    152: [r'$\R{fn.sext}_8$ is the identity on a 64-bit value (Q-PVM-14).'],
    218: [r'$\varphi_D$ is the register\'s value before the instruction, also when $r_A$ or $r_B$ equals $r_D$ (Q-PVM-30).'],
    219: [r'$\varphi_D$ is the register\'s value before the instruction, also when $r_A$ or $r_B$ equals $r_D$ (Q-PVM-30).'],
}

# Bodies too wide to read: name the signed operands, as the paper does for the 32-bit forms.
ABBREV = {204, 206}

secs = re.split(r'\\subsubsection\{', part)[1:]
formats, instrs = [], []
for k, sec in enumerate(secs):
    title, _ = arg('{' + sec, 0)
    title = title.replace(r'\&', '&')
    eq = re.search(r'\\begin\{equation\}(.*?)\\end\{equation\}', sec, re.S)
    fmt_lines = []
    paper_eq = ''
    if eq:
        body = eq.group(1).replace(r'\begin{aligned}', '').replace(r'\end{aligned}', '').strip()
        paper_eq = (r'\begin{aligned}' + body + r'\end{aligned}') if '&' in body else body
        for ln in re.split(r'\\\\', body):
            ln = ln.replace('&', '').strip()
            if not ln: continue
            for piece in re.split(r'\\,\s*,\\quad|,\\quad', ln):
                piece = piece.strip().rstrip(',').strip()
                if piece: fmt_lines.append(convert(piece))
    fid = f'pvmfmt.{k}'
    group = title[0].upper() + title[1:]
    formats.append(dict(id=fid, title=title, group=group, lines=fmt_lines, paper=paper_eq))
    tab = re.search(r'\\endhead(.*?)\\bottomrule', sec, re.S)
    rows = re.split(r'\\\\\s*\\mrule', tab.group(1))
    for row in rows:
        row = '\n'.join(l for l in row.split('\n') if not l.strip().startswith('%')).strip()
        row = re.sub(r'\\\\\s*$', '', row).strip()
        if not row: continue
        m = re.match(r'(\d+)\s*&\s*\\token\{(.*?)\}\s*&\s*(.*)$', row, re.S)
        if not m: raise SystemExit(f'unparsed row: {row[:80]}')
        op, name, mut = int(m.group(1)), m.group(2), m.group(3).strip()
        paper_mut = mut
        remarks = []
        for (o, old, new, q) in CORRECTIONS:
            if o == op:
                assert old in mut, (op, old)
                mut = mut.replace(old, new)
                remarks.append(REMARKS[q])
        mut = mut.strip()
        if mut.startswith('$') and mut.endswith('$'): mut = mut[1:-1].strip()
        if paper_mut.startswith('$') and paper_mut.endswith('$'): paper_mut = paper_mut[1:-1].strip()
        extra = []
        mc = re.search(r'\\\\\[2pt\]\s*\\multicolumn\{2\}\{l\}\{(.*?)\}\\\\\s*(?=\\end\{cases\})', mut, re.S)
        if mc:
            extra.append(mc.group(1).strip())
            mut = mut[:mc.start()] + mut[mc.end():]
        mut = re.sub(r'\s+', ' ', mut)
        body_lines = []
        if not mut:
            body_lines = [r'\text{no change}']
        else:
            parts = re.split(r'\s*(?:\\\s*)?,\s*\\qquad\s*', mut)
            for p in parts:
                w = re.split(r'\s*\\\s*\\where\s*', p, maxsplit=1)
                body_lines.append(convert(w[0]))
                if len(w) > 1: body_lines.append(r'\quad \where ' + convert(w[1]))
        for e in extra: body_lines.append(convert(re.sub(r'\s+', ' ', e)))
        if op in ABBREV:
            sa, sb = r'\R{fn.signed}_{8}(\varphi_A)', r'\R{fn.signed}_{8}(\varphi_B)'
            body_lines = [l.replace(sa, 'a').replace(sb, 'b') for l in body_lines]
            body_lines.append(r'\quad \where a = ' + sa + r',\ b = ' + sb)
        dst = sorted(set(re.findall(r"\\reg'_([ABD])", paper_mut)) | set(re.findall(r"\\reg_([ABD])'", paper_mut)))
        srcr = sorted(set(re.findall(r"\\reg_([ABD])(?!')", paper_mut)))
        if name == 'ecalli': dst, srcr = [], []
        if name.startswith('cmov'): srcr = sorted(set(srcr) | set(dst))
        instrs.append(dict(src=srcr, dst=dst, op=op, name=name, fmt=fid, lines=body_lines, paper=re.sub(r'\s+', ' ', paper_mut), remarks=remarks, notes=NOTES.get(op, [])))

# ── Gas cost table (A.10): rows grouped into classes of equal costs.
gstart = tex.index(r'\subsection{Gas Cost Tables}')
gpart = tex[gstart:]
cmacros = {}
for m in re.finditer(r'\\newcommand\*\{\\(\w+)\}(?:\[1\])?\{', gpart):
    body, _ = arg(gpart, m.end() - 1)
    cmacros[m.group(1)] = body
def cell(c):
    c = c.strip()
    c = re.sub(r'\\ifdstandsrcoverlapshift\{(\d+)\}\{(\d+)\}', r'\\R{fn.overlapCostShift}(\1, \2)', c)
    c = re.sub(r'\\ifdstandsrcoverlap\{(\d+)\}\{(\d+)\}', r'\\R{fn.overlapCost}(\1, \2)', c)
    c = c.replace(r'\loadcost', r'\R{const.memCost}').replace(r'\storecost', '25').replace(r'\branchcost', r'\R{fn.branchCost}')
    assert '\\' not in c.replace(r'\R{', '') , c
    return c
gtab = re.search(r'\\endhead(.*?)\\bottomrule', gpart, re.S).group(1)
classes = {}
for m in re.finditer(r'\\token\{([^}]*)\}&(.*?)\\\\', gtab):
    name, rest = m.group(1), m.group(2).strip()
    mm = re.fullmatch(r'\\(\w+)(?:\{(\d+)\})?\s*', rest)
    macro = None
    if mm and mm.group(1) in cmacros:
        macro = mm.group(1)
        rest = cmacros[macro].replace('#1', mm.group(2) or '')
    cells = [cell(c) for c in rest.split('&')]
    assert len(cells) == 7, (name, cells)
    key = tuple(cells)
    classes.setdefault(key, dict(macros=set(), names=[]))
    if macro: classes[key]['macros'].add(macro)
    classes[key]['names'].append(name)
costed = {n for c in classes.values() for n in c['names']}
known = {i['name'] for i in instrs}
assert costed == known, ('cost table and instruction tables differ', sorted(costed ^ known))
gasclass = {}
for k, (key, c) in enumerate(classes.items()):
    for n in c['names']: gasclass[n] = f'gascost.{k}'

def ts(s):
    assert '`' not in s and '${' not in s, s
    return 'String.raw`' + s + '`'

out = ["// Generated by scripts/gen-instructions.py from text/pvm.tex (Instruction Tables). Do not edit.",
       "import type { Def } from '../model/types'", "import { lines } from './layout'", "",
       "const src = { section: 'A.5 Instruction Tables', file: 'text/pvm.tex' }", ""]
out.append('export const instructionGroups = ' + json.dumps([f['group'] for f in formats]))
out.append("export const gasCostGroups = ['PVM gas cost tables']")
out.append('export const opcodes: number[] = ' + json.dumps([i['op'] for i in instrs]))
out.append('')
out.append('export const instructions: Def[] = [')
gsrc = "{ section: 'A.10 Gas Cost Tables', file: 'text/pvm.tex' }"
for k, (key, c) in enumerate(classes.items()):
    cyc, dec, *units = key
    out.append('  {')
    out.append(f"    id: 'gascost.{k}',")
    out.append("    kind: 'intermediate',")
    out.append(f"    sym: String.raw`\\text{{cost}}_{{{k}}}`,")
    out.append(f"    name: String.raw`\\mathit{{cost}}_{{{k}}}`,")
    out.append("    nameSource: 'ours',")
    out.append('    body: ' + ts(r'\tup{\R{fn.costCycles}, \R{fn.costDecode}, \R{fn.costUnits}} = \tup{%s, %s, \tup{%s}}' % (cyc, dec, ', '.join(units))) + ',')
    links = ', '.join(r'$\R{instr.%s}$' % n.replace('\\_', '_') for n in c['names'])
    out.append('    summary: ' + json.dumps(f"The gas-model costs of {links}: cycles to finish, decode slots, and execution units (ALU, load, store, multiply, divide) to start.") + ',')
    if c['macros']:
        out.append('    remarks: ' + json.dumps(['Name ours: the paper names this row by the table macro' + ('s ' if len(c['macros']) > 1 else ' ') + ', '.join('\\texttt{' + m + '}' for m in sorted(c['macros'])) + '.']) + ',')
    out.append("    group: 'PVM gas cost tables',")
    out.append(f'    source: {gsrc},')
    out.append('  },')

for f in formats:
    out.append('  {')
    out.append(f"    id: '{f['id']}',")
    out.append("    kind: 'intermediate',")
    out.append(f"    sym: String.raw`\\text{{args}}_{{{f['id'].split('.')[1]}}}`,")
    out.append(f"    name: String.raw`\\mathit{{args}}_{{{f['id'].split('.')[1]}}}`,")
    out.append("    nameSource: 'ours',")
    if f['lines']:
        out.append('    body: lines(' + ', '.join(ts(l) for l in f['lines']) + '),')
        out.append('    paper: ' + ts(f['paper']) + ',')
    else:
        out.append('    body: String.raw`\\text{no arguments}`,')
    what = re.sub(r'^Instructions? with Arguments of ', '', f['title']).replace('&', 'and')
    what = what[0].lower() + what[1:]
    summ = "These instructions take no arguments." if 'without' in f['title'] else f"How the arguments of instructions with {what.lower()} are decoded from the octets after the opcode: register indices $r$, immediates $\\nu$ and their lengths $l$."
    out.append('    summary: ' + json.dumps(summ) + ',')
    out.append('    notes: ["Registers are written $\\\\varphi_A \\\\equiv \\\\varphi_{r_A}$; a register index above 12 is read as 12."],')
    out.append(f"    group: {json.dumps(f['group'])},")
    out.append('    source: src,')
    out.append('  },')
for i in instrs:
    nm = i['name']
    out.append('  {')
    out.append(f"    id: 'instr.{nm.replace(chr(92) + '_', '_')}',")
    out.append("    kind: 'function',")
    out.append(f"    sym: String.raw`\\token{{{nm}}}`,")
    out.append(f"    name: String.raw`\\mathtt{{{nm}}}`,")
    out.append("    nameSource: 'macro',")
    out.append("    macro: 'token',")
    out.append('    body: lines(' + ', '.join(ts(l) for l in i['lines']) + '),')
    out.append('    paper: ' + ts(i['paper']) + ',')
    out.append('    summary: ' + json.dumps(f"Opcode {i['op']}. Its arguments are decoded by $\\R{{{i['fmt']}}}$; what it changes is shown below, all else as by default (next instruction, registers and RAM unchanged).") + ',')
    regs = lambda l: r'\set{' + ', '.join('r_' + x for x in l) + '}' if l else r'\emptyset'
    gnote = f"Gas model: its costs are $\\R{{{gasclass[i['name']]}}}$; it reads registers $\\R{{fn.srcRegs}} = {regs(i['src'])}$ and writes $\\R{{fn.dstRegs}} = {regs(i['dst'])}$."
    i['notes'] = i['notes'] + [gnote]
    if i['notes']: out.append('    notes: ' + json.dumps(i['notes']) + ',')
    if i['remarks']: out.append('    remarks: ' + json.dumps(i['remarks']) + ',')
    out.append(f"    group: {json.dumps([f for f in formats if f['id'] == i['fmt']][0]['group'])},")
    out.append('    source: src,')
    out.append('  },')
out.append(']')
open('src/data/instructions.gen.ts', 'w').write('\n'.join(out) + '\n')
print(len(formats), 'formats,', len(instrs), 'instructions')
