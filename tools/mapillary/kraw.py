from g2 import *
from grunt import seg,f as rzut
import cv2,os
Q=np.array(D['square']).reshape(-1,2)/10
def bok(i):
    a,b=Q[i],Q[i+1];L=np.hypot(*(b-a));u=(b-a)/L;n=np.array([-u[1],u[0]]);n=n if (Q.mean(0)-a)@n>0 else -n;return a,u,n,L
def sciana(p,n):
    w=[]
    for k in np.where(np.minimum(np.hypot(*(WA-p).T),np.hypot(*(WA+WU*WL[:,None]-p).T))<45)[0]:
        M=np.array([[n[0],-WU[k,0]],[n[1],-WU[k,1]]])
        if abs(np.linalg.det(M))<.2:continue
        s,t=np.linalg.solve(M,WA[k]-p)
        if 0<s<25 and 0<=t<=WL[k]:w.append(s)
    return min(w) if w else None
if __name__=='__main__':
    X0,Y0,S=-340,-240,4
    for i in (2,9,10):
        a,u,n,L=bok(i);print('bok',i)
        R=[]
        for k in kamery():
            r=k.C[:2]-a;t,d=r@u,r@n
            if -5<t<L+5 and -4<d<24 and abs(k.fw[:2]@u)>.85:
                a0,b0,s,_,_=rzut(k);w=sciana(k.C[:2],-n)
                # przejscie jezdnia->chodnik na zewnatrz i cokolwiek do srodka
                fw=k.fw[:2]/np.hypot(*k.fw[:2]);o=[]
                for kier in(-n,n):
                    c=[]
                    for q in np.arange(5,11,.5):
                        v=[]
                        for e in np.arange(.3,9,.25):
                            p=k.C[:2]+fw*q+kier*e;x,y=int((p[0]-X0)*S)-a0,int((p[1]-Y0)*S)-b0
                            v.append(s[y,x] if 0<=y<s.shape[0] and 0<=x<s.shape[1] else 0)
                        v=np.array(v);j=np.where((v==1)|(v==4))[0]
                        if len(j) and (v[:j[0]]==2).sum()>2:c.append(.3+j[0]*.25)
                    o.append(round(float(np.median(c)),1) if len(c)>2 else None)
                R.append((round(t),round(d,1),w and round(w,1),o[0],o[1],round(float(k.fw[:2]@u))))
        for r in sorted(R):print(*r)
