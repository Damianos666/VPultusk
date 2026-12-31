// Pomnik Pamięci Społeczności Żydowskiej przy Kotlarskiej (od 2004): kształt i napisy ze zdjęcia pultusk.pl, ogrodzenie z panoramy (Shabbat Goy, 2014).
// Położenie policzone z panoramy względem wieży ratuszowej i zamku, dokładność ok. 3 m. Wymiary, tył ogrodzenia i zieleń przybliżone.
import * as T from './vendor/three.min.js';
import { material, zloz } from './faktury.js';
import { iglaki } from './iglaki.js';

const zbior = () => { const czesci = new Map(); return { czesci, dodaj: (geo, kol, m) => { geo = geo.index ? geo.toNonIndexed() : geo; if (m) geo.applyMatrix4(m); (czesci.get(kol) || czesci.set(kol, []).get(kol)).push(geo); } }; };

const POMNIK_ZYD = { p: [-77.7, -60.2], przod: [-.95, -.31] }; // środek i kierunek, w który patrzy: ku furtce od skrzyżowania
const PLOT = [[-83, -57.8], [-81.8, -62.6], [-77, -65.6], [-72.4, -59.6], [-77.6, -53.6]]; // pierwszy bok to front z furtką; tył ogrodzenia umowny

const PL = ['PAMIĘCI', 'SPOŁECZNOŚCI', 'ŻYDOWSKIEJ', 'PRZEZ WIEKI', 'ZAMIESZKUJĄCEJ', 'Z NAMI ZIEMIĘ', 'PUŁTUSKA', '', 'PAMIĘCI', 'ŻYDÓW, OFIAR', 'HOLOCAUSTU', '1939 – 1945'];
const HE = ['לזכר', 'הקהילה היהודית', 'שחייתה איתנו', 'במשך', 'דורות רבים', 'בעיר ובאזור', 'פולטוסק', '', 'לזכר הקדושים', 'קרבנות השואה', '1939 – 1945', 'ה׳ יקום דמם'];
// jasne, matowe paski z ciemnymi literami, jak na zdjęciu; każdy wiersz przylega do szczeliny między tablicami
function napis(wiersze, prawo) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 704; const x = c.getContext('2d'); let y = 4; x.font = '800 43px "Sofia Sans","Open Sans",Arial,sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center';
  for (const w of wiersze) { if (!w) { y += 30; continue; } x.direction = /[א-ת]/.test(w) ? 'rtl' : 'ltr'; const d = Math.min(496, x.measureText(w).width + 14), l = prawo ? 508 - d : 4; x.fillStyle = '#a9adb0'; x.fillRect(l, y, d, 50); x.fillStyle = '#2d2f31'; x.fillText(w, l + d / 2, y + 27, d - 8); y += 60; }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.Mesh(new T.PlaneGeometry(.64, .88), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .85 }));
}

export function pomnikZydowski(H) {
  const gr = new T.Group(), { czesci, dodaj } = zbior(), [px, py] = POMNIK_ZYD.p, [nx, ny] = POMNIK_ZYD.przod, z0 = H(px, py); gr.name = 'pomnikZydowski';
  const GRANIT = 0x4b4e51, PODST = 0x5a5d60, GWIAZDA = 0x3c3f42, p = new T.Group();
  const bryla = (s, d, faza = .012) => new T.ExtrudeGeometry(s, { depth: d - 2 * faza, bevelThickness: faza, bevelSize: faza, bevelSegments: 1, curveSegments: 20 }).translate(0, 0, faza);
  dodaj(new T.BoxGeometry(3.1, .5, 1.25).translate(0, -.11, .22), PODST); // płyta podstawy wpuszczona w ziemię
  for (const s of [-1, 1]) {
    const t = new T.Shape(), a = s * .085, b = s * .83; t.moveTo(a, .1); t.lineTo(b, .1); t.lineTo(b, 1.6); t.quadraticCurveTo(s * .68, 1.98, a, 2.02); t.closePath(); dodaj(bryla(t, .17).translate(0, 0, -.08), GRANIT); // tablica ścięta łukiem
    const k = new T.Shape(); k.moveTo(s * 1.3, .13); k.lineTo(s * 1.1, .76); k.lineTo(s * .98, .72); k.lineTo(s * .2, .3); k.lineTo(s * .2, .13); k.closePath(); dodaj(bryla(k, .3).translate(0, 0, .14), GRANIT); // skośny blok przed tablicą
  }
  const st = new T.Shape(); for (let i = 0; i < 12; i++) { const r = i % 2 ? .127 : .22, k = i * Math.PI / 6 + Math.PI / 2; st[i ? 'lineTo' : 'moveTo'](Math.cos(k) * r, Math.sin(k) * r); } dodaj(bryla(st, .1).translate(0, 1.72, .06), GWIAZDA);
  p.add(zloz(czesci, k => material('granit', k, { envMapIntensity: .9 })));
  { const m = new T.MeshStandardMaterial({ color: 0xa2a5a8, roughness: .6 }), L = []; for (const o of [0, Math.PI]) for (let i = 0; i < 3; i++) { const a = o + Math.PI / 2 + i * Math.PI * 2 / 3, b = a + Math.PI * 2 / 3, A = [Math.cos(a) * .18, Math.sin(a) * .18], B = [Math.cos(b) * .18, Math.sin(b) * .18]; L.push(new T.BoxGeometry(Math.hypot(B[0] - A[0], B[1] - A[1]), .012, .006).rotateZ(Math.atan2(B[1] - A[1], B[0] - A[0])).translate((A[0] + B[0]) / 2, 1.72 + (A[1] + B[1]) / 2, .163).toNonIndexed()); } p.add(zloz(new Map([[1, L]]), () => m)); } // ryte linie gwiazdy
  for (const [w, prawo, x] of [[PL, true, -.43], [HE, false, .43]]) { const m = napis(w, prawo); m.position.set(x, 1.02, .094); p.add(m); }
  // znicze i żonkile, które mieszkańcy składają co roku w kwietniu
  { const zn = zbior(), los = (i, k) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
    for (const [x, q, h, kol] of [[-.05, .62, .2, 0x24272a], [.34, .66, .22, 0xb9bec2], [.62, .6, .17, 0x7a1f1c]]) { zn.dodaj(new T.CylinderGeometry(.055, .045, h, 12).translate(x, .14 + h / 2, q), kol); zn.dodaj(new T.ConeGeometry(.06, .07, 12).translate(x, .17 + h, q), 0x24272a); }
    for (let i = 0; i < 46; i++) { const x = -.72 + los(i, 1) * .6, q = .5 + los(i, 2) * .3, h = .3 + los(i, 3) * .12; zn.dodaj(new T.CylinderGeometry(.006, .006, h - .12, 4).translate(x, .1 + h / 2, q), 0x4f7a35); zn.dodaj(new T.SphereGeometry(.028, 6, 4).translate(x, h + .04, q), 0xf2c71c); }
    p.add(zloz(zn.czesci, k => new T.MeshStandardMaterial({ color: k, roughness: .6 }))); }
  p.position.set(px, z0, -py); p.rotation.y = Math.atan2(nx, -ny); gr.add(p);

  // kostka granitowa: plac przed pomnikiem i dojście od furtki, ułożone po terenie
  { const f = [(PLOT[0][0] + PLOT[1][0]) / 2, (PLOT[0][1] + PLOT[1][1]) / 2], c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#75736d'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = 150 + (Math.sin(i * 7.3 + j * 13.1) * 43758 % 1 + 1) % 1 * 46 | 0; x.fillStyle = `rgb(${v},${v - 1},${v - 5})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const P = [], V = [], I = [], pas = (A, B, w0, w1) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.ceil(l / .5), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], s0 = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const q = i / n, w = w0(q) * (j / 2 - 1), X = A[0] + u[0] * l * q - u[1] * w, Y = A[1] + u[1] * l * q + u[0] * w; P.push(X, H(X, Y) + .05, -Y); V.push(X / 1.7, Y / 1.7); if (i < n && j < 4) { const k = s0 + i * 5 + j; I.push(k, k + 5, k + 1, k + 1, k + 5, k + 6); } } };
    pas(f, [px - nx * .6, py - ny * .6], q => 1 + 1.5 * Math.sin(Math.min(1, Math.max(0, (q - .25) / .5)) * Math.PI / 2));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.5, roughness: .9, side: T.DoubleSide })); m.receiveShadow = true; gr.add(m); }

  // ogrodzenie z kutego żelaza: przęsła zwieńczone łukiem, groty nad prętami, serca pośrodku
  { const zel = [], E = new T.Matrix4();
    PLOT.forEach((a, i) => { const b = PLOT[(i + 1) % PLOT.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / 1.35)), kat = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let k = 0; k < n; k++) { const A = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], w = l / n, zi = H(...A), d = (H(a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n) - zi) / w, m = E.clone().makeRotationY(kat).setPosition(A[0], zi, -A[1]);
        const wstaw = g => zel.push((g.index ? g.toNonIndexed() : g).applyMatrix4(m)), luk = x => 1.16 + .24 * Math.sin(x / w * Math.PI);
        wstaw(new T.BoxGeometry(.09, 1.6, .09).translate(0, .62, 0)); wstaw(new T.ConeGeometry(.075, .1, 4).rotateY(Math.PI / 4).translate(0, 1.47, 0));
        for (const h of [0, -.13]) wstaw(new T.TubeGeometry(new T.CatmullRomCurve3([0, .25, .5, .75, 1].map(t => new T.Vector3(t * w, luk(t * w) + h + d * t * w, 0))), 10, .014, 4)); wstaw(new T.BoxGeometry(w, .03, .03).translate(w / 2, .16 + d * w / 2, 0));
        const pr = 9; for (let j = 1; j <= pr; j++) { const x = w * j / (pr + 1), g = luk(x) + .1; wstaw(new T.BoxGeometry(.014, g - .06, .014).translate(x, .06 + (g - .06) / 2 + d * x, 0)); wstaw(new T.ConeGeometry(.02, .08, 4).translate(x, g + .03 + d * x, 0)); }
        for (const s of [-1, 1]) for (const [y, r] of [[.62, .07], [.24, .06]]) wstaw(new T.TorusGeometry(r, .009, 4, 14, Math.PI * 1.5).rotateZ(s > 0 ? -Math.PI / 2 : 0).translate(w / 2 + s * r, y + d * w / 2, 0)); } });
    gr.add(zloz(new Map([[1, zel]]), () => new T.MeshStandardMaterial({ color: 0x191b1d, roughness: .5, metalness: .5 }))); }

  // płożące jałowce za pomnikiem i po bokach
  const u = [-ny, nx]; gr.add(iglaki([[1.7, 0, 2.5], [1.5, 1.7, 2.6], [1.5, -1.7, 2.6], [.3, 2.8, 2.4], [.3, -2.8, 2.4], [3, 1.1, 2.4], [3, -1.1, 2.3], [-1.1, 3.1, 2], [-1.1, -3.1, 2]].map(([w, b, h]) => { const x = px - nx * w + u[0] * b, y = py - ny * w + u[1] * b; return [x, y, H(x, y) - h * .52, h, 'cis']; }))); // dolna połowa krzewu pod ziemią: zostaje niska, szeroka kopuła
  return gr;
}
