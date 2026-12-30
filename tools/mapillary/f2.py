# wspolne dopasowanie wszystkich ujec sciany (skala+przesuniecie w plaszczyznie) i mozaika
from g2 import *
import pickle,cv2,sys,multiprocessing as mp,collections
from scipy.optimize import least_squares
cv2.setNumThreads(1)
V=pickle.load(open('wid.pkl','rb'));C=kamery();R=40;TOP=15.;BOT=-.8;Ht=int((TOP-BOT)*R)
def strip(c,mg=1.6):
    # pas scian z marginesem mg po obu koncach
    n=[max(8,int(round(WL[w]*R))) for w in c];m=int(mg*R)
    XY=np.concatenate([WA[c[0]]-WU[c[0]]*((np.arange(m,0,-1)-.5)/R)[:,None]]+[WA[w]+WU[w]*((np.arange(k)+.5)/k*WL[w])[:,None] for w,k in zip(c,n)]+[WB[c[-1]]+WU[c[-1]]*((np.arange(m)+.5)/R)[:,None]])
    Wd=len(XY);b=np.cumsum([m]+n);Z0=H(XY[:,0],XY[:,1]);zz=TOP-(np.arange(Ht)+.5)/R;U=collections.defaultdict(list)
    for j,w in enumerate(c):
        if w not in V:continue
        k,g=V[w]
        for q,a,d in g:U[a].append((b[j]+int(q/k*n[j]),b[j]+int((q+1)/k*n[j]),d))
    G=np.concatenate([np.repeat(XY[None],Ht,0),(Z0[None]+zz[:,None])[...,None]],2);L=[]
    def sc(a):return sum((y-x)*min(d,70)*C[a].q for x,y,d in U[a])
    cnt=np.zeros(Wd)
    for a in sorted(U,key=lambda a:-sc(a)):
        v=np.zeros(Wd)
        for x,y,d in U[a]:v[x:y]=d
        if ((v>11)&(cnt<11)).sum()<2*R:continue
        v[v<11]=0;xs=np.where(v>0)[0];x0,x1=max(0,xs[0]-m),min(Wd,xs[-1]+1+m);ii=np.arange(x0,x1);v=np.interp(ii,xs,v[xs]);cnt[x0:x1]+=1
        k=C[a];im=cv2.imread(f'i/{k.id}.jpg');mk=cv2.imread(f'm/{k.id}.png');uv,z=k.p(G[:,x0:x1],im.shape[1]);uv=np.nan_to_num(uv,nan=-999).astype(np.float32);mx,my=uv[...,0],uv[...,1];s=mk.shape[1]/im.shape[1]
        t=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderValue=0);mm=cv2.remap(mk,mx*s,my*s,cv2.INTER_NEAREST,borderValue=0);ins=(mx>12)&(mx<im.shape[1]-12)&(my>8)&(my<im.shape[0]-8);ok=(mm[...,0]>127)&ins
        if ok.sum()<2500:continue
        gr=ins&(mm.max(2)<100) # chodnik/jezdnia
        # podstawa sciany: gora ziemi pod budynkiem
        col=np.where((ok[-int(4*R):].sum(0)>R))[0];bs=[]
        for q in col[::5]:
            o=np.where(ok[:,q])[0][-1]
            if o+6<Ht and gr[o+5:o+12,q].all():bs.append(TOP-(o+4)/R)
        u=WU[c[0]];mi=(x0+x1)//2;um=XY[min(mi+20,Wd-1)]-XY[max(mi-20,0)];um=um/np.linalg.norm(um);cf=mi/R+float((k.C[:2]-XY[mi])@um);hc=float(k.C[2]-Z0[mi]);bb=float(np.median(bs)) if len(bs)>8 else None
        s0=1.
        if bb is not None and hc>.6 and bb>.38:s0=float(np.clip(hc/max(.3,hc-bb+.08),.6,2.8))
        L.append(dict(cf=cf,yh=TOP-hc,s0=s0,a=a,x0=x0,x1=x1,t=t,ok=ok,nb=(mm[...,2]>127)&ins,d=v,base=(float(np.median(bs)) if len(bs)>8 else None)))
        if len(L)>=60:break
    return XY,Z0,n,b,L,Wd
def dopasuj(L):
    S=cv2.SIFT_create(2500,contrastThreshold=.015);F=[]
    for l in L:
        g=cv2.cvtColor(l['t'],cv2.COLOR_BGR2GRAY);g=cv2.createCLAHE(2,(8,8)).apply(g);k,d=S.detectAndCompute(g,cv2.erode(l['ok'].astype(np.uint8)*255,np.ones((9,9))))
        p=np.array([q.pt for q in k],float).reshape(-1,2);l['p']=(p+[l['x0'],0])/R;F.append(d);l['pn']=np.stack([l['cf']+l['s0']*(l['p'][:,0]-l['cf']),l['yh']+l['s0']*(l['p'][:,1]-l['yh'])],1) if len(p) else l['p']
    E=[];M=cv2.BFMatcher()
    for i in range(len(L)):
        for j in range(i+1,len(L)):
            a,b=L[i],L[j];o=min(a['x1'],b['x1'])-max(a['x0'],b['x0'])
            if o<2.5*R or F[i] is None or F[j] is None or len(F[i])<8 or len(F[j])<8:continue
            P=a['pn'];Q=b['pn']
            m=[(x.queryIdx,x.trainIdx) for x,y in (z for z in M.knnMatch(F[i],F[j],k=2) if len(z)==2) if x.distance<.86*y.distance]
            if len(m)<6:continue
            m=np.array(m);p=P[m[:,0]];q=Q[m[:,1]];dd=q-p;g=(abs(dd[:,0])<4.5)&(abs(dd[:,1])<2.2);m=m[g];p=p[g];q=q[g]
            if len(p)<6:continue
            best=(0,None);rs=np.random.RandomState(1)
            for _ in range(400):
                u=rs.choice(len(p),2,replace=False);r=np.linalg.norm(p[u[0]]-p[u[1]])
                if r<.8:continue
                s=np.linalg.norm(q[u[0]]-q[u[1]])/r
                if not .68<s<1.47:continue
                t=(q[u]-s*p[u]).mean(0);e=np.abs(q-s*p-t).max(1)<.16;n=e.sum()
                if n>best[0]:best=(n,e)
            if best[0]>=max(6,.12*len(p)):E.append((i,j,a['p'][m[best[1],0]][:40],b['p'][m[best[1],1]][:40],int(best[0])))
    return E
def rozwiaz(L,E):
    n=len(L);cx=np.array([(l['x0']+l['x1'])/2/R for l in L]);good=np.zeros(n)
    for i,j,p,q,k in E:good[i]+=k;good[j]+=k
    # x'=cf+s(x-cf)+tx, y'=yh+s(1+e)(y-yh)+ty ; s = blad odleglosci kamery od sciany
    cf=np.array([l['cf'] for l in L]);yh=np.array([l['yh'] for l in L]);l0=np.log([l['s0'] for l in L]);hb=np.array([l['base'] is not None for l in L])
    def T(X,i,p):s,tx,e,ty=X[i];s=math.exp(s);return np.stack([cf[i]+s*(p[:,0]-cf[i])+tx,yh[i]+s*(1+e)*(p[:,1]-yh[i])+ty],1)
    ib=np.where(hb)[0]
    def F(x):
        X=x.reshape(n,4);r=[]
        for i,j,p,q,k in E:
            e=(T(X,i,p)-T(X,j,q))/.05;e=e/np.sqrt(1+(e**2).sum(1,keepdims=True)/9);r.append((e/math.sqrt(len(p))*math.sqrt(min(k,30))).ravel())
        Y=X.copy();Y[:,0]=(X[:,0]-l0)/np.where(l0>.1,.2,.07);Y[:,1]/=1.0;Y[:,2]/=.02;Y[:,3]/=.18;r.append(Y.ravel())
        b=np.array([yh[i]+math.exp(X[i,0])*(1+X[i,2])*(TOP-L[i]['base']-yh[i])+X[i,3]-TOP for i in ib]);r.append(np.clip(b/np.where(l0[ib]>.1,.12,.35),-4,4))
        return np.concatenate(r)
    from scipy.sparse import lil_matrix
    x0=np.zeros((n,4));x0[:,0]=l0;x0=x0.ravel();m=F(x0).size;J=lil_matrix((m,n*4),dtype=int);o=0
    for i,j,p,q,k in E:J[o:o+2*len(p),4*i:4*i+4]=1;J[o:o+2*len(p),4*j:4*j+4]=1;o+=2*len(p)
    for z in range(4*n):J[o+z,z]=1
    o+=4*n
    for z,i in enumerate(ib):J[o+z,4*i]=1;J[o+z,4*i+2]=1;J[o+z,4*i+3]=1
    X=least_squares(F,x0,jac_sparsity=J,max_nfev=30).x.reshape(n,4)
    return X,cf,good
def skladaj(c):
    XY,Z0,n,b,L,Wd=strip(c)
    if not L:return None
    E=dopasuj(L);X,cx,good=rozwiaz(L,E)
    # skladowe spojnosci: zostaje ta z najwieksza jakoscia, reszta tylko w luki
    par=list(range(len(L)))
    def fd(i):
        while par[i]!=i:i=par[i]
        return i
    for i,j,*_ in E:par[fd(i)]=fd(j)
    sc=collections.Counter()
    for i,l in enumerate(L):l['w']=float((l['ok']*np.minimum(l['d'],70)).sum())*C[l['a']].q;sc[fd(i)]+=l['w']
    W_=[]
    for i,l in enumerate(L):
        ls,tx,e,ty=X[i];s=math.exp(ls);sy=s*(1+e);x0,x1=l['x0'],l['x1']
        if not .5<s<3:continue
        fx=lambda x:(l['cf']+s*(x/R-l['cf'])+tx)*R
        o0=int(max(0,fx(x0)));o1=int(min(Wd,fx(x1)))
        if o1-o0<R:continue
        A=np.float32([[1/s,0,((o0/R-tx-l['cf'])/s+l['cf'])*R-x0],[0,1/sy,((-ty-l['yh'])/sy+l['yh'])*R]]);sz=(o1-o0,Ht);f=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP
        t=cv2.warpAffine(l['t'],A,sz,flags=f);ok=cv2.warpAffine(l['ok'].astype(np.uint8),A,sz,flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>0;nb=cv2.warpAffine(l['nb'].astype(np.uint8),A,sz,flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>0
        W_.append(dict(a=l['a'],x0=o0,x1=o1,t=t.astype(np.float32),ok=ok,nb=nb,d=np.interp((np.arange(o0,o1)/R-tx-l['cf'])/s+l['cf'],np.arange(x0,x1)/R,l['d'])/s**1.0,cmp=fd(i),w=l['w']))
    acc=np.zeros((Ht,Wd,3),np.float32);q=np.zeros((Ht,Wd),np.float32);src=-np.ones((Ht,Wd),np.int16);nb=np.zeros((Ht,Wd));vs=np.zeros((Ht,Wd))
    W_.sort(key=lambda l:(-sc[l['cmp']],-l['w']))
    main=W_[0]['cmp']
    for z,l in enumerate(W_):
        x0,x1=l['x0'],l['x1'];A=acc[:,x0:x1];Q=q[:,x0:x1];ok=l['ok'];ov=ok&(Q>0);t=l['t']
        if ov.sum()>800:
            g=np.array([np.median(A[ov][:,k])/max(1,np.median(t[ov][:,k])) for k in range(3)]);gm=np.clip(np.prod(g)**(1/3),.5,2);g=gm*np.clip(g/np.prod(g)**(1/3),.88,1.14);t=np.clip(t*g,0,255)
            a=cv2.GaussianBlur(A.mean(2),(0,0),2)[ov];b2=cv2.GaussianBlur(t.mean(2),(0,0),2)[ov];cc=np.corrcoef(a,b2)[0,1]
            if cc<.25 or (l['cmp']!=main and cc<.4):continue
        nb[:,x0:x1]+=l['nb'];vs[:,x0:x1]+=ok
        dq=np.minimum(l['d'],90)[None]*ok*(1 if l['cmp']==main else .5);lep=(dq>Q*1.5+5);lep=cv2.morphologyEx(lep.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0;lep|=ok&(Q==0)
        a=np.where(Q>0,np.where(ok,cv2.GaussianBlur(lep.astype(np.float32),(0,0),4),0),lep.astype(np.float32));A[:]=A*(1-a[...,None])+t*a[...,None];Q[lep]=np.maximum(dq,1)[lep];src[:,x0:x1][lep]=z
    return dict(c=c,n=n,b=b,XY=XY,Z0=Z0,im=np.clip(acc,0,255).astype(np.uint8),q=q,nb=nb,vs=vs,src=src,ne=len(E),nl=len(L),X=X)
def job(a):
    j,c=a
    try:r=skladaj(c)
    except Exception as e:
        import traceback;return j,traceback.format_exc()[-300:]
    if r is None:return j,'pusto'
    pickle.dump(r,open(f's/{j}.pkl','wb'));return j,r['nl'],r['ne'],round(float((r['q'][int((TOP-6)*R):int(TOP*R)]>0).mean()),2)
if __name__=='__main__':
    ch=json.load(open('lan.json'));sel=[int(x) for x in sys.argv[1].split(',')]
    with mp.Pool(4) as p:
        for r in p.imap_unordered(job,[(j,ch[j]) for j in sel]):print(r,flush=True)
