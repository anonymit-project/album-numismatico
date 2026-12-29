import json,re,collections,unicodedata
def norm(s): return unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower().replace('_',' ')
# country: issuer, currency, {unit regex: denominator}
C={'Afghanistan':('Afganistán','AFN',{r'afghanis?':1,r'puls?':100}),
'Armenia':('Armenia','AMD',{r'drams?':1,r'lumas?':100}),
'Brazil':('Brasil','BRL',{r'rea(l|is)':1,r'centavos? de real':100}),
'India':('India','INR',{r'rupees?':1,r'paisa':100,r'paise':100}),
'Malaysia':('Malasia','MYR',{r'ringgit':1,r'sen':100}),
'Mongolia':('Mongolia','MNT',{r'togrog':1,r'tugrik':1,r'mongo':100}),
'the_Philippines':('Filipinas','PHP',{r'pisos?':1,r'piso':1,r'sentimos?':100,r'sent':100,r'sentimo':100}),
'Denmark':('Dinamarca','DKK',{r'kroner?':1,r'kr':1,r'ore':100}),
'Colombia':('Colombia','COP',{r'pesos?':1,r'cop':1}),
'Finland':('Finlandia','FIM',{r'markka[a]?':1,r'penni[a]?':100}),
'the_United_Kingdom':('Reino Unido','GBP',{r'pounds?':1,r'pence':100,r'penny':100}),
'Japan':('Japón','JPY',{r'yen':1}),
}
FRONT=r'(obv|front|anverso|avers\b|\(o\)| o\.(png|jpg))'
BACK=[('Obverse','Reverse'),('obverse','reverse'),('obv','rev'),('Front','Back'),('front','back'),('Anverso','Reverso'),('anverso','reverso'),('_O.','_R.')]
BAD=r'(commemorat|reverse|\brev\b|revers|back|postcard|error|specimen|medal|token|proof|pattern|anniversary|front and)'
out=[]
for name,(iss,cur,units) in C.items():
    f=json.load(open(f'/mnt/project-files/commons-candidates/{name}.json'))['files']
    seen=set()
    for k,cat in sorted(f.items()):
        s=norm(k)
        if re.search('[¼½¾⅛]|british',k,re.I): continue
        if not re.search(FRONT,s) or re.search(BAD,s) or not re.search(r'\.(jpe?g|png)$',s): continue
        hit=None
        for u,den in units.items():
            m=re.search(r'(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d+)\s?(?:new |indian |afghan |colombian[oa]s? |phil(?:ippine)? ?|danish )?(%s)\b'%u,s) or re.search(r'phil(\d+)(%s)'%u,s)
            if m: hit=(int(m.group(1).replace(',','')),den,m.group(2)); break
        if not hit: continue
        y=re.search(r'(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)',s.replace(f'{hit[0]} {hit[2]}',''))
        y=y.group(1) if y else ''
        t='banknote' if re.search(r'bank ?note|paper|note',(cat+' '+s).lower()) else 'coin'
        key=(iss,t,hit[0],hit[1],y)
        if key in seen: continue
        seen.add(key)
        back=next((k.replace(a,b) for a,b in BACK if a in k and k.replace(a,b) in f),None)
        out.append(dict(i=iss,c=cur,t=t,n=hit[0],d=hit[1],y=y,f=k,b=back,cat=cat))
json.dump(out,open('cand.json','w'),ensure_ascii=False)
print(len(out))
for x in sorted(collections.Counter(o['i'] for o in out).items()): print(x)
for o in out: print(o['i'][:4],o['t'][0],f"{o['n']}/{o['d']}",o['y'],o['f'][:60],'+R' if o['b'] else '')
