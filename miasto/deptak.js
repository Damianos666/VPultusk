// Alejki po modernizacji z 2019 r.: plac z szachownicą przed popiersiem, ławki, schodki do kanału, lilie i mural (2022).
// Wzór: zdjęcia T. Gajewskiego (plac, kanał); mural według zdjęcia z Tygodnika Pułtuskiego (30.03.2022).
import * as T from './vendor/three.min.js';
import { MURY_ALEJEK, arkada } from './mury.js';

export const PLAC = [-258.7, 7.6, 9]; // środek i promień policzone ze zdjęcia M02 (dokładność ok. 2 m), w granicach działki 140/1
const los = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const plotno = (w, h, rysuj) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rysuj(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

export function lawka(H, x, y, ku) { // ku: kierunek, w który patrzy siedzący (na mapie)
  const g = new T.Group(), drewno = new T.MeshStandardMaterial({ color: 0xa4521f, roughness: .6 }), rama = new T.MeshStandardMaterial({ color: 0x1d2022, roughness: .6, metalness: .4 });
  const p = (w, h, d, m, px, py, pz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); };
  for (let i = 0; i < 3; i++) p(1.7, .05, .13, drewno, 0, .45, -.15 + i * .15);
  for (let i = 0; i < 3; i++) p(1.7, .1, .04, drewno, 0, .58 + i * .13, -.24 - i * .025);
  for (const k of [-.8, .8]) { p(.05, .45, .05, rama, k, .22, .18); p(.05, .92, .05, rama, k, .46, -.27); p(.05, .05, .5, rama, k, .43, -.04); }
  g.position.set(x, H(x, y) + .05, -y); g.rotation.y = Math.atan2(ku[0], -ku[1]); return g;
}

function plac(H) {
  const [X, Y, R] = PLAC, K = 40, N = 14, P = [], U = [], I = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= K; i++) { const a = i / K * Math.PI * 2, r = R * j / N, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r; P.push(x, H(x, y) + .1, -y); U.push(.5 + (x - X) / (2 * R), .5 + (y - Y) / (2 * R)); }
  for (let j = 0; j < N; j++) for (let i = 0; i < K; i++) { const k = j * (K + 1) + i; I.push(k, k + K + 1, k + 1, k + 1, k + K + 1, k + K + 2); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals();
  const mapa = plotno(1024, 1024, x => {
    const m = 1024 / (2 * R);
    for (let j = 0; j < 90; j++) for (let i = -1; i < 46; i++) { x.fillStyle = ['#aaa79e', '#9f9d97', '#b2aea3', '#9b9b99'][(los(i, j) * 4) | 0]; x.fillRect(i * .42 * m + (j % 2) * .21 * m, j * .21 * m, .42 * m - 1.5, .21 * m - 1.5); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#5f6061' : '#bdbab1'; x.fillRect(512 + (i - 4) * .45 * m, 512 + (j - 4) * .45 * m, .45 * m, .45 * m); }
    x.strokeStyle = '#8f8d87'; x.lineWidth = .25 * m; x.beginPath(); x.arc(512, 512, 512 - .14 * m, 0, 7); x.stroke();
  });
  const o = new T.Mesh(q, new T.MeshStandardMaterial({ map: mapa, roughness: .92, polygonOffset: true, polygonOffsetFactor: -2 })); o.receiveShadow = true; return o;
}

// Mural „Moja rzeka” (proj. T. Goławski, 2022): układ ze zdjęcia z malowania – na wyższym murze panorama z basztą, wieżą i zamkiem nad rzeką,
// w arkadach łódź i para w strojach ludowych; rysunek uproszczony, a treść wnęk zasłoniętych na zdjęciu – umowna.
const SIN = '#2b55b0', BLE = '#8fc9ea', OLI = '#a9a52a', OLJ = '#c3bf45', BOR = '#8a1f2b', KRE = '#efe9dc', CIE = '#3b4a33', KON = '#33282a';
function fale(x, w, h, z, seed) { // rzeka i pola: szerokie, faliste pasy
  x.fillStyle = BLE; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const y = h * (.05 + i * .15), k = [SIN, KRE, BLE, OLI, SIN, BLE, OLJ][(i + seed) % 7], g = h * (.05 + los(i, seed) * .06); x.fillStyle = k; x.beginPath(); x.moveTo(-9, y); x.bezierCurveTo(w * .3, y - z, w * .6, y + z, w + 9, y - z * .3); x.lineTo(w + 9, y + g); x.bezierCurveTo(w * .6, y + z + g * 1.6, w * .3, y - z + g * 1.4, -9, y + g * .5); x.fill(); }
}
const drzewko = (x, a, b, r) => { x.fillStyle = OLJ; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = OLI; x.beginPath(); x.arc(a, b, r, -1.2, 1.9); x.fill(); x.strokeStyle = KON; x.lineWidth = 3; x.beginPath(); x.arc(a, b, r, 0, 7); x.moveTo(a, b + r); x.lineTo(a, b + r * 1.6); x.stroke(); };
const klin = (x, w, h, n, s) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * w, g = h * (.18 + los(i, s) * .2); x.fillStyle = i % 2 ? CIE : OLI; x.beginPath(); x.moveTo(a - w / n * .8, h); x.lineTo(a, h - g); x.lineTo(a + w / n * .8, h); x.fill(); } };
const wielokat = (x, k, ...p) => { x.fillStyle = k; x.strokeStyle = KON; x.lineWidth = 3; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.fill(); x.stroke(); };
function panorama(x, w, h) {
  fale(x, w, h, h * .16, 0);
  x.fillStyle = OLI; x.beginPath(); x.moveTo(0, h); x.bezierCurveTo(w * .2, h * .72, w * .7, h * .95, w, h * .74); x.lineTo(w, h); x.fill();
  wielokat(x, BOR, [w * .3, h * .9], [w * .36, h * .66], [w * .6, h * .6], [w * .66, h * .88]);
  { const a = w * .14, b = h * .42; wielokat(x, BOR, [a - 75, h * .9], [a - 75, b], [a - 50, b], [a - 50, b + 22], [a - 26, b + 22], [a - 26, b], [a, b], [a, b + 22], [a + 26, b + 22], [a + 26, b], [a + 52, b], [a + 52, b + 22], [a + 75, b + 22], [a + 75, h * .9]); x.strokeStyle = KRE; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(a, b + 50 + i * 30, 75, 9, 0, 0, Math.PI); x.stroke(); } }
  { const a = w * .47; wielokat(x, BOR, [a - 34, h * .86], [a - 34, h * .34], [a + 34, h * .34], [a + 34, h * .86]); wielokat(x, SIN, [a - 42, h * .35], [a, h * .06], [a + 42, h * .35]); x.fillStyle = KRE; for (const y of [.42, .58]) for (const d of [-16, 6]) x.fillRect(a + d, h * y, 10, 24); }
  { const a = w * .6, b = w * .86; wielokat(x, KRE, [a, h * .9], [a, h * .48], [b, h * .42], [b, h * .84]); wielokat(x, BOR, [a - 14, h * .5], [a + 40, h * .24], [b - 50, h * .2], [b + 16, h * .43]); x.fillStyle = BOR; for (let i = 0; i < 6; i++) for (const y of [.55, .7]) x.fillRect(a + 18 + i * (b - a) / 6.6, h * (y - i * .008), 13, 24); }
  for (const [a, b, r] of [[.26, .72, 30], [.38, .74, 34], [.55, .74, 28], [.9, .56, 44], [.96, .74, 32]]) drzewko(x, w * a, h * b, r);
}
function wneka(x, w, h, co) {
  fale(x, w, h, h * .1, co + 2);
  if (co === 0) { wielokat(x, BOR, [w * .1, h * .52], [w * .9, h * .46], [w * .74, h * .64], [w * .26, h * .66]); wielokat(x, KRE, [w * .5, h * .48], [w * .5, h * .16], [w * .74, h * .44]); drzewko(x, w * .2, h * .2, w * .12); drzewko(x, w * .84, h * .22, w * .1); } // łódź
  else if (co === 1) { for (const [a, b, s] of [[.36, BOR, 1], [.66, KRE, 1.12]]) { const X = w * a, t = h * .36 / s; wielokat(x, b, [X - w * .2, h], [X - w * .09, t + h * .18], [X + w * .09, t + h * .18], [X + w * .2, h]); x.fillStyle = '#e9c9a8'; x.strokeStyle = KON; x.beginPath(); x.arc(X, t + h * .08, w * .085, 0, 7); x.fill(); x.stroke(); x.fillStyle = s > 1 ? KRE : BOR; x.beginPath(); x.ellipse(X, t + h * .015, w * (s > 1 ? .17 : .1), h * .035, 0, 0, 7); x.fill(); x.stroke(); } klin(x, w, h, 6, 4); } // para w strojach ludowych
  else { klin(x, w, h, 5, co); drzewko(x, w * .3, h * .42, w * .13); drzewko(x, w * .72, h * .36, w * .1); }
}
function mural(H) {
  const gr = new T.Group(); let nr = 0;
  const obraz = (mur, a, s0, s1, h0, h1, d, rysuj) => { // kawałek lica od s0 do s1 wzdłuż muru
    const pm = 150, w = Math.round((s1 - s0) * pm), h = Math.round((h1 - h0) * pm), s = (s0 + s1) / 2, n = [a.u[1], -a.u[0]], o = new T.Mesh(new T.PlaneGeometry(s1 - s0, h1 - h0), new T.MeshStandardMaterial({ map: plotno(w, h, x => rysuj(x, w, h)), roughness: .95 }));
    o.position.set(mur.p[0] + a.u[0] * s + n[0] * d, a.z + (h0 + h1) / 2, -(mur.p[1] + a.u[1] * s + n[1] * d)); o.rotation.y = Math.atan2(n[0], -n[1]); o.receiveShadow = true; gr.add(o);
  };
  for (const mur of MURY_ALEJEK) { const a = arkada(mur, H);
    for (let i = 0; i < mur.ile; i++, nr++) { const co = [2, 3, 4, 0, 5, 1, 6][nr]; obraz(mur, a, i * a.m + a.fi / 2, (i + 1) * a.m - a.fi / 2, a.dol, a.gora, a.B + .012, (x, w, h) => wneka(x, w, h, co)); }
    if (mur.W > 3) obraz(mur, a, .04, a.l - .04, a.gora + .16, mur.W - .02, a.F + .012, panorama); }
  return gr;
}

// schodki od deptaku do wody przy moście i liście lilii przy brzegu
function brzeg(H) {
  const gr = new T.Group(), stopien = new T.MeshStandardMaterial({ color: 0xb7b2a6, roughness: .95 }), lisc = new T.MeshStandardMaterial({ color: 0x4f7d32, roughness: .7, side: T.DoubleSide });
  const u = [-.795, -.606], start = [-265.4, 5]; // od alei w stronę kanału
  let ost = 1;
  for (let d = 1.6; d < 16; d += .42) { const x = start[0] + u[0] * d, y = start[1] + u[1] * d, z = H(x, y); if (z < -.05) { ost = d; break; } ost = d; const o = new T.Mesh(new T.BoxGeometry(1.5, .3, .46), stopien); o.position.set(x, z - .04, -y); o.rotation.y = Math.atan2(u[0], -u[1]); o.receiveShadow = true; gr.add(o); }
  const kolo = new T.CircleGeometry(.22, 10, .4, Math.PI * 2 - .5); kolo.rotateX(-Math.PI / 2);
  const bx = start[0] + u[0] * (ost + 1), by = start[1] + u[1] * (ost + 1), wzdluz = [-u[1], u[0]], lilie = new T.InstancedMesh(kolo, lisc, 140), M = new T.Object3D();
  for (let i = 0; i < 140; i++) { const a = (los(i, 1) - .5) * 26, b = los(i, 2) * 2.4 - .4; M.position.set(bx + wzdluz[0] * a + u[0] * b, .04 + i * 1e-4, -(by + wzdluz[1] * a + u[1] * b)); M.rotation.y = los(i, 3) * 6.28; M.scale.setScalar(.6 + los(i, 4) * .7); M.updateMatrix(); lilie.setMatrixAt(i, M.matrix); }
  gr.add(lilie); return gr;
}

/** Ławki wokół placu: po obu stronach popiersia (północ) i wzdłuż wschodniej krawędzi; na zachodzie plac łączy się z aleją. */
export function deptak(H, R) {
  const gr = new T.Group(), [X, Y, r] = PLAC;
  gr.add(plac(H), brzeg(H));
  for (const st of [140, 115, 62, 38, 14, -10, -34]) { const a = st * Math.PI / 180; gr.add(lawka(H, X + Math.cos(a) * (r - .5), Y + Math.sin(a) * (r - .5), [-Math.cos(a), -Math.sin(a)])); }
  if (R >= 2022) gr.add(mural(H));
  return gr;
}
