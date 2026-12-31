// Popiersie Wiktora Gomulickiego (L. Machowski, 1974): rzeźba w kodzie na wzór zdjęć. Podobieństwo przybliżone, to nie skan.
import * as T from './vendor/three.min.js';

const los = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const g2 = (x, sx, y, sy) => Math.exp(-(x * x) / (sx * sx) - (y * y) / (sy * sy));

function faktura(w, h, tlo, plamy, n, r, powt, rysuj) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = tlo; x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { x.fillStyle = plamy[i % plamy.length]; x.beginPath(); x.ellipse(los(i, 1) * w, los(i, 2) * h, r * (.3 + los(i, 3)), r * (.3 + los(i, 4)) * .6, 0, 0, 7); x.fill(); }
  rysuj?.(x);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (powt) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(powt, powt); } return t;
}

// twarz: kula ugniatana wzdłuż kierunków (dł. = w bok od nosa, szer. = góra/dół)
function ksztaltGlowy(v, s = 1) {
  const n = v.clone().normalize(), dl = Math.atan2(n.x, n.z), sz = Math.asin(n.y), ad = Math.abs(dl);
  let r = 1;
  r += .075 * g2(ad - .0, .55, sz - .27, .09);              // wał brwiowy
  r -= .13 * g2(ad - .37, .17, sz - .1, .11);               // oczodoły
  r += .25 * g2(dl, .085, sz + .1, .2) * (sz < .2 ? 1 : .3) + .07 * g2(ad - .12, .09, sz + .25, .08); // nos i skrzydełka
  r += .06 * g2(ad - .62, .25, sz + .14, .14);              // kości policzkowe
  r -= .05 * g2(ad - .5, .2, sz + .45, .18);                // zapadnięcie pod policzkiem
  r += .07 * g2(dl, .22, sz + .74, .14) + .03 * g2(dl, .2, sz + .47, .07); // broda i wargi
  const zw = 1 - .24 * Math.max(0, -n.y - .1);              // żuchwa węższa od czaszki
  return new T.Vector3(n.x * .176 * r * zw * s, n.y * .212 * r * s, n.z * .188 * r * s);
}
function brylaGlowy(s, wytnij) {
  const q = new T.SphereGeometry(1, 72, 56), p = q.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = ksztaltGlowy(v, s); if (wytnij) { const dl = Math.atan2(v.x, v.z), bruzda = Math.sin(dl * 26 + v.y * 14) * .008 + Math.sin(dl * 61 - v.y * 23) * .003 + (Math.abs(v.x - .2) < .05 && v.z > 0 && v.y > .5 ? -.012 : 0); k.multiplyScalar(1 + bruzda / .19); } p.setXYZ(i, k.x, k.y, k.z); }
  if (wytnij) { const I = q.index.array, J = []; for (let i = 0; i < I.length; i += 3) { let zostaje = 0; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, I[i + j]).normalize(); if (wytnij(v)) zostaje++; } if (zostaje === 3) J.push(I[i], I[i + 1], I[i + 2]); } q.setIndex(J); }
  q.computeVertexNormals(); return q;
}

// tułów: przekroje o kształcie zaokrąglonego prostokąta, powierzchnia „kuta”
const PRZEKROJE = [[0, .39, .21], [.14, .41, .23], [.3, .42, .23], [.4, .37, .2], [.47, .25, .17], [.52, .15, .14], [.6, .12, .12], [.68, .115, .115]];
const przod = (x, y) => { let i = 0; while (i < PRZEKROJE.length - 2 && PRZEKROJE[i + 1][0] < y) i++; const [y0, a0, b0] = PRZEKROJE[i], [y1, a1, b1] = PRZEKROJE[i + 1], t = (y - y0) / (y1 - y0), a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t; return b * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / a, 3)), 1 / 3); };
function tulow() {
  const N = 64, P = [], I = [], U = [];
  const pierscienie = []; for (let i = 0; i + 1 < PRZEKROJE.length; i++) for (let k = 0; k < 4; k++) { const t = k / 4; pierscienie.push(PRZEKROJE[i].map((v, j) => v + (PRZEKROJE[i + 1][j] - v) * t)); } pierscienie.push(PRZEKROJE.at(-1));
  pierscienie.forEach(([y, a, b], j) => { for (let i = 0; i <= N; i++) { const k = i / N * Math.PI * 2, c = Math.cos(k), s = Math.sin(k), m = 1 + (los(i % N, j) - .5) * .025; P.push(Math.sign(c) * Math.pow(Math.abs(c), .67) * a * m, y, Math.sign(s) * Math.pow(Math.abs(s), .67) * b * m); U.push(i / N * 3, y * 3); } });
  for (let j = 0; j + 1 < pierscienie.length; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; I.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  const s = P.length / 3; P.push(0, 0, 0); U.push(0, 0); for (let i = 0; i < N; i++) I.push(s, i, i + 1); // spód
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); return q;
}

// wałek o zmiennej grubości (wąsy, brwi, kołnierz)
function walek(pkt, r0, r1, seg = 14) {
  const k = new T.CatmullRomCurve3(pkt.map(p => new T.Vector3(...p))), q = new T.TubeGeometry(k, seg, 1, 8, false), p = q.attributes.position, v = new T.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = k.getPointAt(t), r = r0 + (r1 - r0) * t; for (let j = 0; j <= 8; j++) { const n = i * 9 + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(r).add(c); p.setXYZ(n, v.x, v.y, v.z); } }
  q.computeVertexNormals(); return q;
}

// klapa płaszcza przyłożona do piersi
function klapa(punkty, odstaw) {
  const s = new T.Shape(punkty.map(([x, y]) => new T.Vector2(x, y))), q = new T.ShapeGeometry(s), P = [...q.attributes.position.array], I = [...q.index.array];
  // drobniejsza siatka, żeby klapa szła po krzywiźnie tułowia
  for (let r = 0; r < 3; r++) { const J = [], sr = (a, b) => { P.push((P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2, 0); return P.length / 3 - 1; }; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = I.slice(i, i + 3), d = sr(a, b), e = sr(b, c), f = sr(c, a); J.push(a, d, f, d, b, e, f, e, c, d, e, f); } I.length = 0; I.push(...J); }
  for (let i = 0; i < P.length; i += 3) P[i + 2] = przod(P[i], P[i + 1]) + odstaw;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function popiersie() {
  const gr = new T.Group();
  const patyna = faktura(256, 256, '#4a4d45', ['#3d4039', '#575a4f', '#43534a'], 700, 5, 1);
  const braz = new T.MeshStandardMaterial({ map: patyna, bumpMap: patyna, bumpScale: 1.2, roughness: .42, metalness: .65 });
  const gladki = braz.clone(); gladki.bumpScale = .25; gladki.side = T.DoubleSide;
  const dodaj = (geo, m = braz, x = 0, y = 0, z = 0, do_ = gr) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; do_.add(o); return o; };
  dodaj(tulow());
  // płaszcz: klapy, kamizelka, fular i kołnierzyk
  for (const s of [-1, 1]) {
    dodaj(klapa([[s * .035, .12], [s * .2, .36], [s * .15, .4], [s * .215, .44], [s * .09, .53]], .018), gladki);
    dodaj(walek([[s * .04, .1, przod(s * .04, .1) + .012], [s * .13, .25, przod(s * .13, .25) + .02], [s * .2, .36, przod(s * .2, .36) + .016], [s * .09, .53, przod(s * .09, .53) + .02]], .011, .013, 24));
    dodaj(walek([[s * .012, .585, .112], [s * .065, .55, przod(.065, .55) + .03], [s * .085, .6, .075]], .016, .008), gladki);
  }
  const wezel = dodaj(new T.SphereGeometry(.035, 10, 8), braz, 0, .515, przod(0, .515) + .025); wezel.scale.set(1.2, .85, .7);
  for (const s of [-1, 1]) dodaj(walek([[s * .01, .5, przod(0, .5) + .02], [s * .045, .4, przod(.045, .4) + .022], [s * .02, .3, przod(.02, .3) + .012]], .022, .006));
  for (const y of [.09, .19, .29]) dodaj(new T.SphereGeometry(.014, 8, 6), braz, .012, y, przod(.012, y) + .008);
  // głowa
  const gl = new T.Group(); gl.position.set(0, .8, .022); gl.scale.setScalar(1.07); gl.rotation.x = .03; gr.add(gl);
  const na = (dl, sz, odstaw = 0) => { const v = new T.Vector3(Math.sin(dl) * Math.cos(sz), Math.sin(sz), Math.cos(dl) * Math.cos(sz)); const k = ksztaltGlowy(v); return k.addScaledVector(v, odstaw); }, xyz = v => [v.x, v.y, v.z];
  dodaj(brylaGlowy(1), gladki, 0, 0, 0, gl);
  // włosy z przedziałkiem, wysokie czoło, na bokach do uszu
  const wlosy = gladki.clone(); wlosy.roughness = .6; wlosy.color.set(0xb5b5a8); wlosy.bumpScale = 2.5;
  dodaj(brylaGlowy(1.09, n => n.y > .66 - .16 * Math.abs(n.x) || n.z < .34 && n.y > -.14 || n.z < -.15 && n.y > -.5), wlosy, 0, 0, 0, gl);
  for (const s of [-1, 1]) {
    const oko = dodaj(new T.SphereGeometry(.022, 10, 8), braz, ...xyz(na(s * .37, .1, -.012)), gl); oko.scale.set(1.15, .75, .8);
    dodaj(walek([xyz(na(s * .2, .17, .006)), xyz(na(s * .37, .2, .012)), xyz(na(s * .55, .17, .004))], .006, .008, 10), gladki, 0, 0, 0, gl); // powieka i brew
    dodaj(walek([xyz(na(s * .1, .27, .006)), xyz(na(s * .36, .3, .012)), xyz(na(s * .62, .24, .004))], .016, .008, 10), wlosy, 0, 0, 0, gl);
    // wąsy: gęste, opadające
    dodaj(walek([xyz(na(0, -.36, .02)), xyz(na(s * .26, -.4, .03)), xyz(na(s * .48, -.52, .022)), xyz(na(s * .62, -.68, .004))], .036, .006, 18), wlosy, 0, 0, 0, gl);
    const ucho = dodaj(new T.TorusGeometry(.034, .012, 8, 16), gladki, s * .166, -.005, -.012, gl); ucho.rotation.y = Math.PI / 2 - s * .25; ucho.scale.set(.8, 1.25, 1);
  }
  dodaj(walek([xyz(na(-.2, -.48, .002)), xyz(na(0, -.47, .008)), xyz(na(.2, -.48, .002))], .008, .008, 8), gladki, 0, 0, 0, gl); // dolna warga
  return gr;
}

// płyta z fazowanymi krawędziami, spód na wysokości 0
export function blok(w, h, d, faza = .022) {
  const s = new T.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector2(a * (w / 2 - faza), b * (d / 2 - faza))));
  const q = new T.ExtrudeGeometry(s, { depth: h - 2 * faza, bevelThickness: faza, bevelSize: faza, bevelSegments: 2 }); q.rotateX(-Math.PI / 2); q.translate(0, faza, 0); return q;
}
export const piaskowiecT = () => faktura(512, 512, '#a5614c', ['#9a5645', '#b06e58', '#8f4f41', '#b77a63'], 2600, 4, .9, x => { x.strokeStyle = 'rgba(214,160,135,.25)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, los(i, 7) * 512); x.bezierCurveTo(170, los(i, 8) * 512, 340, los(i, 9) * 512, 512, los(i, 7) * 512); x.stroke(); } });

// fryz z trzema herbami: orzeł, postać z krzyżem i pastorałem, syrenka z tarczą i mieczem
export function herby() {
  return faktura(768, 224, '#a15c48', ['#98533f', '#ad6b55'], 900, 3, 0, x => {
    const rzezba = f => { x.save(); x.translate(3, 3); x.strokeStyle = x.fillStyle = '#5e3024'; f(); x.translate(-5, -5); x.strokeStyle = x.fillStyle = '#d4987f'; f(); x.translate(2, 2); x.strokeStyle = x.fillStyle = '#ab6651'; f(); x.restore(); };
    x.lineCap = x.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { x.strokeStyle = '#6d3a2c'; x.lineWidth = 6; x.strokeRect(i * 256 + 12, 12, 232, 200); }
    const linie = (L, g) => { x.lineWidth = g; for (const l of L) { x.beginPath(); l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); } };
    rzezba(() => { x.beginPath(); x.ellipse(128, 122, 20, 40, 0, 0, 7); x.fill(); x.beginPath(); x.arc(128, 68, 15, 0, 7); x.fill(); linie([[[136, 66], [152, 70]], [[128, 160], [128, 190]], [[128, 172], [106, 192]], [[128, 172], [150, 192]]], 9);
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) linie([[[128 + s * 16, 96 + k * 8], [128 + s * (52 + k * 3), 62 + k * 17], [128 + s * (78 - k * 7), 56 + k * 24]]], 8); });
    rzezba(() => { x.beginPath(); x.moveTo(414, 98); x.lineTo(446, 190); x.lineTo(382, 190); x.closePath(); x.fill(); x.beginPath(); x.arc(414, 78, 18, 0, 7); x.fill(); linie([[[352, 44], [352, 192]], [[334, 68], [370, 68]], [[466, 62], [466, 192]], [[414, 58], [414, 36]], [[402, 46], [426, 46]]], 8); x.lineWidth = 8; x.beginPath(); x.arc(451, 58, 15, Math.PI, Math.PI * 2.4); x.stroke(); });
    rzezba(() => { x.beginPath(); x.ellipse(628, 92, 17, 30, -.15, 0, 7); x.fill(); x.beginPath(); x.arc(622, 52, 13, 0, 7); x.fill(); x.lineWidth = 20; x.beginPath(); x.moveTo(634, 118); x.bezierCurveTo(660, 190, 560, 196, 578, 150); x.stroke(); linie([[[578, 150], [556, 130]], [[578, 150], [598, 132]], [[612, 88], [580, 60]], [[544, 78], [606, 44]], [[642, 90], [668, 104]]], 8); x.beginPath(); x.arc(682, 112, 25, 0, 7); x.fill(); });
  });
}
