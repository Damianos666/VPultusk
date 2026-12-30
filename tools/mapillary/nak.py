import sys
from g2 import *
from PIL import Image,ImageDraw
c2=json.load(open('cor2.json'));L=[]
for i in SEL:
    k=Cam(i)
    if -200<k.x<120 and -60<k.y<260 and str(i['captured_at'])[:4]!='1598':L.append(i)
L=L[::len(L)//6][:6];o=Image.new('RGB',(2000,2250))
for n,i in enumerate(L):
    im=Image.open(f"i/{i['id']}.jpg");g=ImageDraw.Draw(im)
    for cor,col in(((0,0,0),'yellow'),(c2[i['id']][:3],'red')):
        k=Cam(i,cor=cor)
        for a,b,nn,l in zip(WA,WB,WN,WL):
            m=(a+b)/2;d=np.array([k.x,k.y])-m
            if d@nn<=0 or np.hypot(*d)>45 or l<3:continue
            z=float(H(*m));t=np.linspace(0,1,12);X=np.concatenate([[(*(a+(b-a)*s),float(H(*(a+(b-a)*s)))) for s in t],[(*a,z+6)],[(*b,z),(*b,z+6)],[(*a,z)]])
            uv,zz=k.p(X,im.width)
            for A,B2 in [(q,q+1) for q in range(11)]+[(0,12),(13,14)]:
                if np.isfinite(uv[[A,B2]]).all() and abs(uv[[A,B2]]).max()<9000:g.line([*uv[A],*uv[B2]],fill=col,width=3)
    im.thumbnail((995,745));o.paste(im,(n%2*1000,n//2*750))
o.save('nak.jpg',quality=85)
