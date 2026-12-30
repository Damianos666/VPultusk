"""Podmienia teren modelu na pomiar lotniczy GUGiK (NMT 1 m, PL-1992, PL-EVRF2007-NH).

Użycie (po build_data.py): python3 tools/teren_nmt.py KATALOG_Z_PLIKAMI_ASC
Dane: Pultusk_NMT_1m_2025.zip z wydania „nmt” tego repozytorium. Koryto Narwi zostaje z poprzedniego modelu,
bo skaning mierzy lustro wody, nie dno. Wymaga numpy i scipy.
"""
import sys, glob, json, math
import numpy as np
from scipy.ndimage import map_coordinates

D = 'miasto/data/'
RZEKA = 79.0  # zero modelu w m n.p.m., jak w build_data.py
LON0, LAT0 = 21.0915, 52.705


def puwg92(lat, lon):
    a = 6378137.0; f = 1 / 298.257222101; n = f / (2 - f); k0 = 0.9993
    A = a / (1 + n) * (1 + n**2 / 4 + n**4 / 64); al = [n/2 - 2*n**2/3 + 5*n**3/16, 13*n**2/48 - 3*n**3/5, 61*n**3/240]
    phi = math.radians(lat); lam = math.radians(lon - 19); e = 2 * math.sqrt(n) / (1 + n)
    t = math.sinh(math.atanh(math.sin(phi)) - e * math.atanh(e * math.sin(phi)))
    xi = math.atan2(t, math.cos(lam)); eta = math.atanh(math.sin(lam) / math.sqrt(1 + t * t))
    N = xi + sum(al[j] * math.sin(2*(j+1)*xi) * math.cosh(2*(j+1)*eta) for j in range(3))
    E = eta + sum(al[j] * math.cos(2*(j+1)*xi) * math.sinh(2*(j+1)*eta) for j in range(3))
    return k0 * A * N - 5300000, k0 * A * E + 500000


def kafle(katalog):
    for plik in sorted(glob.glob(katalog + '/*.asc')):
        with open(plik) as h:
            hd = {}
            for _ in range(6):
                k, v = h.readline().split(); hd[k.lower()] = float(v.replace(',', '.'))
            a = np.fromstring(h.read().replace(',', '.'), sep=' ', dtype=np.float32)
        a = a.reshape(int(hd['nrows']), int(hd['ncols'])); a[a == hd.get('nodata_value', -9999)] = np.nan
        yield hd['xllcenter'], hd['yllcenter'], hd['cellsize'], a


def main(katalog):
    d = json.load(open(D + 'city.json')); x0, y0, st, nx, ny = (d[k] for k in ('x0', 'y0', 'step', 'nx', 'ny'))
    stary = np.fromfile(D + 'terrain.bin', '<i2').reshape(ny, nx) / 100
    mx = 111320 * math.cos(math.radians(LAT0))
    # oczko modelu (8 m) = średnia z 8 x 8 próbek co 1 m
    o = np.arange(8) - 3.5
    X = (x0 + st * np.arange(nx))[None, :, None, None] + o[None, None, None, :] * st / 8
    Y = (y0 + st * np.arange(ny))[:, None, None, None] + o[None, None, :, None] * st / 8
    X, Y = np.broadcast_arrays(X, Y)
    gx = np.linspace(X.min(), X.max(), 17); gy = np.linspace(Y.min(), Y.max(), 17)
    NE = np.array([[puwg92(LAT0 + y / 111320, LON0 + x / mx) for x in gx] for y in gy])
    uv = [(Y - gy[0]) / (gy[1] - gy[0]), (X - gx[0]) / (gx[1] - gx[0])]
    N = map_coordinates(NE[:, :, 0], uv, order=1); E = map_coordinates(NE[:, :, 1], uv, order=1)
    z = np.full(X.shape, np.nan)
    for ax, ay, c, a in kafle(katalog):
        col = (E - ax) / c; row = a.shape[0] - 1 - (N - ay) / c
        m = (col >= -.5) & (col <= a.shape[1] - .5) & (row >= -.5) & (row <= a.shape[0] - .5) & np.isnan(z)
        z[m] = map_coordinates(a, [row[m], col[m]], order=1, mode='nearest')
    ile = np.isfinite(z).sum((2, 3))
    nmt = np.where(ile >= 32, np.nansum(z, (2, 3)) / np.maximum(ile, 1) - RZEKA, np.nan)
    nowy = np.where(np.isfinite(nmt), np.maximum(nmt, .5), stary)
    w = np.clip((stary - .2) / 1.4, 0, 1)  # 0 = woda w starym modelu, 1 = ląd
    nowy = stary * (1 - w) + nowy * w
    np.round(nowy * 100).astype('<i2').tofile(D + 'terrain.bin')
    print('pokrycie NMT', round(float((ile >= 32).mean()), 3), 'zmiana mediana', round(float(np.median((nowy - stary)[w == 1])), 2), 'min/max', nowy.min(), nowy.max())


if __name__ == '__main__':
    main(sys.argv[1])
