# uso: load.py picks.json salida.json  (licencias de Commons y filas para review.add_pieces)
import json,sys,re,html,time,urllib.request,urllib.parse
P=json.load(open(sys.argv[1])); UA={'User-Agent':'album-catalogue-research/1.0 (private project)'}
def lic(n):
    for t in range(3):
        try: h=urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(n.replace(' ','_')),headers=UA),timeout=40).read().decode(); break
        except Exception as e:
            if '404' in str(e): return None
            time.sleep(12)
    else: return None
    time.sleep(2); h=h.replace('&#95;','_')
    m=re.search(r'class="licensetpl_short"[^>]*>(.*?)</span>',h,re.S); a=re.search(r'id="fileinfotpl_aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>',h,re.S)
    c=lambda x: re.sub(r'\s+',' ',html.unescape(re.sub(r'<style.*?</style>|<[^>]+>','',x,flags=re.S))).strip()
    au=c(a.group(1))[:60] if a else ''
    if au.startswith('.mw') or au.startswith('Unknown') or not au: au='Autor no indicado en la ficha'
    return [n.replace(' ','_'),c(m.group(1)),au] if m else None
out=[]
for i,t,num,den,label,title,f,b,*src in P:
    a=lic(f) if f else None
    if f and not a: print('SIN LICENCIA',f); continue
    out.append([i[0],i[1],t,num,den,label,title+' (sin confirmar)',a,lic(b) if b else None,src[0] if src else None])
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':')); print(len(out))
