"""Dokłada do modelu pas na północ (cmentarz i kościół św. Krzyża), nie zmieniając dotychczasowych danych.

Użycie (z katalogu repozytorium, jednorazowo, na danych sprzed powiększenia):
  python3 tools/dolacz_polnoc.py KATALOG_XML KATALOG_ASC
KATALOG_XML: wycinki z OSM API /map dla y od 590 do 1520 m; KATALOG_ASC: Pultusk_NMT_1m_2025 (wydanie „nmt”).
"""
import glob, json, math, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, map_coordinates
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union

sys.path.insert(0, 'tools')
from teren_nmt import puwg92, kafle, RZEKA, LON0, LAT0

XMLD, ASC = sys.argv[1], sys.argv[2]
D = 'miasto/data/'
d = json.load(open(D + 'city.json'))
x0, y0, st, nx, ny = (d[k] for k in ('x0', 'y0', 'step', 'nx', 'ny'))
assert ny == 191, 'mapa jest już powiększona'
NY = 311; X1 = x0 + st * (nx - 1); Y1 = y0 + st * (NY - 1); STARY = y0 + st * (ny - 1)

# funkcje dachów i domów bierzemy z build_data.py (bez jego części głównej)
src = open('tools/build_data.py').read()
exec(src[src.index('import glob'):src.index('from scipy.spatial')], globals())
from scipy.spatial import Delaunay, Voronoi
import xml.etree.ElementTree as ET
MX = 111320 * math.cos(math.radians(LAT0)); MY = 111270
xy = lambda lon, lat: ((lon - LON0) * MX, (lat - LAT0) * MY)
exec(src[src.index('nodes, ways, rels, ntags'):src.index('# ---------- woda')].replace('SRC', 'XMLD'))

water = [Polygon(pts(nd)).buffer(0) for nd, t in ways.values() if t.get('natural') == 'water' and nd[0] == nd[-1] and len(pts(nd)) > 3]
water += [LineString(pts(nd)).buffer(7 if t['waterway'] == 'canal' else 2) for nd, t in ways.values() if t.get('waterway') in ('canal', 'stream') and len(pts(nd)) > 1]
water = unary_union(water).intersection(box(x0 - 99, 500, X1 + 99, Y1 + 99))

# ---------- teren: nowe wiersze siatki z pomiaru GUGiK ----------
stary = np.fromfile(D + 'terrain.bin', '<i2').reshape(ny, nx) / 100
o = np.arange(8) - 3.5
X = (x0 + st * np.arange(nx))[None, :, None, None] + o[None, None, None, :] * st / 8
Y = (y0 + st * np.arange(ny, NY))[:, None, None, None] + o[None, None, :, None] * st / 8
X, Y = np.broadcast_arrays(X, Y)
gx = np.linspace(X.min(), X.max(), 17); gy = np.linspace(Y.min(), Y.max(), 17)
NE = np.array([[puwg92(LAT0 + y / 111320, LON0 + x / MX) for x in gx] for y in gy])
uv = [(Y - gy[0]) / (gy[1] - gy[0]), (X - gx[0]) / (gx[1] - gx[0])]
N = map_coordinates(NE[:, :, 0], uv, order=1); E = map_coordinates(NE[:, :, 1], uv, order=1)
z = np.full(X.shape, np.nan)
for ax, ay, c, a in kafle(ASC):
    col = (E - ax) / c; row = a.shape[0] - 1 - (N - ay) / c
    m = (col >= -.5) & (col <= a.shape[1] - .5) & (row >= -.5) & (row <= a.shape[0] - .5) & np.isnan(z)
    z[m] = map_coordinates(a, [row[m], col[m]], order=1, mode='nearest')
ile = np.isfinite(z).sum((2, 3))
nowe = np.nansum(z, (2, 3)) / np.maximum(ile, 1) - RZEKA
ok = ile >= 32
print('pokrycie NMT', round(float(ok.mean()), 4))
i = distance_transform_edt(~ok, return_distances=False, return_indices=True); nowe = nowe[i[0], i[1]]
nowe = np.maximum(nowe, .5)
# koryta wody, jak w build_data.py; przy szwie łagodne przejście ze starych wartości
S = 2; W, Hh = (X1 - x0) // S + 1, (Y1 - y0) // S + 1
im = Image.new('L', (W, Hh)); dr = ImageDraw.Draw(im)
for p in getattr(water, 'geoms', [water]):
    dr.polygon([((x - x0) / S, (y - y0) / S) for x, y in p.exterior.coords], fill=1)
    for q in p.interiors: dr.polygon([((x - x0) / S, (y - y0) / S) for x, y in q.coords], fill=0)
mk = np.asarray(im).astype(bool)
sd = (distance_transform_edt(~mk) - distance_transform_edt(mk)) * S
XX, YY = np.meshgrid(x0 + st * np.arange(nx), y0 + st * np.arange(ny, NY))
SD = map_coordinates(sd, [(YY - y0) / S, (XX - x0) / S], order=1)
k = np.clip((SD + 3) / 14, 0, 1); k = k * k * (3 - 2 * k)
nowe = np.where(SD < 11, -2.2 * (1 - k) + nowe * k, nowe)
szew = stary[-1] - nowe[0]
for j in range(6): nowe[j] += szew * (1 - (j + 1) / 7)
teren = np.vstack([stary, nowe])
np.round(teren * 100).astype('<i2').tofile(D + 'terrain.bin')

# ---------- domy ----------
exec(src[src.index('# ---------- dachy'):src.index('# ---------- budynki')])
exec(src[src.index('rdc = lambda'):src.index('for i, p, t in raw:')])
LM = {'287542386': 'krzyz'}
B, n0 = [], len(d['buildings'])
for wid, (nd, t) in ways.items():
    if not t.get('building') or t['building'] == 'no' or len(pts(nd)) < 4: continue
    P = Polygon(pts(nd)).buffer(0)
    if isinstance(P, MultiPolygon): P = max(P.geoms, key=lambda q: q.area)
    c = P.centroid
    if P.area < 9 or not (x0 + 15 < c.x < X1 - 15 and STARY - 15 <= c.y < Y1 - 15): continue
    P = P.simplify(.35); ring = ccw(list(P.exterior.coords)); A = P.area
    lv = int(t['building:levels']) if t.get('building:levels', '').isdigit() else 0
    r = h01(wid); bt = t['building']
    if wid in LM: emit(ring, wid, t, 'o', 0, 2, 'lm', 'hip', LM[wid]); continue
    q = obb(P); L, w = math.dist(q[0], q[1]), math.dist(q[1], q[2]); rect = A / (L * w)
    big = bt in ('apartments', 'retail', 'commercial', 'school', 'kindergarten', 'office', 'government', 'public', 'fire_station') or lv >= 3
    if bt == 'apartments' or lv >= 3: yr, kind = 1965, 'block'; lv = lv or 4
    elif big or A > 420: yr, kind = 1995, 'hall'; lv = lv or 1
    else: yr = 1960 if r < .62 else 1990; kind = 'house'; lv = lv or (1 if A < 70 else 2)
    if rect > .86 and w < 20 and kind == 'house': emit(ring, wid, t, 'o', yr, lv, kind, 'gable')
    elif kind in ('block', 'hall'): emit(ring, wid, t, 'o', yr, lv, kind, 'flat')
    else: emit(ring, wid, t, 'o', yr, lv, kind, 'hip')
for b in B:
    if b['p'][:2] == [-3659, 13580]: b['dzw'] = 1  # dzwonnica św. Krzyża: od 2026 własna bryła
d['buildings'] += B

# ---------- ulice, cmentarz, drzewa ----------
RW = eval(src[src.index('RW = dict') + 5:src.index('roads = []')])
roads = []
for wid, (nd, t) in ways.items():
    hw = t.get('highway'); p = pts(nd)
    if hw not in RW or len(p) < 2: continue
    ln = LineString(p); mid = ln.interpolate(.5, normalized=True)
    if not (x0 - 50 < mid.x < X1 + 50 and STARY + 50 <= mid.y < Y1 + 50): continue
    sf = 'c' if t.get('surface') in ('sett', 'cobblestone', 'paving_stones', 'paved', 'unhewn_cobblestone') else 'p' if hw in ('path', 'track') else 'a'
    roads.append(dict(p=rdc(sum(map(list, ln.simplify(.4).coords), [])), w=RW[hw], s=sf, o=int(hw in ('primary', 'secondary', 'tertiary')), b=int(t.get('bridge') == 'yes'), **({'n': t['name']} if t.get('name') else {})))
d['roads'] += roads
cm = [Polygon(pts(nd)) for nd, t in ways.values() if t.get('landuse') == 'cemetery' and nd[0] == nd[-1]]
d['cmentarz'] = [rdc(sum(map(list, p.exterior.coords[:-1]), [])) for p in cm]
blk = unary_union([Polygon(np.array(b['p']).reshape(-1, 2) / 10).buffer(1.5) for b in B if len(b['p']) > 5])
rd = unary_union([LineString(np.array(r['p']).reshape(-1, 2) / 10).buffer(r['w'] / 2 + 1.5) for r in roads])
wat = water.buffer(3); cmu = unary_union(cm)
wood = unary_union([Polygon(pts(nd)).buffer(0) for nd, t in ways.values() if (t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest' or t.get('leisure') == 'park') and nd[0] == nd[-1] and len(pts(nd)) > 3] or [Polygon()])
kosc = Point(-349, 1390).buffer(35)
trees = [(*nodes[i], .85 + .4 * h01(i)) for i, t in ntags.items() if t.get('natural') == 'tree' and x0 < nodes[i][0] < X1 and STARY < nodes[i][1] < Y1]
nt = len(trees); rng = np.random.default_rng(11)
while len(trees) < nt + 1100:
    x, y = rng.uniform(x0, X1), rng.uniform(STARY, Y1); q = Point(x, y)
    if rng.random() > (.9 if wood.contains(q) else .25 if cmu.contains(q) else .09): continue
    if wat.contains(q) or rd.contains(q) or blk.contains(q) or kosc.contains(q): continue
    trees.append((x, y, .7 + .6 * rng.random()))
d['trees'] += [[round(float(a), 1), round(float(b), 1), round(float(c), 2)] for a, b, c in trees]
d['ny'] = NY
json.dump(d, open(D + 'city.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('domy', len(B), 'ulice', len(roads), 'drzewa', len(trees), 'cmentarze', len(cm), 'teren', nowe.min(), nowe.max(), 'szew', float(np.abs(szew).max()))
print([[(b['p'][i] / 10, b['p'][i + 1] / 10) for i in range(0, len(b['p']), 2)] for b in B if b.get('m')])
