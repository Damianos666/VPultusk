from g2 import *
import collections
c=json.load(open('cor.json'));Q=collections.defaultdict(list)
for i in SEL:Q[i['sequence']].append(i)
o={}
for q,L in Q.items():
    L.sort(key=lambda i:i['captured_at']);C=[Cam(i) for i in L];A=np.array([c.get(k.id,[0,0,0,0,0]) for k in C]);w=np.clip(A[:,3]-.12,0,1)**1.5*np.minimum(A[:,4],300)**.5;w[np.hypot(A[:,0],A[:,1])>4]*=.05;w[abs(A[:,2])>.09]*=.05
    P=np.array([(k.x0,k.y0) for k in C])
    for n,k in enumerate(C):
        d=np.hypot(*(P-P[n]).T);g=np.exp(-(d/9)**2)*(abs(np.arange(len(C))-n)<8)*w
        s=g.sum();o[k.id]=[*((A[:,:3]*g[:,None]).sum(0)/(s+.25)),float(s)]
json.dump(o,open('cor2.json','w'));X=np.array(list(o.values()));print(np.percentile(np.hypot(X[:,0],X[:,1]),[25,50,75,95]).round(2),np.degrees(np.percentile(abs(X[:,2]),[50,95])).round(2))
