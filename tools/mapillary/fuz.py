from g2 import *
import pickle,cv2,sys,multiprocessing as mp,collections
cv2.setNumThreads(1)
V=pickle.load(open('wid.pkl','rb'));C=kamery()
good=[w for w,(n,g) in V.items() if len({q for q,_,d in g if d>14})>.5*n]
# lancuchy scian w jednej linii
def lancuchy():
    left=set(good);ch=[]
    E=collections.defaultdict(list)
    for w in good:E[(round(WA[w][0]/3),round(WA[w][1]/3))].append(w)
    def nxt(w):
        b=WB[w];best=None
        for v in left:
            d=np.hypot(*(WA[v]-b));
            if d<2.2 and WU[v]@WU[w]>.96 and (best is None or d<best[0]):best=(d,v)
        return best and best[1]
    def prv(w):
        a=WA[w];best=None
        for v in left:
            d=np.hypot(*(WB[v]-a))
            if d<2.2 and WU[v]@WU[w]>.96 and (best is None or d<best[0]):best=(d,v)
        return best and best[1]
    while left:
        w=max(left,key=lambda w:WL[w]);left.discard(w);c=[w]
        while (v:=nxt(c[-1])) is not None:c.append(v);left.discard(v)
        while (v:=prv(c[0])) is not None:c.insert(0,v);left.discard(v)
        ch.append(c)
    # dziel dlugie na max 90 m
    o=[]
    for c in ch:
        s=[];l=0
        for w in c:
            if l+WL[w]>80 and s:o.append(s);s=[];l=0
            s.append(w);l+=WL[w]
        o.append(s)
    return o
R=32;TOP=15.;BOT=-.8
def strip(c):
    n=[max(8,int(round(WL[w]*R))) for w in c];Wd=sum(n);Ht=int((TOP-BOT)*R)
    XY=np.concatenate([WA[w]+WU[w]*((np.arange(k)+.5)/k*WL[w])[:,None] for w,k in zip(c,n)]);Z0=H(XY[:,0],XY[:,1]);zz=TOP-(np.arange(Ht)+.5)/R
    # lista ujec z zakresem kolumn
    U=collections.defaultdict(list);o=0
    for w,k in zip(c,n):
        m,g=V[w]
        for q,a,d in g:U[a].append((o+int(q/m*k),o+int((q+1)/m*k),d))
        o+=k
    cand=sorted(U,key=lambda a:-sum((b-a_)*min(d,60) for a_,b,d in U[a]))
    # wybor: zachlannie, az kazda kolumna ma do 7 ujec
    cnt=np.zeros(Wd);pick=[]
    for a in cand:
        v=np.zeros(Wd);
        for x,y,d in U[a]:v[x:y]=d
        g=(v>13)&(cnt<9)
        if g.sum()>max(24,.02*Wd):pick.append((a,v));cnt[v>13]+=1
        if len(pick)>70:break
    G=np.concatenate([np.repeat(XY[None],Ht,0),(Z0[None]+zz[:,None])[...,None]],2) # Ht,Wd,3
    L=[]
    for a,v in pick:
        k=C[a];xs=np.where(v>0)[0];x0,x1=xs[0],xs[-1]+1
        im=cv2.imread(f'i/{k.id}.jpg');mk=cv2.imread(f'm/{k.id}.png')
        uv,z=k.p(G[:,x0:x1],im.shape[1]);uv=np.nan_to_num(uv,nan=-999).astype(np.float32);mx,my=uv[...,0],uv[...,1]
        t=cv2.remap(im,mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderValue=0);s=mk.shape[1]/im.shape[1];mm=cv2.remap(mk,mx*s,my*s,cv2.INTER_NEAREST,borderValue=0)
        ins=(mx>12)&(mx<im.shape[1]-12)&(my>8)&(my<im.shape[0]-8)&(v[None,x0:x1]>0)
        L.append(dict(x0=x0,x1=x1,t=t,ok=(mm[...,0]>127)&ins,nb=(mm[...,2]>127)&ins,d=np.repeat(v[None,x0:x1],Ht,0),a=a))
    return XY,Z0,n,L,Wd,Ht
def skladaj(c):
    XY,Z0,n,L,Wd,Ht=strip(c)
    if not L:return None
    acc=np.zeros((Ht,Wd,3),np.float32);q=np.zeros((Ht,Wd),np.float32);nb=np.zeros((Ht,Wd));vs=np.zeros((Ht,Wd))
    L.sort(key=lambda l:-(l['ok']*np.minimum(l['d'],60)).sum())
    gain=[]
    for l in L:
        x0,x1=l['x0'],l['x1'];t=l['t'].astype(np.float32);ok=l['ok'];nb[:,x0:x1]+=l['nb'];vs[:,x0:x1]+=ok
        A=acc[:,x0:x1];Q=q[:,x0:x1];ov=ok&(Q>0)
        if ov.sum()>3000:
            # rejestracja do dotychczasowej mozaiki
            ga=cv2.GaussianBlur(cv2.cvtColor(A.astype(np.uint8),cv2.COLOR_BGR2GRAY),(0,0),1.5);gt=cv2.GaussianBlur(cv2.cvtColor(l['t'],cv2.COLOR_BGR2GRAY),(0,0),1.5)
            M=np.eye(2,3,dtype=np.float32);good=0
            try:
                ys,xs=np.where(ov);ya,yb,xa,xb=ys.min(),ys.max()+1,xs.min(),xs.max()+1
                best=None
                for sc in(4,1):
                    a=cv2.resize(ga[ya:yb,xa:xb],None,fx=1/sc,fy=1/sc,interpolation=cv2.INTER_AREA);b=cv2.resize(gt[ya:yb,xa:xb],None,fx=1/sc,fy=1/sc,interpolation=cv2.INTER_AREA);m=cv2.resize(ov[ya:yb,xa:xb].astype(np.uint8)*255,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_NEAREST)
                    if sc==4:
                        M0=np.eye(2,3,dtype=np.float32)
                        bs=(-1,0,0)
                        for dx in range(-14,15,2):
                            for dy in range(-6,7,2):
                                bb=cv2.warpAffine(b,np.float32([[1,0,dx],[0,1,dy]]),(b.shape[1],b.shape[0]));mm=m>0
                                p=a[mm].astype(float);r=bb[mm].astype(float);cc=((p-p.mean())*(r-r.mean())).mean()/(p.std()*r.std()+1e-6)
                                if cc-.004*math.hypot(dx,dy)>bs[0]:bs=(cc-.004*math.hypot(dx,dy),dx,dy)
                        M0[0,2]=-bs[1];M0[1,2]=-bs[2]
                        r,M0=cv2.findTransformECC(a,b,M0,cv2.MOTION_AFFINE,(3,40,1e-4),m,3);M0[:,2]*=4
                    else:r,M0=cv2.findTransformECC(a,b,M0,cv2.MOTION_AFFINE,(3,25,1e-4),m,3)
                T=M0.copy();T[0,2]+=xa-(T[0,0]*xa+T[0,1]*ya);T[1,2]+=ya-(T[1,0]*xa+T[1,1]*ya)
                sh=np.abs(T-np.eye(2,3)).max(0);cor=T@np.array([[xa,xb,xa,xb],[ya,ya,yb,yb],[1,1,1,1]])-np.array([[xa,xb,xa,xb],[ya,ya,yb,yb]])
                if r>.45 and np.abs(cor).max()<75:good=1;M=T
            except cv2.error:pass
            if not good:continue
            f=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP;sz=(x1-x0,Ht);t=cv2.warpAffine(t,M,sz,flags=f);ok=cv2.warpAffine(ok.astype(np.uint8),M,sz,flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>0;ov=ok&(Q>0)
            if ov.sum()>500:
                g=np.clip(np.median(A[ov],0)/np.maximum(np.median(t[ov],0),1),.55,1.8);t=np.clip(t*g,0,255)
        elif Q.max()>0 and ok.sum()<4000:continue
        dq=l['d']*ok;lep=(dq>Q*1.6+6)|(ok&(Q==0));lep=cv2.morphologyEx(lep.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7)))>0
        lep|=ok&(Q==0)
        a=cv2.GaussianBlur(lep.astype(np.float32),(0,0),5);a=np.where(Q>0,np.where(ok,a,0),lep.astype(np.float32));A[:]=A*(1-a[...,None])+t*a[...,None];Q[lep]=np.maximum(dq,1)[lep]
    return dict(c=c,n=n,XY=XY,Z0=Z0,im=np.clip(acc,0,255).astype(np.uint8),q=q,nb=nb,vs=vs)
def job(a):
    j,c=a
    try:r=skladaj(c)
    except Exception as e:return j,repr(e)[:150]
    if r is None:return j,'pusto'
    pickle.dump(r,open(f's/{j}.pkl','wb'));return j,round(float((r['q'][int((TOP-6)*R):int(TOP*R)]>0).mean()),2)
if __name__=='__main__':
    os.makedirs('s',exist_ok=True);ch=lancuchy();json.dump([[int(w) for w in c] for c in ch],open('lan.json','w'));print('lancuchy',len(ch),[round(WL[c].sum()) for c in ch[:12]])
    sel=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 and sys.argv[1]!='all' else range(len(ch))
    with mp.Pool(4) as p:
        for r in p.imap_unordered(job,[(j,ch[j]) for j in sel]):
            if len(sel)<20 or isinstance(r[1],str):print(r,flush=True)
