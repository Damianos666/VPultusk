# popraw obrot (i ogniskowa) kazdej klatki: linie okien i gzymsow maja byc pionowe / rownolegle do scian
from g2 import *
import cv2,multiprocessing as mp,collections
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
cv2.setNumThreads(1)
c2=json.load(open('cor2.json'));MID=(WA+WB)/2
FM={'MNA-LX9':.72,'KB2003':.735,'SM-A526B':.72,'Mi A1':.74,'CPH2529':.71}
def f(i):
    k=Cam(i,cor=c2[i['id']][:3]);im=cv2.imread(f'i/{k.id}.jpg',0);h,w=im.shape;mk=cv2.resize(cv2.imread(f'm/{k.id}.png')[...,0],(w,h),interpolation=cv2.INTER_NEAREST)
    s=cv2.createLineSegmentDetector(1).detect(im)[0]
    if s is None:return i['id'],None
    s=s.reshape(-1,4);L=np.hypot(s[:,2]-s[:,0],s[:,3]-s[:,1]);m=((s[:,:2]+s[:,2:])/2).astype(int);ok=(L>28)&(mk[np.clip(m[:,1],0,h-1),np.clip(m[:,0],0,w-1)]>127);s=s[ok];L=L[ok]
    if len(s)<25:return i['id'],None
    if len(s)>700:o=np.argsort(-L)[:700];s=s[o];L=L[o]
    d=np.array([k.x,k.y])-MID;r=np.hypot(*d.T);v=(r<55)&((d*WN).sum(1)/r>.05)&(WL>4)&(-(d*k.fw[:2]).sum(1)/r>.5)
    if not v.any():return i['id'],None
    # kierunki scian (mod 180), sklejone, waga = dlugosc/odleglosc
    H_=collections.Counter()
    for a,l,q in zip(np.degrees(np.arctan2(WU[v,1],WU[v,0]))%180,WL[v],r[v]):H_[round(a/3)*3]+=l/q
    dirs=[a for a,_ in H_.most_common(5)];A=np.radians(dirs);DD=np.concatenate([[[0,0,1]],np.stack([np.cos(A),np.sin(A),0*A],1)])
    M=max(w,h);f0=k.f if abs(k.f/FM.get(i.get('model'),k.f)-1)<.12 else FM[i['model']];bad=f0!=k.f
    P=np.stack([(s[:,[0,2]]-w/2)/M,(s[:,[1,3]]-h/2)/M],-1) # n,2,2
    def rays(ff):
        q=P/ff
        for _ in range(3):
            rr=(q**2).sum(-1,keepdims=True);q=P/ff/(1+rr*(k.k1+rr*k.k2))
        a=np.concatenate([q,np.ones((*q.shape[:2],1))],-1);n=np.cross(a[:,0],a[:,1]);return n/np.linalg.norm(n,axis=1)[:,None]
    R0=k.R;x=np.zeros(4);W_=np.minimum(L,150)/60
    def res(x):return rays(f0*math.exp(x[3]))@(Ro.from_rotvec(x[:3]).as_matrix()@R0@DD.T)
    for sg in(.07,.05,.035,.022,.014,.009,.006):
        e=res(x);j=abs(e).argmin(1);g=abs(e[np.arange(len(e)),j])<sg*2.5
        if g.sum()<12:break
        # podklad: obrot pionowy luzniej, reszta ciasniej (w ukladzie swiata)
        Rw=R0.T
        def F(x):
            e=res(x)[np.arange(len(P)),j][g]*np.sqrt(W_[g])/sg;return np.r_[e/np.sqrt(1+e*e/2),1.2*(Rw@x[:3])/np.array([.05,.05,.09])*3,x[3]/(.12 if bad else .03)*3]
        x=least_squares(F,x,max_nfev=8).x
    e=res(x);inl=(abs(e).min(1)<.012);e0=(abs(res(np.zeros(4))).min(1)<.012)
    return i['id'],[*map(float,x),float(inl.mean()),float(e0.mean()),int(len(P)),f0*math.exp(x[3]),int(bad),dirs]
if __name__=='__main__':
    with mp.Pool(4) as p:o={a:b for a,b in p.imap_unordered(f,SEL,8) if b}
    json.dump(o,open('vp.json','w'));A=np.array([v[:9] for v in o.values()]);an=np.degrees(np.linalg.norm(A[:,:3],axis=1))
    print(len(o),'obrot st',np.percentile(an,[25,50,75,95]).round(2),'zgodne linie przed/po',np.median(A[:,5]).round(2),np.median(A[:,4]).round(2),np.percentile(A[:,4],[10,25]).round(2))
    mo={i['id']:i.get('model') for i in SEL};Q=collections.defaultdict(list)
    for k,v in o.items():
        if v[4]>.6:Q[mo[k],v[8]].append(v[7])
    for k,v in Q.items():print(k,len(v),np.percentile(v,[10,50,90]).round(3))
