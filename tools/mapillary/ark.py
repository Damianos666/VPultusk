# arkusze: dla kazdej sciany mozaika + najlepsze pojedyncze ujecia
import sys
from f2 import *
MG=5.
LAN=json.load(open('lan.json'));GR=json.load(open('grupy.json'))
def widok(w,a,s=1.,mg=MG,top=13.5,bot=-1.2,r=R,big=False):
    k=C[a];n=int((WL[w]+2*mg)*r);x=(np.arange(n)+.5)/r-mg;XY=WA[w]+WU[w]*x[:,None];Z0=H(XY[:,0],XY[:,1])
    f=(k.C[:2]-WA[w])@WU[w];m=WL[w]/2;zf=float(np.interp(m,x,Z0));hc=k.C[2]-zf
    h=int((top-bot)*r);z=top-(np.arange(h)+.5)/r
    # s: skala odleglosci kamery; probkujemy plaszczyzne w polozeniu przeskalowanym
    xs=(x-f)/s+f;zz=(z-hc)/s+hc;XYs=WA[w]+WU[w]*xs[:,None];G=np.concatenate([np.repeat(XYs[None],h,0),np.repeat((zf+zz)[:,None,None],n,1)],2)
    im=cv2.imread(f'i/{k.id}.jpg');mk=cv2.imread(f'm/{k.id}.png');uv,_=k.p(G,im.shape[1]);uv=np.nan_to_num(uv,nan=-999).astype(np.float32);mx,my=uv[...,0],uv[...,1];q=mk.shape[1]/im.shape[1]
    t=cv2.remap(im,mx,my,cv2.INTER_AREA if False else cv2.INTER_CUBIC,borderValue=(60,0,60));M=cv2.remap(mk,mx*q,my*q,cv2.INTER_NEAREST,borderValue=0);ins=(mx>4)&(mx<im.shape[1]-4)&(my>4)&(my<im.shape[0]-4)
    return t,M,ins
def kand(w,n=3):
    if w not in V:return []
    k,g=V[w];U=collections.defaultdict(list)
    for q,a,d in g:U[a].append((q,d))
    r=[]
    for a,l in U.items():
        t,M,ins=widok(w,a,1.,2.,9,0,8);c=slice(16,-16);ok=(M[:,c,0]>127)&ins[:,c];cov=ok.mean();d=np.mean([x[1] for x in l]);bs=[]
        f=(C[a].C[:2]-WA[w])@WU[w];r.append((cov*min(1,(d/45))**.6*(.5+C[a].q),a,cov,d))
    r.sort(reverse=True);o=[]
    for x in r:
        if all(abs((C[x[1]].C[:2]-C[y[1]].C[:2])@WU[w])>1.5 or C[x[1]].i['sequence']!=C[y[1]].i['sequence'] for y in o):o.append(x)
        if len(o)==n:break
    return o
def baza(w,a):
    t,M,ins=widok(w,a,1.,0,9,-1.2,20);ok=(M[...,0]>127)&ins;gr=ins&(M.max(2)<100);b=[]
    for q in range(0,ok.shape[1],3):
        o=np.where(ok[:,q])[0]
        if len(o)>20 and o[-1]+8<len(ok) and gr[o[-1]+3:o[-1]+8,q].all():b.append(9-(o[-1]+2)/20)
    return float(np.median(b)) if len(b)>5 else None
def wiersz(w):
    cv2.setNumThreads(1);S=17;P=[];inf=[];tp,bt=13.,-1.
    j=next((j for j,c in enumerate(LAN) if w in c),None);n=int((WL[w]+2*MG)*S);h=int((tp-bt)*S)
    def siat(p,lab):
        for x in range(-4,int(WL[w])+5):
            X=int((x+MG)*S);cv2.line(p,(X,h-1),(X,h-(9 if x%5 else 20)),(0,255,255),1)
            if x%5==0:cv2.putText(p,str(x),(X+2,h-10),0,.42,(0,255,255),1)
        for z in range(0,13):
            Y=int((tp-z)*S);cv2.line(p,(0,Y),(6 if z%5 else 16,Y),(0,255,0),1);cv2.line(p,(n-1,Y),(n-(6 if z%5 else 16),Y),(0,255,0),1)
        for X in (MG,MG+WL[w]):cv2.line(p,(int(X*S),0),(int(X*S),h),(0,0,255),1)
        cv2.putText(p,lab,(20,13),0,.45,(255,255,0),1);return np.pad(p,((0,3),(0,3),(0,0)))
    if j is not None and os.path.exists(f's/{j}.pkl'):
        r=pickle.load(open(f's/{j}.pkl','rb'));im=r['im'].copy();im[r['q']==0]=(60,0,60);b=r['b'][LAN[j].index(w)]
        a=b-int(MG*R);e=b+int((WL[w]+MG)*R);im=np.pad(im,((0,20),(300,300),(0,0)))[int((TOP-tp)*R):int((TOP-bt)*R),a+300:e+300]
        P.append(siat(cv2.resize(im,(n,h),interpolation=cv2.INTER_AREA),f'{w} b{int(W[w,0])} {B[int(W[w,0])].get("l")}p M'))
    else:P.append(siat(np.full((h,n,3),50,np.uint8),f'{w} b{int(W[w,0])} {B[int(W[w,0])].get("l")}p -'))
    KD=kand(w)
    for z,(sc,a,cov,d) in enumerate(KD):
        b=baza(w,a);s=1.35/max(.35,1.35-b+.05) if b is not None and b>.35 else 1.;s=min(s,2.8);t,M,ins=widok(w,a,s);t[~ins]=(60,0,60);t=t[int((13.5-tp)*R):int((13.5-bt)*R)]
        P.append(siat(cv2.resize(t,(n,h),interpolation=cv2.INTER_AREA),f'{z+1}: d{d:.0f} s{s:.2f}'));inf.append((a,s))
    return w,np.concatenate(P,1),inf,(KD[0][0] if KD else 0)
if __name__=='__main__':
    g=int(sys.argv[1]);cs=[LAN[j] for j in (json.load(open('g1.json')) if g==1 else GR[g])];cs.sort(key=lambda c:-WL[c].sum());ws=[w for c in cs for w in c if WL[w]>4.2 and w in V and int(W[w,0]) not in (0,1,2)]
    if g==1:ws=[w for w in ws if WL[w]>5.5]
    with mp.Pool(4) as p:Rw=p.map(wiersz,ws,1)
    if g==1:Rw=[(w,im,i) for w,im,i,sc in Rw if sc>.13];print(len(ws),'->',len(Rw))
    else:Rw=[r[:3] for r in Rw]
    ws=[]
    pickle.dump({w:i for w,_,i in Rw},open(f'ark{g}.pkl','wb'));rows=[];
    for w,im,_ in Rw:
        im=im[:,:2000]
        if rows and rows[-1].shape[1]+im.shape[1]<=2000 and False:pass
        rows.append(np.pad(im,((0,0),(0,2000-im.shape[1]),(0,0))))
    # dwa waskie wiersze obok siebie
    lay={};rr=[];wid_=[im.shape[1] for _,im,_ in Rw];ims=[im[:,:2000] for _,im,_ in Rw];used=set()
    for i in range(len(ims)):
        if i in used:continue
        r=ims[i];used.add(i);lay[Rw[i][0]]=(len(rr),0)
        for j in range(i+1,min(len(ims),i+14)):
            if j not in used and r.shape[1]+ims[j].shape[1]+12<=2000:lay[Rw[j][0]]=(len(rr),r.shape[1]+12);r=np.concatenate([r,np.zeros((r.shape[0],12,3),np.uint8),ims[j]],1);used.add(j)
        rr.append(np.pad(r,((0,0),(0,2000-r.shape[1]),(0,0))))
    pickle.dump((lay,{w:i for w,_,i in Rw},rr[0].shape[0]),open(f'lay{g}.pkl','wb'))
    for f in glob.glob(f'ar{g}_*.jpg'):os.remove(f)
    for n,k in enumerate(range(0,len(rr),8)):cv2.imwrite(f'ar{g}_{n}.jpg',np.concatenate(rr[k:k+8]),[1,87])
    print(len(Rw),'scian',len(rr),'wierszy',n+1)
