from g2 import *
from scipy.spatial import cKDTree
import collections,time
# probki scian co 0,4 m z normalna
P=[];N=[]
for a,u,l,n in zip(WA,WU,WL,WN):
    t=np.arange(.2,l,.4);P.append(a+u*t[:,None]);N.append(np.repeat(n[None],len(t),0))
P=np.concatenate(P);N=np.concatenate(N);T=cKDTree(P)
kl={}
for p in glob.glob('k/*.json'):
    d=json.load(open(p));d=d[0] if isinstance(d,list) else d;r=d['reference_lla'];ox=(r['longitude']-21.0915)*K;oy=(r['latitude']-52.705)*111320;kx=math.cos(math.radians(r['latitude']))/math.cos(math.radians(52.705))
    if len(d['points'])<20:continue
    X=np.array([q['coordinates'] for q in d['points'].values()]);X[:,0]=X[:,0]*1.0+ox;X[:,1]+=oy
    S=[]
    for s in d['shots'].values():
        R=rod(s['rotation']);c=-R.T@np.array(s['translation']);S.append((s['capture_time'],c[0]+ox,c[1]+oy,c[2]))
    kl[os.path.basename(p)[:-5]]=(X,np.array(S))
json.dump({},open('cor.json','w'))
err=[];out={};stat=collections.Counter()
for i in SEL:
    k=(i.get('sfm_cluster') or {}).get('id')
    if k not in kl:stat['bez klastra']+=1;continue
    X,S=kl[k];c=Cam(i);j=np.argmin(abs(S[:,0]-c.t))
    if abs(S[j,0]-c.t)>.05:stat['brak ujecia']+=1;continue
    err.append(math.hypot(S[j,1]-c.x0,S[j,2]-c.y0));off=np.array([c.x0-S[j,1],c.y0-S[j,2]])
    V=X[:,:2]+off;hz=X[:,2]-S[j,3];d=np.hypot(V[:,0]-c.x0,V[:,1]-c.y0);m=(d<45)&(hz>.4)&(hz<9);V=V[m]
    if len(V)<25:stat['malo punktow']+=1;continue
    x=np.zeros(3);O=np.array([c.x0,c.y0])
    for it in range(30):
        ct,st=math.cos(x[2]),math.sin(x[2]);Q=(V-O)@np.array([[ct,st],[-st,ct]])+O+x[:2];dd,ii=T.query(Q,distance_upper_bound=6);g=np.isfinite(dd)
        if g.sum()<15:break
        q=Q[g];n=N[ii[g]];e=((q-P[ii[g]])*n).sum(1);s=max(.35,2.5*.8**it);w=1/(1+(e/s)**2)**2
        r=q-O-x[:2];J=np.stack([n[:,0],n[:,1],-r[:,1]*n[:,0]+r[:,0]*n[:,1]],1);A=(J*w[:,None]).T@J+np.diag([2,2,400]);b=-(J*w[:,None]).T@e-np.array([2,2,400])*x;x=x+np.linalg.solve(A,b)
    inl=(abs(e)<.4).mean() if g.sum()>=15 else 0;out[i['id']]=[*map(float,x),float(inl),int(len(V))]
print(stat,'kamera vs klaster',np.percentile(err,[50,95]));json.dump(out,open('cor.json','w'))
A=np.array(list(out.values()));print(len(A),'przesuniecie m',np.percentile(np.hypot(A[:,0],A[:,1]),[25,50,75,95]).round(2),'kat st',np.degrees(np.percentile(abs(A[:,2]),[50,95])).round(2),'zgodne',np.percentile(A[:,3],[10,50,90]).round(2))
