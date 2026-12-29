import json,re
th=json.load(open('th.json')); ma=json.load(open('ma.json'))
P=[]  # issuer, type, num, den, label, title, front, back
def add(i,t,n,d,label,title,f,b=None,attach=False):
    P.append(dict(i=i,t=t,n=n,d=d,label=label,title=title+' (sin confirmar)',f=f,b=b,attach=attach))
for k in th:
    m=re.match(r'^(\d+)bahtseries([\d.]+)\.png$',k)
    if m and float(m.group(2))<=11:
        v,s=int(m.group(1)),m.group(2); b=f'{v}bahtseries{s}back.png'
        lab=f"{v} baht" if v==1 else f"{v} bahts"
        add('Tailandia','banknote',v,1,lab,f'Billete de {lab}, serie {s}',k,b if b in th else None)
UNIT={'Satang':(100,'satang','satang'),'Baht':(1,'baht','bahts'),'Solot':(128,'solot','solot'),'Att':(64,'att','att'),'Siao':(32,'siao','siao'),'Sik':(16,'sik','sik'),'Fuang':(8,'fuang','fuang'),'Feuang':(8,'fuang','fuang'),'Salung':(4,'salueng','salueng'),'Saleung':(4,'salueng','salueng'),'Tamlung':(1/4,'tamlueng','tamlueng')}
for k in th:
    m=re.match(r"^(1[89]\d\d)_([\d.]+)_([A-Za-z]+)_O'?\.png$",k)
    if not m or m.group(3) not in UNIT: continue
    y,v,u=m.groups(); den,one,many=UNIT[u]; x=float(v)
    if u=='Tamlung': n,d=int(x*4),1
    elif x!=int(x): n,d=int(x*2),den*2
    else: n,d=int(x),den
    lab=f"{v} {one if x==1 else many}"
    r=k.replace('_O','_R')
    add('Tailandia','coin',n,d,lab,f'{lab} de {y}',k,r if r in th else None)
for f,n,d,lab,b in [('25_satang_obverse.jpg',25,100,'25 satang','25_satang_reverse.jpg'),('50_satang_obverse.jpg',50,100,'50 satang','50_satang_reverse.jpg'),('1_baht_coin_obverse.jpg',1,1,'1 baht','1_baht_coin_reverse.jpg'),('10_baht_obverse.jpg',10,1,'10 bahts',None)]:
    add('Tailandia','coin',n,d,lab,f'{lab}, moneda actual',f,b,True)
for k in ma:
    m=re.match(r'^(\d+)(centimes|dirhams?)_-_?\s?(\d{4})\.png$',k)
    if not m: continue
    v,u,y=m.groups(); v=int(v); d=100 if u=='centimes' else 1
    lab=f"{v} santimat" if d==100 else (f"{v} dírham" if v==1 else f"{v} dírhams")
    r=k.replace('.png','_-_Revers.png')
    add('Marruecos','coin',v,d,lab,f'{lab} de {y}',k,r if r in ma else None,attach=(lab=='1 dírham' and y=='2002'))
add('Marruecos','coin',5,1,'5 dírhams','5 dírhams de 1965, Hassan II','5_Dirhams_-_Hassan_II_1st_portrait_1965.png')
add('Marruecos','coin',5,1,'5 dírhams','5 dírhams de 1980','5_MAD,_obverse_(1980).jpg','5_MAD,_reverse_(1980).jpg')
add('Marruecos','coin',5,100,'5 santimat','5 santimat','5_moroccan_santimat_-_obverse.jpg','5_moroccan_santimat_-_reverse.jpg')
add('Marruecos','coin',10,1,'10 dírhams','10 dírhams, emisión actual','10_MAD,_obverse.jpg','10_MAD,_reverse.jpg')
for f,v,b,s in [('Front_20_Dirham.jpg',20,'Back_20_Dirham.jpg','Mohammed VI'),('Front_50_Dirham.jpg',50,'Back_50_Dirham.jpg','Mohammed VI'),('Front_100_Dirham.jpg',100,'Back_100_Dirham.jpg','Mohammed VI'),('Front_200_Dirham.jpg',200,'Back_200_Dirham.jpg','Mohammed VI'),('200DhM.png',200,None,'Hassan II'),('25_dirham_2012_(averse).jpg',25,'25_dirham_2012_(reverse).jpg','conmemorativo de 2012'),('500_dirham_2022.jpg',500,None,'2022'),('Moroccan_dirham_10.jpg',10,None,'2023')]:
    add('Marruecos','banknote',v,1,f'{v} dírhams',f'Billete de {v} dírhams, {s}',f,b)
json.dump(P,open('picks.json','w'),ensure_ascii=False,indent=0)
import collections; print(len(P),collections.Counter((p['i'],p['t']) for p in P))
