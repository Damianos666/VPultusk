import json,subprocess,concurrent.futures as C,collections,math
D=json.load(open('../../miasto/data/city.json'));K=111320*math.cos(math.radians(52.705))
X0,Y0,X1,Y1=D['x0'],D['y0'],D['x0']+D['step']*D['nx'],D['y0']+D['step']*D['ny'];print('zakres modelu',X0,Y0,X1,Y1)
F='id,computed_geometry,geometry,captured_at,sequence,width,height,creator,camera_type,computed_rotation,camera_parameters,sfm_cluster,quality_score,make,model,is_pano,atomic_scale,computed_altitude'
def get(b,d=0):
    bb=','.join(f'{v:.5f}' for v in (21.0915+b[0]/K,52.705+b[1]/111320,21.0915+b[2]/K,52.705+b[3]/111320))
    for t in range(4):
        o=subprocess.run(['curl','-s','-m','40',f'https://graph.mapillary.com/images?fields={F}&limit=1000&bbox={bb}'],capture_output=True,text=True).stdout
        try:
            r=json.loads(o)['data']
            if len(r)<1000 or d>3:return r
            break
        except Exception as e:err=o[:200]
    else: print('blad',b,err)
    mx,my=(b[0]+b[2])/2,(b[1]+b[3])/2
    return sum((get(q,d+1) for q in((b[0],b[1],mx,my),(mx,b[1],b[2],my),(b[0],my,mx,b[3]),(mx,my,b[2],b[3]))),[])
A,B=max(X0,-1100),max(Y0,-900);T=[(x,y,x+200,y+200) for x in range(int(A),int(min(X1,1000)),200) for y in range(int(B),int(min(Y1,1000)),200)]
with C.ThreadPoolExecutor(12) as e:r=sum(e.map(get,T),[])
u={i['id']:i for i in r};r=list(u.values());json.dump(r,open('spis.json','w'))
import datetime
print(len(T),len(r),collections.Counter((i['creator']['username'],datetime.datetime.fromtimestamp(i['captured_at']/1000).strftime('%Y-%m')) for i in r).most_common(30))
print('poza',sum('computed_rotation' in i for i in r),collections.Counter((i['creator']['username'],i.get('camera_type'),i['width'],i['height'],i.get('model')) for i in r).most_common(12))
