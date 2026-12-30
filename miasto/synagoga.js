// Synagoga przy ul. Kotlarskiej 14 (1875 – rozebrana ok. 1970), według zdjęć z pierwszej połowy XX w. i z lat 1951–1970.
// Położenie: adres Kotlarska 14 (działka 223/1), front od ulicy Kotlarskiej (potwierdził właściciel), naprzeciw Ogródek Jordanowski. Wymiary oszacowane ze zdjęć, barwy przypuszczalne.
import * as T from './vendor/three.min.js';

// środek lica frontu i kierunek wzdłuż ulicy (mapa: x na wschód, y na północ)
export const SYNAGOGA = { x: -77.7, y: -89.3, u: [.775, -.631], W: 16, D: 22, H: 9 };
const { x: X0, y: Y0, u: U, W, D, H: HW } = SYNAGOGA, N = [U[1], -U[0]]; // w głąb działki (od ulicy na południowy zachód)
// punkt mapy -> [wzdłuż frontu, w głąb]
const lok = (x, y) => [(x - X0) * U[0] + (y - Y0) * U[1], (x - X0) * N[0] + (y - Y0) * N[1]];
export const wSynagodze = (x, y, m = 0) => { const [a, b] = lok(x, y); return Math.abs(a) < W / 2 + m && b > -m && b < D + m; };
export const OBRYS = [[-W / 2, 0], [W / 2, 0], [W / 2, D], [-W / 2, D]].map(([a, b]) => [X0 + U[0] * a + N[0] * b, Y0 + U[1] * a + N[1] * b]);

const prost = (a, b, h0, h1, P = T.Path) => { const s = new P(); s.moveTo(a, h0); s.lineTo(b, h0); s.lineTo(b, h1); s.lineTo(a, h1); s.closePath(); return s; };
// otwór zakończony półkolem: środek cx, szerokość s, od h0, wierzchołek łuku h1
const luk = (cx, s, h0, h1, P = T.Path) => { const q = new P(), r = s / 2; q.moveTo(cx - r, h0); q.lineTo(cx + r, h0); q.lineTo(cx + r, h1 - r); q.absarc(cx, h1 - r, r, 0, Math.PI, false); q.lineTo(cx - r, h0); return q; };

export function synagoga(H, R) {
  const zniszczona = R === 1945, z = Math.min(...OBRYS.map(p => H(...p)));
  const czesci = new Map(); // kolor -> geometrie (łączone w jedną siatkę na kolor)
  const dodaj = (geo, kol, m) => { geo = geo.index ? geo.toNonIndexed() : geo; if (m) geo.applyMatrix4(m); (czesci.get(kol) || czesci.set(kol, []).get(kol)).push(geo); };
  const TYNK = zniszczona ? 0xa9987c : 0xcdbb97, GZYMS = zniszczona ? 0xbcae93 : 0xe3d6b8, COKOL = 0x8a7f6c, SZKLO = zniszczona ? 0x0d0c0b : 0x1c242a, RAMA = 0xd9d3c4, DRZWI = 0x4a231a, DACH = 0x5c6266;

  // cztery ściany; układ ściany: a w prawo, h w górę, z na zewnątrz
  const sciana = (szer, obrot, px, pz) => {
    const m = new T.Matrix4().makeRotationY(obrot).setPosition(px, 0, pz);
    const s = { szer, m,
      pudlo: (a, h, dz, da, dh, gr, kol) => dodaj(new T.BoxGeometry(da, dh, gr).translate(a, h, dz), kol, m),
      ksztalt: (k, od, gr, kol) => dodaj(new T.ExtrudeGeometry(k, { depth: gr, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, od), kol, m) };
    return s;
  };
  const front = sciana(W, 0, 0, 0), tyl = sciana(W, Math.PI, 0, -D), lewa = sciana(D, -Math.PI / 2, -W / 2, -D / 2), prawa = sciana(D, Math.PI / 2, W / 2, -D / 2);
  const GR = .55; // grubość muru – stąd głębia okien
  const mur = (s, otwory) => { const k = prost(-s.szer / 2, s.szer / 2, 0, HW, T.Shape); k.holes.push(...otwory); s.ksztalt(k, -GR, GR, TYNK); };

  // okno łukowe: szyba w głębi, krzyże i promienie, obramienie, parapet
  const oknoLuk = (s, cx, sz, h0, h1) => {
    const r = sz / 2, hs = h1 - r;
    s.ksztalt(luk(cx, sz + .04, h0 - .02, h1 + .02, T.Shape), -GR + .05, .03, SZKLO);
    if (!zniszczona) {
      for (const a of [-sz / 6, sz / 6]) s.pudlo(cx + a, (h0 + hs) / 2, -GR + .12, .055, hs - h0, .05, RAMA);
      for (let h = h0 + .62; h < hs; h += .62) s.pudlo(cx, h, -GR + .12, sz, .05, .05, RAMA);
      s.pudlo(cx, hs, -GR + .13, sz, .09, .06, RAMA);
      for (let i = 1; i < 5; i++) { const a = i / 5 * Math.PI; dodaj(new T.BoxGeometry(r, .045, .05).translate(r / 2, 0, 0).rotateZ(a).translate(cx, hs, -GR + .12), RAMA, s.m); }
      s.ksztalt((() => { const k = new T.Shape(); k.absarc(cx, hs, r * .55, 0, Math.PI, false); k.absarc(cx, hs, r * .48, Math.PI, 0, true); return k; })(), -GR + .1, .05, RAMA);
    }
    const o = luk(cx, sz + .36, h0, h1 + .18, T.Shape); o.holes.push(luk(cx, sz, h0 + .001, h1)); s.ksztalt(o, 0, .1, GZYMS);
    s.pudlo(cx, h0 - .08, .1, sz + .56, .16, .24, GZYMS);
  };
  const oknoProst = (s, cx, sz, h0, h1) => {
    s.ksztalt(prost(cx - sz / 2 - .02, cx + sz / 2 + .02, h0 - .02, h1 + .02, T.Shape), -GR + .05, .03, SZKLO);
    if (!zniszczona) { s.pudlo(cx, (h0 + h1) / 2, -GR + .12, .07, h1 - h0, .05, RAMA); for (const a of [-sz / 4, sz / 4]) s.pudlo(cx + a, (h0 + h1) / 2, -GR + .11, .04, h1 - h0, .04, RAMA); for (let h = h0 + .41; h < h1 - .2; h += .41) s.pudlo(cx, h, -GR + .12, sz, .045, .05, RAMA); }
    const o = prost(cx - sz / 2 - .22, cx + sz / 2 + .22, h0 - .05, h1 + .22, T.Shape); o.holes.push(prost(cx - sz / 2, cx + sz / 2, h0, h1)); s.ksztalt(o, 0, .09, GZYMS);
    s.pudlo(cx, h0 - .14, .11, sz + .7, .18, .26, GZYMS); // parapet
    for (const a of [-1, 1]) s.pudlo(cx + a * (sz / 2 + .12), h0 - .38, .05, .2, .3, .12, GZYMS); // wsporniki
  };

  // front: dwie osie okien, portal i okulus pośrodku
  const OS = 4.55, SG = 1.5, SS = 1.6;
  mur(front, [...[-OS, OS].flatMap(a => [prost(a - SS / 2, a + SS / 2, 1.55, 3.3), luk(a, SG, 4.95, 7.45)]), prost(-.98, .98, .05, 3.55), new T.Path().absarc(0, 6.75, .8, 0, Math.PI * 2, true)]);
  for (const a of [-OS, OS]) {
    oknoProst(front, a, SS, 1.55, 3.3);
    front.pudlo(a, 3.92, .11, SS + .8, .2, .26, GZYMS); front.pudlo(a, 3.68, .03, SS + .44, .3, .07, TYNK); // gzymsik nad oknem parteru
    oknoLuk(front, a, SG, 4.95, 7.45);
    const o = prost(a - SG / 2 - .42, a + SG / 2 + .42, 4.85, 7.95, T.Shape); o.holes.push(prost(a - SG / 2 - .3, a + SG / 2 + .3, 4.9, 7.83)); front.ksztalt(o, 0, .07, GZYMS); // prostokątna opaska
    front.pudlo(a, 8.04, .08, SG + 1.1, .14, .2, GZYMS);
  }
  // okulus z wieńcem
  front.ksztalt(new T.Shape().absarc(0, 6.75, .83, 0, Math.PI * 2), -GR + .05, .03, SZKLO);
  if (!zniszczona) for (let i = 0; i < 4; i++) dodaj(new T.BoxGeometry(1.6, .05, .05).rotateZ(i * Math.PI / 4).translate(0, 6.75, -GR + .12), RAMA);
  for (const [r, g, dz, kol] of [[.87, .09, .08, GZYMS], [1.12, .06, .05, GZYMS], [1.27, .045, .04, GZYMS]]) dodaj(new T.TorusGeometry(r, g, 8, 40).translate(0, 6.75, dz), kol);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; dodaj(new T.SphereGeometry(.075, 7, 5).translate(Math.cos(a), 6.75 + Math.sin(a), .07), GZYMS); }
  // portal: drzwi dwuskrzydłowe, tablica z napisem, gzyms
  front.pudlo(0, 1.8, -GR + .2, 1.96, 3.5, .08, DRZWI);
  for (const a of [-.49, .49]) for (const [h, dh] of [[.6, .7], [1.75, 1.2], [2.95, .75]]) { front.pudlo(a, h, -GR + .27, .66, dh, .05, 0x5c2e22); front.pudlo(a, h, -GR + .31, .4, dh - .28, .04, 0x3c1b14); }
  front.pudlo(0, 1.8, -GR + .27, .06, 3.5, .06, 0x2a120d);
  for (const a of [-1.17, 1.17]) { front.pudlo(a, 2.25, .08, .34, 4.5, .18, GZYMS); front.pudlo(a, 4.62, .14, .42, .28, .3, GZYMS); }
  front.pudlo(0, 3.66, .07, 2.04, .2, .16, GZYMS);
  front.pudlo(0, 4.14, .04, 1.9, .7, .08, 0x1d1c1a); // tablica
  for (let w = 0; w < 3; w++) for (let i = 0; i < 17; i++) front.pudlo(-.8 + i * .1, 4.34 - w * .2, .085, .05 + .02 * ((i * 7 + w) % 3), .1, .01, 0xb59a55);
  front.pudlo(0, 4.98, .16, 3, .18, .38, GZYMS); front.pudlo(0, 5.12, .2, 3.14, .1, .46, GZYMS);
  for (const [i, da] of [[0, 2.3], [1, 2.7]]) front.pudlo(0, .14 - i * .1, .25 + i * .3, da, .12, .45, COKOL); // schodki

  // ściany boczne: rząd wysokich okien łukowych na piętrze; tył: dwa okna
  for (const s of [lewa, prawa]) { const a = Array.from({ length: 6 }, (_, i) => -D / 2 + 4.6 + i * 2.95); mur(s, a.map(q => luk(q, 1.2, 4.9, 7.6))); a.forEach(q => oknoLuk(s, q, 1.2, 4.9, 7.6)); }
  mur(tyl, [-3.6, 3.6].map(a => luk(a, 1.3, 4.9, 7.6))); for (const a of [-3.6, 3.6]) oknoLuk(tyl, a, 1.3, 4.9, 7.6);
  lewa.pudlo(4.2, 1.15, .06, 1.1, 2.3, .08, DRZWI); lewa.pudlo(4.2, 2.42, .14, 1.5, .14, .3, GZYMS); // boczne wejście

  // cokół, gzyms między piętrami, gzyms koronujący
  for (const s of [front, tyl, lewa, prawa]) {
    const L = s.szer, przerwa = s === front;
    for (const [a, b] of przerwa ? [[-L / 2 - .12, -1.35], [1.35, L / 2 + .12]] : [[-L / 2 - .12, L / 2 + .12]]) s.pudlo((a + b) / 2, .35, .02, b - a, .7, .16, COKOL);
    s.pudlo(0, 4.62, .06, L + .2, .14, .16, GZYMS); s.pudlo(0, 4.76, .1, L + .28, .1, .24, GZYMS);
    s.pudlo(0, 8.42, .04, L + .14, .12, .1, GZYMS); s.pudlo(0, 8.72, .1, L + .3, .22, .24, GZYMS); s.pudlo(0, 8.93, .2, L + .56, .2, .44, GZYMS);
  }
  // pilastry: narożne i ujmujące część środkową (dół boniowany, góra gładka z głowicą)
  const pilaster = (s, a, sz, wys = .14) => {
    for (let i = 0, h = .7; i < 7; i++, h += .54) s.pudlo(a, h + .25, wys / 2, sz + .08, .48, wys, TYNK);
    s.pudlo(a, 6.65, wys / 2, sz, 3.5, wys, TYNK); s.pudlo(a, 4.92, wys / 2 + .02, sz + .14, .2, wys + .06, GZYMS); s.pudlo(a, 8.26, wys / 2 + .02, sz + .18, .2, wys + .08, GZYMS);
  };
  for (const a of [-1, 1]) { pilaster(front, a * (W / 2 - .45), .9); pilaster(front, a * 2.35, .62); pilaster(front, a * 6.75, .42, .1); for (const s of [lewa, prawa]) pilaster(s, a * (D / 2 - .45), .9); pilaster(tyl, a * (W / 2 - .45), .9); }
  for (const s of [lewa, prawa]) pilaster(s, -D / 2 + 3.1, .5, .1);

  // trójkątny szczyt nad częścią środkową
  const SZ = 2.75, H0 = 9.03, H1 = 10.75;
  const tr = new T.Shape(); tr.moveTo(-SZ, H0); tr.lineTo(SZ, H0); tr.lineTo(0, H1); tr.closePath(); front.ksztalt(tr, -.5, .55, TYNK);
  const dl = Math.hypot(SZ, H1 - H0), kat = Math.atan2(H1 - H0, SZ);
  for (const s of [-1, 1]) dodaj(new T.BoxGeometry(dl + .25, .2, .8).rotateZ(-s * kat).translate(s * SZ / 2, (H0 + H1) / 2 + .06, -.18), GZYMS);
  dodaj(new T.TorusGeometry(.36, .06, 8, 24).translate(0, 9.6, .08), GZYMS);

  // dach czterospadowy z blachy, z żebrami
  const o = .35, a = W / 2 + o, b0 = o, b1 = -D - o, ha = 9.02, hk = 12.1, k0 = -W / 2 + 1, k1 = -D + W / 2 - 1;
  const P = [[-a, ha, b0], [a, ha, b0], [a, ha, b1], [-a, ha, b1], [0, hk, k0], [0, hk, k1]];
  const tri = [[0, 1, 4], [1, 2, 5], [1, 5, 4], [2, 3, 5], [3, 0, 4], [3, 4, 5]];
  const dach = new T.BufferGeometry(); dach.setAttribute('position', new T.Float32BufferAttribute(tri.flat().flatMap(i => P[i]), 3)); dach.computeVertexNormals(); dodaj(dach, DACH);
  const zebro = (p, q) => { const A = new T.Vector3(...p), B = new T.Vector3(...q), d = B.clone().sub(A), g = new T.BoxGeometry(.07, .07, d.length()); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d.normalize())); dodaj(g.translate(...A.add(B).multiplyScalar(.5).toArray()), 0x6d7377); };
  for (const [i, j] of [[0, 4], [1, 4], [2, 5], [3, 5], [4, 5]]) zebro(P[i], P[j]);
  for (let t = k0 - 1.2; t > k1; t -= 1.2) for (const s of [-1, 1]) zebro([s * a, ha + .03, t], [0, hk + .03, t]);

  const gr = new T.Group();
  for (const [kol, lista] of czesci) {
    const n = lista.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let i = 0; for (const g of lista) { pos.set(g.attributes.position.array, i); nor.set(g.attributes.normal.array, i); i += g.attributes.position.array.length; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    const szklo = kol === SZKLO, q = new T.Mesh(g, new T.MeshStandardMaterial({ color: kol, roughness: szklo ? .25 : kol === DACH ? .6 : .93, metalness: kol === DACH ? .3 : 0, side: kol === DACH ? T.DoubleSide : T.FrontSide }));
    q.castShadow = q.receiveShadow = true; gr.add(q);
  }
  // lokalne +z patrzy na ulicę, +x w prawo dla patrzącego od ulicy
  gr.position.set(X0, z, -Y0); gr.rotation.y = Math.atan2(-N[0], N[1]);
  return gr;
}
