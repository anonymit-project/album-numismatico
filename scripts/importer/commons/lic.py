import json,re,html,time,urllib.request,urllib.parse,os
P=json.load(open('picks.json')); L=json.load(open('lic.json')) if os.path.exists('lic.json') else {}
names=[f for p in P for f in (p['f'],p['b']) if f]
for i,n in enumerate(names):
    if n in L: continue
    h=''
    for t in range(4):
        try:
            h=urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(n.replace(' ','_')),headers={'User-Agent':'album-catalogue-research/1.0 (private project)'}),timeout=40).read().decode(); break
        except Exception as e: time.sleep(12)
    time.sleep(2.5)
    h=h.replace("&#95;","_")
    m=re.search(r'class="licensetpl_short"[^>]*>(.*?)</span>',h,re.S)
    a=re.search(r'id="fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>',h,re.S)
    clean=lambda x: re.sub(r'\s+',' ',html.unescape(re.sub(r'<style.*?</style>|<[^>]+>','',x,flags=re.S))).strip()
    au=clean(a.group(1))[:80] if a else ''
    L[n]=[clean(m.group(1)) if m else '', '' if au.startswith('.mw') else au]
    if i%20==0: json.dump(L,open('lic.json','w')); print(i,len(names),flush=True)
json.dump(L,open('lic.json','w')); print('fin',sum(1 for v in L.values() if v[0]),len(L))
