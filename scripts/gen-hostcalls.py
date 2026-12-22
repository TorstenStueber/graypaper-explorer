#!/usr/bin/env python3
"""Generate src/data/hostcalls.gen.ts from the host-function tables.

    npx tsx scripts/dump-macro-ids.ts        # macro -> id links, from the encoded definitions
    python3 scripts/gen-hostcalls.py [path to graypaper checkout]   (default ../graypaper)

Reads text/pvm_invocations.tex (B.6 Host Functions) and the host-function gas
costs of text/definitions.tex. Each host function becomes a definition: the
paper's mutation verbatim as `paper`, and a body with the file's local macros
expanded, its rows broken like source code, and paper macros linked to the
definitions they name. Corrections are listed below with their triage ids.
"""
import re, sys, json

root = sys.argv[1] if len(sys.argv) > 1 else '../graypaper'
tex = open(f'{root}/text/pvm_invocations.tex').read()
deftex = open(f'{root}/text/definitions.tex').read()
links = json.load(open('scripts/macro-ids.json'))
namelen = json.load(open('scripts/macro-namelen.json'))

def group(s, i, o='{', c='}'):
    assert s[i] == o, s[i:i+40]
    d = 0; j = i
    while j < len(s):
        ch = s[j]
        if ch == '\\': j += 2; continue
        if ch == o: d += 1
        elif ch == c:
            d -= 1
            if d == 0: return s[i+1:j], j+1
        j += 1
    raise ValueError('unbalanced')

def split_top(s, sep):
    """Split at top-level separators (outside braces and \\begin..\\end)."""
    out, d, env, cur, j = [], 0, 0, '', 0
    while j < len(s):
        if s.startswith(r'\begin{', j): env += 1
        if s.startswith(r'\end{', j): env -= 1
        ch = s[j]
        if ch == '\\' and not s.startswith(sep, j):
            cur += s[j:j+2]; j += 2; continue
        if ch == '{': d += 1
        elif ch == '}': d -= 1
        if d == 0 and env == 0 and s.startswith(sep, j):
            out.append(cur); cur = ''; j += len(sep); continue
        cur += ch; j += 1
    out.append(cur)
    return out

# ── Local macros of the file, expanded before anything else.
local = {}
for m in re.finditer(r'\\newcommand\*?\{\\([^}]+)\}\{', tex):
    body, _ = group(tex, m.end() - 1)
    local[m.group(1)] = body

def expand_local(s):
    for k, v in local.items():
        s = re.sub(re.escape('\\' + k) + r'(?![A-Za-z¬])', lambda _: v, s)
    return s

# ── Gas constants (definitions.tex, "Host-function gas costs").
gpart = deftex[deftex.index(r'\subsubsection{Host-function gas costs}'):deftex.index(r'\subsubsection{Signing Contexts}')]
gasconst, ycost = [], {}
for m in re.finditer(r'\\item\[\$(.*?)\$\]\s*(.*)', gpart):
    head, desc = m.group(1), m.group(2).strip()
    ym = re.fullmatch(r'\\CgasYc\{(\d+)\} = (\d+), \\CgasYl\{\d+\} = (\d+)', head)
    if ym:
        ycost[int(ym.group(1))] = (ym.group(2), ym.group(3), desc); continue
    cm = re.fullmatch(r'\\(Cgas\w+) = (\d+)', head)
    assert cm, head
    gasconst.append((cm.group(1), cm.group(2), desc))
assert sorted(ycost) == list(range(16))

def gas_name(macro, desc):
    """GAS_READ_BASE, GAS_READ_KEY_PER_KB, …, from the paper's description."""
    if macro == 'Cgasunknown': return 'GAS_UNKNOWN_CALL'
    call = re.search(r'\\texttt\{([^}]*)\}', desc).group(1).replace('\\_', '_').upper()
    d = desc[desc.index(')') + 1:].strip()
    kind = 'FROM_MEMORY_' if 'from memory' in d or 'in-memory' in d else 'FROM_DATABASE_' if 'database' in d else ''
    for w in ('alloc', 'free', 'setmode'):
        if d.startswith(w): kind = w.upper() + '_'
    if 'invalid' in d: kind = 'INVALID_'
    if d.startswith('key gas') : kind = 'KEY_'
    if d.startswith('value gas'): kind = 'VALUE_'
    per = re.search(r'gas per (1024 octets|record|validator|page|additional page)', d)
    if 'otherwise: nothing' in d: return 'GAS_FETCH_NOTHING'
    return f'GAS_{call}_{kind}' + ({'1024 octets': 'PER_KB', 'additional page': 'PER_PAGE'}.get(per.group(1), 'PER_' + per.group(1).upper()) if per else 'BASE')

def gas_id(macro): return 'const.' + macro[1:]  # Cgas... -> const.gas...

fields = json.load(open('scripts/field-ids.json'))

def base_start(s, k):
    """Start of the operand that ends at s[:k]: x, x', x^*, (…), X\\subb{…}, \\F{…}{…}."""
    def back(j, o, c):
        d = 0
        while True:
            j -= 1
            if s[j] == c: d += 1
            elif s[j] == o:
                d -= 1
                if d == 0: return j
    j = k
    while True:
        while j and s[j-1] in "'* ": j -= 1
        if s[j-1] == '^': j -= 1; continue
        if s[j-1] == ')': return back(j, '(', ')')
        if s[j-1] == ']': j = back(j, '[', ']'); continue
        if s[j-1] == '}':
            while s[j-1] == '}': j = back(j, '{', '}')
            m = re.search(r'\\([A-Za-z¬]+)$', s[:j])
            if m:
                j = m.start()
                if m.group(1) == 'subb': continue
            return j
        m = re.search(r'(\\[A-Za-z¬]+|[A-Za-z])$', s[:j])
        assert m, s[max(0, j-60):k]
        return m.start()

def project(s):
    """X_\\sa¬balance becomes the link \\F{serviceAccount.balance}{X}."""
    while True:
        m = re.search(r'_(?:\\([a-z]+¬[a-z]+)(?![A-Za-z¬])|\{\\([a-z]+¬[a-z]+)\})', s)
        if not m: return s
        f = m.group(1) or m.group(2)
        assert f in fields, f
        b = base_start(s, m.start())
        x = s[b:m.start()].strip()
        if x[0] == '(' and x[-1] == ')': x = x[1:-1].strip()
        s = s[:b] + r'\F{%s}{%s}' % (fields[f], x) + s[m.end():]

def convert(s):
    s = expand_local(s)
    s = re.sub(r'%[^\n]*', '', s)
    s = project(s)
    # Calls written with symbols that are not macros of the whole paper.
    s = re.sub(r'\\Psi(?=\()', r'\\R{fn.Psi}', s)
    s = re.sub(r'\\Fskip(?![A-Za-z])', r'\\R{fn.skip}', s)
    s = re.sub(r'\\deblob(?![A-Za-z])', r'\\R{fn.deblob}', s)
    s = re.sub(r'\\text\{ ?according to eq\. \\ref\{eq:jamblobformat\}\}', r'\\text{ as decoded by }\\R{fn.programInit}', s)
    for w in ('c', 'l'):
        while True:
            k = s.find('\\CgasY' + w + '{')
            if k < 0: break
            a_, j = group(s, k + 7)
            s = s[:k] + r'\R{const.gasY%s}(%s)' % (w, a_) + s[j:]
    for name, fid in (('readable', 'fn.readable'), ('writable', 'fn.writable')):
        while True:
            k = s.find('\\' + name + '{')
            if k < 0: break
            a, j = group(s, k + len(name) + 1)
            s = s[:k] + r'\R{%s}_{%s}' % (fid, a) + s[j:]
    s = re.sub(r'\\mem(?![A-Za-z¬])', r'\\memory', s)  # alias (Q-INV-15)
    s = s.replace(r'\text{check}', r'\R{fn.PsiA.check}')
    for c, _, _ in gasconst:
        s = re.sub(re.escape('\\' + c) + r'(?![A-Za-z])', lambda _: r'\R{%s}' % gas_id(c), s)
    def link(m):
        pre, k = m.group(1), m.group(2)
        if k not in links: return m.group(0)
        return pre + (r'{\R{%s}}' if pre else r'\R{%s}') % links[k]
    s = re.sub(r'([_^]?)\\([A-Za-z¬]+)(?![A-Za-z¬])', link, s)
    s = re.sub(r'\\otherwhen(?![A-Za-z])', r'\\text{else if }', s)
    s = re.sub(r'\\when(?![A-Za-z])', r'\\text{if }', s)
    s = re.sub(r'\\otherwise(?![A-Za-z])', r'\\text{otherwise}', s)
    return re.sub(r'\s+', ' ', s).strip()

# ── Corrections: (function, old, new, remark id)
CORRECTIONS = [
    ('query', r'\tup{\continue, 3 + 2^{32}x, y + 2^{32}z} &\otherwhen \mathbf{a} = \sq{x, y, z}',
              r'\tup{\continue, 3 + 2^{32}x, y + 2^{32}w} &\otherwhen \mathbf{a} = \sq{x, y, w}', 'Q-HOST-2'),
]
# Corrections of a whole span: (function, start marker, end marker, replacement, remark id)
SPANS = [
    ('assign', r"\tup{\execst', \registers'_7, (\imX'_\im¬state)_\ps¬authqueue\subb{c}", r'\end{cases}', r'''\tup{\execst', \registers'_7, \imX'} &\equiv \begin{cases}
      \tup{\panic, \registers_7, \imX} &\when \mathbf{q} = \error \\
      \tup{\continue, \mathtt{CORE}, \imX} &\otherwhen c \ge \Ccorecount \\
      \tup{\continue, \mathtt{HUH}, \imX} &\otherwhen \imX_\im¬id \ne \mathbf{a}\subb{c} \\
      \tup{\continue, \mathtt{WHO}, \imX} &\otherwhen a \not\in \serviceid \\
      \tup{\continue, \mathtt{OK}, \imX^*} &\otherwise \\
      \multicolumn{2}{l}{\where \imX^* = \imX \exc (\imX^*_\im¬state)_\ps¬authqueue\subb{c} = \mathbf{q},\ ((\imX^*_\im¬state)_\ps¬privileges)_\pr¬assigners\subb{c} = a}
    \end{cases}''', 'Q-HOST-7'),
]
# Layout only: rows too wide to read are rebuilt with helper variables or
# more line breaks. Meaning is unchanged; new helper names are remarked.
def fetch_layout(body):
    st = r'\multicolumn{2}{l}{\where \mathbf{c} = \encode{'
    k = body.index(st)
    a0 = body.index(r'\begin{aligned}', k); a1 = body.index(r'\end{aligned}', a0)
    items = [i.strip() for i in split_top(body[a0 + len(r'\begin{aligned}'):a1].replace('&', '').replace('\\\\', ' '), ',') if i.strip()]
    j = body.index(r'\\', a1) + 2
    body = body[:k] + body[j:]
    # pack by the length of the constants' readable names, the wider mode
    def width(it): return 6 + sum(namelen.get(m, len(m)) for m in re.findall(r'\\([A-Za-z¬]+)', it) if m != 'encode')
    lines_, cur = [], []
    for it in items:
        if cur and sum(map(width, cur)) + width(it) > 36: lines_.append(cur); cur = []
        cur.append(it)
    lines_.append(cur)
    rows = [r'\using \mathbf{c} &= \fnencode\big(' + ', '.join(lines_[0]) + ',']
    for k, l in enumerate(lines_[1:]):
        rows.append(r'\quad & ' + ', '.join(l) + (',' if k + 2 < len(lines_) else r'\big)'))
    return '\n'.join(r + r' \\' for r in rows) + '\n' + body

def info_layout(body):
    k = body.index(r'\using \mathbf{v} &= \begin{cases}')
    a0 = body.index(r'\begin{aligned}', k); a1 = body.index(r'\end{aligned}', a0)
    inner = body[a0 + len(r'\begin{aligned}'):a1]
    inner = inner.replace(r'\phantom{\fnencode(}', '').replace('&', '').replace('\\\\', ' ')
    inner = re.sub(r'\s+', ' ', inner).strip()
    assert inner.startswith(r'\fnencode(') and inner.endswith(')'), inner[:40]
    items = [i.strip() for i in split_top(inner[len(r'\fnencode('):-1], ',') if i.strip()]
    rows = [r'\using \mathbf{v}^* &= \fnencode\big(' + items[0] + ', ' + items[1] + ',']
    for i in range(2, len(items)):
        rows.append(r'\quad & ' + items[i] + (',' if i + 1 < len(items) else r'\big)'))
    body = body[:a0] + r'\mathbf{v}^*' + body[a1 + len(r'\end{aligned}'):]
    return '\n'.join(r + r' \\' for r in rows) + '\n' + body

PAGES_OLD_1 = r"""\using \mathbf{u}' &= \mathbf{u} \exc \begin{cases}
      (\mathbf{u}'_\ram¬value)_{p\Cpvmpagesize\dots+c\Cpvmpagesize} = \begin{cases}"""
PAGES_NEW_1 = r"""\using \mathbf{u}' &= \mathbf{u} \text{ except:} \\
      \quad (\mathbf{u}'_\ram¬value)_{p\Cpvmpagesize\dots+c\Cpvmpagesize} &= \begin{cases}"""
PAGES_OLD_2 = r"""      \end{cases} \\
      (\mathbf{u}'_\ram¬access)\subrange{p}{c} = \begin{cases}"""
PAGES_NEW_2 = r"""      \end{cases} \\
      \quad (\mathbf{u}'_\ram¬access)\subrange{p}{c} &= \begin{cases}"""
PAGES_OLD_3 = r"""        \sq{\mathrm{W}, \mathrm{W}, \dots} &\when r \in \set{2, 4} \\
      \end{cases}
    \end{cases}\\"""
PAGES_NEW_3 = r"""        \sq{\mathrm{W}, \mathrm{W}, \dots} &\when r \in \set{2, 4} \\
      \end{cases} \\"""

FORGET_OLD = r"""\quad \left.
        \begin{aligned}
          \tup{h, z} &\not\in \keys{\mathbf{d}'\subb{d}_\sa¬requests}\ ,\\[2pt]
          h &\not\in \keys{\mathbf{d}'\subb{d}_\sa¬preimages}
        \end{aligned}
      \ \right\}"""
FORGET_NEW = r"""\quad \tup{h, z} \not\in \keys{\mathbf{d}'\subb{d}_\sa¬requests}, & \\ \qquad h \not\in \keys{\mathbf{d}'\subb{d}_\sa¬preimages}"""
def forget_layout(body):
    assert body.count(FORGET_OLD) == 1
    body = body.replace(FORGET_OLD, FORGET_NEW)
    r = r'\mathbf{d}\subb{d}_\sa¬requests\subb{\tup{h, z}}'
    k = body.index(r"\using \mathbf{d}' &=")
    head, tail = body[:k], body[k:]
    end = tail.index(r'\end{cases}')
    tail = tail[:end].replace(r + ' =', r'\mathbf{r} =') + tail[end:]
    return head + r'\using \mathbf{r} &= ' + r + r' \\' + '\n' + tail

TRANSFER_T = r"""\sq{\tup{
        \dx¬source,
        \dx¬dest,
        \is{\dx¬destsupervisor}{x \in \set{2, 3}},
        \dx¬amount,
        \is{\dx¬memo}{\memory\subrange{o}{\Cmemosize}},
        \is{\dx¬gas}{l}
      }}"""
def transfer_layout(body):
    assert body.count(TRANSFER_T) == 1
    body = body.replace(TRANSFER_T, r'\sq{\mathbf{t}^*}')
    k = body.index(r'\using \mathbf{t} \in')
    row = r'\using \mathbf{t}^* &= \tup{\dx¬source, \dx¬dest, \is{\dx¬destsupervisor}{x \in \set{2, 3}}, \dx¬amount, \is{\dx¬memo}{\memory\subrange{o}{\Cmemosize}}, \is{\dx¬gas}{l}} \\'
    return body[:k] + row + '\n' + body[k:]

ASSIGN_Q = r'\sq{\build{\memory\subrange{o + 32i}{32}}{i \orderedin \N_\Cauthqueuesize}}'
def assign_layout(body):
    assert body.count(ASSIGN_Q) == 1
    body = body.replace(ASSIGN_Q + ' &\\when', r'\mathbf{q}^* &\when')
    k = body.index(r'\using \mathbf{q} &=')
    return body[:k] + r'\using \mathbf{q}^* &= ' + ASSIGN_Q + r' \\' + '\n' + body[k:]

LAYOUT = {
    'fetch': [(None, fetch_layout)],
    'machine': [
        (r'\tup{\continue, n, \mathbf{m} \cup \set{\kv{n}{\tup{\pvm¬module¬map\subb{h}, \mathbf{u}, i, \bot, h}}} }', r'\tup{\continue, n, \mathbf{m}^+}'),
        (r"\tup{\execst', \registers'_7, \mathbf{m}'} &\equiv", r"\using \mathbf{m}^+ &= \mathbf{m} \cup \set{\kv{n}{\tup{\pvm¬module¬map\subb{h}, \mathbf{u}, i, \bot, h}}} \\ \tup{\execst', \registers'_7, \mathbf{m}'} &\equiv"),
    ],
    'pages': [(PAGES_OLD_1, PAGES_NEW_1), (PAGES_OLD_2, PAGES_NEW_2), (PAGES_OLD_3, PAGES_NEW_3)],
    'info': [(None, info_layout)],
    'forget': [(None, forget_layout)],
    'transfer': [(None, transfer_layout)],
    'assign': [(None, assign_layout)],
    'new': [
        (r'\text{check}(\Cminpublicindex + (\imX_\im¬nextfreeid - \Cminpublicindex + 42) \bmod (2^{32} - \Cminpublicindex - 2^8))', r'\text{check}(j)'),
        (r"\using \tup{i', i^*} &=", r"\using n &= 2^{32} - \Cminpublicindex - 2^8 \\ \using k &= \imX_\im¬nextfreeid - \Cminpublicindex + 42 \\ \using j &= \Cminpublicindex + (k \bmod n) \\ \using \tup{i', i^*} &="),
    ],
    'bless': [
        (r'\sq{\build{D_{32}(\decode[4]{\memory\subrange{a + 4c}{4}}, \mathbf{p}_\pr¬assigners\subb{c})}{c \orderedin \coreindex}} &\otherwhen', r'\mathbf{a}^* &\otherwhen'),
        (r'\using \pr¬assigners &= \begin{cases}', r'\using \mathbf{a}^* &= \sq{\build{D_{32}(\decode[4]{\memory\subrange{a + 4c}{4}}, \mathbf{p}_\pr¬assigners\subb{c})}{c \orderedin \coreindex}} \\ \using \pr¬assigners &= \begin{cases}'),
    ],
}
LAYOUT_NAMES = {'new': r'$n$, $k$ and $j$', 'forget': r'$\mathbf{r}$', 'transfer': r'$\mathbf{t}^*$', 'assign': r'$\mathbf{q}^*$', 'machine': r'$\mathbf{m}^+$', 'bless': r'$\mathbf{a}^*$', 'info': r'$\mathbf{v}^*$'}

REMARKS = {
    'Q-HOST-2': r'Corrected: [Q-HOST-2] The paper names the third timeslot $z$, which is already the preimage length; it is renamed $w$.',
    'Q-HOST-7': r'Corrected: [Q-HOST-7] The paper writes the queue and assigner of core $c$ on the left even when $c$ is not a core; here the state changes only in the OK case.',
}

# ── Host functions.
start = tex.index(r'\subsection{Host Functions}')
hpart = tex[start:]
sections = [(m.start(), m.group(1)) for m in re.finditer(r'\\subsubsection\{([^}]*)\}', hpart)]
def section_at(pos):
    t = None
    for p, title in sections:
        if p <= pos: t = title
    return t

fns = []
for m in re.finditer(r'\\makecell\*\[l\]\{\s*\$(\\Omega_(\\?\w+|\{[^}]*\}))\((.*?)\)\$\s*\\\\\s*\\texttt\{([^}]*)\} = (\d+)\}\s*&\s*\$\\begin\{aligned\}', hpart, re.S):
    sym, args, name, num = m.group(1), m.group(3), m.group(4).replace('\\_', '_'), int(m.group(5))
    end = hpart.index(r'\end{aligned}$', m.end())
    body = hpart[m.end():end]
    nested = body.count(r'\begin{aligned}')
    e = m.end()
    for _ in range(nested):  # aligned blocks nested inside: skip their ends
        end = hpart.index(r'\end{aligned}$', end + 1) if False else end
    paper = body.strip()
    remarks = []
    for (f, old, new, q) in CORRECTIONS:
        if f == name:
            assert old in body, (f, old)
            body = body.replace(old, new); remarks.append(REMARKS[q])
    for (f, st, en, new, q) in SPANS:
        if f == name:
            k = body.index(st); j = body.index(en, k) + len(en)
            body = body[:k] + new + body[j:]; remarks.append(REMARKS[q])
    for (old, new) in LAYOUT.get(name, []):
        if old is None: body = new(body)
        else:
            assert body.count(old) == 1, (name, old[:60])
            body = body.replace(old, new)
    if name in LAYOUT_NAMES:
        remarks.append('Name ours: ' + LAYOUT_NAMES[name] + ', to break a long line.')
    fns.append(dict(sym=sym, args=args, name=name, num=num, body=body, paper=paper, remarks=remarks,
                    section=section_at(m.start())))

assert len(fns) == 30, len(fns)

def body_lines(body):
    body = re.sub(r'%[^\n]*', '', body)
    # Union and difference of dictionaries, which have names of their own.
    body = body.replace(r'\cup \set{\kv{', r'\R{fn.dictUnion} \set{\kv{')
    body = re.sub(r'(\\mathbf\{m\}|\\pvm¬module¬map) \\setminus', lambda m: m[1] + r' \R{fn.dictRemove}', body)
    out = []
    for row in split_top(body, r'\\'):
        row = row.strip()
        if not row: continue
        parts = split_top(row, '&')
        lhs = parts[0].strip()
        rhs = '&'.join(parts[1:]).strip()
        rel = ''
        for r in (r'\equiv', '='):
            if rhs.startswith(r): rel, rhs = r, rhs[len(r):].strip(); break
        cm = re.fullmatch(r'\\begin\{cases\}(.*)\\end\{cases\}', rhs, re.S)
        if cm and cm.group(1).count(r'\begin{cases}') == 0 or (cm and split_top(cm.group(1), r'\\')):
            rows, wheres = [], []
            for cr in split_top(cm.group(1), r'\\'):
                cr = cr.strip()
                if not cr: continue
                mc = re.match(r'\\multicolumn\{2\}\{l\}\{', cr)
                if mc:
                    w, _ = group(cr, mc.end() - 1)
                    wheres.append(convert(w)); continue
                vp = split_top(cr, '&')
                rows.append((convert(vp[0]), convert('&'.join(vp[1:]))))
            out.append(convert(f'{lhs} {rel}'))
            crow = []
            for v, c in rows:
                parts = split_cond(c)
                crow.append(f'{v} & {parts[0]}')
                crow += [f' & \\quad {p}' for p in parts[1:]]
            out.append(r'\quad \begin{cases}' + r' \\ '.join(crow) + r'\end{cases}')
            for w in wheres:
                ws = split_top(w, ',\\ ')
                out.append(r'\quad ' + ws[0].strip() + (',' if len(ws) > 1 else ''))
                out += [r'\qquad ' + p.strip() + (',' if k < len(ws) - 2 else '') for k, p in enumerate(ws[1:])]
        else:
            out.append(convert(f'{lhs} {rel} {rhs}'))
    return out

def split_cond(c):
    """Break a long condition before its top-level disjunctions or conjunctions."""
    if ',\\ ' in c and len(split_top(c, r',\ ')) > 1:
        parts = split_top(c, r',\ ')
        return [p.strip() + ',' for p in parts[:-1]] + [parts[-1].strip()]
    if len(c) < 70: return [c]
    for op in (r'\vee', r'\wedge'):
        parts = split_top(c, op)
        if len(parts) > 1:
            return [parts[0].strip()] + [op + ' ' + p.strip() for p in parts[1:]]
    return [c]

def ts(s):
    assert '`' not in s and '${' not in s, s
    return 'String.raw`' + s + '`'

ACCOUNTS = r'\dictionary{\R{set.serviceId}}{\R{serviceAccount}}'
LOOKUP = [r'\R{set.serviceId}', ACCOUNTS, r'\R{set.T}']
EXTRA = {
    'grow_heap': [r'\R{set.B}'],
    'fetch': [r'\optional{\R{workPackage}}', r'\optional{\R{set.H}}', r'\optional{\R{set.B}}', r'\optional{\R{set.N}}', r'\optional{\sequence{\sequence{\R{set.segment}}}}', r'\optional{\sequence{\sequence{\R{set.B}}}}', r'\optional{\sequence{\R{operand} \cup \R{transfer}}}'],
    'historical_lookup': LOOKUP, 'compile': LOOKUP, 'export': [r'\R{set.N}'],
    'new': [r'\R{set.T}'], 'eject': [r'\R{set.T}'], 'solicit': [r'\R{set.T}'], 'forget': [r'\R{set.T}'],
}
def last_args(args, n):
    parts, depth = [''], 0
    for c in args:
        depth += (c in '{(') - (c in '})')
        if c == ',' and depth == 0: parts.append('')
        else: parts[-1] += c
    return [p.strip() for p in parts[-n:]] if n else []
def host_type(name, section, args_tex):
    ctx = 'X' if name in ('gas', 'grow_heap', 'fetch') else r'\tuple{\dictionary{\R{set.N}}{\R{pvmInstance}}, \dictionary{\R{set.N}}{\R{set.B}}, \sequence{\R{set.segment}}}' if section == 'Refine Functions' else r'\tuple{\R{implications}, \R{implications}}'
    machine = r'\R{set.gas}, \sequence[13]{\R{set.reg}}, \R{ram}, ' + ctx
    args = r'\tuple{' + ', '.join([machine] + [r'\isa{%s}{%s}' % x for x in zip(last_args(args_tex, len(EXTRA.get(name, []))), EXTRA.get(name, []))]) + '}'
    return 'lines(' + ts(args) + ', ' + ts(r'\to \tuple{\set{\blacktriangleright, \panic, \oog}, ' + machine + '}') + ')'

G = {'General Functions': 'Host calls: general', 'Refine Functions': 'Host calls: refine', 'Accumulate Functions': 'Host calls: accumulate'}
src = "{ section: 'B.5 Host Functions', file: 'text/pvm_invocations.tex' }"
dsrc = "{ section: 'Index of Notation: host-function gas costs', file: 'text/definitions.tex' }"

out = ["// Generated by scripts/gen-hostcalls.py from text/pvm_invocations.tex and text/definitions.tex. Do not edit.",
       "import type { Def } from '../model/types'", "import { lines } from './layout'", ""]
out.append('export const hostCalls: Def[] = [')
gas_seen = set()
for c, v, desc in gasconst:
    out.append('  {')
    out.append(f"    id: '{gas_id(c)}',")
    out.append("    kind: 'constant',")
    out.append(f"    sym: String.raw`\\{c}`,")
    nm = gas_name(c, desc); assert nm not in gas_seen, nm; gas_seen.add(nm)
    out.append(f"    name: String.raw`\\mathrm{{{nm.replace('_', chr(92) + '_')}}}`,")
    out.append("    nameSource: 'ours',")
    out.append(f"    macro: '{c}',")
    out.append("    type: String.raw`\\R{set.gas}`,")
    out.append(f"    body: String.raw`\\R{{{gas_id(c)}}} \\equiv {v}`,")
    out.append(f"    paper: String.raw`\\{c} = {v}`,")
    out.append('    summary: ' + json.dumps(re.sub(r'\$\\Omega_[^$]*\$ \(\\texttt\{([^}]*)\}\)', lambda m: r'$\R{host.%s}$:' % m[1].replace('\\_', '_'), desc)) + ',')
    out.append("    group: 'Host-call gas costs',")
    out.append(f'    source: {dsrc},')
    out.append('  },')
for which, col in (('c', 0), ('l', 1)):
    rows = [f"{i} \\mapsto {ycost[i][col]}" for i in range(16)]
    out.append('  {')
    out.append(f"    id: 'const.gasY{which}',")
    out.append("    kind: 'function',")
    out.append(f"    sym: String.raw`\\mathsf{{M}}_{{Y,{which}}}`,")
    suffix = 'BASE' if which == 'c' else 'PER' + chr(92) + '_KB'
    out.append(f"    name: String.raw`\\mathrm{{GAS\\_FETCH\\_{suffix}}}`,")
    out.append("    nameSource: 'ours',")
    out.append("    type: String.raw`\\R{set.N}_{16} \\to \\R{set.gas}`,")
    out.append('    body: lines(' + ', '.join(ts(r) for r in [r'\R{const.gasY%s} \equiv \{' % which] + [r'\quad ' + ', '.join(rows[i:i+4]) + (',' if i < 12 else r' \}') for i in range(0, 16, 4)]) + '),')
    out.append('    paper: ' + ts(', '.join(r'\CgasY%s{%d} = %s' % (which, i, ycost[i][col]) for i in range(16))) + ',')
    kinds = '; '.join(f"{i}: {ycost[i][2].split(': ', 1)[1].rstrip('.')}" for i in range(16))
    out.append('    summary: ' + json.dumps(f"The {'base cost' if which == 'c' else 'cost per 1024 octets'} of $\\R{{host.fetch}}$, by what is fetched ({kinds}).") + ',')
    out.append("    remarks: ['Type stated by us: the paper writes sixteen constants $\\\\mathsf{M}_{Y,i," + which + "}$; they are one table here.'],")
    out.append("    group: 'Host-call gas costs',")
    out.append(f'    source: {dsrc},')
    out.append('  },')
for f in fns:
    out.append('  {')
    out.append(f"    id: 'host.{f['name']}',")
    out.append("    kind: 'function',")
    out.append(f"    sym: String.raw`{f['sym']}`,")
    out.append(f"    name: String.raw`\\mathtt{{{f['name'].replace('_', chr(92) + '_')}}}`,")
    out.append("    nameSource: 'paper',")
    out.append('    type: ' + host_type(f['name'], f['section'], convert(f['args'])) + ',')
    out.append('    body: lines(' + ', '.join(ts(l) for l in body_lines(f['body'])) + '),')
    out.append('    paper: ' + ts(r'\begin{aligned}' + re.sub(r'%[^\n]*', '', f['paper']) + r'\end{aligned}') + ',')
    call = r'\R{host.%s}(%s)' % (f['name'], convert(f['args']))
    tt = f['name'].replace('_', chr(92) + '_')
    out.append('    summary: ' + json.dumps(f"Host call {f['num']}, $\\mathtt{{{tt}}}$, called as ${call}$. The body lists what it changes; all else is unchanged, and $g$ is its gas cost (see $\\R{{fn.hostCallRules}}$).") + ',')
    if f['remarks']: out.append('    remarks: ' + json.dumps(f['remarks']) + ',')
    out.append(f"    group: {json.dumps(G[f['section']])},")
    out.append(f'    source: {src},')
    out.append('  },')
out.append(']')
out.append('export const hostCallNumbers: Record<string, number> = ' + json.dumps({f['name']: f['num'] for f in fns}))
open('src/data/hostcalls.gen.ts', 'w').write('\n'.join(out) + '\n')
print(len(gasconst), 'gas constants,', len(fns), 'host functions')
