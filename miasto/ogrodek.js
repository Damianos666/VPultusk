// Ogródek Jordanowski naprzeciw synagogi, po drugiej stronie Kotlarskiej (potwierdził właściciel).
// Granica: dzisiejsza pętla alejek z OpenStreetMap; płot, drzewa i ławki według zdjęć z lat 60., rozstawienie umowne.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

export const OBWOD = [[-4.6, -87.6], [-20, -68.5], [-38, -44.6], [-51.4, -28.8], [-54, -28.2], [-66.2, -40.3], [-85.6, -61], [-86.7, -66.1], [-86.3, -67.8], [-62.7, -88], [-54.9, -93.7], [-43.3, -100.3], [-29, -105.8], [-15.9, -107.7], [-5.9, -103.7], [-2.4, -96.7], [-2.8, -90.4]];
export const wOgrodku = R => R >= 1939 && R < 2000;
const SR = [OBWOD.reduce((s, p) => s + p[0], 0) / OBWOD.length, OBWOD.reduce((s, p) => s + p[1], 0) / OBWOD.length];
const od = (p, d) => { const x = p[0] - SR[0], y = p[1] - SR[1], l = Math.hypot(x, y); return [p[0] + x / l * d, p[1] + y / l * d]; }; // od środka na zewnątrz
// drzewa: rząd wewnątrz płotu i kilka na trawniku
export const DRZEWA = [];
OBWOD.forEach((a, i) => { const b = OBWOD[(i + 1) % OBWOD.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 3; t < l; t += 9) DRZEWA.push(od([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l], -3)); });
DRZEWA.push([-30, -86], [-22, -96], [-57, -62], [-45, -70]);

export function ogrodek(H) {
  const czesci = [], gr = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), pion = new T.Vector3(0, 1, 0);
  const pudlo = (L, x, y, h, kat, dx, dh, dy) => L.push(new T.Matrix4().compose(new T.Vector3(x, H(x, y) + h, -y), q.setFromAxisAngle(pion, kat), new T.Vector3(dx, dh, dy)));
  const zelazo = [], drewno = [], mur = [];
  const P = OBWOD.map(p => od(p, .7));
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), kat = Math.atan2(b[1] - a[1], b[0] - a[0]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const brama = i % 5 === 0 ? [l / 2 - 1.3, l / 2 + 1.3] : [-1, -1], wBramie = t => t > brama[0] && t < brama[1];
    const n = Math.max(1, Math.round(l / 2.4));
    for (let k = 0; k <= n; k++) { const t = l * k / n; if (!wBramie(t)) pudlo(mur, a[0] + u[0] * t, a[1] + u[1] * t, .68, kat, .2, 1.45, .2); }
    for (let t = .2; t < l; t += .22) if (!wBramie(t)) pudlo(zelazo, a[0] + u[0] * t, a[1] + u[1] * t, .66, kat, .025, 1.05, .025);
    for (let k = 0; k < n * 3; k++) { const t = l * (k + .5) / (n * 3); if (!wBramie(t)) for (const h of [.25, 1.12]) pudlo(zelazo, a[0] + u[0] * t, a[1] + u[1] * t, h, kat, l / (n * 3) + .02, .05, .04); }
    if (i % 3 === 1) { const c = od([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], -2.6); for (const h of [.45, .5]) pudlo(drewno, c[0], c[1], h, kat, 1.7, .05, .46); pudlo(drewno, c[0], c[1], .82, kat, 1.7, .22, .06); for (const s of [-.7, .7]) pudlo(zelazo, c[0] + u[0] * s, c[1] + u[1] * s, .22, kat, .07, .46, .4); }
  });
  const kostka = new T.BoxGeometry(1, 1, 1);
  for (const [L, kol] of [[zelazo, 0x2b2e2c], [drewno, 0x6a4a2c], [mur, 0x8f8a80]]) { const m = new T.InstancedMesh(kostka, new T.MeshStandardMaterial({ color: kol, roughness: .85 }), L.length); L.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; gr.add(m); }
  return gr;
}
