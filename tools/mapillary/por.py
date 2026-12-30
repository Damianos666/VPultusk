# zestawienie: klatka Mapillary | model ; argumenty: out id id id
import os,sys,json,subprocess,cv2,numpy as np,math
from g2 import *
C={k.id:k for k in kamery()};os.makedirs('wynik',exist_ok=True);L=[];out=sys.argv[1];S='wynik/'
for n,i in enumerate(sys.argv[2:]):
    k=C[i];h=720;w=int(h*k.w/k.h);up=-k.R[1];L.append(dict(id=i,x=k.C[0],y=k.C[1],h=1.7,w=w,H=h,fov=math.degrees(2*math.atan(k.h/2/(k.f*max(k.w,k.h)))),d=[float(v) for v in k.fw],up=[float(up[0]),float(up[2]),float(-up[1])],out=f'{S}por_{out}_{n}.jpg'))
json.dump(L,open(S+f'por_{out}.json','w'));subprocess.run(['timeout','100','node','por.js',S+f'por_{out}.json'])
R=[]
for q in L:
    a=cv2.resize(cv2.imread(f"i/{q['id']}.jpg"),(q['w'],q['H']),interpolation=cv2.INTER_AREA);b=cv2.imread(q['out']);r=np.concatenate([a,b],1);r=r[:,:1950];r=np.pad(r,((0,4),(0,1950-r.shape[1]),(0,0)));cv2.putText(r,q['id'],(8,20),0,.6,(0,0,255),2);R.append(r)
cv2.imwrite(S+f'por_{out}.jpg',np.concatenate(R),[1,88])
