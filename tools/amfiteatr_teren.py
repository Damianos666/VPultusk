"""Wycinek terenu co 1 m przy amfiteatrze (siatka modelu co 8 m zaciera nieckę widowni i scenę).

Użycie: python3 tools/amfiteatr_teren.py KATALOG_Z_PLIKAMI_ASC  ->  miasto/data/amfiteatr.bin
"""
import sys, json, math
import numpy as np
from scipy.ndimage import map_coordinates
sys.dont_write_bytecode = True
from teren_nmt import puwg92, kafle

X0, Y0, N = -448, 212, 57  # 56 x 56 m, brzegi na węzłach siatki 8 m
d = json.load(open('miasto/data/city.json')); G = np.fromfile('miasto/data/terrain.bin', '<i2').reshape(d['ny'], d['nx']) / 100
X, Y = np.meshgrid(X0 + np.arange(N), Y0 + np.arange(N))
mx = 111320 * math.cos(math.radians(52.705))
NE = np.array([[puwg92(52.705 + y / 111320, 21.0915 + x / mx) for x, y in zip(a, b)] for a, b in zip(X, Y)])
z = np.full(X.shape, np.nan)
for ax, ay, c, a in kafle(sys.argv[1]):
    col = (NE[:, :, 1] - ax) / c; row = a.shape[0] - 1 - (NE[:, :, 0] - ay) / c
    m = (col >= -.5) & (col <= a.shape[1] - .5) & (row >= -.5) & (row <= a.shape[0] - .5) & np.isnan(z)
    z[m] = map_coordinates(a, [row[m], col[m]], order=1, mode='nearest')
assert np.isfinite(z).all(), 'brak pokrycia NMT'
zgrub = map_coordinates(G, [(Y - d['y0']) / d['step'], (X - d['x0']) / d['step']], order=1)
brzeg = np.minimum.reduce([X - X0, X0 + N - 1 - X, Y - Y0, Y0 + N - 1 - Y])
w = np.clip(brzeg / 5, 0, 1)  # na brzegu dokładnie teren modelu
(np.round((zgrub * (1 - w) + (z - 79.0) * w) * 100).astype('<i2')).tofile('miasto/data/amfiteatr.bin')
