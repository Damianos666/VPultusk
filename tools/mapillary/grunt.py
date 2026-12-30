# mapa nawierzchni z gory: glosy segmentacji + ortomozaika gruntu
from g2 import *
import mapbox_vector_tile as Mv,cv2,multiprocessing as mp
X0,Y0,X1_,Y1_=-340,-240,80,300;S=4;NX,NY=(X1_-X0)*S,(Y1_-Y0)*S
KL={'construction--flat--sidewalk':1,'construction--flat--road':2,'construction--flat--parking':2,'construction--flat--traffic-island':1,'construction--flat--curb-cut':1,'nature--terrain':3,'construction--flat--pedestrian-area':1,'construction--flat--crosswalk-plain':2,'marking--discrete--crosswalk-zebra':2,'marking--continuous--solid':2,'marking--continuous--dashed':2,'construction--flat--driveway':2,'construction--barrier--curb':4}
def seg(i):
    w=1024;h=round(w*i['height']/i['width']);o=np.zeros((h,w),np.uint8);L=[]
    for d in json.load(open(f"d/{i['id']}.json")):
        v=d['value'];k=KL.get(v,0 if v.startswith('void--un') else 9)
        if not k:continue
        for l in Mv.decode(base64.b64decode(d['geometry']),default_options={'y_coord_down':True}).values():
            for ft in l['features']:
                g=ft['geometry'];pp=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
                for p in pp:
                    q=[np.round(np.array(r)*[w/l['extent'],h/l['extent']]).astype(np.int32) for r in p if len(r)>2]
                    if q:L.append((k,q))
    for k,q in sorted(L,key=lambda t:{1:1,2:0,3:0,4:2,9:3}[t[0]]):cv2.fillPoly(o,q,k)
    return o
def f(k):
    cv2.setNumThreads(1);R_=16;c=k.C[:2]+k.fw[:2]/np.hypot(*k.fw[:2])*9
    a0,b0=int((c[0]-R_-X0)*S),int((c[1]-R_-Y0)*S);n=2*R_*S;xs=X0+(a0+np.arange(n)+.5)/S;ys=Y0+(b0+np.arange(n)+.5)/S;gx,gy=np.meshgrid(xs,ys)
    uv,z=k.p(np.stack([gx,gy,H(gx,gy)],-1),1024);uv=np.nan_to_num(uv,nan=-99).astype(np.float32);o=seg(k.i);s=cv2.remap(o,uv[...,0],uv[...,1],cv2.INTER_NEAREST,borderValue=0);d=np.hypot(gx-k.C[0],gy-k.C[1]);s[(d>17)|(d<2.5)]=0
    im=cv2.imread(f'i/{k.id}.jpg');t=cv2.remap(im,uv[...,0]*im.shape[1]/1024,uv[...,1]*im.shape[1]/1024,cv2.INTER_AREA if False else cv2.INTER_LINEAR)
    return a0,b0,s,t,d
if __name__=='__main__':
    Cs=[k for k in kamery() if X0<k.C[0]<X1_ and Y0<k.C[1]<Y1_];print(len(Cs));V=np.zeros((NY,NX,5),np.float32);O=np.zeros((NY,NX,3),np.float32);Q=np.zeros((NY,NX),np.float32)
    with mp.Pool(4) as p:
        for a0,b0,s,t,d in p.imap_unordered(f,Cs,4):
            y0,x0=max(0,b0),max(0,a0);y1,x1=min(NY,b0+s.shape[0]),min(NX,a0+s.shape[1])
            if y1<=y0 or x1<=x0:continue
            c=(slice(y0-b0,y1-b0),slice(x0-a0,x1-a0));g=(slice(y0,y1),slice(x0,x1));w=1/np.maximum(d[c],3)**1.5
            for q in(1,2,3,4):V[g][...,q]+=(s[c]==q)*w
            m=((s[c]>0)&(s[c]<9))*w**2;O[g]+=t[c]*m[...,None];Q[g]+=m
    np.save('grv.npy',V);O=O/np.maximum(Q,1e-6)[...,None];np.save('gro.npy',O.astype(np.uint8))
    a=V[...,1:4].argmax(-1)+1;a[V[...,1:4].sum(-1)<.02]=0
    im=np.array([[60,0,60],[90,170,240],[150,150,150],[80,160,80]],np.uint8)[a]
    def ry(im):
        im=im[::-1].copy();u=lambda x,y:(int((x-X0)*S),int((Y1_-y)*S))
        for b in B:cv2.polylines(im,[np.array([u(b['p'][i]/10,b['p'][i+1]/10) for i in range(0,len(b['p']),2)])],True,(0,0,255),1)
        q=D['square'];cv2.polylines(im,[np.array([u(q[i]/10,q[i+1]/10) for i in range(0,len(q),2)])],True,(255,255,0),1)
        return im
    cv2.imwrite('gr_s.jpg',ry(im),[1,88]);cv2.imwrite('gr_o.jpg',ry(O.astype(np.uint8)),[1,90]);print(im.shape)
