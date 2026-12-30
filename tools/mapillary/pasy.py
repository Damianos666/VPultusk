import json,math,collections
R='../../miasto/data/';D=json.load(open(R+'city.json'));U=json.load(open(R+'ulica.json'));K=111320*math.cos(math.radians(52.705))
rd=[(r,[(r['p'][i]/10,r['p'][i+1]/10) for i in range(0,len(r['p']),2)]) for r in D['roads'] if r['s']=='a' and r['w']>=4]
gl=[(r,q) for r,q in rd if r['w']>=7 and not (r.get('n') or '').startswith('Rondo')]
ro=[(r,q) for r,q in rd if (r.get('n') or '').startswith('Rondo')]
print(collections.Counter(r.get('n') for r,_ in gl))
def rzut(x,y,L):
    b=(1e9,)
    for r,q in L:
        for a,c in zip(q,q[1:]):
            dx,dy=c[0]-a[0],c[1]-a[1];l=math.hypot(dx,dy) or 1;t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/l/l));px,py=a[0]+dx*t,a[1]+dy*t;d=math.hypot(px-x,py-y)
            if d<b[0]:b=(d,px,py,dx/l,dy/l,r['w'])
    return b
pl=U['jez']+U['plac']
def wring(x,y,g):
    s=False
    n=len(g)//2
    for i in range(n):
        x1,y1,x2,y2=g[2*i],g[2*i+1],g[2*i-2],g[2*i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:s=not s
    return s
bruk=lambda x,y:any(wring(x,y,q[0]) and not any(wring(x,y,h) for h in q[1:]) for q in pl)
Z=[]
for q in json.load(open('cechy.json')):
    if q['object_value']!='marking--discrete--crosswalk-zebra':continue
    c=q['geometry']['coordinates'];x,y=(c[0]-21.0915)*K,(c[1]-52.705)*111320;d,px,py,ux,uy,w=rzut(x,y,rd)
    if d>9 or bruk(px,py) or any(math.hypot(px-z[0],py-z[1])<9 for z in Z):continue
    Z.append((px,py,ux,uy,w))
# wezly: skrzyzowania z innymi jezdniami
kon=collections.Counter();[kon.update(set((round(a),round(b)) for a,b in q)) for _,q in rd]
P=[]
for r,q in gl:
    L=[0]
    for a,c in zip(q,q[1:]):L.append(L[-1]+math.hypot(c[0]-a[0],c[1]-a[1]))
    def at(s):
        for i in range(len(q)-1):
            if s<=L[i+1] or i==len(q)-2:
                t=(s-L[i])/((L[i+1]-L[i]) or 1);return q[i][0]+(q[i+1][0]-q[i][0])*t,q[i][1]+(q[i+1][1]-q[i][1])*t
    s=1.
    while s+3<L[-1]:
        a,c=at(s),at(s+2);m=at(s+1)
        dz=min([math.hypot(m[0]-z[0],m[1]-z[1]) for z in Z] or [99]);sk=min([math.hypot(m[0]-k[0],m[1]-k[1]) for k,n in kon.items() if n>2] or [99])
        if rzut(*m,ro)[0]<9 or bruk(*m) or dz<3.8 or sk<6:s+=1;continue
        if dz<20:
            P.append([round(v,1) for v in(*a,*c)]+[1]);s+=2
        else:P.append([round(v,1) for v in(*a,*c)]+[0]);s+=6
U['pas']=[v for p in P for v in p];U['zeb']=[[round(z[0],1),round(z[1],1),round(math.atan2(z[3],z[2]),2),z[4]] for z in Z]
json.dump(U,open(R+'ulica.json','w'),separators=(',',':'),ensure_ascii=False);print(len(P),'linii',len(Z),'przejsc')
