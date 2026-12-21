import re,glob,sys
def bal(s,i):
    d=0
    for j in range(i,len(s)):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if d==0:return j
    return len(s)
def split(s):
    out=[];d=0;cur=''
    for c in s:
        if c in '{([':d+=1
        if c in '})]':d-=1
        if c==',' and d==0: out.append(cur);cur=''
        else: cur+=c
    out.append(cur);return [x.strip() for x in out if x.strip()]
recs=[];pats=[]
for f in sorted(glob.glob('*.tex')):
    s=open(f).read()
    for m in re.finditer(r'\\(tuple|tup)\{',s):
        i=m.end()-1;j=bal(s,i);body=s[i+1:j]
        line=s.count('\n',0,m.start())+1
        isa=re.findall(r'\\isa\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}',body)
        pre=s[max(0,m.start()-60):m.start()].replace('\n',' ')
        if len(isa)>=2 and m.group(1)=='tuple':
            recs.append((f,line,re.sub(r'\s+',' ',pre[-40:]),isa))
        else:
            comps=split(re.sub(r'\\\\|&|\\[,;!]|\\begin\{[a-z]*\}|\\end\{[a-z]*\}',' ',body))
            pats.append((f,line,m.group(1),len(comps),re.sub(r'\s+',' ',body)[:150]))
print("RECORDS",len(recs))
for r in recs: print(f"{r[0]}:{r[1]} [{len(r[3])}] ...{r[2]} :: {', '.join(r[3])}")
print("PATTERNS",len(pats))
for p in pats: print(f"{p[0]}:{p[1]} {p[2]}/{p[3]} {p[4]}")
