from g2 import *
from matplotlib.path import Path
R=json.load(open('cechy.json'));xy=lambda q:np.array([(q['geometry']['coordinates'][0]-21.0915)*K,(q['geometry']['coordinates'][1]-52.705)*111320])
Bp=[Path(np.array(b['p']).reshape(-1,2)/10) for b in B];Bc=np.array([p.vertices.mean(0) for p in Bp]);SG=[]
for r in D['roads']:
    if r['w']<3.5 or r.get('b'):continue
    p=np.array(r['p']).reshape(-1,2)/10
    for a,b in zip(p,p[1:]):
        if np.hypot(*(b-a))>.3:SG.append((*a,*b,r['w'],r['s']=='c'))
SG=np.array(SG,float);A_=SG[:,:2];U_=SG[:,2:4]-A_;L_=np.hypot(*U_.T);U_/=L_[:,None]
def droga(p):
    t=np.clip(((p-A_)*U_).sum(1),0,L_);q=A_+U_*t[:,None];d=np.hypot(*(p-q).T);j=np.argmin(d-SG[:,4]/2);return j,d[j],q[j]
def odsun(p,m):
    for _ in range(4):
        j,d,q=droga(p);lim=SG[j,4]/2+m
        if d>=lim:break
        n=p-q;n=n/np.hypot(*n) if d>.05 else np.array([-U_[j,1],U_[j,0]]);p=q+n*(lim+.02)
    return p,j,d
def wbud(p,m=0):return any(Bp[i].contains_point(p,radius=m) or Bp[i].contains_point(p,radius=-m) for i in np.where(np.hypot(*(Bc-p).T)<60)[0])
def zbior(typ,m,od,kon=40):
    O=[]
    for q in R:
        if q['object_value'] not in typ:continue
        p,j,d=odsun(xy(q),m)
        if d>kon or droga(p)[1]<SG[droga(p)[0],4]/2+m*.5 or wbud(p,.25):continue
        if any(np.hypot(*(p-o[0]))<od for o in O):continue
        O.append((p,j))
    return O
r1=lambda v:round(float(v),1);out={}
W_=lambda p:any(b['z']=='i' and np.hypot(*(c-p))<45 for b,c in zip(B,Bc))
out['lat']=[]
for p,j in zbior(['object--street-light'],.7,7):
    n=droga(p)[2]-p;stara=(-335<p[0]<75 and -235<p[1]<300) and SG[j,5]>0;out['lat'].append([r1(p[0]),r1(p[1]),round(math.atan2(n[1],n[0]),2),int(stara)])
out['slup']=[[r1(p[0]),r1(p[1])] for p,j in zbior(['object--support--utility-pole'],.8,9) if not any(math.hypot(p[0]-l[0],p[1]-l[1])<4 for l in out['lat']) and not(-335<p[0]<75 and -235<p[1]<300)]
out['law']=[[r1(p[0]),r1(p[1]),round(math.atan2(U_[j,1],U_[j,0]),2)] for p,j in zbior(['object--bench'],1.2,2)]
out['kosz']=[[r1(p[0]),r1(p[1])] for p,j in zbior(['object--trash-can'],.9,2)]
T=[]
for x,y,h,lo,n in sorted(np.load('drz.npy').tolist(),key=lambda t:-t[4]):
    p,j,d=odsun(np.array([x,y]),1.3)
    if h<3.2 or wbud(p,.8) or any(math.hypot(p[0]-t[0]/1,p[1]-t[1])<(4 if h>7 else 3) for t in D['trees']) or any(math.hypot(p[0]-t[0],p[1]-t[1])<(6 if min(h,t[2])>8 else 3.2) for t in T) or droga(p)[1]<SG[droga(p)[0],4]/2+.6:continue
    T.append([r1(p[0]),r1(p[1]),r1(min(h,16))])
out['drz']=T
# auta zaparkowane przy krawedzi ulic
rs=np.random.RandomState(7);out['auta']=[];sq=Path(np.array(D['square']).reshape(-1,2)/10)
for a in SG:
    u=(a[2:4]-a[:2]);L=np.hypot(*u);u=u/L
    if L<24 or not(-340<a[0]<120 and -240<a[1]<330) or a[4]<5:continue
    s=1 if rs.rand()<.5 else -1;n=np.array([-u[1],u[0]])*s
    for t in np.arange(11,L-10,5.7):
        if rs.rand()<.5:continue
        p=a[:2]+u*(t+rs.rand()*.5)+n*(a[4]/2-.35)
        if sq.contains_point(p) or wbud(p,1.3):continue
        g=[k for k in range(len(SG)) if abs(U_[k]@u)<.9 and np.hypot(*(p-A_[k]-U_[k]*np.clip((p-A_[k])@U_[k],0,L_[k])))<SG[k,4]/2+3]
        if g:continue
        out['auta'].append([r1(p[0]),r1(p[1]),round(math.atan2(u[1],u[0])+(math.pi if rs.rand()<.15 else 0),2)])
# slupki z lancuchami przy narozach brukowanych ulic
out['slupki']=[]
for a in SG:
    if not a[5] or a[4]<5 or not(-335<a[0]<75 and -235<a[1]<300):continue
    u=a[2:4]-a[:2];L=np.hypot(*u);u=u/L;n=np.array([-u[1],u[0]])
    for s in(1,-1):
        for t in np.arange(1,L,1.9):
            p=a[:2]+u*t+n*s*(a[4]/2+.35);d=np.hypot(*(p[None]-A_-U_*np.clip(((p-A_)*U_).sum(1),0,L_)[:,None]).T)-SG[:,4]/2;kr=np.where((d<9)&(abs(U_@u)<.8))[0]
            if len(kr) and d.min()>.25 and not wbud(p,.8) and not sq.contains_point(p) and not any(math.hypot(p[0]-o[0],p[1]-o[1])<1.4 for o in out['slupki'][-60:]):out['slupki'].append([r1(p[0]),r1(p[1])])
print({k:len(v) for k,v in out.items()},sum(l[3] for l in out['lat']));json.dump(out,open('../../miasto/data/ulica.json','w'),separators=(',',':'))
