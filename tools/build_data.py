"""Buduje dane modelu 3D Pułtuska: obrysy i dachy z OpenStreetMap, teren z kafli Terrarium.

Użycie: python3 tools/build_data.py KATALOG_ŹRÓDEŁ
W katalogu: *.xml (OSM API /map) oraz t_X_Y.png (terrarium, zoom 14).
Wynik: miasto/data/city.json, miasto/data/terrain.bin
"""
import glob, hashlib, json, math, os, re, sys
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from scipy.spatial import Delaunay, Voronoi
from shapely.geometry import LineString, MultiPolygon, Point, Polygon
from shapely.ops import unary_union

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'miasto', 'data')
LON0, LAT0 = 21.0915, 52.705
MX = 111320 * math.cos(math.radians(LAT0)); MY = 111270
X0, X1, Y0, Y1, STEP = -960, 1120, -900, 620, 8
xy = lambda lon, lat: ((lon - LON0) * MX, (lat - LAT0) * MY)

nodes, ways, rels, ntags = {}, {}, {}, {}
for f in glob.glob(SRC + '/*.xml'):
    r = ET.parse(f).getroot()
    tags = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
    for n in r.findall('node'):
        nodes[n.get('id')] = xy(float(n.get('lon')), float(n.get('lat')))
        if len(n): ntags[n.get('id')] = tags(n)
    for w in r.findall('way'):
        ways[w.get('id')] = ([x.get('ref') for x in w.findall('nd')], tags(w))
    for q in r.findall('relation'):
        rels[q.get('id')] = ([(m.get('ref'), m.get('role')) for m in q.findall('member') if m.get('type') == 'way'], tags(q))
pts = lambda ids: [nodes[i] for i in ids if i in nodes]
def h01(*a): return int(hashlib.md5(repr(a).encode()).hexdigest()[:8], 16) / 0xffffffff

# ---------- woda i wyspa Starego Miasta ----------
water = []
for i, (nd, t) in ways.items():
    if t.get('natural') == 'water' and nd[0] == nd[-1] and len(pts(nd)) > 3:
        water.append(Polygon(pts(nd)).buffer(0))
canalA = LineString(pts(ways['178245133'][0])); canalB = LineString(pts(ways['39774598'][0]))
for i, (nd, t) in ways.items():
    if t.get('waterway') == 'canal' and len(pts(nd)) > 1: water.append(LineString(pts(nd)).buffer(7))
water = unary_union(water).intersection(Polygon([(X0 - 99, Y0 - 99), (X1 + 99, Y0 - 99), (X1 + 99, Y1 + 99), (X0 - 99, Y1 + 99)]))
box = Polygon([(-420, -420), (520, -420), (520, 480), (-420, 480)])
parts = box.difference(unary_union([canalA.buffer(4), canalB.buffer(4), water]))
island = next(p for p in parts.geoms if p.contains(Point(50, 20)))

# ---------- teren ----------
Z = 14; n = 2 ** Z
def dem(x, y):
    lon, lat = LON0 + x / MX, LAT0 + y / MY
    return (lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / np.pi) / 2 * n
files = {tuple(map(int, re.findall(r't_(\d+)_(\d+)', f)[0])): f for f in glob.glob(SRC + '/t_*.png')}
tx = sorted({k[0] for k in files}); ty = sorted({k[1] for k in files})
mos = np.zeros((256 * len(ty), 256 * len(tx)))
for (a, b), f in files.items():
    im = np.asarray(Image.open(f).convert('RGB')).astype(float)
    mos[(b - ty[0]) * 256:(b - ty[0] + 1) * 256, (a - tx[0]) * 256:(a - tx[0] + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
gx, gy = np.arange(X0, X1 + 1, STEP), np.arange(Y0, Y1 + 1, STEP)
XX, YY = np.meshgrid(gx, gy)
u, v = dem(XX, YY)
T = map_coordinates(mos, [(v - ty[0]) * 256 - .5, (u - tx[0]) * 256 - .5], order=1, mode='nearest')
T = gaussian_filter(T, 28 / STEP)
S = 2  # maska wody co 2 m
W, H = (X1 - X0) // S + 1, (Y1 - Y0) // S + 1
im = Image.new('L', (W, H)); d = ImageDraw.Draw(im)
for p in getattr(water, 'geoms', [water]):
    d.polygon([((x - X0) / S, (y - Y0) / S) for x, y in p.exterior.coords], fill=1)
    for q in p.interiors: d.polygon([((x - X0) / S, (y - Y0) / S) for x, y in q.coords], fill=0)
m = np.asarray(im).astype(bool)
sd = (distance_transform_edt(~m) - distance_transform_edt(m)) * S
SD = map_coordinates(sd, [(YY - Y0) / S, (XX - X0) / S], order=1)
river = 79.0  # normalny poziom piętrzenia Zalewu Zegrzyńskiego, m n.p.m. (cofka sięga Pułtuska)
T = np.maximum(T, river + 1.6)
k = np.clip((SD + 3) / 14, 0, 1); k = k * k * (3 - 2 * k)
T = np.where(SD < 11, (river - 2.2) * (1 - k) + T * k, T)
castle = Polygon(pts(ways['281166170'][0]))
cc = castle.convex_hull.centroid
def ground(x, y): return float(map_coordinates(T, [[(y - Y0) / STEP], [(x - X0) / STEP]], order=1, mode='nearest')[0])
base = ground(150, 0)
R = np.hypot(XX - cc.x, YY - cc.y)
hill = base + 3.5
kk = np.clip((78 - R) / 30, 0, 1); kk = kk * kk * (3 - 2 * kk)
T = np.where(R < 78, T * (1 - kk) + np.maximum(T, hill) * kk, T)
rynek_h = float(np.median([ground(x, y) for x, y in [(-90, 215), (-20, 140), (50, 50), (110, -10), (170, -55)]]))
print('rzeka', river, 'rynek', rynek_h, 'min/max', T.min(), T.max())
(np.round((T - river) * 100).astype('<i2')).tofile(OUT + '/terrain.bin')

# ---------- dachy ----------
def ccw(p):
    p = [tuple(q) for q in p]
    if p[0] == p[-1]: p = p[:-1]
    return p if Polygon(p).exterior.is_ccw else p[::-1]
def offset(ring, d):
    out = []
    N = len(ring)
    for i in range(N):
        a, b, c = np.array(ring[i - 1]), np.array(ring[i]), np.array(ring[(i + 1) % N])
        e1, e2 = b - a, c - b
        l1, l2 = np.hypot(*e1), np.hypot(*e2)
        if l1 < 1e-6 or l2 < 1e-6: return None
        n1, n2 = np.array([-e1[1], e1[0]]) / l1, np.array([-e2[1], e2[0]]) / l2
        s = 1 + float(n1 @ n2)
        if s < .15: return None
        out.append(tuple(b + (n1 + n2) / s * d))
    return out
def hip(ring, tan, cap=99):
    """Dach wielospadowy: kolejne odsunięcia obrysu do środka, z łączeniem zanikających krawędzi."""
    V, F = [], []
    cur = [tuple(p) for p in ring]; z = 0.; ids = []
    for p in cur: V.append((*p, 0.)); ids.append(len(V) - 1)
    ov = offset(cur, -.45)
    if ov:  # okap
        b = len(V)
        for p in ov: V.append((*p, -.45 * tan))
        for i in range(len(cur)): j = (i + 1) % len(cur); F += [(b + i, b + j, ids[j]), (b + i, ids[j], ids[i])]
    used = 0.
    for _ in range(40):
        if len(cur) < 3: break
        P = Polygon(cur)
        if not P.is_valid or P.area < .4: break
        L = [math.dist(cur[i], cur[(i + 1) % len(cur)]) for i in range(len(cur))]
        o1 = offset(cur, .001)
        if not o1: break
        L1 = [math.dist(o1[i], o1[(i + 1) % len(cur)]) for i in range(len(cur))]
        rate = [(a - b) / .001 for a, b in zip(L, L1)]
        ev = min([a / r for a, r in zip(L, rate) if r > 1e-6] or [0])
        ev = min(ev, cap - used)
        if ev <= 1e-4: break
        lo = ev * .999
        nx = offset(cur, lo)
        ok = lambda q: q and (Polygon(q).is_valid and Polygon(q).area > 0 and Polygon(q).exterior.is_ccw)
        split = False
        if not ok(nx):
            a, b = 0., lo
            for _ in range(12):
                c = (a + b) / 2
                if ok(offset(cur, c)): a = c
                else: b = c
            if a < .15: break
            lo = a * .98; nx = offset(cur, lo); split = True
        used += lo; z += lo * tan
        keep, mp = [], []
        for i, p in enumerate(nx):
            if keep and math.dist(p, keep[-1]) < .08: mp.append(len(keep) - 1)
            else: keep.append(p); mp.append(len(keep) - 1)
        if len(keep) > 1 and math.dist(keep[0], keep[-1]) < .08:
            l = len(keep) - 1; keep.pop(); mp = [0 if q == l else q for q in mp]
        nid = []
        for p in keep: V.append((*p, z)); nid.append(len(V) - 1)
        N = len(cur)
        for i in range(N):
            j = (i + 1) % N; a, b, c, e = ids[i], ids[j], nid[mp[j]], nid[mp[i]]
            F.append((a, b, c))
            if c != e: F.append((a, c, e))
        cur, ids = keep, nid
        if split or used >= cap - 1e-3: break
    capring = ids if len(ids) >= 3 and Polygon(cur).area > .4 else []
    return V, F, capring
def skel(ring, tan):
    """Dach dowolnego obrysu: wysokość = odległość od krawędzi (szkielet z diagramu Woronoja)."""
    P = Polygon(ring); ln = P.exterior; n_ = max(12, int(ln.length / .8))
    bd = [tuple(q) for q in ring]
    for i in range(len(ring)):
        a, b = np.array(ring[i]), np.array(ring[(i + 1) % len(ring)]); c = int(math.dist(a, b) / .8)
        bd += [tuple(a + (b - a) * j / c) for j in range(1, c)]
    A = np.array(bd); vo = Voronoi(A); IN = P.buffer(-.35)
    sk = []
    for (p, q), rv in zip(vo.ridge_points, vo.ridge_vertices):
        if -1 in rv: continue
        for r_ in rv:
            w = vo.vertices[r_]
            a, b = A[p] - w, A[q] - w
            if a @ b / (np.hypot(*a) * np.hypot(*b) + 1e-9) < .55 and IN.contains(Point(w)): sk.append(tuple(np.round(w, 1)))
    sk = sorted(set(sk)); Q = np.array(bd + sk); D = Delaunay(Q)
    V = [(*q, 0. if i < len(bd) else ln.distance(Point(q)) * tan) for i, q in enumerate(Q)]
    F = []
    for a, b, c in D.simplices:
        if P.contains(Point(Q[[a, b, c]].mean(0))):
            e1, e2 = Q[b] - Q[a], Q[c] - Q[a]
            if e1[0] * e2[1] - e1[1] * e2[0] < 0: b, c = c, b
            F.append((int(a), int(b), int(c)))
    ov = offset(ring, -.45)
    if ov:
        N = len(ring); b0 = len(V); V += [(*q, -.45 * tan) for q in ov]; V += [(*q, 0.) for q in ring]
        for i in range(N):
            j = (i + 1) % N; F += [(b0 + i, b0 + j, b0 + N + j), (b0 + i, b0 + N + j, b0 + N + i)]
    return V, F, []
def obb(P):
    c = list(P.minimum_rotated_rectangle.exterior.coords)[:4]
    if math.dist(c[0], c[1]) < math.dist(c[1], c[2]): c = c[1:] + c[:1]
    return ccw(c) if Polygon(c).exterior.is_ccw else (lambda q: q if math.dist(q[0], q[1]) >= math.dist(q[1], q[2]) else q[1:] + q[:1])(ccw(c))

# ---------- budynki ----------
LM = {'281142168': 'wieza', '281142170': 'ratusz', '286471228': 'kolegiata', '286471226': 'dzwonnica', '281166170': 'zamek',
      '363456677': 'kaplica', '281213230': 'piotr', '734898001': 'jozef', '363456804': 'nmp', '746409031': 'baszta',
      '746259270': 'bramna1', '746259271': 'bramna2'}
raw = []
for i, (nd, t) in ways.items():
    if t.get('building') and t['building'] != 'no' and len(pts(nd)) > 3: raw.append((i, pts(nd), t))
for i, (mem, t) in rels.items():
    if t.get('building'):
        for ref, role in mem:
            if role == 'outer' and ref in ways and ways[ref][0][0] == ways[ref][0][-1] and len(pts(ways[ref][0])) > 3: raw.append((ref, pts(ways[ref][0]), t))
B, seen = [], set()
rdc = lambda a: [round(float(q) * 10) for q in a]
def emit(ring, i, t, zone, y0, lv, kind, roof, lm=None, axis=None):
    P = Polygon(ring); tan = .78 if zone == 'i' else .62
    e = dict(p=rdc(sum(map(list, ring), [])), s=round(h01(i, len(B)), 4), z=zone, y=y0, l=lv, k=kind)
    if lm: e['m'] = lm
    if t.get('name'): e['n'] = t['name']
    if roof == 'gable':
        q = axis or obb(P)
        a, b, c, d_ = map(np.array, q)
        w = np.linalg.norm(c - b); ux = (b - a) / np.linalg.norm(b - a); uy = (d_ - a) / w
        hh = w / 2 * tan; o = .4
        m0, m1 = (a + d_) / 2, (b + c) / 2
        V = [(*(a - uy * o - ux * .25), -o * tan), (*(b - uy * o + ux * .25), -o * tan), (*(m1 + ux * .25), hh), (*(m0 - ux * .25), hh),
             (*(d_ + uy * o - ux * .25), -o * tan), (*(c + uy * o + ux * .25), -o * tan)]
        e['p'] = rdc([*a, *b, *c, *d_]); e['v'] = rdc(sum(map(list, V), [])); e['f'] = [0, 1, 2, 0, 2, 3, 5, 4, 3, 5, 3, 2]
        e['g'] = round(hh * 10)
    elif roof == 'hip':
        V, F, cap = hip(ring, tan)
        if cap and Polygon([V[q][:2] for q in cap]).area > .06 * P.area: V, F, cap = skel(ring, tan)
        e['v'] = rdc(sum(map(list, V), [])); e['f'] = [int(q) for f in F for q in f]
        if cap: e['c'] = cap
    B.append(e)
for i, p, t in raw:
    if i in seen: continue
    seen.add(i)
    P = Polygon(p).buffer(0)
    if isinstance(P, MultiPolygon): P = max(P.geoms, key=lambda q: q.area)
    c = P.centroid
    if P.area < 9 or not (X0 + 15 < c.x < X1 - 15 and Y0 + 15 < c.y < Y1 - 15): continue
    P = P.simplify(.9 if i == '281166170' else .35)
    ring = ccw(list(P.exterior.coords)); A = P.area
    lv = int(t['building:levels']) if t.get('building:levels', '').isdigit() else 0
    zone = 'i' if island.buffer(6).contains(c) else ('s' if island.distance(c) < 190 and c.x < 260 else 'o')
    bt = t['building']; r = h01(i)
    if i in LM: emit(ring, i, t, 'i' if i != '363456804' else 's', 0, lv or 2, 'lm', 'hip', LM[i]); continue
    q = obb(P); L, w = math.dist(q[0], q[1]), math.dist(q[1], q[2]); rect = A / (L * w)
    big = bt in ('apartments', 'retail', 'commercial', 'school', 'kindergarten', 'office', 'government', 'public', 'fire_station') or lv >= 3 and zone == 'o'
    if zone == 'i':
        y0 = 1955 if A > 900 or 'zkoł' in t.get('name', '') or 'Hala' in t.get('name', '') or bt in ('school', 'kindergarten') or t.get('name') in ('Scena', 'Szalet Miejski', 'Hotel Kasztel', 'Maneż') else 1600
        lv = lv or (1 if A < 60 else 2 + (r > .72))
        kind = 'old' if y0 == 1600 else 'mod'
    elif zone == 's':
        y0 = 1955 if A > 380 or big else (1700 if r < .5 else 1820 if r < .7 else 1900 if r < .85 else 1960)
        lv = lv or (1 if A < 130 else 2); kind = 'old' if y0 < 1950 else ('mod' if A > 380 else 'house')
    else:
        near = Point(-150, 0).distance(c) < 620
        if bt == 'apartments' or lv >= 3: y0, kind = 1965, 'block'; lv = lv or 4
        elif big or A > 420: y0, kind = 1995, 'hall'; lv = lv or 1
        else: y0 = 1920 if r < .18 and near else 1960 if r < .62 else 1990; kind = 'house'; lv = lv or (1 if A < 70 else 2)
    if rect > .86 and w < 20 and kind not in ('block', 'hall'):
        if zone == 'i' and L > 26 and w > 6:   # pierzeja -> osobne kamienice
            N = max(2, round(L / (11 + 4 * r)))
            cut = [0] + [(k_ + (h01(i, k_) - .5) * .3) / N for k_ in range(1, N)] + [1]
            a, b, cc_, dd = map(np.array, q)
            for k_ in range(N):
                s0, s1 = cut[k_], cut[k_ + 1]
                seg = [tuple(a + (b - a) * s0), tuple(a + (b - a) * s1), tuple(dd + (cc_ - dd) * s1), tuple(dd + (cc_ - dd) * s0)]
                emit(seg, (i, k_), t, zone, y0, lv + (0 if lv < 2 else int(h01(i, k_, 'l') > .75) - int(h01(i, k_, 'l') < .12)), kind, 'gable', axis=seg)
        else: emit(ring, i, t, zone, y0, lv, kind, 'gable')
    elif kind in ('block', 'hall') or (kind == 'mod' and w > 24): emit(ring, i, t, zone, y0, lv, kind, 'flat')
    else: emit(ring, i, t, zone, y0, lv, kind, 'hip')

# ---------- ulice, place, drzewa ----------
RW = dict(primary=9, secondary=8, tertiary=7, residential=6, unclassified=5.5, living_street=6, pedestrian=6, service=4, footway=2, path=1.6, cycleway=2.2, track=3, steps=2)
roads = []
for i, (nd, t) in ways.items():
    hw = t.get('highway'); p = pts(nd)
    if hw not in RW or len(p) < 2: continue
    ln = LineString(p); mid = ln.interpolate(.5, normalized=True)
    if not (X0 - 50 < mid.x < X1 + 50 and Y0 - 50 < mid.y < Y1 + 50): continue
    zn = 'i' if island.buffer(16).contains(mid) else 's' if island.distance(mid) < 190 and mid.x < 260 else 'o'
    sf = 'c' if t.get('surface') in ('sett', 'cobblestone', 'paving_stones', 'paved', 'unhewn_cobblestone') or (zn == 'i' and hw not in ('footway', 'path')) else 'p' if hw in ('path', 'track') else 'a'
    old = zn == 'i' and hw not in ('service',) or zn == 's' and hw in ('primary', 'secondary', 'tertiary', 'residential') or hw in ('primary', 'secondary', 'tertiary')
    if t.get('name') == 'Aleksandra Gajkowicza' and hw == 'pedestrian': old = False
    roads.append(dict(p=rdc(sum(map(list, ln.simplify(.4).coords), [])), w=RW[hw], s=sf, o=int(old), b=int(t.get('bridge') == 'yes'), **({'n': t['name']} if t.get('name') else {})))
ryn = unary_union([LineString(pts(nd)) for nd, t in ways.values() if t.get('name') == 'Rynek' and len(pts(nd)) > 1]).convex_hull.buffer(5)
blk = unary_union([Polygon(np.array(b['p']).reshape(-1, 2) / 10).buffer(1.2) for b in B if len(b['p']) > 7])
free = lambda x, y, q=3: not blk.intersects(Point(x, y).buffer(q))
trees = []
for i, t in ntags.items():
    if t.get('natural') == 'tree' and X0 < nodes[i][0] < X1 and Y0 < nodes[i][1] < Y1: trees.append((*nodes[i], .85 + .4 * h01(i)))
nt = len(trees)
rd = unary_union([LineString(np.array(r['p']).reshape(-1, 2) / 10).buffer(r['w'] / 2 + 1.5) for r in roads])
wat = water.buffer(3)
wood = unary_union([Polygon(pts(nd)).buffer(0) for nd, t in ways.values() if (t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest' or t.get('leisure') == 'park') and nd[0] == nd[-1] and len(pts(nd)) > 3] + [castle.convex_hull.buffer(55)])
rng = np.random.default_rng(7)
park = castle.convex_hull.buffer(70)
while len(trees) < nt + 170:   # park zamkowy
    a, b, c_, d_ = park.bounds; x, y = rng.uniform(a, c_), rng.uniform(b, d_); q = Point(x, y)
    if not park.contains(q) or castle.convex_hull.buffer(5).contains(q) or ryn.contains(q) or wat.contains(q) or rd.contains(q) or not free(x, y, 2): continue
    trees.append((x, y, .8 + .6 * rng.random()))
while len(trees) < nt + 2400:
    x, y = rng.uniform(X0, X1), rng.uniform(Y0, Y1); q = Point(x, y)
    inw = wood.contains(q); bank = water.distance(q) < 28
    if rng.random() > (.9 if inw else .4 if bank else .11): continue
    if castle.convex_hull.contains(q) or ryn.contains(q) or wat.contains(q) or rd.contains(q) or not free(x, y): continue
    trees.append((x, y, .7 + .6 * rng.random()))
json.dump(dict(x0=X0, y0=Y0, step=STEP, nx=len(gx), ny=len(gy), rynek=round(rynek_h - river, 2),
               buildings=B, roads=roads, trees=[[round(a, 1), round(b, 1), round(c, 2)] for a, b, c in trees],
               square=rdc(sum(map(list, ryn.simplify(.5).exterior.coords), [])),
               island=rdc(sum(map(list, island.buffer(-6).simplify(1.5).exterior.coords), []))),
          open(OUT + '/city.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(B), Counter((b['z'], b['k']) for b in B), 'drzewa OSM', nt, 'ulice', len(roads), 'rynek m2', ryn.area)
print({b['m']: (len(b['p']) // 2, [round(q / 10) for q in b['p'][:2]], max(b['v'][2::3]) / 10, len(b.get('c', []))) for b in B if 'm' in b})
