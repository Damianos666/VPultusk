from g2 import *
import cv2
from scipy.ndimage import gaussian_filter,maximum_filter
from scipy.spatial import cKDTree
from matplotlib.path import Path
P=np.load('rosl.npy');P=P[(P[:,2]>1.8)&(P[:,2]<20)];x0,y0,x1,y1=-560,-420,440,480;S=2
# waga punktu maleje w gestych chmurach
T=cKDTree(P[:,:2]);
G,_,_=np.histogram2d(P[:,1],P[:,0],bins=[(y1-y0)*S,(x1-x0)*S],range=[[y0,y1],[x0,x1]]);G=gaussian_filter(np.minimum(G,6).astype(float),1.3*S)
M=(G==maximum_filter(G,size=int(4.6*S)))&(G>.045);yy,xx=np.where(M);D_=[]
Bp=[Path(np.array(b['p']).reshape(-1,2)/10) for b in B]
for y,x in zip(yy,xx):
    X,Y=x0+(x+.5)/S,y0+(y+.5)/S;j=T.query_ball_point([X,Y],2.6);
    if len(j)<7:continue
    h=P[j,2];
    if any(p.contains_point((X,Y),radius=0) for p in Bp if abs(p.vertices[0]-[X,Y]).max()<60):continue
    D_.append((X,Y,float(np.percentile(h,93)),float(np.percentile(h,12)),len(j)))
D_=np.array(D_);np.save('drz.npy',D_);print(len(D_),np.percentile(D_[:,2],[5,25,50,75,95]).round(1))
R=json.load(open('cechy.json'));xy=lambda q:((q['geometry']['coordinates'][0]-21.0915)*K,(q['geometry']['coordinates'][1]-52.705)*111320);L=np.array([xy(q) for q in R if q['object_value']=='object--street-light'])
s=4;ax,ay,bx,by=-330,-250,60,330;im=np.full(((by-ay)*s,(bx-ax)*s,3),255,np.uint8);U=lambda x,y:(int((x-ax)*s),int((by-y)*s))
for b in B:cv2.fillPoly(im,[np.array([U(b['p'][i]/10,b['p'][i+1]/10) for i in range(0,len(b['p']),2)])],(200,200,200))
for r in D['roads']:cv2.polylines(im,[np.array([U(r['p'][i]/10,r['p'][i+1]/10) for i in range(0,len(r['p']),2)])],False,(230,180,140) if r['s']=='c' else (150,220,220),max(1,int(r['w']*s)) if r['w']>3.5 else 2)
for t in D['trees']:cv2.circle(im,U(*t[:2]),6,(0,200,0),1)
for x,y,h,l,n in D_:cv2.circle(im,U(x,y),int(h*1.2),(0,110,0),2);cv2.putText(im,f'{h:.0f}',U(x-1,y-1),0,.4,(0,60,0),1)
for x,y in L:cv2.circle(im,U(x,y),5,(0,0,255),-1)
for q in R:
    if q['object_value'] in('object--bench','object--trash-can'):cv2.circle(im,U(*xy(q)),4,(255,0,200),-1)
cv2.imwrite('mapa.png',im);print(im.shape)
