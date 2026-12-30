import json,math,subprocess,os,sys,collections,concurrent.futures as C,zlib,time
K=111320*math.cos(math.radians(52.705));r=json.load(open('spis.json'))
def xy(i):
    c=i['computed_geometry']['coordinates'];return (c[0]-21.0915)*K,(c[1]-52.705)*111320
S=[]
for i in r:
    if 'computed_rotation' not in i or 'computed_geometry' not in i:continue
    x,y=xy(i)
    if -560<x<440 and -420<y<480 and i['creator']['username']!='Driven2574':S.append(i)
json.dump(S,open('sel.json','w'));print(len(S),collections.Counter((i['creator']['username'],str(i['captured_at'])[:4]) for i in S))
Q=collections.Counter(i['sfm_cluster']['id'] for i in S if i.get('sfm_cluster'));print('klastry',len(Q))
os.makedirs('i',exist_ok=True);os.makedirs('k',exist_ok=True)
def kl(i):
    p=f"k/{i['sfm_cluster']['id']}.json"
    if os.path.exists(p):return 0
    try:u=i['sfm_cluster'].get('url') or json.loads(subprocess.run(['curl','-s','-m','20',f"https://graph.mapillary.com/{i['id']}?fields=sfm_cluster"],capture_output=True,text=True).stdout)['sfm_cluster']['url']
    except Exception as e:return p+' brak url'
    b=subprocess.run(['curl','-s','-m','50',u],capture_output=True).stdout
    try:
        d=zlib.decompress(b) if b[:1]==b'\x78' else b;json.loads(d);open(p,'wb').write(d);return 0
    except Exception as e:return p+str(e)[:80]+str(b[:60])
one={i['sfm_cluster']['id']:i for i in S if i.get('sfm_cluster')}
def im(i):
    p=f"i/{i['id']}.jpg"
    if os.path.exists(p) and os.path.getsize(p)>9000:return 0
    for t in range(3):
        j=subprocess.run(['curl','-s','-m','20',f"https://graph.mapillary.com/{i['id']}?fields=thumb_2048_url"],capture_output=True,text=True).stdout
        try:subprocess.run(['curl','-s','-m','40','-o',p,json.loads(j)['thumb_2048_url']]);return 0 if os.path.getsize(p)>9000 else 1
        except Exception:time.sleep(1)
    return 1
t0=time.time()
with C.ThreadPoolExecutor(24) as e:
    print('kl bledy',[q for q in e.map(kl,one.values()) if q][:4]);print('zdj bledy',sum(e.map(im,S)),round(time.time()-t0),'s')
