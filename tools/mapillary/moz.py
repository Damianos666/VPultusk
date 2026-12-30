# kompresja mozaik s/*.pkl uzywanych w opis.txt i opis1.txt do moz/ ; argument: katalog z s/
import sys,os,json,pickle,cv2,multiprocessing as mp
LAN=json.load(open('lan.json'))
def f(j):
    r=pickle.load(open(f'{sys.argv[1]}/{j}.pkl','rb'));cv2.imwrite(f'moz/{j}.jpg',r['im'],[1,92]);cv2.imwrite(f'moz/{j}.png',(r['q']>0).astype('uint8')*255,[16,9]);json.dump([float(x) for x in r['b']],open(f'moz/{j}.json','w'));return j
if __name__=='__main__':
    W=set()
    for p in('opis.txt','opis1.txt'):
        for l in open(p):
            v=l.split()
            if v and v[0].isdigit():W.add(int(v[0]))
    J=[j for j,c in enumerate(LAN) if W&set(c) and os.path.exists(f'{sys.argv[1]}/{j}.pkl')];os.makedirs('moz',exist_ok=True)
    with mp.Pool(3) as p:print(len(J),sum(1 for _ in p.imap_unordered(f,J)))
