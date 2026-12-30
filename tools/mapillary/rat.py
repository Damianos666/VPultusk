# ratusz: prostowanie dwoch elewacji z klatek 709791976970706 i 465769968892544
import os,cv2,numpy as np,pickle
os.makedirs('wynik',exist_ok=True)
P=40;L=21.3;HE=11.9;W_=int(L*P);Hh=int(HE*P)
def prost(img,o,sk,pts,maski,z0,ciecia=()):
    a=cv2.imread(f'i/{img}.jpg');m=np.zeros(a.shape[:2],np.uint8);s=a.shape[1]/960
    q=lambda x,y:((x/sk+o[0])*s,(y/sk+o[1])*s)
    for p in maski:cv2.fillPoly(m,[np.array([q(*v) for v in p],np.int32)],255)
    a=cv2.inpaint(a,m,5,cv2.INPAINT_TELEA)
    src=np.float32([q(*v) for v in pts]);dst=np.float32([[0,0],[W_,0],[0,(HE-4.45)*P],[W_,(HE-4.45)*P]])
    t=cv2.warpPerspective(a,cv2.getPerspectiveTransform(src,dst),(W_,Hh),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    return t
def dol(t,z0,drzwi=None):
    y=int(z0);zol=np.array([128,205,240],np.float32);r=t[int((HE-3.6)*P):y].reshape(-1,3);k=(r[:,2]>200)&(r[:,0]<175)&(r[:,2]-r[:,0]>50);zol=np.median(r[k],0) if k.sum()>200 else zol
    n=Hh-y;rng=np.random.default_rng(3);b=np.tile(zol,(n,W_,1))*(1+cv2.GaussianBlur(rng.normal(0,1,(n,W_)).astype(np.float32),(0,0),5)[...,None]*.12)
    for z in np.arange(.75,2.2,.42):
        yy=int((HE-z)*P)-y
        if 0<=yy<n:b[yy:yy+1]*=.9
    pl=int((HE-.55)*P)-y;b[pl:]=np.array([150,158,165])*(1+cv2.GaussianBlur(rng.normal(0,1,(n-pl,W_)).astype(np.float32),(0,0),2)[...,None]*.12)
    if drzwi:
        x0,x1=drzwi;b[:int((HE-.15)*P)-y,x0:x1]=t[y-1:y,x0:x1]
    t[y:]=b;g=3
    for i in range(g):t[y-g+i]=t[y-g+i]*(1-(i+1)/g)+(b[0] if not drzwi else np.where((np.arange(W_)[:,None]>=drzwi[0])&(np.arange(W_)[:,None]<drzwi[1]),t[y-g+i],b[0]))*((i+1)/g)
    return t
A=prost('709791976970706',(400,110),1900/470,[(58,462),(1440,187),(62,912),(1460,820)],[],2.)
B=prost('465769968892544',(0,0),1500/370,[(428,62),(1293,905),(318,1150),(1262,1447)],[],1.75)
def c(t,x0,x1,y0,y1,sx,sy=None):t[y0:y1,x0:x1]=t[(y0 if sy is None else sy):(y1 if sy is None else sy+y1-y0),sx:sx+x1-x0].copy()
def pow_(t,x0,x1,y0,y1,sx,n):
    for x in range(x0,x1,n):c(t,x,min(x+n,x1),y0,y1,sx)
# przod: latarnia, znaki, slupy
pow_(A,666,707,183,298,580,41);c(A,707,772,183,298,500);pow_(A,692,708,298,400,683,8)
c(A,172,210,253,297,172,205);c(A,172,210,297,326,134);pow_(A,160,208,326,400,209,15);pow_(A,340,358,297,400,333,7);pow_(A,780,799,322,400,767,12)
# bok: znaki
c(B,266,292,288,300,240);c(B,213,230,342,372,213,374);pow_(B,230,345,299,326,345,55);pow_(B,230,300,325,418,366,32);c(B,291,361,325,418,400);pow_(B,470,512,325,418,366,32);c(B,510,580,325,418,400);pow_(B,766,836,325,418,366,32)
w=lambda t,x0,x1,y0,y1:np.median(t[y0:y1,x0:x1].reshape(-1,3),0)
A*=np.clip(w(B,240,290,150,250)/w(A,580,620,120,250)*.97,.9,1.25)
A=dol(A.clip(0,250),397,(401,442));B=dol(B.clip(0,250),406)
A,B=[x.clip(0,255).astype(np.uint8) for x in(A,B)]
cv2.imwrite('wynik/c2.png',cv2.resize(np.vstack([A,B]),None,fx=1.6,fy=1.6))
pickle.dump({6:(HE,A),7:(HE,B),4:(HE,A.copy()),5:(HE,B[:,::-1].copy())},open('tex2.pkl','wb'))
a=pickle.load(open('tex0.pkl','rb'));a[6]=(HE,A);a[7]=(HE,B);pickle.dump(a,open('tex0r.pkl','wb'))
