from g2 import *
C=kamery();CP=np.array([(k.x,k.y) for k in C]);CF=np.array([k.fw[:2]/np.hypot(*k.fw[:2]) for k in C])
WIATA=np.array([(-140<a[0]<60 and 60<a[1]<240 and B[int(w[0])].get('l')==1 and WL[n]<14) and str(B[int(w[0])].get('k')) not in('x',) for n,(w,a) in enumerate(zip(W,WA))])
# wiaty: budynki parterowe w obrysie rynku
from matplotlib.path import Path as MP
q_=D['square'];ry=MP([(q_[z]/10,q_[z+1]/10) for z in range(0,len(q_),2)])
WIATA&=ry.contains_points((WA+WB)/2)
print('wiaty',WIATA.sum(),sorted({int(x) for x in W[WIATA,0]}))
def zasl(P,Q,skip):  # P(n,2)->Q(n,2) czy przecina jakas sciane
    WA_,WB_=WA[~WIATA],WB[~WIATA];d=Q-P;out=np.zeros(len(P),bool)
    e=WB_-WA_
    for s in range(0,len(P),400):
        p=P[s:s+400,None];dd=d[s:s+400,None];den=dd[...,0]*e[:,1]-dd[...,1]*e[:,0];ap=WA_-p
        with np.errstate(all='ignore'):t=(ap[...,0]*e[:,1]-ap[...,1]*e[:,0])/den;u=(ap[...,0]*dd[...,1]-ap[...,1]*dd[...,0])/den
        L=np.hypot(d[s:s+400,0],d[s:s+400,1])[:,None];h=(t>0)&(t<1-1.2/L)&(u>.0)&(u<1);out[s:s+400]=h.any(1)
    return out
V={}
for w in range(len(W)):
    if WL[w]<1.2 or WIATA[w]:continue
    n=max(2,int(WL[w]/1.0));m=WA[w]+WU[w]*WL[w]/2;near=np.where(np.hypot(*(CP-m).T)<55+WL[w]/2)[0]
    if not len(near):continue
    S=WA[w]+WU[w]*((np.arange(n)+.5)/n*WL[w])[:,None];g=[]
    for q,s in enumerate(S):
        d=CP[near]-s;r=np.hypot(*d.T);co=(d@WN[w])/r;ang=-(d*CF[near]).sum(1)/r;ok=(co>.12)&(ang>.72)&(r<50)&(r>2)
        k=near[ok];dens=1450*co[ok]/r[ok]
        if len(k):
            z=zasl(CP[k],np.repeat(s[None],len(k),0),w);g+=[(q,int(a),float(b)) for a,b,c in zip(k,dens,z) if not c]
    if g:V[w]=(n,g)
import pickle;pickle.dump(V,open('wid.pkl','wb'))
good=[w for w,(n,g) in V.items() if len({q for q,_,d in g if d>14})>.5*n];print(len(W),'widoczne',len(V),'dobre',len(good),'dlugosc m',round(WL[good].sum()),'budynkow',len({int(W[w,0]) for w in good}))
