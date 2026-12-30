from g2 import *
import mapbox_vector_tile as Mv,cv2,multiprocessing as mp,collections
from scipy.ndimage import gaussian_filter,maximum_filter
pz=json.load(open('poz2.json'));IM={(i.get('sfm_cluster') or {}).get('id','')+str(round(i['captured_at']/1000,2)):i for i in SEL if i['id'] in pz}
def rosl(i):
    w=512;h=round(w*i['height']/i['width']);o=np.zeros((h,w),np.uint8)
    for d in json.load(open(f"d/{i['id']}.json")):
        if d['value']!='nature--vegetation':continue
        t=Mv.decode(base64.b64decode(d['geometry']),default_options={'y_coord_down':True})
        for l in t.values():
            for ft in l['features']:
                g=ft['geometry'];pp=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
                for p in pp:cv2.fillPoly(o,[np.round(np.array(r)*[w/l['extent'],h/l['extent']]).astype(np.int32) for r in p if len(r)>2],1)
    return o
def f(p):
    d=json.load(open(p));d=d[0] if isinstance(d,list) else d;r=d['reference_lla'];ox=(r['longitude']-21.0915)*K;oy=(r['latitude']-52.705)*111320
    if len(d['points'])<20:return []
    X=np.array([q['coordinates'] for q in d['points'].values()]);v=np.zeros((len(X),2));dx=np.zeros((len(X),3));zg=np.full(len(X),1e9);nz=np.zeros(len(X));cid=os.path.basename(p)[:-5]
    for s in d['shots'].values():
        i=IM.get(cid+str(round(s['capture_time'],2)))
        if not i:continue
        R=rod(s['rotation']);c=-R.T@np.array(s['translation']);cm=d['cameras'][s['camera']];f_=cm['focal'];W_,H_=i['width'],i['height'];m=max(W_,H_);q=(X-c)@R.T;ok=(q[:,2]>2)&(q[:,2]<45);z=np.where(ok,q[:,2],1);u=(f_*q[:,0]/z*m+W_/2)/W_*512;w=(f_*q[:,1]/z*m+H_/2)/W_*512;o=rosl(i);ok&=(u>1)&(u<511)&(w>1)&(w<o.shape[0]-1)
        j=np.where(ok)[0];g=o[w[j].astype(int),u[j].astype(int)];v[j,0]+=g;v[j,1]+=1;C=pz[i['id']]['C'];ww=1/q[j,2];dx[j]+=np.stack([(C[0]-c[0]-ox)*ww,(C[1]-c[1]-oy)*ww,ww],1);nz[j]+=(X[j,2]-c[2]+1.35)*ww
    k=(v[:,1]>=2)&(v[:,0]/np.maximum(v[:,1],1)>.6);return np.stack([X[k,0]+ox+dx[k,0]/dx[k,2],X[k,1]+oy+dx[k,1]/dx[k,2],nz[k]/dx[k,2]],1).tolist()
if __name__=='__main__':
    with mp.Pool(4) as p:P=np.array([q for l in p.imap_unordered(f,sorted(glob.glob('k/*.json'),key=lambda f:-os.path.getsize(f)),1) for q in l])
    np.save('rosl.npy',P);print(len(P),np.percentile(P[:,2],[5,25,50,75,95]).round(1))
