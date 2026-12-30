from g2 import *
import mapbox_vector_tile as M,cv2,multiprocessing as mp
OK={'construction--structure--building','object--sign--store','object--sign--advertisement','object--banner','construction--barrier--wall','object--cctv-camera','object--sign--information'}
def f(i):
    q=f"m/{i['id']}.png"
    if os.path.exists(q):return 0
    w=1024;h=round(w*i['height']/i['width']);ok=np.zeros((h,w),np.uint8);zle=np.zeros((h,w),np.uint8);nb=np.zeros((h,w),np.uint8)
    for d in json.load(open(f"d/{i['id']}.json")):
        v=d['value']
        try:t=M.decode(base64.b64decode(d['geometry']),default_options={'y_coord_down':True})
        except Exception:continue
        for l in t.values():
            e=l['extent']
            for ft in l['features']:
                g=ft['geometry'];pp=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []
                for p in pp:
                    p=[np.round(np.array(r)*[w/e,h/e]).astype(np.int32) for r in p if len(r)>2]
                    if not p:continue
                    if v in OK:cv2.fillPoly(ok,p,255)
                    elif v=='nature--sky':cv2.fillPoly(nb,p,255)
                    elif v.startswith(('object--vehicle','nature--veg','human','object--support','object--traffic-sign','object--street-light','object--trash','object--bench','void--ego','object--junction')):cv2.fillPoly(zle,p,255)
    zle=cv2.dilate(zle,np.ones((9,9)));ok[zle>0]=0;ok=cv2.erode(ok,np.ones((5,5)));cv2.imwrite(q,cv2.merge([ok,zle,nb]));return 1
if __name__=='__main__':
    os.makedirs('m',exist_ok=True)
    with mp.Pool(4) as p:print(sum(p.imap_unordered(f,SEL,8)))
