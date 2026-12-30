# nawierzchnie 2026: jezdnie z kostki, kocie lby, krawezniki, latarnie/drzewa/auta przy kraweznikach -> ulica.json
from kraw import *
from shapely.geometry import LineString,Polygon,Point,MultiPolygon
from shapely.ops import unary_union,linemerge
from shapely import STRtree
P='../../miasto/data/ulica.json';U=json.load(open(P))
h01=lambda a,b:(math.sin(a*127.1+b*311.7)*43758.5453)%1
G=lambda r:np.array(r['p']).reshape(-1,2)/10
KW=Polygon(Q).buffer(0);bd=[Polygon(np.array(b['p']).reshape(-1,2)/10).buffer(0) for b in B if len(b['p'])>5];T_=STRtree(bd)
odl=lambda p:min((bd[j].distance(p) for j in T_.query(p.buffer(12))),default=99)
a9,u9,n9,L9=bok(9);a10,u10,n10,L10=bok(10);a2,u2,n2,L2=bok(2)
J=[];ramka=[]
def przes(p,d,w,naz):
    J.append(LineString(p+(n9 if naz==9 else 0)*d if naz==9 else p).buffer(w/2,cap_style=2,join_style=1))
main=[];KWs=KW.buffer(-2.5)
for r in D['roads']:
    if r['s']!='c' or r['w']<4:continue
    p=G(r);w=r['w']
    d9=(p-a9)@n9;t9=(p-a9)@u9;m9=(abs(d9-5.4)<.9)&(t9>-4)&(t9<L9+4);p=p-n9*1.3*m9[:,None]   # os zmierzona: krawedz placu +4,1 m
    if r.get('n')=='Rynek' and w==6:main.append(p)
    ry=r.get('n')=='Rynek' and w==6;g=LineString(p).buffer(w/2,cap_style=1 if ry else 2,join_style=1).union(LineString(p).buffer(w/2-.7))
    if w<5:g=g.intersection(KWs)
    J.append(g)
jez=unary_union(J).buffer(1.2).buffer(-1.2)   # zaokraglone narozniki
asf=unary_union([LineString(G(r)).buffer(r['w']/2,cap_style=2) for r in D['roads'] if r['s']=='a' and r['w']>=5]).buffer(1).buffer(-1)
# plac: obszar miedzy jezdniami obwodowymi
obw=unary_union([LineString(p).buffer(3,cap_style=3) for p in main])
wn=[]
for p in main:
    m=LineString(p)
    # pas chodnika: wszystko w kwadracie na zewnatrz jezdni obwodowej
pier=KW.buffer(14).difference(obw)
cz=list(pier.geoms) if pier.geom_type=='MultiPolygon' else [pier]
print('czesci',[ (round(c.area),[round(v) for v in c.centroid.coords[0]]) for c in cz])
import pickle;pickle.dump((jez,asf,obw,cz,main,KW),open('plac.pkl','wb'))
im=np.zeros((2160,1680,3),np.uint8);s=lambda c:np.array([((x+340)*4,(300-y)*4) for x,y in c],np.int32)
def fil(g,k):
    for q in (g.geoms if hasattr(g,'geoms') else [g]):
        if q.geom_type=='Polygon':cv2.fillPoly(im,[s(q.exterior.coords)]+[s(i.coords) for i in q.interiors],k)
for i,c in enumerate(cz):fil(c,[(60,60,200),(60,200,60),(200,60,60),(0,200,200),(200,0,200),(200,200,0)][i%6])
fil(jez,(150,150,150));fil(asf,(80,80,80))
for b in bd:fil(b,(255,255,255))
cv2.imwrite('plac.png',im[:1500])
R1=lambda v:[round(float(q),1) for q in v]
plac=cz[1] if KW.representative_point().distance(cz[1])<KW.representative_point().distance(cz[0]) else cz[0]
plac=plac.difference(jez).buffer(-.05);chod=cz[0] if plac.within(cz[1].buffer(1)) else cz[1]
rat=next(Polygon(np.array(b['p']).reshape(-1,2)/10) for b in B if b.get('m')=='ratusz')
plac=plac.difference(rat.buffer(4.5,join_style=2)).buffer(0)
wsz=unary_union([jez,asf]);male=unary_union([LineString(G(r)).buffer(r['w']/2+.7) for r in D['roads'] if r['w']<5 or r['s']=='g']).difference(KW.buffer(7))
bud=unary_union(bd).buffer(.25)
def czesci(g):return [q for q in (g.geoms if hasattr(g,'geoms') else [g]) if not q.is_empty]
def pier_(q):
    o=[q.exterior]+list(q.interiors);return [LineString(i.coords) for i in o]
br=unary_union([l for q in czesci(wsz) for l in pier_(q)])
konce=[]   # czolo slepych jezdni bez kraweznika
E_=[]
for r in D['roads']:
    if r['w']>=4 and r['s'] in 'ca':p=G(r);E_+=[(p[0],p[1],r['w']),(p[-1],p[-2],r['w'])]
kon=[Point(a) for a,_,_ in E_]
pl_=plac.buffer(1.2)
nis=br.intersection(pl_);wys=br.difference(pl_).difference(male).difference(bud)
# ratusz: chodnik obwiedziony niskim kraweznikiem
nis=unary_union([nis,rat.buffer(4.5,join_style=2).exterior.difference(jez)]).difference(bud)
def linie(g):
    g=linemerge(g) if g.geom_type=='MultiLineString' else g
    return [l.simplify(.22) for l in czesci(g) if l.geom_type=='LineString' and l.length>1.5]
obs=lambda l:Point(l.interpolate(.5,normalized=True)).distance(KW)<430
wl,nl=[l for l in linie(wys) if obs(l)],linie(nis)
print('krawezniki wys/nis m',round(sum(l.length for l in wl)),round(sum(l.length for l in nl)),len(wl),len(nl))
# strona chodnika: +1 gdy jezdnia po prawej od kierunku
def str_(l):
    m=l.length/2;a,b=np.array(l.interpolate(m-.05).coords[0]),np.array(l.interpolate(m+.05).coords[0]);u=(b-a)/np.hypot(*(b-a));n=np.array([-u[1],u[0]]);return -1 if wsz.contains(Point(a+n*.5)) else 1
wy=[[str_(l)]+R1(np.array(l.coords).ravel()) for l in wl];ny=[[0]+R1(np.array(l.coords).ravel()) for l in nl]
rng=lambda g:[[R1(np.array(i.coords[:-1]).ravel()) for i in [q.exterior]+list(q.interiors)] for q in czesci(g) if q.geom_type=='Polygon' and q.area>3]
# wyposazenie wzdluz pierzei
obok=[l for l in wl if l.distance(plac)<9 and l.length>25 and l.intersection(chod.buffer(.5)).length>20];print('pierzeje',[round(l.length) for l in obok])
ist=[r[:2] for r in U['lat'] if len(r)<5];lat,drz,sl,aut=[r for r in U['lat'] if len(r)<5],[r for r in U['drz'] if len(r)<4],[r for r in U['slupki'] if len(r)<3],[r for r in U['auta'] if len(r)<4]
n0=[len(q) for q in(lat,drz,sl,aut)]
dal=lambda p,Z,m:all(math.hypot(p[0]-q[0],p[1]-q[1])>m for q in Z)
JZ=[(a,b,u,v) for a,b,u,v in json.load(open('../../miasto/data/jezdnia.json'))]
from shapely.prepared import prep
mP,wP=prep(male.buffer(.6)),prep(wsz)
kP=prep(KW.buffer(7))
def wol(p,m):return kP.contains(Point(p)) and odl(Point(p))>m and not mP.contains(Point(p)) and not wP.contains(Point(p))
MN=[LineString(p) for p in main]
for l in obok:
    s=str_(l);N=int(l.length)
    def pk(t,o):
        a,b=np.array(l.interpolate(max(0,t-.4)).coords[0]),np.array(l.interpolate(min(l.length,t+.4)).coords[0]);u=(b-a)/max(np.hypot(*(b-a)),1e-6);n=np.array([-u[1],u[0]])*s;return np.array(l.interpolate(t).coords[0])+n*o,math.atan2(n[1],n[0])
    for t in np.arange(8,N-4,1.):          # latarnie co ~24 m
        p,a=pk(t,.55)
        if wol(p,1.1) and dal(p,lat,22):lat.append([*R1(p),round(a,2),1,1])
    for t in np.arange(5,N-3,1.):          # kuliste klony co ~12 m
        p,a=pk(t,.95)
        if wol(p,1.6) and dal(p,drz,11.5) and dal(p,lat,3.5):drz.append([*R1(p),round(4.3+h01(p[0],p[1])*.9,1),1])
    for t in np.arange(2,N-1,1.):          # slupki co ~6 m
        p,a=pk(t,.35)
        if wol(p,.6) and dal(p,sl,6) and dal(p,lat,1.2) and dal(p,drz,1.2):sl.append([*R1(p),1])
# auta prostopadle na placu, od strony jezdni obwodowej
for ln in [LineString(i.coords) for q in czesci(plac.buffer(-2.7)) for i in [q.exterior]]:
    N=ln.length
    for k_,t in enumerate(np.arange(1,N-1,2.65)):
        p=np.array(ln.interpolate(t).coords[0]);a,b=[np.array(ln.interpolate(max(0,min(N,t+e))).coords[0]) for e in(-1.6,1.6)]
        if np.hypot(*(b-a))<3.1:continue
        if min(m.distance(Point(p)) for m in MN)>7:continue
        if odl(Point(p))<3.2 or h01(t,3)<.36 or k_%11==0 or not dal(p,aut,2.5):continue
        aut.append([*R1(p),round(math.atan2(*(b-a)[::-1])+math.pi/2+(math.pi if h01(t,7)<.6 else 0)+(h01(t,5)-.5)*.07,2),1])
print('dodane lat/drz/slupki/auta',[len(q)-n for q,n in zip((lat,drz,sl,aut),n0)])
U.update(lat=lat,drz=drz,slupki=sl,auta=aut,jez=rng(jez.simplify(.05)),plac=rng(plac.simplify(.05)),kw=wy,kn=ny)
json.dump(U,open(P,'w'),separators=(',',':'));print(os.path.getsize(P))
