import json,math
from PIL import Image,ImageDraw
D=json.load(open('../../miasto/data/city.json'));K=111320*math.cos(math.radians(52.705));r=json.load(open('spis.json'))
X0,Y0,X1,Y1=-560,-420,440,480;S=2;o=Image.new('RGB',(2000,1800),'white');g=ImageDraw.Draw(o);q=lambda x,y:((x-X0)*S,(Y1-y)*S)
for b in D['buildings']:
    p=b['p'];g.polygon([q(p[i]/10,p[i+1]/10) for i in range(0,len(p),2)],fill=(215,215,215) if b['z']!='i' else (190,190,205))
C={'Destylator':'red','Driven2574':'blue','kietlak':'orange','Apirnus':'green','grzegorzgj':'purple','Marcin1000':'black'}
for i in sorted(r,key=lambda i:i['creator']['username']=='Destylator'):
    c=(i.get('computed_geometry') or i['geometry'])['coordinates'];x,y=q((c[0]-21.0915)*K,(c[1]-52.705)*111320);w=4 if i['creator']['username']=='Destylator' else 2;g.ellipse((x-w,y-w,x+w,y+w),fill=C.get(i['creator']['username'],'cyan'))
for k,(n,c) in enumerate(C.items()):g.text((10,10+k*24),n,fill=c,font_size=22)
o.save('pok.png')
