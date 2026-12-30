from g2 import *
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as Ro
import collections,pickle
P=[];N=[]
for a,u,l,n in zip(WA,WU,WL,WN):
    t=np.arange(.2,l,.4);P.append(a+u*t[:,None]);N.append(np.repeat(n[None],len(t),0))
P=np.concatenate(P);N=np.concatenate(N);T=cKDTree(P);c2=json.load(open('cor2.json'));vp=json.load(open('vp.json'));kl={}
for p in glob.glob('k/*.json'):
    d=json.load(open(p));d=d[0] if isinstance(d,list) else d;r=d['reference_lla'];ox=(r['longitude']-21.0915)*K;oy=(r['latitude']-52.705)*111320
    if len(d['points'])<20:continue
    X=np.array([q['coordinates'] for q in d['points'].values()]);X[:,0]+=ox;X[:,1]+=oy;S=[]
    for s in d['shots'].values():
        R=rod(s['rotation']);c=-R.T@np.array(s['translation']);S.append((s['capture_time'],c[0]+ox,c[1]+oy,c[2]))
    kl[os.path.basename(p)[:-5]]=(X,np.array(S))
out={};A=[]
SQ=collections.defaultdict(list)
for i in SEL:SQ[i['sequence']].append(i)
SQP={}
for q,L in SQ.items():
    L.sort(key=lambda i:i['captured_at'])
    for n,i in enumerate(L):
        G=[(abs(m-n),vp[k['id']]) for m,k in enumerate(L) if abs(m-n)<=6 and k['id'] in vp and vp[k['id']][4]>.5 and vp[k['id']][6]>=30]
        if len(G)>=2:SQP[i['id']]=(np.median([g[1][:3] for g in G],0),float(np.median([g[1][7] for g in G])))
for i in SEL:
    v=vp.get(i['id']);ok=v and v[4]>.42 and v[6]>=30
    if ok:
        k=Cam(i,cor=c2[i['id']][:3]);Rn=Ro.from_rotvec(v[:3]).as_matrix()@k.R;fn=v[7]
    elif i['id'] in SQP:
        k=Cam(i,cor=c2[i['id']][:3]);Rn=Ro.from_rotvec(SQP[i['id']][0]).as_matrix()@k.R;fn=SQP[i['id']][1];v=[0]*4+[.3]
    else:continue
    k0=Cam(i);x=np.array([k.x-k.x0,k.y-k.y0]);inl=0;nn=0;q=(i.get('sfm_cluster') or {}).get('id')
    if q in kl:
        X,S=kl[q];j=np.argmin(abs(S[:,0]-k.t))
        if abs(S[j,0]-k.t)<.05:
            Vc=(X-S[j,1:])@k0.R.T;m=(Vc[:,2]>2)&(Vc[:,2]<50);Vc=Vc[m];Vc[:,:2]*=k.f/fn;V=Vc@Rn;r=np.hypot(V[:,0],V[:,1]);hz=V[:,2];m=(hz>.8)&(hz<9)&(r<45);V=V[m,:2]
            if len(V)>=25:
                O=np.array([k.x0,k.y0]);x0=x.copy()
                for it in range(25):
                    Q=V+O+x;dd,ii=T.query(Q,distance_upper_bound=5);g=np.isfinite(dd)
                    if g.sum()<15:break
                    n=N[ii[g]];e=((Q[g]-P[ii[g]])*n).sum(1);s=max(.3,2.5*.78**it);w=1/(1+(e/s)**2)**2;x=x+np.linalg.solve((n*w[:,None]).T@n+np.eye(2)*4,-(n*w[:,None]).T@e-4*(x-x0)*.3)
                if g.sum()>=15:inl=float((abs(e)<.35).mean());nn=int(len(V))
    A.append((i,x,inl,nn,Rn,fn,v[4]))
# wygladzanie wzdluz przejazdu
Q=collections.defaultdict(list)
for a in A:Q[a[0]['sequence']].append(a)
for L in Q.values():
    L.sort(key=lambda a:a[0]['captured_at']);X=np.array([a[1] for a in L]);w=np.array([max(0,a[2]-.1)**1.5*min(a[3],300)**.5 for a in L]);w[np.hypot(*X.T)>4.5]*=.05;P0=np.array([(Cam(a[0]).x0,Cam(a[0]).y0) for a in L])
    for n,a in enumerate(L):
        g=np.exp(-(np.hypot(*(P0-P0[n]).T)/6)**2)*(abs(np.arange(len(L))-n)<6)*w;s=g.sum();out[a[0]['id']]=dict(C=[*map(float,P0[n]+(X*g[:,None]).sum(0)/(s+.15))],R=a[4].tolist(),f=a[5],q=a[6],w=float(s))
json.dump(out,open('poz2.json','w'));I=np.array([a[2] for a in A if a[3]]);print(len(out),'zgodnosc punktow',np.percentile(I,[10,50,90]).round(2))
