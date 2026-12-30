import sys,json,pickle,cv2,numpy as np,math
from g2 import W,WL,B
def atlas(tex,bok,q,skala=1.):
    # polki; zwraca strony i polozenia
    it=sorted(((w,cv2.resize(im,None,fx=skala,fy=skala,interpolation=cv2.INTER_AREA) if skala!=1 else im) for w,im in tex),key=lambda t:-t[1].shape[0]);P=6;strony=[];poz={};x=y=h=0;cur=None
    for w,im in it:
        H_,W_=im.shape[:2]
        if W_+2*P>bok:im=cv2.resize(im,(bok-2*P,H_));W_=bok-2*P
        if cur is None:cur=np.zeros((bok,bok,3),np.uint8)+120;strony.append(cur);x=y=0;h=H_+2*P
        if x+W_+2*P>bok:y+=h;x=0;h=H_+2*P
        if y+H_+2*P>bok:cur=np.zeros((bok,bok,3),np.uint8)+120;strony.append(cur);x=y=0;h=H_+2*P
        cur[y:y+H_+2*P,x:x+W_+2*P]=cv2.copyMakeBorder(im,P,P,P,P,cv2.BORDER_REPLICATE);poz[w]=(len(strony)-1,x+P,y+P,W_,H_);x+=W_+2*P
    y+=h
    return strony,poz,y
def kolor(im):
    # przewazajacy kolor gornej polowy sciany (bez okien)
    a=im[:int(im.shape[0]*.5)].reshape(-1,3).astype(np.float32);L=a.mean(1);k=(L>np.percentile(L,45))&(L<np.percentile(L,90));m=np.median(a[k],0);return '%02x%02x%02x'%tuple(int(v) for v in m[::-1])
if __name__=='__main__':
    O='../../miasto/';ds=[pickle.load(open(f,'rb')) for f in sys.argv[1:]];out={'s':[],'b':{}};pw=set(json.load(open('niepewne.json')))
    n=0
    for d in ds:
        st,poz,yk=atlas([(w,v[1]) for w,v in d.items()],4096,80);print(len(st),yk)
        for i,s in enumerate(st):
            hh=4096 if i<len(st)-1 else int(math.ceil(yk/256)*256);s=s[:hh];cv2.imwrite(f'{O}tex/fasady{n+i}.jpg',s,[1,80,cv2.IMWRITE_JPEG_OPTIMIZE,1]);cv2.imwrite(f'{O}tex/fasady{n+i}m.jpg',cv2.resize(s,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),[1,80,cv2.IMWRITE_JPEG_OPTIMIZE,1]);out['s'].append([4096,hh])
        for w,(p,x,y,a,b) in poz.items():
            bi,k=int(W[w][0]),int(W[w][1]);o=out['b'].setdefault(bi,{'h':0,'L':0,'k':'','s':[]});o['s'].append([k,n+p,x,y,a,b]+([1] if w in pw else []))
            if WL[w]>o['L']:o['L']=float(WL[w]);o['h']=d[w][0];o['k']=kolor(d[w][1])
        n+=len(st)
    for o in out['b'].values():del o['L']
    r=out['b'][2]['s'];f={q[0]:q for q in r};x=f[2];y=f[3];r+=[[0,*x[1:6],1],[1,y[1],y[2]+y[4],y[3],-y[4],y[5],1]]  # niesfotografowane sciany ratusza
    out['b'].setdefault(414,{'h':8.4,'k':'ebe3b4','s':[]})
    json.dump(out,open(O+'data/fasady.json','w'),separators=(',',':'));print(len(out['b']),'budynkow')
