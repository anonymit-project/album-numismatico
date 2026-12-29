import re,urllib.request,urllib.parse,time,sys,html,json,os
UA={'User-Agent':'album-catalogue-research/1.0 (private project)'}
def get(u):
    for t in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode()
        except Exception as e:
            if '404' in str(e): return ''
            time.sleep(12)
    return ''
def cat(c,depth,seen,out):
    if c in seen: return
    seen.add(c); h=get('https://commons.wikimedia.org/wiki/Category:'+urllib.parse.quote(c)); time.sleep(2.5)
    for f in re.findall(r'href="/wiki/File:([^"]+)"',h): out.setdefault(urllib.parse.unquote(f),c)
    if depth:
        for m in re.findall(r'class="CategoryTreeItem".*?href="/wiki/Category:([^"]+)"',h,re.S): cat(urllib.parse.unquote(m),depth-1,seen,out)
out={}; seen=set()
for c in sys.argv[2:]: cat(c,1,seen,out)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False)
print(len(out),'files',len(seen),'cats')
for c in sorted(set(out.values())): 
    f=[k for k,v in out.items() if v==c]; print('##',c,len(f),' | '.join(x[:50] for x in f[:14]))
