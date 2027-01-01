// Zbieracz geometrii (jeden bufor na materiał) i bryły zabytków.
import * as T from './vendor/three.min.js';
import { przystan } from './przystan.js';
import { dzwonnicaDzis } from './dzwonnica-bryla.js';
import { kolegiataDzis, KOL_BIEL, KOL_GZYMS, MIEDZ } from './kolegiata-bryla.js';
import { ratuszDzis, wiezaDzis } from './ratusz-bryla.js';
import { zamekDzis, frontonDzis, ZAMEK_KREM } from './zamek-bryla.js';
import { fronton, mostZamkowy, ozdobyWiezyczki, scena, ogrodzenie } from './zamek.js';
export const h01 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const OKNO = { brak: -1, stare: 0, drzwi: 1, nowe: 2, sklep: 3, luk: 4, male: 5, szczelina: 6, palac: 7 };

export class Zbior {
  constructor() { this.m = {}; this.cert = 0; }
  buf(n) { return this.m[n] ||= { p: [], n: [], u: [], w: [], c: [], k: [], i: [] }; }
  // v: tablica [x,h,z], uv, w=[komórka u, komórka v, typ okna, kolumna drzwi], kol=[r,g,b]
  poly(mat, v, uv, w, kol, tri = v.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) {
    const b = this.buf(mat), o = b.p.length / 3, A = v[tri[0]], B = v[tri[1]], C = v[tri[2]];
    let x = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), y = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), z = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    if (!uv) { // rzut zgodny ze spadkiem
      const hl = Math.hypot(x, z); const ux = hl > .02 ? z / hl : 1, uz = hl > .02 ? -x / hl : 0;
      const vx = y * uz - 0 * z, vy = z * ux - x * uz, vz = -y * ux;
      uv = v.map(q => [q[0] * ux + q[2] * uz, -(q[0] * vx + q[1] * vy + q[2] * vz)]);
    }
    v.forEach((q, i) => { b.p.push(q[0], q[1], q[2]); b.n.push(x, y, z); b.u.push(uv[i][0], uv[i][1]); const W = w ? w[i] || w[0] : [0, 0, -1, -1]; b.w.push(W[0], W[1], W[2], W[3]); b.c.push(kol[0], kol[1], kol[2]); b.k.push(this.cert); });
    tri.forEach(i => b.i.push(o + i));
  }
  // ściana od a do b (mapa), wnętrze po lewej
  sciana(mat, a, b, z0, z1, { kom = 2.7, pietro = 3.1, typ = -1, kol = [1, 1, 1], drzwi = -1, parter = typ, od = z0, u0 = 0, kolP = null } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05 || z1 - z0 < .05) return;
    const n = Math.max(1, Math.round(L / kom)), t = L < 1.5 ? -1 : typ, P = (h0, h1, ty, dr, kk = kol) => {
      const v0 = (h0 - od) / pietro, v1 = (h1 - od) / pietro;
      this.poly(mat, [[a[0], h0, -a[1]], [b[0], h0, -b[1]], [b[0], h1, -b[1]], [a[0], h1, -a[1]]], [[u0, h0 - od], [u0 + L, h0 - od], [u0 + L, h1 - od], [u0, h1 - od]], [[0, v0, ty, dr], [n, v0, ty, dr], [n, v1, ty, dr], [0, v1, ty, dr]], kk);
    };
    if ((parter !== typ || kolP) && t >= 0 && z1 > od + pietro) { P(z0, od + pietro, parter, drzwi, kolP || kol); P(od + pietro, z1, t, -1); } else P(z0, z1, t, drzwi);
  }
  mur(mat, r, z0, z1, o = {}) { let u0 = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; this.sciana(mat, a, b, z0, z1, { ...o, u0 }); u0 += Math.hypot(b[0] - a[0], b[1] - a[1]); }); }
  plaski(mat, r, h, kol) {
    const s = r.map(p => new T.Vector2(p[0], p[1])); const f = T.ShapeUtils.triangulateShape(s, []); const v = r.map(p => [p[0], h, -p[1]]);
    f.forEach(t => { const q = t.map(i => v[i]); const c = (r[t[1]][0] - r[t[0]][0]) * (r[t[2]][1] - r[t[0]][1]) - (r[t[1]][1] - r[t[0]][1]) * (r[t[2]][0] - r[t[0]][0]); if (c < 0) q.reverse(); this.poly(mat, q, q.map(a => [a[0], a[2]]), null, kol); });
  }
  // profil obrotowy/skalowany: [[skala, wys], ...]
  profil(mat, r, prof, kol, w) {
    const cx = r.reduce((s, p) => s + p[0], 0) / r.length, cy = r.reduce((s, p) => s + p[1], 0) / r.length;
    const R = s => r.map(p => [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s]);
    for (let i = 0; i < prof.length - 1; i++) {
      const A = R(prof[i][0]), B = R(prof[i + 1][0]), h0 = prof[i][1], h1 = prof[i + 1][1];
      A.forEach((a, j) => { const k = (j + 1) % A.length, b = A[k];
        const q = prof[i + 1][0] < .001 ? [[a[0], h0, -a[1]], [b[0], h0, -b[1]], [B[k][0], h1, -B[k][1]]] : prof[i][0] < .001 ? [[a[0], h0, -a[1]], [B[k][0], h1, -B[k][1]], [B[j][0], h1, -B[j][1]]] : [[a[0], h0, -a[1]], [b[0], h0, -b[1]], [B[k][0], h1, -B[k][1]], [B[j][0], h1, -B[j][1]]];
        this.poly(mat, q, null, w, kol); });
    }
  }
  // płaski element na ścianie a-b: środek w metrach od a, szerokość, wysokości, opcjonalny łuk
  panel(mat, a, b, t, w, z0, z1, kol, luk = 0, d = .04) {
    const u = nor(sub(b, a)), P = (s, h) => [a[0] + u[0] * (t + s) + u[1] * d, h, -(a[1] + u[1] * (t + s) - u[0] * d)], N = luk ? 8 : 1, zl = z1 - luk; if (zl > z0) this.poly(mat, [P(-w / 2, z0), P(w / 2, z0), P(w / 2, zl), P(-w / 2, zl)], null, null, kol);
    if (luk) for (let i = 0; i < N; i++) { const p = i / N * Math.PI, q = (i + 1) / N * Math.PI; this.poly(mat, [P(0, zl), P(Math.cos(p) * w / 2, zl + Math.sin(p) * luk), P(Math.cos(q) * w / 2, zl + Math.sin(q) * luk)], null, null, kol); }
  }
  dachF(mat, V, F, z, kol, sk = 1) { for (let i = 0; i < F.length; i += 3) this.poly(mat, [F[i], F[i + 1], F[i + 2]].map(k => [V[k * 3] / 10, z + V[k * 3 + 2] / 10 * sk, -V[k * 3 + 1] / 10]), null, null, kol); }
  // dach dwuspadowy na prostokącie r (0-1 dłuższy bok), szczyty z materiału ms
  dwuspad(mat, ms, r, z, wys, kol, kolS, okap = .45) {
    const [a, b, c, d] = r, m0 = mid(a, d), m1 = mid(b, c), w = dist(b, c), u = nor(sub(b, a)), v = nor(sub(d, a)), s = wys / (w / 2), P = (p, i, j, h) => [p[0] + u[0] * i + v[0] * j, h, -(p[1] + u[1] * i + v[1] * j)];
    this.poly(mat, [P(a, -.2, -okap, z - okap * s), P(b, .2, -okap, z - okap * s), P(m1, .2, 0, z + wys), P(m0, -.2, 0, z + wys)], null, null, kol);
    this.poly(mat, [P(c, .2, okap, z - okap * s), P(d, -.2, okap, z - okap * s), P(m0, -.2, 0, z + wys), P(m1, .2, 0, z + wys)], null, null, kol);
    if (ms) for (const [p, q, m] of [[b, c, m1], [d, a, m0]]) this.poly(ms, [[p[0], z, -p[1]], [q[0], z, -q[1]], [m[0], z + wys, -m[1]]], [[0, 9], [w, 9], [w / 2, 9 + wys]], null, kolS);
  }
  // lukarna na połaci: krawędź okapu a-b, pozycja t, spadek sp
  lukarna(a, b, t, ze, sp, kol, dach) {
    const u = nor(sub(b, a)), L = dist(a, b), w = .8, in0 = .55, zf = ze + in0 * sp, h = 1.35, hr = .75, P = (s, d, z) => { const e = L * t + s; return [a[0] + u[0] * e - u[1] * d, z, -(a[1] + u[1] * e + u[0] * d)]; }, gl = z => (z - ze) / sp;
    this.poly('tynk', [P(-w, in0, zf - .1), P(w, in0, zf - .1), P(w, in0, zf + h), P(-w, in0, zf + h)], [[0, 9], [1.6, 9], [1.6, 10.4], [0, 10.4]], [[.12, .12, 2, -1], [.88, .12, 2, -1], [.88, .88, 2, -1], [.12, .88, 2, -1]], kol);
    this.poly('tynk', [P(-w, in0, zf + h), P(w, in0, zf + h), P(0, in0, zf + h + hr)], [[0, 9], [1.6, 9], [.8, 9.7]], null, kol);
    const d1 = gl(zf + h), d2 = gl(zf + h + hr), v = 1.05, o = in0 - .25, dz = hr * .25 / w;
    this.poly('tynk', [P(w, in0, zf), P(w, d1, zf + h), P(w, in0, zf + h)], null, null, kol); this.poly('tynk', [P(-w, in0, zf), P(-w, in0, zf + h), P(-w, d1, zf + h)], null, null, kol);
    this.poly('dach', [P(v, o, zf + h - dz), P(v, d1, zf + h - dz), P(0, d2, zf + h + hr), P(0, o, zf + h + hr)], null, null, dach); this.poly('dach', [P(-v, d1, zf + h - dz), P(-v, o, zf + h - dz), P(0, o, zf + h + hr), P(0, d2, zf + h + hr)], null, null, dach);
  }
  // wypalona ściana o poszarpanej koronie, z grubością i pustymi oknami
  ruina(mat, r, z0, H, { ziarno = 1, min = .15, typ = 0, pietro = 3.1, kom = 2.7, kol = [1, 1, 1], gruz = [1, 1, 1], od = z0, kopiec = 1.1 }) {
    const N = r.length, G = .42; const inn = r.map((p, i) => { const a = r[(i + N - 1) % N], b = r[(i + 1) % N], e = nor(sub(p, a)), f = nor(sub(b, p)), s = Math.max(.35, 1 + (e[0] * f[0] + e[1] * f[1])); return [p[0] + (-e[1] - f[1]) / s * G, p[1] + (e[0] + f[0]) / s * G]; });
    const ciemne = kol.map(k => k * .62);
    r.forEach((a, i) => {
      const j = (i + 1) % N, b = r[j], L = dist(a, b); if (L < .1) return;
      const n = Math.max(1, Math.round(L / kom)), m = Math.max(1, Math.round(L / .75)), ty = L < 1.5 ? -1 : typ, sz = (v, w) => { const f = Math.floor(v), t = v - f; return h01(f + i * 57, ziarno + w) * (1 - t) + h01(f + 1 + i * 57, ziarno + w) * t; };
      // korona: długie całe odcinki, nagłe wyrwy, schodki co cegłę, wyższe narożniki
      const wys = t => { const d = t * L, nar = Math.max(0, 1 - Math.min(d, L - d) / 2.2), q = sz(d / 4.6, 1) * 1.25 - .12 + (sz(d / 1.3, 2) - .5) * .28 + nar * .3; return z0 + Math.round((H - z0) * Math.min(1, Math.max(min, q)) / .35) * .35 + h01(Math.round(d * 2), ziarno + i) * .55 - .2; };
      for (let k = 0; k < m; k++) {
        const t0 = k / m, t1 = (k + 1) / m, p = lerp(a, b, t0), q = lerp(a, b, t1), P = lerp(inn[i], inn[j], t0), Q = lerp(inn[i], inn[j], t1), h0 = wys(t0), h1 = wys(t1), W = (t, h) => [t * n, (h - od) / pietro, ty < 0 ? -1 : ty + 10, -1], U = (t, h) => [t * L, h - od];
        this.poly(mat, [[p[0], z0, -p[1]], [q[0], z0, -q[1]], [q[0], h1, -q[1]], [p[0], h0, -p[1]]], [U(t0, z0), U(t1, z0), U(t1, h1), U(t0, h0)], [W(t0, z0), W(t1, z0), W(t1, h1), W(t0, h0)], kol);
        this.poly(mat, [[Q[0], z0, -Q[1]], [P[0], z0, -P[1]], [P[0], h0, -P[1]], [Q[0], h1, -Q[1]]], [U(t1, z0), U(t0, z0), U(t0, h0), U(t1, h1)], [W(t1, z0), W(t0, z0), W(t0, h0), W(t1, h1)], ciemne);
        this.poly('cegla', [[p[0], h0, -p[1]], [q[0], h1, -q[1]], [Q[0], h1, -Q[1]], [P[0], h0, -P[1]]], null, null, [.75, .7, .66]);
      }
    });
    // gruz wysypany na ulicę
    if (this.H && kopiec > .5) r.forEach((a, i) => { const b = r[(i + 1) % N], L = dist(a, b), n = Math.round(L / 1.6), u = nor(sub(b, a)); if (n < 2) return; const K = k => { const t = k / n, e = lerp(a, b, t), w = Math.max(0, h01(Math.floor(k / 3) + i * 13, ziarno + 7) * 1.7 - .55) * (.6 + h01(k + i * 7, ziarno) * .8), o = .4 + w * 2.6, f = lerp(e, [e[0] + u[1] * o, e[1] - u[0] * o], .5), g2 = [e[0] + u[1] * o, e[1] - u[0] * o]; return [[e[0], this.H(...e) + w * 1.25, -e[1]], [f[0], this.H(...f) + w * .62 * (.7 + h01(k, i) * .6), -f[1]], [g2[0], this.H(...g2) - .12, -g2[1]]]; };
      for (let k = 0; k < n; k++) { const A = K(k), B = K(k + 1); for (let q = 0; q < 2; q++) { const v = [A[q + 1], B[q + 1], B[q], A[q]]; this.poly('gruz', v, v.map(z => [z[0], z[2]]), null, gruz); } } });
    // samotne kominy
    if (kopiec > .5 && N <= 8 && h01(ziarno, 41) < .6) { const m = lerp(mid(r[0], r[2]), r[1], .25), q = prost(m[0], m[1], 1.2, .75, Math.atan2(r[1][1] - r[0][1], r[1][0] - r[0][0])), h = H + 2.2 * h01(ziarno, 42); this.mur('cegla', q, z0, h, { kol: [.8, .76, .74] }); this.plaski('cegla', q, h, [.3, .3, .3]); }
    // gruz: siatka w obrysie
    const c = [r.reduce((s, p) => s + p[0], 0) / N, r.reduce((s, p) => s + p[1], 0) / N], M = 3;
    if (N <= 8) for (let i = 0; i < N; i++) for (let s = 0; s < 4; s++) { const j = (i + 1) % N, pt = (a, q) => { const e = lerp(lerp(inn[i], inn[j], a), c, q); return [e[0], z0 + .15 + kopiec * (.25 + .75 * Math.sin(q * 1.5)) * (.5 + h01(Math.round(e[0] * 1.3), Math.round(e[1] * 1.3))), -e[1]]; };
      for (let q = 0; q < M; q++) { const A = pt(s / 4, q / M), B = pt((s + 1) / 4, q / M), C = pt((s + 1) / 4, (q + 1) / M), D = pt(s / 4, (q + 1) / M); const U = [A, B, C, D].map(v => [v[0], v[2]]); if (q === M - 1) this.poly('gruz', [A, B, C], U.slice(0, 3), null, gruz); else this.poly('gruz', [A, B, C, D], U, null, gruz); } }
    else this.plaski('gruz', inn, z0 + .5, gruz);
  }
  siatki(mats, cien = true) {
    const KWARTAL = 160;
    const g = new T.Group();
    for (const n in this.m) { const b = this.m[n], q = new T.BufferGeometry(), F = (k, a, s) => q.setAttribute(k, new T.Float32BufferAttribute(a, s));
      F('position', b.p, 3); F('normal', b.n, 3); F('uv', b.u, 2); F('aw', b.w, 4); F('color', b.c, 3); F('ak', b.k, 1);
      // duże siatki dzielimy na kwartały, żeby karta graficzna pomijała to, co poza kadrem; wierzchołki są wspólne
      const kw = new Map(); if (b.i.length < 9000) kw.set(0, b.i); else for (let t = 0; t < b.i.length; t += 3) { const o = b.i[t] * 3, k = Math.floor(b.p[o] / KWARTAL) * 1000 + Math.floor(b.p[o + 2] / KWARTAL); let L = kw.get(k); if (!L) kw.set(k, L = []); L.push(b.i[t], b.i[t + 1], b.i[t + 2]); }
      for (const I of kw.values()) { const czesc = new T.BufferGeometry(); for (const a in q.attributes) czesc.setAttribute(a, q.attributes[a]);
        czesc.setIndex(b.p.length > 196605 ? new T.Uint32BufferAttribute(I, 1) : new T.Uint16BufferAttribute(I, 1));
        const box = new T.Box3(), v = new T.Vector3(); for (const i of I) box.expandByPoint(v.fromArray(b.p, i * 3)); czesc.boundingBox = box; czesc.boundingSphere = box.getBoundingSphere(new T.Sphere());
        const m = new T.Mesh(czesc, mats[n]); m.castShadow = m.receiveShadow = cien; m.name = n; g.add(m); } }
    return g;
  }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], nor = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
export const nkat = (x, y, r, n, o = 0) => Array.from({ length: n }, (_, i) => { const a = o + i / n * Math.PI * 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
export const prost = (x, y, l, w, o = 0) => [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(([a, b]) => [x + a * Math.cos(o) - b * Math.sin(o), y + a * Math.sin(o) + b * Math.cos(o)]);

const BIEL = [1, .985, .94], KREM = [1, .93, .76], ZOLTY = [.98, .83, .52], PATYNA = [.34, .52, .45], DACH = [.62, .66, .68], CEG = [1, 1, 1], CIEM = [.3, .32, .32];

/** Cerkiew św. Trójcy (1905-1925): proporcje ze zdjęcia od południa, wielkość w metrach oszacowana, barwy przypuszczalne.
 *  u: metry na wschód od środka kopuły, v: na północ. */
export const CERKIEW = [-481.5, 296.7];
function cerkiew(g, H) {
  const [X, Y] = CERKIEW, z = Math.min(...[[-21, -5], [-21, 5], [14, -5], [14, 5], [0, -8], [0, 8]].map(([u, v]) => H(X + u, Y + v))) - .2;
  const SC = [1, .88, .66], BI = [1, .97, .9], DA = [.27, .3, .33], KOP = [.24, .36, .31], ZL = [.62, .46, .22], OTW = [.05, .045, .05];
  const P = (u, v, h) => [X + u, z + h, -(Y + v)], Q = (u0, u1, v0, v1) => [[X + u0, Y + v0], [X + u1, Y + v0], [X + u1, Y + v1], [X + u0, Y + v1]];
  const boki = (r, f) => r.forEach((a, i) => { const b = r[(i + 1) % r.length]; f(a, b, dist(a, b), i); });
  const gzyms = (r, h, w = .25, k = BI) => g.profil('tynk', r, [[1, z + h - w], [1.035, z + h - w * .6], [1.035, z + h], [1, z + h]], k);
  const krzyz = (u, v, h, s) => { const x = X + u, y = Y + v; for (const [w, d, a, b] of [[.09, .09, 0, 2.1], [.09, .9, 1.35, 1.45], [.09, .45, 1.72, 1.8]]) g.mur('blacha', prost(x, y, w, d, 0), z + h + a * s, z + h + b * s, { kol: ZL }); };
  const cebula = (u, v, h, r, wys, kol) => { g.profil('blacha', nkat(X + u, Y + v, r, 12), [[.62, z + h], [.93, z + h + wys * .14], [1, z + h + wys * .3], [.9, z + h + wys * .5], [.56, z + h + wys * .68], [.24, z + h + wys * .83], [.06, z + h + wys], [0, z + h + wys]], kol); krzyz(u, v, h + wys - .1, r > 1.5 ? 1.15 : .9); };
  // kokosznik: półkolisty szczyt ze szpicem na ścianie o środku (u, v), skierowany w stronę n
  const luk = (u, v, n, w, h, r, grub = .16) => { const t = [-n[1], n[0]], N = 14, pkt = (i, s, d) => { const a = i / N * Math.PI, c = Math.cos(a) * w * s, q = Math.sin(a) * r * s + (i === N / 2 ? r * .12 : 0); return P(u + t[0] * c + n[0] * d, v + t[1] * c + n[1] * d, h + q); };
    for (let i = 0; i < N; i++) { g.poly('tynk', [P(u + n[0] * .05, v + n[1] * .05, h), pkt(i, 1, .05), pkt(i + 1, 1, .05)], null, null, SC); g.poly('tynk', [pkt(i, 1, grub), pkt(i + 1, 1, grub), pkt(i + 1, .8, grub), pkt(i, .8, grub)], null, null, BI); g.poly('blacha', [pkt(i, 1.03, grub + .1), pkt(i + 1, 1.03, grub + .1), pkt(i + 1, 1.03, -.3), pkt(i, 1.03, -.3)], null, null, DA); } };
  // ramię krzyża: ściany, beczkowy dach i szczyt na końcu
  const ramie = (u0, u1, v0, v1, mur, wys, osU) => { const r = Q(u0, u1, v0, v1), N = 10; g.mur('tynk', r, z, z + mur, { kol: SC }); gzyms(r, mur, .7); gzyms(r, 1.1, 1.1, [.8, .74, .62]);
    const w = (osU ? v1 - v0 : u1 - u0) / 2 + .2, m = osU ? (v0 + v1) / 2 : (u0 + u1) / 2, p = (i, k) => { const a = i / N * Math.PI, c = m + Math.cos(a) * w, h = mur + Math.sin(a) * wys; return osU ? P(k ? u1 : u0, c, h) : P(c, k ? v1 : v0, h); };
    for (let i = 0; i < N; i++) g.poly('blacha', [p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1)], null, null, DA); };
  const okna = (a, b, s, ile, co, h0, h1, w = .9) => { for (let i = 0; i < ile; i++) { const t = s + (i - (ile - 1) / 2) * co; g.panel('tynk', a, b, t, w + .45, z + h0 - .2, z + h1 + .25, BI, (w + .45) / 2, .05); g.panel('tynk', a, b, t, w, z + h0, z + h1, OTW, w / 2, .09); } };

  ramie(-12.6, -5.2, -4.8, 4.8, 9, 3.8, 1); // nawa
  ramie(4.8, 10, -4.6, 4.6, 9, 3.8, 1); // prezbiterium
  ramie(-5.3, 5.3, -8.2, 0, 9.8, 4.6, 0); ramie(-5.3, 5.3, 0, 8.2, 9.8, 4.6, 0); // transept
  for (const [v, n] of [[-8.2, -1], [8.2, 1]]) { luk(0, v, [0, n], 5.5, 9.8, 5.2, .25); for (const s of [-4.7, 4.7]) g.mur('tynk', prost(X + s, Y + v, 1.1, .7, 0), z, z + 10.2, { kol: BI }); }
  luk(10, 0, [1, 0], 4.7, 9, 3.9); luk(-12.6, 0, [-1, 0], 4.9, 9, 3.9);
  boki(Q(-5.3, 5.3, -8.2, 8.2), (a, b, L, i) => { if (i % 2 === 0) okna(a, b, L / 2, 3, 1.75, 4.2, 7.9, 1.05); });
  boki(Q(-12.6, -5.2, -4.8, 4.8), (a, b, L, i) => { if (i % 2 === 0) okna(a, b, L / 2, 3, 1.9, 3.3, 5.8); });
  boki(Q(4.8, 10, -4.6, 4.6), (a, b, L, i) => { if (i % 2 === 0) okna(a, b, L / 2, 1, 0, 3.3, 6.1, 1.1); });
  { // apsyda od wschodu
    const r = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 + i / 8 * Math.PI; return [X + 10 + Math.cos(a) * 3.9, Y + Math.sin(a) * 3.9]; });
    g.mur('tynk', r, z, z + 7.6, { kol: SC }); gzyms(r, 7.6, .5); for (let i = 1; i < 8; i += 2) okna(r[i], r[i + 1], dist(r[i], r[i + 1]) / 2, 1, 0, 3.2, 5.6, .7);
    for (let i = 0; i < 8; i++) g.poly('blacha', [[r[i][0], z + 7.6, -r[i][1]], [r[i + 1][0], z + 7.6, -r[i + 1][1]], P(10, 0, 9.9)], null, null, DA); }
  { // dzwonnica od zachodu i kruchta
    const q = Q(-17.6, -12.4, -2.7, 2.7); g.mur('tynk', q, z, z + 13.5, { kol: SC }); gzyms(q, 13.5, .8); gzyms(q, 9, .3); gzyms(q, 1.1, 1.1, [.8, .74, .62]);
    boki(q, (a, b, L, i) => { for (const [h0, h1] of [[5.2, 7], [10.3, 11.5]]) { g.panel('tynk', a, b, L / 2, 1.3, z + h0 - .2, z + h1 + .2, BI, 0, .05); g.panel('tynk', a, b, L / 2, .85, z + h0, z + h1, OTW, 0, .09); } });
    g.profil('blacha', q, [[1.04, z + 13.5], [.55, z + 15]], DA);
    const s = Q(-17, -13, -2, 2); g.mur('tynk', s, z + 13.6, z + 17, { kol: SC }); gzyms(s, 17, .4);
    const k = nkat(X - 15, Y, 2.25, 8, Math.PI / 8); g.mur('tynk', k, z + 17, z + 20.9, { kol: SC }); gzyms(k, 18, .25); gzyms(k, 20.9, .45);
    boki(k, (a, b, L) => { g.panel('tynk', a, b, L / 2, 1.3, z + 18.1, z + 20.3, BI, .65, .05); g.panel('tynk', a, b, L / 2, .9, z + 18.2, z + 20.1, OTW, .45, .09); });
    g.profil('blacha', k, [[1.08, z + 20.9], [.3, z + 27.4]], KOP); g.profil('tynk', nkat(X - 15, Y, .55, 8), [[1, z + 27], [1, z + 28.6], [1.3, z + 28.8]], SC); cebula(-15, 0, 28.7, .8, 1.9, KOP);
    const p = Q(-20.8, -17.5, -2.2, 2.2); g.mur('tynk', p, z, z + 5.8, { kol: SC }); gzyms(p, 5.8, .35); g.dwuspad('blacha', 'tynk', p, z + 5.8, 2.5, KOP, SC, .25);
    boki(p, (a, b, L, i) => { if (i !== 1) { g.panel('tynk', a, b, L / 2, 2.7, z, z + 4.6, BI, 1.35, .05); g.panel('tynk', a, b, L / 2, 2.1, z, z + 4.3, OTW, 1.05, .09); } }); }
  { // środkowy czworobok, dwa rzędy kokoszników i pięć kopuł
    const q = Q(-5.3, 5.3, -5.3, 5.3); g.mur('tynk', q, z + 9.8, z + 16.2, { kol: SC }); gzyms(q, 16.2, .9); gzyms(q, 15, .25); g.plaski('blacha', q, z + 16.2, DA);
    const s = Q(-4.3, 4.3, -4.3, 4.3); g.mur('tynk', s, z + 16.2, z + 17.9, { kol: SC }); g.plaski('blacha', s, z + 17.9, KOP);
    for (const n of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { for (const t of [-3.5, 0, 3.5]) luk(n[0] * 5.3 - n[1] * t, n[1] * 5.3 + n[0] * t, n, 1.65, 16.2, 1.6); for (const t of [-1.5, 1.5]) luk(n[0] * 4.3 - n[1] * t, n[1] * 4.3 + n[0] * t, n, 1.4, 17.9, 1.35); }
    for (const [u, v] of [[-3.3, -3.3], [3.3, -3.3], [3.3, 3.3], [-3.3, 3.3]]) { const k = nkat(X + u, Y + v, .85, 8); g.mur('tynk', k, z + 17.9, z + 21.7, { kol: SC }); gzyms(k, 19.4, .2); gzyms(k, 21.7, .35); cebula(u, v, 21.7, 1.1, 2.6, KOP); }
    const k = nkat(X, Y, 2.05, 8, Math.PI / 8); g.mur('tynk', k, z + 17.9, z + 23.2, { kol: SC }); gzyms(k, 20.2, .3); gzyms(k, 23.2, .45); boki(k, (a, b, L) => okna(a, b, L / 2, 1, 0, 20.8, 22.2, .6)); cebula(0, 0, 23.2, 2.35, 5, [.45, .3, .2]); }
  { // ogrodzenie ze zdjęć: ceglane słupki i drewniane sztachety na podmurówce
    const r = Q(-27, 19, -15, 15);
    boki(r, (a, b, L) => { const n = Math.round(L / 3.8); for (let i = 0; i < n; i++) { const p = lerp(a, b, i / n), e = lerp(a, b, (i + 1) / n), o = Math.atan2(e[1] - p[1], e[0] - p[0]), h = H(p[0], p[1]); g.mur('cegla', prost(p[0], p[1], .55, .55, o), h - .2, h + 2, {}); g.profil('dach', prost(p[0], p[1], .75, .75, o), [[1, h + 2], [0, h + 2.35]], DA);
      const m = mid(p, e), hm = H(m[0], m[1]), l = dist(p, e); g.mur('cegla', prost(m[0], m[1], l, .3, o), Math.min(h, H(e[0], e[1])) - .2, hm + .35, {}); for (const y of [.6, 1.45]) g.mur('drewno', prost(m[0], m[1], l, .07, o), hm + y, hm + y + .1, { kol: BI }); for (let s = .4; s < l - .3; s += .24) { const t = lerp(p, e, s / l); g.mur('drewno', prost(t[0], t[1], .09, .04, o), hm + .35, hm + 1.75, { kol: BI }); } } }); }
}

/** Zabytki. e: epoka, b: słownik obrysów z OSM, H(x,y): teren */
export function zabytki(g, e, b, H) {
  const R = e.rok, ring = m => { const p = b[m].p, r = []; for (let i = 0; i < p.length; i += 2) r.push([p[i] / 10, p[i + 1] / 10]); return r; };
  const min = r => Math.min(...r.map(p => H(p[0], p[1]))), avg = r => r.reduce((s, p) => s + H(p[0], p[1]), 0) / r.length;
  g.cert = 1;
  if (R < 1400) return; // przed lokacją nie ma jeszcze żadnego z tych budynków
  if (R >= 1905 && R < 1925) cerkiew(g, H);
  const iglica = (x, y, z, r, h, kol = CIEM) => { g.profil('blacha', nkat(x, y, r, 8), [[1.25, z], [1, z + h * .08], [.62, z + h * .2], [.62, z + h * .4], [.95, z + h * .43], [.5, z + h * .56], [.18, z + h * .72], [.0, z + h]], kol); };

  { // wieża ratuszowa: proporcje ze zdjęć z lat 1929-2022: czworobok do 14 m, ośmiobok do 26,5 m, dach namiotowy
    const o = -.82, x = -.8, y = 69.2, z = min(prost(x, y, 8, 7, o)) - .3, q = prost(x, y, 7.9, 6.6, o), u = R === 1945 ? [.82, .78, .76] : CEG, MUR = [.78, .72, .64], OTW = [.05, .05, .05];
    const WZ = g.wieza = new Zbior(); WZ.cert = g.cert; (g => { // osobna siatka: znika, gdy patrzymy z wnętrza wieży
    if (R > 2000) wiezaDzis(g, q, nkat(x, y, 3.72, 8, o + Math.PI / 8), z); else {
    g.mur('cegla', q, z, z + 14, { kol: u }); g.profil('cegla', q, [[1, z + 13.9], [1.02, z + 14.1], [.86, z + 15.4]], u);
    q.forEach((a, i) => { const b = q[(i + 1) % 4], L = dist(a, b); for (const h of [4.6, 9.6]) g.panel('tynk', a, b, L / 2, .5, z + h, z + h + 1.2, OTW, .25); });
    const k = nkat(x, y, 3.72, 8, o + Math.PI / 8); g.mur('cegla', k, z + 14, z + 26.4, { kol: u });
    g.profil('cegla', k, [[1, z + 20], [1.025, z + 20.15], [1.025, z + 20.35], [1, z + 20.5]], u); g.profil('cegla', k, [[1, z + 24.5], [1.035, z + 24.65], [1.035, z + 24.85], [1.02, z + 24.95]], u);
    k.forEach((a, i) => { const b = k[(i + 1) % 8], L = dist(a, b); // tynkowane blendy, okienka i fryz arkadkowy pod okapem
      for (const s of [-.62, .62]) g.panel('tynk', a, b, L / 2 + s, .72, z + 15.7, z + 19, MUR, .36); if (i % 2) g.panel('tynk', a, b, L / 2 - .62, .42, z + 16.6, z + 17.9, OTW, .2, .07);
      g.panel('tynk', a, b, L / 2, .5, z + 21.3, z + 22.4, i % 2 ? OTW : MUR, .25); if (!(i % 2)) g.panel('tynk', a, b, L / 2, .5, z + 23.2, z + 24.1, OTW, .25);
      if (R !== 1945) for (let c = 0; c < 5; c++) g.panel('tynk', a, b, L * (c + .5) / 5, .36, z + 25.1, z + 26.1, MUR, .18); });
    if (R === 1945) g.ruina('cegla', k, z + 26, z + 27.6, { ziarno: 4, typ: -1, kol: u, kopiec: .1 });
    else { const hd = R < 1950 ? 4.1 : 5.9, D = R >= 1979 ? PATYNA : R > 1800 ? [.62, .62, .6] : DACH; g.profil('blacha', k, [[.98, z + 26.35], [1.13, z + 26.4], [1.13, z + 26.6], [.55, z + 26.6 + hd * .5], [.05, z + 26.5 + hd], [0, z + 26.6 + hd]], D); g.profil('blacha', nkat(x, y, .07, 5), [[1, z + 26.4 + hd], [1, z + 27.8 + hd], [0, z + 28.2 + hd]], CIEM); }
    }
    })(WZ);
    // sąsiad wieży zmieniał się trzy razy
    const cx = -13.6, cy = 85.2, r = ring('ratusz'), zz = min(r) - .3, BI = R > 2000 ? [1.75, 1.72, 1.66] : BIEL;
    if (R >= 1950) {
      const ft = R > 2000 && b.ratusz.ft; // dziś: elewacje ze zdjęć, szczyty tylko od frontu i z tyłu
      if (ft) ratuszDzis(g, r, zz, ft, g.atlas(ft.s[0][1]));
      else { g.mur('tynk', r, zz, zz + 4.2, { typ: OKNO.palac, kom: 2.9, pietro: 4.2, kol: ZOLTY, drzwi: 3 }); g.mur('tynk', r, zz + 4.2, zz + 11.6, { typ: OKNO.palac, kom: 2.9, pietro: 3.7, kol: BIEL }); }
      if (!ft && R >= 1979 && R < 2000) { // balkon nad wejściem i boniowany parter od frontu (zdjęcie z amfibiami)
        const d = i => Math.hypot((r[i][0] + r[(i + 1) % 4][0]) / 2 + 31.8, (r[i][1] + r[(i + 1) % 4][1]) / 2 - 74.3), i = [0, 1, 2, 3].sort((a, b) => d(a) - d(b))[0], A = r[i], B = r[(i + 1) % 4], L = dist(A, B), u2 = nor(sub(B, A)), Q = (t, e) => [A[0] + u2[0] * t + u2[1] * e, A[1] + u2[1] * t - u2[0] * e];
        for (const h of [.7, 1.45, 2.2, 2.95, 3.7]) g.panel('tynk', A, B, L / 2, L, zz + h, zz + h + .07, [.55, .53, .48], 0, .07);
        const plyta = [Q(L / 2 - 2.6, 1.1), Q(L / 2 + 2.6, 1.1), Q(L / 2 + 2.6, 0), Q(L / 2 - 2.6, 0)]; g.mur('tynk', plyta, zz + 4.25, zz + 4.5, { kol: BI }); g.plaski('tynk', plyta, zz + 4.5, BI);
        for (let t = -2.55; t <= 2.56; t += .3) g.mur('blacha', prost(...Q(L / 2 + t, 1.04), .06, .06), zz + 4.5, zz + 5.4, { kol: [.1, .1, .11] });
        g.sciana('blacha', Q(L / 2 - 2.6, 1.04), Q(L / 2 + 2.6, 1.04), zz + 5.38, zz + 5.48, { kol: [.1, .1, .11] });
      }
      if (!ft) g.profil('tynk', r, [[1, zz + 4], [1.012, zz + 4.1], [1.012, zz + 4.35], [1, zz + 4.45]], BI); if (!ft) g.profil('tynk', r, [[1, zz + 11.2], [1.03, zz + 11.6], [1.03, zz + 11.9]], BI);
      g.dachF('dach', b.ratusz.v, b.ratusz.f, zz + 11.9, DACH, .52);
      const TB = ft ? 'wz_tynk' : 'tynk', KB = ft ? [.88, .87, .84] : BI;
      const s = ft ? prost(cx, cy, 10, 10, o) : prost(cx, cy, 11.6, 11.6, o); g.mur(TB, s, zz + 12.6, zz + 18.6, { kol: KB }); g.profil(TB, s, [[1, zz + 17.6], [1.03, zz + 17.8], [1.03, zz + 18], [1, zz + 18.1]], KB); g.profil(TB, s, [[1, zz + 18.4], [1.07, zz + 18.9], [1.07, zz + 19.2]], KB); g.profil('blacha', s, [[1.07, zz + 19.2], [0, zz + 19.7]], [.7, .68, .62]);
      for (let i = 0; i < 4; i++) { // tympanony z zegarem
        if (ft && i % 2) continue;
        const A = r[i], B = r[(i + 1) % 4], u2 = nor(sub(B, A)), n = [u2[1], -u2[0]], M = mid(A, B), f = (t, d) => [M[0] + u2[0] * t + n[0] * d, M[1] + u2[1] * t + n[1] * d], P = (t, d, h) => { const p = f(t, d); return [p[0], h, -p[1]]; };
        g.poly(TB, [P(-5.6, .5, zz + 11.7), P(5.6, .5, zz + 11.7), P(0, .5, zz + 15.4)], [[0, 9], [11, 9], [5.5, 13]], null, KB);
        for (const s of [-1, 1]) g.poly('dach', s < 0 ? [P(-6, .7, zz + 11.5), P(0, .7, zz + 15.6), P(0, -7, zz + 15.6), P(-6, -7, zz + 11.5)].reverse() : [P(6, .7, zz + 11.5), P(0, .7, zz + 15.6), P(0, -7, zz + 15.6), P(6, -7, zz + 11.5)], null, null, DACH);
        if (ft) { const K = [.03, .03, .035], kr = (a, r0, r1, w) => { const c = Math.sin(a), d = Math.cos(a), q = (r, s) => P(c * r + d * s, .56, zz + 13.1 + d * r - c * s); g.poly('blacha', [q(r0, w), q(r0, -w), q(r1, -w), q(r1, w)], null, null, K); }; if (i === 2) { for (let h = 0; h < 12; h++) kr(h * Math.PI / 6, .84, 1.12, h % 3 ? .04 : .08); kr(1.7, -.12, .62, .05); kr(2.45, -.15, .95, .035); } continue; }
        const C = f(0, .55), t = 1.05; for (let a = 0; a < 16; a++) { const q0 = a / 16 * 6.2832, q1 = (a + 1) / 16 * 6.2832; g.poly('blacha', [P(0, .56, zz + 13), P(Math.cos(q0) * t, .56, zz + 13 + Math.sin(q0) * t), P(Math.cos(q1) * t, .56, zz + 13 + Math.sin(q1) * t)], null, null, [.95, .95, .92]); }
      }
    } else {
      g.cert = .5; const s = prost(-10.5, 79.8, 17, 13, 2.32), z2 = min(s) - .3;
      const rem = prost(-4.9, 73.6, 26, 13, 2.32), zr = min(rem) - .3; // remiza obejmuje wieżę z dwóch stron (pocztówki z lat 1915-1936)
      if (R === 1939 || R === 1914) { const W = [1.02, .97, .86]; g.mur('tynk', rem, zr, zr + 5.6, { kol: W }); g.profil('tynk', rem, [[1, zr + 5.1], [1.012, zr + 5.25], [1.012, zr + 5.6], [.97, zr + 5.6], [.97, zr + 5]], W); const DR = g.dachRemizy = new Zbior(); DR.cert = g.cert; DR.profil('blacha', prost(-4.9, 73.6, 25, 12, 2.32), [[1, zr + 5], [.42, zr + 8.2], [0, zr + 9]], [.62, .62, .6]);
        const [A, B, C, D] = rem, wiez = (p, h, r = .62) => { const k = nkat(p[0], p[1], r, 8); g.mur('cegla', k, zr, zr + h, { kol: [1.05, .95, .88] }); g.profil('cegla', k, [[1, zr + h - .7], [1.3, zr + h - .35], [1.3, zr + h]], CEG); for (let i = 0; i < 8; i += 2) g.mur('cegla', prost(...lerp(k[i], k[(i + 1) % 8], .5), .3, .3), zr + h, zr + h + .4, {}); g.plaski('cegla', k.map(q => [p[0] + (q[0] - p[0]) * 1.3, p[1] + (q[1] - p[1]) * 1.3]), zr + h, CEG); };
        for (const p of [A, B, C, D]) wiez(p, 8.2); for (const [p, q] of [[A, B], [C, D]]) wiez(lerp(p, q, .5), 7.4, .5);
        for (const [p, q] of [[B, C], [D, A]]) { g.panel('drewno', p, q, 6.5, 2.9, zr, zr + 3.5, [.34, .26, .2], 1.3, .06); g.panel('tynk', p, q, 2.6, 1.2, zr + 1.2, zr + 3.4, [.72, .68, .6], .6); g.panel('tynk', p, q, 10.4, 1.2, zr + 1.2, zr + 3.4, [.72, .68, .6], .6); }
        for (const [p, q] of [[A, B], [C, D]]) for (const t of [3, 6.5, 10, 16, 19.5, 23]) g.panel('tynk', p, q, t, 1.1, zr + 1.4, zr + 3.4, [.07, .08, .09], .5);
        // fryz z drobnych laskowań pod gzymsem i płot wokół budynku (pocztówki z lat 1898–1915)
        rem.forEach((p, i) => { const q = rem[(i + 1) % 4], L = dist(p, q); g.panel('tynk', p, q, L / 2, L - 1.2, zr + 4, zr + 4.12, [1.15, 1.12, 1.05], 0, .12); for (let t = .9; t < L - .7; t += .62) g.panel('cegla', p, q, t, .24, zr + 4.12, zr + 5.05, [1.05, .95, .88], 0, .09); });
        if (g.H) { const P = prost(-4.9, 73.6, 34, 21, 2.32), D = [.5, .4, .3];
          P.forEach((p, i) => { const q = P[(i + 1) % 4], L = dist(p, q), n = Math.round(L / 2), u = Math.atan2(q[1] - p[1], q[0] - p[0]);
            for (let j = 0; j < n; j++) { if (i === 1 && j > n / 2 - 2 && j < n / 2 + 1) continue; const a = lerp(p, q, j / n), m = lerp(p, q, (j + .5) / n), h = g.H(m[0], m[1]); g.mur('drewno', prost(a[0], a[1], .16, .16, u), g.H(a[0], a[1]) - .2, g.H(a[0], a[1]) + 1.1, { kol: D }); for (const v of [.55, .95]) g.mur('drewno', prost(m[0], m[1], L / n, .07, u), h + v, h + v + .09, { kol: D }); } }); } }
      else if (R === 1945) g.ruina('tynk', rem, zr, zr + 6, { ziarno: 3, min: .35, typ: OKNO.luk, pietro: 5.6, kom: 4, kol: [.8, .74, .66] });
      else { const t = R === 1875 ? [.72, .66, .58] : KREM; g.mur('tynk', s, z2, z2 + 8, { typ: OKNO.palac, kom: 2.9, pietro: 4, kol: t, drzwi: 2 }); g.profil('dach', s, [[1.05, z2 + 7.8], [.55, z2 + 11.8], [.42, z2 + 13]], DACH); g.profil('dach', s, [[.42, z2 + 13], [0, z2 + 13.4]], DACH); }
      g.cert = 1;
    }
  }
  { // kolegiata
    const r = ring('kolegiata'), z = min(r) - .3, o = Math.atan2(22, 56), ux = Math.cos(o), uy = Math.sin(o), P = (s, t) => [-229 + ux * s - uy * t, 262.5 + uy * s + ux * t];
    const dzis = R > 2000, T_ = dzis ? 'wz_tynk' : 'tynk', luki = dzis ? OKNO.brak : OKNO.luk, kaplice = [], transepty = []; // dziś okna są w bryle (kolegiata-bryla.js)
    const kol = dzis ? KOL_BIEL : R === 1657 ? [.97, .9, .8] : BIEL;
    const KD = dzis ? MIEDZ : R > 1850 && R < 1950 ? [.24, .29, .33] : PATYNA, km = dzis ? 'wz_miedz' : KD === PATYNA ? 'blacha' : 'dach'; // na zdjęciu sprzed 1932 dach jest ciemny, kryty dachówką
    g.mur(T_, r, z, z + 7.6, { typ: luki, kom: 5.4, pietro: 7.6, kol }); g.dachF(km, b.kolegiata.v, b.kolegiata.f, z + 7.6, KD, .42);
    const n = [P(5, -6.2), P(42, -6.2), P(42, 6.2), P(5, 6.2)], pr = [P(42, -6), P(57, -6), P(61.5, -2.6), P(61.5, 2.6), P(57, 6), P(42, 6)];
    g.mur(T_, n, z + 6, z + 14.6, { typ: luki, kom: 5.2, pietro: 6.2, od: z + 8, kol }); g.dwuspad(km, T_, n, z + 14.6, 7.2, KD, kol);
    g.mur(T_, pr, z, z + 14.6, { typ: luki, kom: 4.6, pietro: 10.5, od: z + 3, kol });
    const A = P(41.5, 0), top = [A[0], z + 21.6, -A[1]], rr = [P(41.5, -6.6), P(57.2, -6.6), P(62.1, -2.8), P(62.1, 2.8), P(57.2, 6.6), P(41.5, 6.6)], K = P(55, 0), kt = [K[0], z + 21.6, -K[1]], G = p => [p[0], z + 14.3, -p[1]];
    g.poly(km, [G(rr[0]), G(rr[1]), kt, top], null, null, KD); g.poly(km, [G(rr[4]), G(rr[5]), top, kt], null, null, KD); for (const [i, j] of [[1, 2], [2, 3], [3, 4]]) g.poly(km, [G(rr[i]), G(rr[j]), kt], null, null, KD);
    // boczne ściany ze zdjęć z 1979 r.: pilastry i okrągłe okienka nad oknami naw
    if (R >= 1979 && R < 2000) { let o2 = ring('kolegiata'); if (o2.reduce((s, A, i) => { const B = o2[(i + 1) % o2.length]; return s + A[0] * B[1] - B[0] * A[1]; }, 0) < 0) o2 = [...o2].reverse(); // wnętrze po lewej
      o2.forEach((A, i) => { const B = o2[(i + 1) % o2.length], L = dist(A, B); if (L < 9) return; const n = Math.max(1, Math.round(L / 5.4));
        for (let k = 0; k <= n; k++) g.panel(T_, A, B, Math.min(L - .35, Math.max(.35, k * L / n)), .6, z, z + 7.4, [1.12, 1.1, 1.04], 0, .16);
        for (let k = 0; k < n; k++) { const t = (k + .5) * L / n; g.panel(T_, A, B, t, 1.15, z + 6.55, z + 7.45, [1.15, 1.13, 1.08], .45, .1); g.panel(T_, A, B, t, .75, z + 6.65, z + 7.3, [.09, .09, .1], .33, .13); } }); }
    // transept i zakrystia
    for (const s of [-1, 1]) { const c = P(37, s * 9), q = prost(c[0], c[1], 9, 9, o); transepty.push(q); g.mur(T_, q, z, z + 11.5, { typ: luki, kom: 5, pietro: 5.6, kol }); g.dwuspad(km, T_, [q[1], q[2], q[3], q[0]], z + 11.5, 3.2, KD, kol); }
    // fasada: ośmioboczne kaplice z kopułami i szczyt z wolutami
    for (const s of [-1, 1]) { const c = P(3.6, s * 8.6), q = nkat(c[0], c[1], 6, 8, o + Math.PI / 8); kaplice.push(q); g.mur(T_, q, z, z + 9.4, { typ: luki, kom: 4.8, pietro: 9.4, kol }); g.profil(T_, q, [[1, z + 9], [1.07, z + 9.4], [1.07, z + 9.8]], kol); g.profil('blacha', q, [[1.09, z + 9.7], [1, z + 10.8], [.8, z + 12.2], [.5, z + 13.2], [.2, z + 13.6]], KD === MIEDZ ? MIEDZ : PATYNA);
      // otwarta latarnia na kopule: słupki, hełm i krzyż
      const L = k => nkat(c[0], c[1], k, 8, o + Math.PI / 8); g.profil('blacha', L(1), [[1.3, z + 13.2], [1.3, z + 13.7], [.3, z + 13.75]], CIEM);
      for (const [px, py] of L(1.05)) g.mur('blacha', prost(px, py, .22, .22, o), z + 13.7, z + 15.3, { kol: CIEM });
      g.profil('blacha', L(1), [[1.3, z + 15.25], [1.3, z + 15.5], [1.05, z + 15.6], [.8, z + 16.2], [.35, z + 16.6], [0, z + 16.8]], PATYNA);
      g.mur('blacha', prost(c[0], c[1], .1, .1, o), z + 16.7, z + 18.1, { kol: CIEM }); g.mur('blacha', prost(c[0], c[1], .1, .7, o), z + 17.55, z + 17.67, { kol: CIEM }); }
    const w = [[-6.4, 0], [6.4, 0], [6.4, 14.4], [5.6, 15.4], [4.6, 16], [4.2, 17.2], [4.1, 19.6], [0, 22.2], [-4.1, 19.6], [-4.2, 17.2], [-4.6, 16], [-5.6, 15.4], [-6.4, 14.4]], f = (i, d) => { const p = P(d, -w[i][0]); return [p[0], z + w[i][1], -p[1]]; };
    const wf = T.ShapeUtils.triangulateShape(w.map(q => new T.Vector2(q[0], q[1])), []); for (const [a, c, d] of wf) { const t = [a, c, d]; const cr = (w[c][0] - w[a][0]) * (w[d][1] - w[a][1]) - (w[c][1] - w[a][1]) * (w[d][0] - w[a][0]); if (cr < 0) t.reverse(); g.poly(T_, t.map(i => f(i, 1.2)).reverse().reverse(), t.map(i => [w[i][0], w[i][1]]), null, kol); g.poly(T_, [...t].reverse().map(i => f(i, 5)), t.map(i => [w[i][0], w[i][1]]), null, kol); }
    w.forEach((_, i) => { const j = (i + 1) % w.length; if (i) g.poly(T_, [f(i, 1.2), f(i, 5), f(j, 5), f(j, 1.2)], null, null, kol); });
    // środkowa część frontu: portal, okno nad nim i podziały szczytu (według zdjęć elewacji zachodniej)
    { const sc = [P(-3.75, -5.6), P(.9, -5.6), P(.9, 5.6), P(-3.75, 5.6)], A = P(-3.75, 5.6), B = P(-3.75, -5.6), L = 11.2, SZ = [.05, .05, .06], GZ = dzis ? KOL_GZYMS : [1.14, 1.12, 1.05];
      g.mur(T_, sc, z, z + 9.4, { kol }); g.profil(T_, sc, [[1, z + 9], [1.04, z + 9.3], [1.04, z + 9.6]], kol); g.plaski('blacha', sc, z + 9.6, PATYNA);
      g.panel(T_, A, B, L / 2, 3.9, z, z + 4.55, GZ, 1.95, .05); g.panel('drewno', A, B, L / 2, 3, z, z + 4.1, [.42, .16, .12], 1.5, .09); g.panel(T_, A, B, L / 2, .08, z, z + 4, SZ, 0, .11);
      g.panel(T_, A, B, L / 2, 2.5, z + 5.5, z + 8.45, GZ, 1.25, .05); g.panel(T_, A, B, L / 2, 2, z + 5.7, z + 8.2, SZ, 1, .09);
      for (const t of [.25, 2.9, 8.3, 10.95]) g.panel(T_, A, B, t, .5, z, z + 9, GZ, 0, .07);
      const C = P(1.2, 6.4), D = P(1.2, -6.4); // lico szczytu
      for (const t of [.45, 3.9, 8.9, 12.35]) g.panel(T_, C, D, t, .6, z + 9.6, z + (t > 1 && t < 12 ? 19.4 : 14.2), GZ, 0, .08);
      for (const [h, w2] of [[14.3, 12.8], [19.5, 8.2]]) g.panel(T_, C, D, 6.4, w2, z + h, z + h + .35, GZ, 0, .12);
      g.panel(T_, C, D, 6.4, 3.7, z + 10.4, z + 14, GZ, 1.85, .05); g.panel(T_, C, D, 6.4, 3.1, z + 10.6, z + 13.7, SZ, 1.55, .09);
      if (dzis) kolegiataDzis(g, { r, n, pr, kaplice, transepty, P, z, os: o });
      if (R > 2000) { g.panel(T_, C, D, 6.4, 3.4, z + 16.1, z + 18.1, GZ, 0, .05); (g.napisy ||= []).push([C, D, z + 17.1, 'A D 1449']); } }
    // wieżyczka nad szczytem: dwie kondygnacje z prześwitami, galeryjka i iglica
    { const s = P(8.5, 0), N = k => nkat(s[0], s[1], k, 8, o + Math.PI / 8), pietro = (r, h0, h1) => { g.mur('blacha', N(r), z + h0, z + h1, { kol: CIEM }); N(r).forEach((a, i, q) => { const b = q[(i + 1) % 8]; g.panel('tynk', a, b, dist(a, b) / 2, dist(a, b) * .55, z + h0 + .7, z + h1 - .35, [.03, .03, .035], dist(a, b) * .27, .03); }); };
      pietro(1.6, 19.5, 24.6); g.profil('blacha', N(1), [[1.6, z + 24.6], [2.05, z + 24.8], [2.05, z + 25], [1.2, z + 25.05]], CIEM);
      for (const [px, py] of N(1.95)) g.mur('blacha', prost(px, py, .09, .09, o), z + 25, z + 25.9, { kol: CIEM }); g.profil('blacha', N(1), [[1.98, z + 25.85], [1.98, z + 25.95]], CIEM);
      pietro(1.15, 25, 28.6); g.profil('blacha', N(1), [[1.5, z + 28.6], [1.5, z + 28.85], [1.15, z + 29]], CIEM); iglica(s[0], s[1], z + 28.9, 1.2, 8.5); }
    const s2 = P(40, 0); iglica(s2[0], s2[1], z + 21.2, .8, 5.5);
    // dzwonnica – w osobnej siatce, żeby można ją było ukryć, gdy patrzymy z jej wnętrza
    const DZ = g.dzw = new Zbior(); DZ.cert = g.cert;
    const d0 = ring('dzwonnica'), zd = min(d0) - .3, cx = d0.reduce((q, p) => q + p[0], 0) / 4, cy = d0.reduce((q, p) => q + p[1], 0) / 4, d = d0.map(p => [cx + (p[0] - cx) * .85, cy + (p[1] - cy) * .85]), // obrys OSM jest szerszy niż na zdjęciach
      dd = R < 1700 ? KREM : [1, .95, .8], sc = k => d.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
    if (R > 2000) dzwonnicaDzis(DZ, d, cx, cy, zd); else { // dziś: detale według współczesnych zdjęć
    // proporcje ze zdjęcia sprzed 1932: zbieżny trzon z naczółkami, półkoliste okna, węższe piętro z zegarem i obelisk
    const bok = (k, f) => sc(k).forEach((a, i, r) => f(a, r[(i + 1) % 4], dist(a, r[(i + 1) % 4]))), OTW = [.05, .045, .04], GZ = [1, .96, .86];
    DZ.profil('tynk', d, [[1, zd], [.95, zd + 8.6]], dd); DZ.profil('tynk', d, [[.95, zd + 8.4], [1.02, zd + 8.8], [1.02, zd + 9.1], [.9, zd + 9.3]], GZ); DZ.profil('tynk', d, [[.9, zd + 9.2], [.87, zd + 21.2]], dd);
    for (const h of [11, 12.8, 14.6, 16.4]) DZ.profil('tynk', sc(.894 - (h - 11) * .0025), [[1, zd + h], [1.006, zd + h + .06], [1, zd + h + .12]], [.86, .8, .68]);
    DZ.profil('tynk', d, [[.87, zd + 16.9], [.9, zd + 17.05], [.9, zd + 17.3], [.87, zd + 17.4]], GZ); DZ.profil('tynk', d, [[.87, zd + 21], [.89, zd + 21.3], [1, zd + 22.2], [1, zd + 22.7], [.3, zd + 22.9]], GZ);
    bok(.95, (a, b, L) => { const u = nor(sub(b, a)), P = (t, h, e) => [a[0] + u[0] * t + u[1] * e, zd + h, -(a[1] + u[1] * t - u[0] * e)]; DZ.poly('tynk', [P(-.3, 9.1, .4), P(L + .3, 9.1, .4), P(L / 2, 11.3, .4)], null, null, GZ); DZ.poly('blacha', [P(L + .4, 9.1, .5), P(L + .4, 9.1, -.6), P(L / 2, 11.5, -.6), P(L / 2, 11.5, .5)], null, null, CIEM); DZ.poly('blacha', [P(-.4, 9.1, -.6), P(-.4, 9.1, .5), P(L / 2, 11.5, .5), P(L / 2, 11.5, -.6)], null, null, CIEM); DZ.panel('tynk', a, b, L / 2, 4.4, zd, zd + 4.6, GZ, 2.2, .3); DZ.panel('drewno', a, b, L / 2, 3, zd, zd + 3.6, [.4, .32, .25], 1.5, .33); DZ.panel('tynk', a, b, L / 2, 1.6, zd + 6, zd + 7.1, OTW, 0, .3); });
    bok(.9, (a, b, L) => { DZ.panel('tynk', a, b, L / 2, 1.5, zd + 13, zd + 14, OTW, 0, .06); DZ.panel('tynk', a, b, L / 2, 5.6, zd + 17.3, zd + 20.6, GZ, 2.8, .02); DZ.panel('tynk', a, b, L / 2, 4.3, zd + 17.5, zd + 19.7, OTW, 2.15, .06); });
    if (R === 1945) { DZ.cert = .5; DZ.ruina('cegla', sc(.42), zd + 22.7, zd + 25.6, { ziarno: 8, typ: -1, kopiec: .1 }); DZ.cert = 1; }
    else { DZ.profil('tynk', sc(.42), [[1, zd + 22.7], [.96, zd + 28.2]], dd); DZ.profil('tynk', sc(.42), [[.96, zd + 28], [1.22, zd + 28.7], [1.22, zd + 29.1], [.3, zd + 29.3]], GZ); bok(.42, (a, b, L) => { DZ.panel('tynk', a, b, L / 2, 1.7, zd + 24.6, zd + 26.3, R > 1950 ? BIEL : OTW, 0, .06); });
      DZ.profil('blacha', sc(.17), [[1.1, zd + 29.2], [1.1, zd + 29.5], [.85, zd + 29.6], [.45, zd + 35.2], [0, zd + 35.4]], CIEM); DZ.profil('blacha', nkat(cx, cy, .32, 8), [[.2, zd + 35.2], [1, zd + 35.5], [.2, zd + 35.9], [.15, zd + 37.2], [0, zd + 37.2]], CIEM); }
    // według zdjęć: żaluzje w oknach, pasy boniowania, krzyż na iglicy i znak wody z 1958 r.
    if (R > 1700) bok(.9, (a, b, L) => { for (let h = 17.62; h < 19.55; h += .26) DZ.panel('drewno', a, b, L / 2, 2 * Math.sqrt(2.15 ** 2 - (h - 17.55) ** 2), zd + h, zd + h + .12, [.62, .34, .24], 0, .09); });
    if (R > 1700) bok(.945, (a, b, L) => { for (let h = .9; h < 8.2; h += .75) DZ.panel('tynk', a, b, L / 2, L - .5, zd + h, zd + h + .06, [.78, .72, .6], 0, .02 + (8.6 - h) * .02); });
    if (R !== 1945) { DZ.mur('blacha', prost(cx, cy, .09, .09, .8), zd + 37.1, zd + 38.4, { kol: CIEM }); DZ.mur('blacha', prost(cx, cy, .09, .65, .8), zd + 37.85, zd + 37.96, { kol: CIEM }); }
    }
  }
  { // zamek
    const r = ring('zamek'), z = min(r) - .6, zg = avg(r), w = prost(190.2, -149, 7.2, 7.2, 1.42);
    const spal = R === 1945, kol = R === 1657 ? [.95, .84, .7] : R === 1979 ? [.78, .74, .68] : BIEL;
    if (spal) g.ruina('tynk', r, z, zg + 8.6, { ziarno: 11, min: .72, typ: OKNO.stare, pietro: 3.7, kom: 3, kol: [.72, .66, .6], od: zg });
    else { if (R > 2000) { g.mur('wz_tynk', r, z, zg + 8, { kol: ZAMEK_KREM }); zamekDzis(g, r, zg); } else { g.mur('tynk', r, z, zg + 8, { typ: OKNO.palac, kom: 3, pietro: 3.8, od: zg, kol }); g.profil('tynk', r, [[1, zg + 7.8], [1, zg + 8]], kol); } g.dachF('dach', b.zamek.v, b.zamek.f, zg + 8, DACH, .95);
      if (R >= 1806 && R <= 1945) { const v = b.zamek.v, stoja = []; // kominy wzdłuż kalenicy, co ok. 9 m (zdjęcie z 1945 r.)
        for (let i = 0; i < v.length; i += 3) { const x = v[i] / 10, y = v[i + 1] / 10, h = v[i + 2] / 10; if (h < 3 || stoja.some(([a, c]) => Math.hypot(a - x, c - y) < 9)) continue; stoja.push([x, y]);
          const q = prost(x, y, .9, .6), dol = zg + 8 + h * .95 - .5; g.mur('tynk', q, dol, dol + 1.7, { kol: [.8, .76, .7] }); g.profil('blacha', q, [[1.2, dol + 1.7], [1.2, dol + 1.85], [0, dol + 1.85]], CIEM); } }
      if (R === 1657) g.cert = .5;
      if (R >= 1989 || R === 1657) { const c = R === 1657; g.mur(c ? 'cegla' : 'tynk', w, z, zg + 19, { typ: OKNO.szczelina, kom: 3.6, pietro: 4.7, od: zg, kol: c ? CEG : BIEL }); g.profil('tynk', w, [[1, zg + 18.4], [1.1, zg + 19], [1.1, zg + 19.6]], BIEL); g.profil('dach', w, [[1.22, zg + 19.3], [.5, zg + 23.6], [0, zg + 27.5]], DACH); }
      g.cert = 1; }
    for (const m of ['bramna1', 'bramna2']) { const q = ring(m), zz = min(q) - .5, c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), k = nkat(c[0], c[1], 1.9, 14); if (spal) g.ruina('cegla', k, zz, zz + 8, { ziarno: 5, min: .4, typ: -1 }); else { g.mur('cegla', k, zz, zz + 8, {}); g.profil('dach', k, [[1.18, zz + 7.8], [0, zz + 11.6]], DACH); if (R >= 1989) ozdobyWiezyczki(g, k, zz); } }
    if (R >= 1989) { fronton(g, H, zg, R > 2000); mostZamkowy(g, H, R > 2000); if (R > 2000) frontonDzis(g, H, zg); } if (R >= 2000) { scena(g, H); ogrodzenie(g, H); przystan(g, H); }
  }
  { // kaplica św. Marii Magdaleny (po odbudowie, od 1979: własna bryła w kaplica.js)
    const r = ring('kaplica'), z = min(r) - .3;
    if (R === 1945) g.ruina('cegla', r, z, z + 6.5, { ziarno: 8, min: .06, typ: OKNO.luk, pietro: 6, kom: 4 });
    else if (R < 1979) { g.mur('cegla', r, z, z + 7, { typ: OKNO.luk, kom: 4, pietro: 7, kol: [1.05, .98, .94] }); g.dachF('dach', b.kaplica.v, b.kaplica.f, z + 7, DACH, 1.5); iglica(138.5, -71.8, z + 11.6, .8, 5); }
  }
  if (R <= 2000) { // św. Piotra i Pawła (od 2026: własna bryła w piotr.js)
    const r = ring('piotr'), z = min(r) - .3, kol = [1, .9, .72], rui = R === 1945 || R === 1875, dwie = R === 1806 || R === 1914 || R === 1939 || rui, A = [-205.6, 100.7], B = [-211, 123.4];
    if (rui) g.ruina('tynk', r, z, z + 14, { ziarno: 13, min: .6, typ: OKNO.luk, pietro: 12, kom: 5, kol: [.68, .6, .5] }); else { g.mur('tynk', r, z, z + (R === 1657 ? 8 : 13), { typ: OKNO.luk, kom: 5, pietro: 12, kol }); if (R !== 1657) g.dachF('dach', b.piotr.v, b.piotr.f, z + 13, DACH, 1); }
    for (const c of [lerp(A, B, .16), lerp(A, B, .84)]) { const q = prost(c[0] - 2.6, c[1] - .6, 6.2, 6.2, .24);
      if (dwie) { g.mur('tynk', q, z, z + 22, { typ: OKNO.luk, kom: 6, pietro: 7.3, kol: rui ? [.62, .54, .46] : kol }); for (const h of [13, 21.6]) g.profil('tynk', q, [[1, z + h - .3], [1.08, z + h], [1.08, z + h + .4], [1, z + h + .7]], BIEL); if (!rui) { g.profil('blacha', q, [[1.05, z + 22.2], [.95, z + 24], [.5, z + 26], [.32, z + 27], [.4, z + 28.2], [.1, z + 30], [0, z + 34]], PATYNA); } } }
    if (!rui && R !== 1657) { const m = mid(A, B), q = prost(m[0] + .4, m[1], 1.2, 14, .24), F = (t, h) => { const p = [m[0] + 1 + Math.sin(-.24) * t * -1 * -1, m[1] + Math.cos(.24) * t]; return [p[0], z + h, -p[1]]; }; g.mur('tynk', q, z, z + 14, { typ: OKNO.luk, kom: 4.6, pietro: 7, kol }); g.dwuspad('dach', 'tynk', [q[1], q[2], q[3], q[0]].map(p => p), z + 14, 1.2, DACH, kol, .2); }
  }
  { const r = ring('jozef'), z = min(r) - .3; if (R >= 1700 && R <= 2000) { g.mur('tynk', r, z, z + 10, { typ: OKNO.luk, kom: 5, pietro: 9, kol: BIEL }); g.dachF('dach', b.jozef.v, b.jozef.f, z + 10, DACH, 1.15); iglica(-309, -209, z + 15.5, .9, 6); } }
  if (R >= 1600 && R <= 2000) { const r = ring('krzyz'), z = min(r) - .3; g.mur('tynk', r, z, z + 8, { typ: OKNO.luk, kom: 5, pietro: 8, kol: BIEL }); g.dachF('dach', b.krzyz.v, b.krzyz.f, z + 8, DACH, 1.35); }
  if (R <= 2000) { const r = ring('nmp'), z = min(r) - .3; g.mur('cegla', r, z, z + 8.5, { typ: OKNO.luk, kom: 4.5, pietro: 8, kol: CEG }); g.dachF('dach', b.nmp.v, b.nmp.f, z + 8.5, DACH, 1.35); }
}
/** Dom Rzemiosła (szczyt z datą 1948): arkady w parterze, z frontu i od Świętojańskiej, według zdjęć z 1979 r. i dzisiejszych. */
export function domRzemiosla(g, front, bok, z, hh) {
  g.cert = 1; const BI = [1.18, 1.18, 1.12], SZYBA = [.06, .06, .07];
  for (const [a, b] of [front, bok]) { const L = dist(a, b), s = L / 5;
    for (let i = 0; i < 5; i++) { const t = (i + .5) * s;
      g.panel('tynk', a, b, t, 2.5, z, z + 3.35, BI, 1.25, .05); g.panel('tynk', a, b, t, 2.05, z, z + 3.12, SZYBA, 1.02, .08);
      g.panel('tynk', a, b, t, 1.4, z + 4.5, z + 6.85, BI, 0, .05); g.panel('tynk', a, b, t, 1.1, z + 4.65, z + 6.7, SZYBA, 0, .08); g.panel('tynk', a, b, t, .08, z + 4.65, z + 6.7, BI, 0, .1); g.panel('tynk', a, b, t, 1.1, z + 6.05, z + 6.12, BI, 0, .1); }
    g.panel('tynk', a, b, L / 2, L, z + 3.85, z + 4.05, BI, 0, .09); g.panel('tynk', a, b, L / 2, L, hh - .35, hh, BI, 0, .12); }
  const [a, b] = front, u = nor(sub(b, a)), n = [u[1], -u[0]], M = mid(a, b), P = (t, h) => [M[0] + u[0] * t + n[0] * .15, h, -(M[1] + u[1] * t + n[1] * .15)];
  g.poly('tynk', [P(-3.2, hh - .1), P(3.2, hh - .1), P(0, hh + 2)], [[0, 9], [6.4, 9], [3.2, 11]], null, BI);
}
