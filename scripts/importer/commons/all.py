import re,urllib.request,urllib.parse,time,json,os
UA={'User-Agent':'album-catalogue-research/1.0 (private project)'}
def get(u):
    for t in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode()
        except Exception as e:
            if '404' in str(e): return ''
            time.sleep(12)
    return None
def cat(c,depth,seen,out,fail):
    if c in seen or len(seen)>60: return
    seen.add(c); h=get('https://commons.wikimedia.org/wiki/Category:'+urllib.parse.quote(c.replace(' ','_'))); time.sleep(2.5)
    if h is None: fail.append(c); return
    for f in re.findall(r'href="/wiki/File:([^"]+)"',h): out.setdefault(urllib.parse.unquote(f),c)
    if depth:
        for m in re.findall(r'class="CategoryTreeItem".*?href="/wiki/Category:([^"]+)"',h,re.S): cat(urllib.parse.unquote(m),depth-1,seen,out,fail)
C=['Japan','the United Kingdom','Brazil','Iran','Mongolia','Denmark','Afghanistan','the Philippines','Finland','Armenia','the Democratic Republic of the Congo','India','Malaysia','Colombia','the United States']
for n in C:
    p=f'/mnt/project-files/commons-candidates/{n.replace(" ","_")}.json'
    if os.path.exists(p): continue
    out={};fail=[];seen=set()
    for k in ('Coins of ','Banknotes of '):
        s=set(); cat(k+n,1,s,out,fail); seen|=s
    json.dump({'files':out,'failed':fail},open(p,'w'),ensure_ascii=False)
    print(n,len(out),len(seen),len(fail),flush=True)
