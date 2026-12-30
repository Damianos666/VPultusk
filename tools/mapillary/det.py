import json,subprocess,os,concurrent.futures as C,collections,time
S=json.load(open('sel.json'));os.makedirs('d',exist_ok=True)
def f(i):
    p=f"d/{i['id']}.json"
    if os.path.exists(p):return 0
    for t in range(3):
        o=subprocess.run(['curl','-s','-m','30',f"https://graph.mapillary.com/{i['id']}/detections?fields=value,geometry&limit=1000"],capture_output=True,text=True).stdout
        try:json.dump(json.loads(o)['data'],open(p,'w'));return 0
        except Exception:time.sleep(1)
    return 1
with C.ThreadPoolExecutor(16) as e:print('bledy',sum(e.map(f,S)))
c=collections.Counter()
for i in S:
    try:c.update({d['value'] for d in json.load(open(f"d/{i['id']}.json"))})
    except Exception:pass
print(c.most_common(45))
