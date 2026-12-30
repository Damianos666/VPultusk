import json,math,numpy as np,os,base64,glob
D=json.load(open('../../miasto/data/city.json'));Tb=np.fromfile('../../miasto/data/terrain.bin','<i2').reshape(D['ny'],D['nx'])/100
K=111320*math.cos(math.radians(52.705))
def H(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float);u=np.clip((x-D['x0'])/D['step'],0,D['nx']-1.01);v=np.clip((y-D['y0'])/D['step'],0,D['ny']-1.01);i=u.astype(int);j=v.astype(int);a=u-i;b=v-j
    return (Tb[j,i]*(1-a)+Tb[j,i+1]*a)*(1-b)+(Tb[j+1,i]*(1-a)+Tb[j+1,i+1]*a)*b
def rod(r):
    r=np.array(r,float);t=np.linalg.norm(r);k=r/t;Kx=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+math.sin(t)*Kx+(1-math.cos(t))*Kx@Kx
class Cam:
    def __init__(s,i,h=1.35,cor=(0,0,0)):
        c=i['computed_geometry']['coordinates'];s.x0=(c[0]-21.0915)*K;s.y0=(c[1]-52.705)*111320;dx,dy,th=cor;s.x=s.x0+dx;s.y=s.y0+dy;s.C=np.array([s.x,s.y,float(H(s.x,s.y))+h])
        cth,sth=math.cos(th),math.sin(th);Rz=np.array([[cth,-sth,0],[sth,cth,0],[0,0,1]]);s.R=rod(i['computed_rotation'])@Rz.T
        s.f,s.k1,s.k2=(i['camera_parameters']+[0,0])[:3];s.w,s.h=i['width'],i['height'];s.i=i;s.id=i['id'];s.t=i['captured_at']/1000;s.fw=s.R[2]
    def p(s,X,W=2048):
        q=(np.asarray(X,float)-s.C)@s.R.T;z=q[...,2];zz=np.where(z>.3,z,np.nan);x=q[...,0]/zz;y=q[...,1]/zz;r=x*x+y*y;d=np.where(r<3,1+r*(s.k1+r*s.k2),np.nan);sc=W/s.w;m=max(s.w,s.h)
        return np.stack([(s.f*d*x*m+s.w/2)*sc,(s.f*d*y*m+s.h/2)*sc],-1),z
B=D['buildings'];W=[]  # sciany: idx budynku, nr boku, a, b
for n,b in enumerate(B):
    p=[(b['p'][i]/10,b['p'][i+1]/10) for i in range(0,len(b['p']),2)]
    for k in range(len(p)):
        a,c=p[k],p[(k+1)%len(p)]
        if math.hypot(c[0]-a[0],c[1]-a[1])>.6 and -640<a[0]<520 and -500<a[1]<560:W.append((n,k,*a,*c))
W=np.array(W,float);WA=W[:,2:4];WB=W[:,4:6];WL=np.hypot(*(WB-WA).T);WU=(WB-WA)/WL[:,None];WN=np.stack([WU[:,1],-WU[:,0]],1)
SEL=json.load(open('sel.json'))

class Kam(Cam):
    def __init__(s,i,p,h=1.35):
        Cam.__init__(s,i);s.x,s.y=p['C'];s.C=np.array([s.x,s.y,float(H(s.x,s.y))+h]);s.R=np.array(p['R']);s.f=p['f'];s.fw=s.R[2];s.q=p['q']
def kamery():
    p=json.load(open('poz2.json'));return [Kam(i,p[i['id']]) for i in SEL if i['id'] in p]
