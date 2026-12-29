import json,sys
P=json.load(open('picks.json')); L=json.load(open('lic.json'))
out=[]
for p in P:
    f=p['f'].replace(' ','_'); 
    if not L.get(p['f'],[''])[0]: continue
    b=p['b'] if p['b'] and L.get(p['b'],[''])[0] else None
    pic=lambda n: n and [n.replace(' ','_'),L[n][0],L[n][1][:60]]
    out.append([p['i'],p['t'],p['n'],p['d'],p['label'],p['title'],pic(p['f']),pic(b)])
json.dump(out,open('rows.json','w'),ensure_ascii=False,separators=(',',':'))
open('picks.sql','w').write(open('picks.tpl.sql').read().replace('__ROWS__',open('rows.json').read()))
print(len(out), len(open('rows.json').read()))
