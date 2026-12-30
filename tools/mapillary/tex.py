import os
# tekstury elewacji z opisu
import sys
from ark import *
RT=36;ZIEL={2334,2227,2222,2126,2180,2235,2972,2966,2971,2969,4380,3099,3436,3437,305}
def wczytaj(f,g,skala):
    lay,inf,rh=pickle.load(open(f'lay{g}.pkl','rb'));S=17;pan=[]
    for w,(row,x0) in lay.items():
        n=int((WL[w]+2*MG)*S)+3
        for z in range(1+len(inf[w])):pan.append((row//8,x0+z*n,(row%8)*rh,n,rh,w,z))
    out={}
    for l in open(f):
        l=l.split('#')[0].strip()
        if not l:continue
        a,b=l.split(':');w,e=a.split();P=[]
        for p in b.split(';'):
            v=p.split();sh=int(v[0]);k=skala(sh);x0,x1,yb,ye=[float(q)*k for q in v[1:5]];ta,tb=(float(v[5]),float(v[6])) if len(v)>5 else (0.,1.)
            cx,cy=(x0+x1)/2,ye+8
            c=[q for q in pan if q[0]==sh and q[1]<=cx<q[1]+q[3] and q[2]<=cy<q[2]+q[4]]
            if not c:print('brak panelu',w,p);continue
            _,X,Y,_,_,w2,z=c[0];m=lambda x:(x-X)/S-MG;h=lambda y:13.-(y-Y)/S
            P.append((w2,z,m(x0),m(x1),h(yb),h(ye),ta,tb,*( (float(v[7]),float(v[8])) if len(v)>8 else (0.,1.))))
        out[int(w)]=(float(e),P)
    return out,inf
def mozaika(j):
    # s/: pelny wynik fuz.py/f2.py; moz/: skompresowane mozaiki trzymane w repozytorium
    if os.path.exists(f's/{j}.pkl'):return pickle.load(open(f's/{j}.pkl','rb'))
    return dict(im=cv2.imread(f'moz/{j}.jpg'),q=cv2.imread(f'moz/{j}.png',0),b=json.load(open(f'moz/{j}.json')))
def zrodlo(w,z,inf,X,Z):
    # X,Z: siatki metrow w ukladzie panelu sciany w
    if z==0:
        j=next(j for j,c in enumerate(LAN) if w in c);r=mozaika(j);b=r['b'][LAN[j].index(w)]
        mx=(b+X*R).astype(np.float32);my=((TOP-Z)*R).astype(np.float32);t=cv2.remap(r['im'],mx,my,cv2.INTER_LINEAR);m=cv2.remap((r['q']>0).astype(np.uint8)*255,mx,my,cv2.INTER_NEAREST)>0;return t.astype(np.float32),m
    a,s=inf[w][z-1];k=C[a];f=(k.C[:2]-WA[w])@WU[w];m=WA[w]+WU[w]*WL[w]/2;zf=float(H(*m));hc=k.C[2]-zf;xs=(X-f)/s+f;zz=(Z-hc)/s+hc
    G=np.concatenate([WA[w]+WU[w]*xs[...,None],(zf+zz)[...,None]],-1);im=cv2.imread(f'i/{k.id}.jpg');mk=cv2.imread(f'm/{k.id}.png');uv,_=k.p(G,im.shape[1]);uv=np.nan_to_num(uv,nan=-999).astype(np.float32);mx,my=uv[...,0],uv[...,1];q=mk.shape[1]/im.shape[1]
    t=cv2.remap(im,mx,my,cv2.INTER_CUBIC);M=cv2.remap(mk,mx*q,my*q,cv2.INTER_NEAREST);ok=(M[...,0]>127)&(mx>4)&(mx<im.shape[1]-4)&(my>4)&(my<im.shape[0]-4)
    return np.clip(t,0,255).astype(np.float32),ok
def wypelnij(A,m):
    # kopiowanie z przesunieciem w poziomie (rytm okien), potem kolor rzedu
    h,w=m.shape;m=m.copy();A=A.copy();orig=m.copy()
    for it in range(14):
        n,lab,st,_=cv2.connectedComponentsWithStats((~m).astype(np.uint8));o=[i for i in range(1,n) if st[i,4]>30]
        if not o:break
        zm=False
        for i in sorted(o,key=lambda i:-st[i,4])[:6]:
            H_=lab==i;ring=(cv2.dilate(H_.astype(np.uint8),np.ones((25,25)))>0)&m;best=None;a=cv2.GaussianBlur(A,(0,0),1.5)
            for d in list(range(-w+20,-int(.8*RT),4))+list(range(int(.8*RT),w-20,4)):
                x0,x1=max(0,d),min(w,w+d)   # piksel x bierze z x-d
                sm=np.zeros_like(m);sm[:,x0:x1]=orig[:,x0-d:x1-d];cov=(sm&H_).sum()/st[i,4]
                if cov<.12:continue
                r=ring.copy();r[:,:x0]=0;r[:,x1:]=0;r&=sm;k=r.sum()
                if k<60:c=60
                else:
                    ys,xs=np.where(r);
                    if len(ys)>4000:q=np.random.RandomState(0).choice(len(ys),4000,replace=False);ys,xs=ys[q],xs[q]
                    c=np.sqrt(((a[ys,xs]-a[ys,xs-d])**2).mean())
                c=c+38*(1-cov)
                if best is None or c<best[0]:best=(c,d,sm&H_)
            if best is None:continue
            _,d,M=best;ys,xs=np.where(M);B=A.copy();B[ys,xs]=A[ys,xs-d];al=cv2.GaussianBlur((M).astype(np.float32),(0,0),2.5);al=np.where(M,1,np.where(m,al*.0,0));A=np.where(al[...,None]>0,B,A);m|=M;zm=True
            # wygladzenie szwu
            e=(cv2.dilate(M.astype(np.uint8),np.ones((5,5)))>0)&~(cv2.erode(M.astype(np.uint8),np.ones((5,5)))>0)&m;Bl=cv2.GaussianBlur(A,(0,0),1.6);A[e]=Bl[e]
        if not zm:break
    if not m.all():
        row=np.full((h,3),np.nan)
        for y in range(h):
            if m[y].sum()>.08*w:row[y]=np.median(A[y][m[y]],0)
        g=np.isfinite(row[:,0])
        if g.any():
            for c in range(3):row[:,c]=np.interp(np.arange(h),np.where(g)[0],row[g,c])
            row=cv2.GaussianBlur(row[:,None].astype(np.float32),(1,0),0,sigmaX=.1,sigmaY=6) if False else row[:,None]
            A=np.where(m[...,None],A,np.repeat(row,w,1))
            e=cv2.dilate((~m).astype(np.uint8),np.ones((9,9)))>0;Bl=cv2.GaussianBlur(A.astype(np.float32),(0,0),3);A[e&m]=Bl[e&m]
    return A,orig.mean(),m.mean()
def zrob(a):
    w,e,P,inf=a;cv2.setNumThreads(1);W_=int(round(WL[w]*RT));Hh=int(round(e*RT));A=np.zeros((Hh,W_,3),np.float32);m=np.zeros((Hh,W_),bool)
    for w2,z,x0,x1,zb,zt,ta,tb,va,vb in P:
        a0,a1=max(0,int(ta*W_)),min(W_,int(math.ceil(tb*W_)));n=a1-a0;SS=2
        u=((np.arange(n*SS)+.5)/SS+a0)/W_;u=(u-ta)/(tb-ta);v=(np.arange(Hh*SS)+.5)/SS/Hh;X=np.repeat((x0+(x1-x0)*u)[None],Hh*SS,0);Z=np.repeat((zt+(zb-zt)*v)[:,None],n*SS,1)
        t,ok=zrodlo(w2,z,inf,X,Z);t=cv2.resize(t,(n,Hh),interpolation=cv2.INTER_AREA);ok=cv2.erode(cv2.resize(ok.astype(np.uint8),(n,Hh),interpolation=cv2.INTER_NEAREST),np.ones((3,3)),borderValue=1)>0
        ok[:int(va*Hh)]=0;ok[int(math.ceil(vb*Hh)):]=0
        B=A[:,a0:a1];M=m[:,a0:a1];ov=ok&M
        if m.sum()>200:
            g=(np.median(B[ov],0)/np.maximum(np.median(t[ov],0),1)) if ov.sum()>300 else (np.median(A[m],0)/np.maximum(np.median(t[ok],0),1) if ok.sum()>300 else np.ones(3));gm=np.clip(np.prod(g)**(1/3),.45,2.2);t=np.clip(t*gm*np.clip(g/max(np.prod(g)**(1/3),1e-3),.8,1.25),0,255)
        new=ok&~M;al=cv2.GaussianBlur(new.astype(np.float32),(0,0),3);al=np.where(new,1,np.where(ov,al,0))[...,None];B[:]=B*(1-al)+t*al;M|=ok
    if m.mean()<.06:return w,None,0,0
    # dol zasloniety na calej szerokosci: rozciagnij parter do ziemi; to samo z gora
    rc=m.mean(1)>.1;ys=np.where(rc)[0]
    if len(ys)>Hh*.4:
        lo,hi=ys[0],ys[-1]+1
        if hi<Hh*.97 or lo>Hh*.04:
            c=(lo+hi)//2;yy=np.arange(Hh,dtype=np.float32);sr=np.where(yy<c,lo+yy*(c-lo)/c,c+(yy-c)*(hi-1-c)/(Hh-1-c)).astype(np.float32);mx=np.repeat(np.arange(W_,dtype=np.float32)[None],Hh,0);my=np.repeat(sr[:,None],W_,1)
            A=cv2.remap(A,mx,my,cv2.INTER_LINEAR);m=cv2.remap(m.astype(np.uint8),mx,my,cv2.INTER_NEAREST)>0
    A,c0,c1=wypelnij(A,m)
    # swiatlo: usun niebieski cien i wyrownaj jasnosc
    md=np.median(A.reshape(-1,3),0);b,g_,r=md
    if b>r:f=np.array([(r+b)/2/b*.97,1,(r+b)/2/r*1.03]);A=A*f;b,g_,r=md*f
    if g_>r*1.02 and w not in ZIEL:A=A*np.array([1,max(.9,r*1.02/g_),min(1.1,g_/r/1.02)])
    gr=A.mean(2,keepdims=True);A=gr+(A-gr)*(.96 if np.abs(A-gr).mean()<26 else .84)
    L=np.median(A@np.array([.11,.59,.3]));A=A*np.clip((168/L)**.65,.75,1.75);A=np.where(A>215,215+(A-215)*.45,A)
    return w,np.clip(A,0,255).astype(np.uint8),c0,c1
def rob(f,g,skala,out):
    o,inf=wczytaj(f,g,skala)
    with mp.Pool(4) as p:r=p.map(zrob,[(w,e,P,inf) for w,(e,P) in o.items()],1)
    d={w:(o[w][0],im) for w,im,_,_ in r if im is not None};pickle.dump(d,open(out,'wb'));print(len(d),'tekstur, m2',round(sum(WL[w]*d[w][0] for w in d)),'puste',[w for w,im,*_ in r if im is None]);return r
if __name__=='__main__':
    g=int(sys.argv[1]) if len(sys.argv)>1 else 0
    r=rob('opis.txt',0,lambda s:1. if s==10 else 2000/1960,'tex0.pkl') if g==0 else rob('opis1.txt',1,lambda s:1. if s==16 else 2000/1960,'tex1.pkl')
    rows=[];cur=None;x=0
    for w,im,c0,c1 in r:
        if im is None:continue
        q=cv2.resize(im,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA)[:, :2000];cv2.putText(q,f'{w} {c0*100:.0f}%',(3,14),0,.5,(0,0,255),2)
        if cur is None or x+q.shape[1]>2000:
            cur=np.zeros((238,2000,3),np.uint8);rows.append(cur);x=0
        q=q[-238:];cur[238-q.shape[0]:,x:x+q.shape[1]]=q;x+=q.shape[1]+6
    for n in range(0,len(rows),8):cv2.imwrite(f'tx{g}_{n//8}.jpg',np.concatenate(rows[n:n+8]),[1,88])
    print(len(rows))
