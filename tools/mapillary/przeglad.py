import json,sys
from pasy import *
from g2 import WL,B,W
ch=json.load(open('lan.json'));sel=json.load(open('grupy.json'))[int(sys.argv[1])];S=.4;import os
sel=[j for j in sel if os.path.exists(f's/{j}.pkl')];sel.sort(key=lambda j:-WL[ch[j]].sum())
rows=[];cur=np.zeros((int(13.8*R*S)+4,2000,3),np.uint8);x=0;out=[]
for j in sel:
    im=pas(j)[int(2*R):];cv2.putText(im,'#%d'%j,(6,im.shape[0]-10),0,2,(255,255,0),5);im=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_AREA)[:,:2000]
    # pierwszy-pasujacy wiersz
    for r in rows:
        if r[1]+im.shape[1]<=2000:break
    else:r=[np.zeros((int(13.8*R*S)+4,2000,3),np.uint8),0];rows.append(r)
    r[0][:im.shape[0],r[1]:r[1]+im.shape[1]]=im;r[1]+=im.shape[1]+8
n=0
for k in range(0,len(rows),8):cv2.imwrite(f'pg{sys.argv[1]}_{n}.jpg',np.concatenate([r[0] for r in rows[k:k+8]]),[1,86]);n+=1
print(len(sel),len(rows),n)
