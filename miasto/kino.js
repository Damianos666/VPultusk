// Kino „Narew” przy Placu Teatralnym. Obrys z OpenStreetMap; elewacja według zdjęć z 2015 r. (Mazovia Warsaw Film Commission)
// i zdjęcia z powodzi 1979 r. (drewniane drzwi, neon z falami, jadłodajnia „Jutrzenka” w lewym skrzydle). Wysokości oszacowane ze zdjęć,
// barwy z 1979 r. przypuszczalne (zdjęcie czarno-białe), tyłu budynku nie ma na zdjęciach.
import * as T from './vendor/three.min.js';

const A = [-306.9, -68], U = [.773, .635], N = [.635, -.773]; // narożnik zachodni, wzdłuż placu (w prawo dla patrzącego), ku placowi
export const KINO = { x: A[0] + U[0] * 16 + N[0] * 21.6, y: A[1] + U[1] * 16 + N[1] * 21.6 };

const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export function kino(H, R) {
  const dawne = R < 1990, gr = new T.Group(), czesci = new Map();
  const dodaj = (geo, kol, m) => { geo = geo.index ? geo.toNonIndexed() : geo; if (m) geo.applyMatrix4(m); (czesci.get(kol) || czesci.set(kol, []).get(kol)).push(geo); };
  const TYNK = 0x94979b, JASNY = 0xcfcfcb, COKOL = 0x85868a, DACH = 0x7a2f28, SZKLO = 0x1e272d, RAMA = dawne ? 0xcfc9bd : 0xf1f1ee, DRZWI = dawne ? 0x4b3626 : 0xf1f1ee, CIEMNY = 0x35383b, ROWEK = 0x7b7e82;
  // układ: x w prawo wzdłuż placu, y w górę, z ku placowi; 0 = środek lica głównej bryły
  const box = (x0, x1, y0, y1, z0, z1, kol) => dodaj(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), kol);
  // ściana widoczna od przodu (o=0), od lewej (o=-90°) lub prawej; p – odległość lica od osi
  const strona = (o, p) => { const m = new T.Matrix4().makeRotationY(o), q = m.clone().multiply(new T.Matrix4().makeTranslation(0, 0, p)); return (a0, a1, y0, y1, d0, d1, kol) => dodaj(new T.BoxGeometry(a1 - a0, y1 - y0, d1 - d0).translate((a0 + a1) / 2, (y0 + y1) / 2, (d0 + d1) / 2), kol, q); };
  const okno = (s, a, y, w, h, szpros = 2) => {
    s(a - w / 2 - .1, a + w / 2 + .1, y - .1, y + h + .1, 0, .05, JASNY); s(a - w / 2, a + w / 2, y, y + h, .02, .06, SZKLO);
    for (const x of [-w / 2 + .04, 0, w / 2 - .04]) s(a + x - .035, a + x + .035, y, y + h, .05, .1, RAMA);
    for (let i = 0; i <= szpros; i++) { const t = y + .04 + (h - .08) * i / szpros; s(a - w / 2, a + w / 2, t - .03, t + .03, .05, .1, RAMA); }
    s(a - w / 2 - .18, a + w / 2 + .18, y - .18, y - .08, 0, .2, JASNY); };
  const drzwi = (s, a, w, h, kol = DRZWI) => { s(a - w / 2 - .08, a + w / 2 + .08, 0, h + .08, 0, .04, COKOL); s(a - w / 2, a + w / 2, .1, h, .02, .06, SZKLO);
    for (const x of [-w / 2 + .06, -.05, .05, w / 2 - .06]) s(a + x - .05, a + x + .05, .1, h, .05, .11, kol); for (const x of [-w / 4, w / 4]) s(a + x - .025, a + x + .025, .1, h, .05, .1, kol);
    for (let i = 0; i <= 5; i++) { const t = .16 + (h - .22) * i / 5; s(a - w / 2, a + w / 2, t - (i ? .03 : .14), t + .03, .05, .1, kol); } };
  const gzyms = (x0, x1, y, z0, z1) => { box(x0 - .1, x1 + .1, y - .5, y - .36, z0 - .1, z1 + .1, JASNY); box(x0 - .22, x1 + .22, y - .22, y - .08, z0 - .22, z1 + .22, JASNY); box(x0 - .38, x1 + .38, y - .08, y + .1, z0 - .38, z1 + .38, JASNY); };
  // dach czterospadowy: k – wysokość kalenicy, kalenica wzdłuż dłuższego boku
  const dach = (x0, x1, z0, z1, y, k) => { const w = Math.min(x1 - x0, z1 - z0) / 2, wx = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, P = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], ...(wx ? [[x0 + w, y + k, cz], [x1 - w, y + k, cz]] : [[cx, y + k, z1 - w], [cx, y + k, z0 + w]])];
    const t = wx ? [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]] : [[0, 1, 4], [1, 2, 5], [1, 5, 4], [2, 3, 5], [3, 0, 4], [3, 4, 5]];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(t.flat().flatMap(i => P[i]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(t.length * 6).fill(0), 2)); g.computeVertexNormals(); dodaj(g, DACH); };

  const TY = -21.6;
  box(-5.6, 5.6, -.8, 9.9, TY, 0, TYNK); // sala
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-8.8, -5.6] : [5.6, 8.8], [c, d] = s < 0 ? [-16, -8.8] : [8.8, 16];
    box(a, b, -.8, 8.3, TY, -.12, TYNK); gzyms(a, b, 8.4, TY, -.12); box(a, b, 8.4, 8.6, TY, -.12, DACH);
    box(c, d, -.8, 7, TY, -.6, TYNK); gzyms(c, d, 7.1, TY, -.6); dach(c - .3, d + .3, TY - .3, -.3, 7.2, 1.5);
    const f = strona(0, -.6), t = strona(0, -.12), m = (c + d) / 2;
    f(c, d, -.8, .55, 0, .06, COKOL); t(a, b, -.8, .55, 0, .06, COKOL);
    for (const q of [-2.3, 0, 2.3]) { okno(f, m + q, 4.05, 1.15, 1.9); if (q) okno(f, m + q, 1, 1.15, 2.1, 3); }
    drzwi(f, m, 1.25, 2.7); okno(t, (a + b) / 2, 4.2, 1.1, 1.9); drzwi(t, (a + b) / 2, 1.7, 2.6);
    t(a + .1, a + .55, .55, 7.8, 0, .1, JASNY); t(b - .55, b - .1, .55, 7.8, 0, .1, JASNY); }
  // boczne skrzydło od skrzyżowania: pilastry, dwa rzędy okien i okrągłe okienka pod gzymsem
  { box(-17, -15.5, -.8, 8.1, -17, -5, TYNK); gzyms(-17, -15.5, 8.2, -17, -5); dach(-17.3, -12.5, -17.3, -4.7, 8.3, 1); const l = strona(-Math.PI / 2, 17); l(-17, -5, -.8, .55, 0, .06, COKOL);
    for (let i = 0; i < 4; i++) { const a = -15.5 + i * 3; okno(l, a, 1, 1.1, 1.9); okno(l, a, 3.9, 1.1, 1.7); const k = new T.Matrix4().makeRotationY(-Math.PI / 2).multiply(new T.Matrix4().makeTranslation(a, 6.75, 17)); dodaj(new T.CylinderGeometry(.42, .42, .08, 24).rotateX(Math.PI / 2), JASNY, k); dodaj(new T.CylinderGeometry(.31, .31, .12, 24).rotateX(Math.PI / 2), SZKLO, k); }
    for (let i = 0; i < 5; i++) l(-17 + i * 2.85, -16.4 + i * 2.85, .55, 7.7, 0, .12, JASNY); }
  { const p = strona(Math.PI / 2, 16); for (const a of [3, 6, 9, 12, 15, 18]) { okno(p, a, 1, 1.1, 1.9); okno(p, a, 4.05, 1.1, 1.8); } }

  // środkowa część: wysoka attyka, żłobione pola, okrągłe okno
  const f = strona(0, 0);
  box(-5.6, 5.6, 9.9, 11.2, -.9, 0, TYNK); box(-2.3, 2.3, 11.2, 12.2, -.9, .06, TYNK);
  for (const [a, b, h] of [[-5.6, -2.3, 11.2], [2.3, 5.6, 11.2], [-2.3, 2.3, 12.2]]) { f(a - .12, b + .12, h - .42, h - .3, -.95, .16, JASNY); f(a - .22, b + .22, h - .14, h + .04, -1, .3, JASNY); }
  for (const s of [-1, 1]) { const q = (a, b, ...r) => f(...(s < 0 ? [-b, -a] : [a, b]), ...r); q(4.75, 5.6, 3.6, 9.75, 0, .14, JASNY); q(2.3, 2.95, 3.6, 9.75, 0, .14, JASNY); q(2.2, 5.7, 9.75, 9.98, 0, .24, JASNY);
    for (let y = 4.3; y < 9.7; y += .5) q(2.95, 4.75, y, y + .035, 0, .012, ROWEK); for (let y = 3.8; y < 10.6; y += .5) q(1.95, 2.3, y, y + .035, 0, .012, ROWEK); }
  dodaj(new T.CylinderGeometry(.68, .68, .1, 32).rotateX(Math.PI / 2).translate(0, 10.4, .04), JASNY); dodaj(new T.CylinderGeometry(.54, .54, .14, 32).rotateX(Math.PI / 2).translate(0, 10.4, .04), SZKLO); f(-.54, .54, 10.37, 10.43, .1, .14, RAMA); f(-.03, .03, 9.86, 10.94, .1, .14, RAMA);
  { const g = new T.BufferGeometry(), P = [[-5.6, 9.9, -.9], [5.6, 9.9, -.9], [5.6, 9.9, TY], [-5.6, 9.9, TY], [0, 11.6, -.9], [0, 11.6, TY]], t = [[1, 2, 5], [1, 5, 4], [3, 0, 4], [3, 4, 5], [2, 3, 5]]; g.setAttribute('position', new T.Float32BufferAttribute(t.flat().flatMap(i => P[i]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(t.length * 6).fill(0), 2)); g.computeVertexNormals(); dodaj(g, DACH); }

  // wysunięty przedsionek: dwoje drzwi, po trzy kule nad nimi, gabloty z plakatami, daszek pod napisem
  const Z = 1.3, w = strona(0, Z); box(-5.6, 5.6, -.8, 3.35, 0, Z, TYNK); w(-5.6, -2.85, -.8, .55, 0, .05, COKOL); w(2.85, 5.6, -.8, .55, 0, .05, COKOL); box(-5.95, 5.95, 3.35, 3.5, 0, Z + .35, JASNY); box(-6.1, 6.1, 3.5, 3.62, 0, Z + .5, CIEMNY);
  for (const x of [-2.75, 0, 2.75]) w(x - .13, x + .13, 0, 3.35, 0, .12, JASNY); w(-2.75, 2.75, 3.15, 3.35, 0, .12, JASNY);
  for (const x of [-1.38, 1.38]) { drzwi(w, x, 1.7, 2.35); for (const d of [-.6, 0, .6]) dodaj(new T.SphereGeometry(.13, 14, 10).translate(x + d, 2.82, Z + .18), 0xe8e6de); }
  if (!dawne) w(-.1, .1, 1.5, 2.6, .1, .55, 0xb8242a); // szyld bankomatu
  box(-2.7, 2.7, -.8, .06, Z, Z + .6, COKOL);

  for (const [kol, lista] of czesci) {
    const n = lista.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let i = 0;
    for (const g of lista) { pos.set(g.attributes.position.array, i); nor.set(g.attributes.normal.array, i); i += g.attributes.position.array.length; g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    const q = new T.Mesh(g, new T.MeshStandardMaterial({ color: kol, roughness: kol === SZKLO ? .25 : .92, side: kol === DACH ? T.DoubleSide : T.FrontSide })); q.castShadow = q.receiveShadow = true; gr.add(q);
  }

  // litery: kilka warstw napisu jedna za drugą daje grubość
  const napis = (tekst, wys, szer, p, tyl) => {
    const rys = (kol, neon) => plotno(1024, 110, c => { c.font = '900 118px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = 1000 / c.measureText(tekst).width; c.translate(512, 60); c.scale(s, 1.12); c.fillStyle = kol; c.fillText(tekst, 0, 0); if (neon) { c.strokeStyle = neon; c.lineWidth = 3; c.strokeText(tekst, 0, 0); } });
    const g = new T.Group(), b = rys('#33353a'), l = dawne ? rys('#a9acae', '#f7f3e6') : rys('#fbfaf4');
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.PlaneGeometry(szer, wys), new T.MeshStandardMaterial({ map: i === 6 ? l : b, alphaTest: .45, side: T.DoubleSide, roughness: .7 })); m.position.z = i * .05; m.castShadow = i === 3; g.add(m); }
    g.position.set(...p); if (tyl) g.rotation.y = Math.PI; gr.add(g); };
  napis('KINO NAREW', 1.05, 10.4, [0, 4.25, Z - .15]);
  if (dawne) { napis('KINO NAREW', 1.05, 9, [-11, 9.3, -4], true); for (let x = -15; x < -6.9; x += 2) { const s = new T.Mesh(new T.BoxGeometry(.07, 1.8, .07), new T.MeshStandardMaterial({ color: CIEMNY })); s.position.set(x, 8.2, -3.9); gr.add(s); } // drugi napis na dachu, zwrócony od placu (na zdjęciu widać go od tyłu)
    const fale = plotno(1024, 64, c => { c.strokeStyle = '#f4efdf'; c.lineWidth = 4; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= 1024; x += 8) c[x ? 'lineTo' : 'moveTo'](x, 14 + k * 17 + Math.sin(x / 38) * 6); c.stroke(); } });
    const q = new T.Mesh(new T.PlaneGeometry(10.6, .5), new T.MeshStandardMaterial({ map: fale, alphaTest: .4 })); q.position.set(0, 3.88, Z + .3); gr.add(q); }
  const tab = (map, sz, wy, p) => { const q = new T.Mesh(new T.PlaneGeometry(sz, wy), new T.MeshStandardMaterial({ map, roughness: .6 })); q.position.set(...p); gr.add(q); };
  // gabloty: w ramie dwa plakaty; treść umowna
  for (const s of [-1, 1]) tab(plotno(256, 192, c => { c.fillStyle = dawne ? '#4b3626' : '#dfe0de'; c.fillRect(0, 0, 256, 192); for (const [x, k, l] of s < 0 ? [[12, '#b5503a', '#f2d9a0'], [134, '#35566b', '#e6ddc8']] : [[12, '#caa04a', '#5b2a22'], [134, '#5a6b46', '#efe6cf']]) { c.fillStyle = '#efeadd'; c.fillRect(x, 12, 110, 168); c.fillStyle = k; c.fillRect(x + 6, 18, 98, 112); c.fillStyle = l; c.beginPath(); c.arc(x + 55, 72, 30, 0, 7); c.fill(); c.fillStyle = '#222'; c.font = '700 24px sans-serif'; c.textAlign = 'center'; c.fillText('FILM', x + 55, 160); } }), 1.9, 1.4, [s * 4.2, 1.75, Z + .06]);
  if (dawne) tab(plotno(512, 160, c => { c.fillStyle = '#26282a'; c.fillRect(0, 0, 512, 160); c.fillStyle = '#f0eee6'; c.fillRect(10, 10, 492, 140); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '700 48px sans-serif'; c.fillText('Jadłodajnia', 256, 66); c.font = '900 62px sans-serif'; c.fillText('„JUTRZENKA”', 256, 128, 470); }), 2.3, .72, [-12.4, 3.35, -.5]);

  gr.position.set(KINO.x, Math.min(H(KINO.x + N[0] * 1.5, KINO.y + N[1] * 1.5), H(KINO.x, KINO.y)) + .05, -KINO.y); gr.rotation.y = Math.atan2(U[1], U[0]);
  gr.name = 'kino'; return gr;
}
