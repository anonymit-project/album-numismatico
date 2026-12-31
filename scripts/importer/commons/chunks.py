import json,hashlib,collections
R=json.load(open('rows.json'))
c=collections.Counter()
for r in R:
    for x in (r[6],r[7]):
        if x: c[x[1]]+=1; c[x[2]]+=1
common=[s for s,n in c.most_common() if n>2 and len(s)>6]
codes={s:'^%d^'%i for i,s in enumerate(common)}
tpl=open('picks.tpl.sql').read()
tpl='\n'.join(l.strip() for l in tpl.split('\n') if not l.strip().startswith('--'))
full=json.dumps([r for r in R if r[0]=='Marruecos'],ensure_ascii=False,separators=(',',':'))
assert '^' not in full
z=full
used=[s for s in common if json.dumps(s,ensure_ascii=False) in z]
for s in used: z=z.replace(json.dumps(s,ensure_ascii=False),'"'+codes[s]+'"')
dec='$j$'+z+'$j$'
for s in used: dec="replace("+dec+",'"+codes[s]+"','"+s.replace("'","''")+"')"
md=hashlib.md5(full.encode()).hexdigest()
q=tpl.replace("fresh boolean;","fresh boolean; raw text;").replace("begin\nselect id into src",f"begin\nraw := {dec};\nif md5(raw)<>'{md}' then raise exception 'copia distinta'; end if;\nselect id into src",1).replace("jsonb_array_elements($j$__ROWS__$j$::jsonb)","jsonb_array_elements(raw::jsonb)")
open('chunk2.sql','w').write(q); print(len(q))
