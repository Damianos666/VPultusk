// Modrzewie i cis przy popiersiu (wzór: zdjęcie pomnika z baszty w tle): gałązki to płaszczyzny z wycinaną teksturą.
import * as T from './vendor/three.min.js';

const los = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// gałąź widziana z góry: oś, gałązki boczne i (poza przedwiośniem) kępki igieł
function galazka(gola, kolory) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.lineCap = 'round';
  const kreska = (a, b, d, e, g, k) => { x.strokeStyle = k; x.lineWidth = g; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); };
  kreska(0, 128, 490, 128, 9, '#4a3a2c');
  for (let i = 0; i < 30; i++) {
    const t = 30 + i * 15, s = i % 2 ? 1 : -1, dl = (105 - i * 2.6) * (.7 + los(i, 1) * .5), kx = t + dl * .75, ky = 128 + s * dl * (.55 + los(i, 2) * .4);
    kreska(t, 128, kx, ky, 3, '#57452f');
    if (!gola) for (let j = 0; j < 46; j++) { const u = los(i, j + 3), px = t + (kx - t) * u, py = 128 + (ky - 128) * u, a = los(i, j + 60) * 6.28, r = 8 + los(i, j + 90) * 11; kreska(px, py, px + Math.cos(a) * r, py + Math.sin(a) * r, 2.6, kolory[(i + j) % kolory.length]); }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function maluj(w, h, rysuj) { const c = document.createElement('canvas'); c.width = w; c.height = h; rysuj(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const witki = () => maluj(256, 512, x => { for (let i = 0; i < 17; i++) { const px = 10 + i * 14 + los(i, 1) * 12, od = los(i, 8) * 110, dl = 260 + los(i, 2) * 250; x.strokeStyle = '#7d8a45'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, od); x.quadraticCurveTo(px + 14, dl * .5, px + (los(i, 3) - .5) * 20, dl); x.stroke();
  for (let y = od + 6; y < dl; y += 8) { x.fillStyle = ['#8fa857', '#a2b866', '#789548'][(i + y) % 3]; x.beginPath(); x.ellipse(px + 7 * Math.sin(y / dl * 3.1) + (y % 16 ? 5 : -5), y, 2.6, 9, y % 16 ? -.5 : .5, 0, 7); x.fill(); } } });
const rozane = () => maluj(256, 256, x => { for (let i = 0; i < 330; i++) { const a = los(i, 4) * 6.28, r = Math.sqrt(los(i, 5)) * 112; x.fillStyle = ['#3d5a2a', '#4c6b31', '#2f4a22'][i % 3]; x.beginPath(); x.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 13, 8, a, 0, 7); x.fill(); }
  for (let i = 0; i < 60; i++) { const a = los(i, 6) * 6.28, r = Math.sqrt(los(i, 7)) * 100, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r; x.fillStyle = i % 3 ? '#c4233c' : '#e0445c'; x.beginPath(); x.arc(px, py, 11, 0, 7); x.fill(); x.fillStyle = '#8f1227'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); } });

/** drzewa: [x, y na mapie, wysokość terenu, wysokość rośliny, 'modrzew' | 'cis' | 'tuja' | 'wierzba' | 'roze'] */
export function iglaki(drzewa, gola = false) {
  const pusty = () => ({ P: [], N: [], U: [], C: [], I: [] }), gr = new T.Group(), P = [], N = [], U = [], C = [], I = [], cis = pusty(), wierzby = pusty(), roze = pusty();
  const kora = new T.MeshStandardMaterial({ color: 0x5d4a3b, roughness: 1 });
  const galaz = (M, ox, oy, oz, kat, dl, szer, opad, jasn, pion = 0) => { // pion: przechył płaszczyzny, żeby gałąź była widoczna także z boku // trzy przekroje, żeby gałąź mogła zwisać i unosić koniec
    const cx = Math.cos(kat), cz = Math.sin(kat), k = M.P.length / 3;
    for (const [u, w, h] of [[0, .35, 0], [.55, 1, -opad], [1, .75, -opad * .7]]) for (const s of [-1, 1]) {
      const b = s * szer * w / 2 * Math.cos(pion);
      M.P.push(ox + cx * dl * u - cz * b, oy + h * dl + s * szer * w / 2 * Math.sin(pion) - (s > 0 ? .06 : 0) * dl, oz + cz * dl * u + cx * b);
      const n = new T.Vector3(cx * .6, .8, cz * .6).normalize(); M.N.push(n.x, n.y, n.z); M.U.push(u, s < 0 ? 0 : 1); const v = jasn * (.75 + .25 * u); M.C.push(v, v, v);
    }
    for (const j of [0, 2]) M.I.push(k + j, k + j + 1, k + j + 2, k + j + 1, k + j + 3, k + j + 2);
  };
  const plat = (M, ox, oy, oz, kat, szer, wys, odgiecie, jasn) => { // pionowa płaszczyzna: góra w (ox, oy, oz)
    const cx = Math.cos(kat), cz = Math.sin(kat), k = M.P.length / 3;
    for (const s of [-1, 1]) for (const d of [0, 1]) { M.P.push(ox - cz * s * szer / 2 + cx * odgiecie * d, oy - wys * d, oz + cx * s * szer / 2 + cz * odgiecie * d); M.N.push(cx * .5, .85, cz * .5); M.U.push(s < 0 ? 0 : 1, 1 - d); M.C.push(jasn, jasn, jasn); }
    M.I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  };
  drzewa.forEach(([x, y, z, h, typ], d) => {
    if (typ === 'roze') { for (let i = 0; i < 7; i++) plat(roze, x + (los(i, d) - .5) * .5, z + h * (.8 + los(i, d + 1) * .3), -y + (los(i, d + 2) - .5) * .5, i * 1.35, h * 1.1, h, (los(i, d + 3) - .5) * .3, .85 + los(i, d + 4) * .3); return; }
    if (typ === 'wierzba') {
      const pien = new T.Mesh(new T.CylinderGeometry(h * .025, h * .05, h * .6, 9), kora); pien.position.set(x, z + h * .3, -y); pien.castShadow = true; gr.add(pien);
      for (let i = 0; i < 230; i++) { const a = i * 2.4 + los(i, d), t = los(i, d + 1), r = h * .42 * Math.sqrt(t), gora = z + h * (1.02 - .34 * t * t) - los(i, d + 2) * h * .12; plat(wierzby, x + Math.cos(a) * r, gora, -y + Math.sin(a) * r, a + Math.PI / 2 * (i % 2), h * .14, h * (.3 + los(i, d + 3) * .34), h * .03, .75 + los(i, d + 4) * .45); }
      return;
    }
    if (typ === 'tuja') { // wąski stożek od ziemi
      for (let i = 0; i < 190; i++) { const t = i / 190, r = h * .15 * (1 - t) ** .75 + .05; galaz(cis, x, z + .1 + t * h * .97, -y, i * 2.4 + los(i, d) * .6, r * (.8 + los(i, d + 9) * .4), r * 1.3 + .1, -.9, .7 + los(i, d + 4) * .5); }
      return;
    }
    if (typ === 'cis') { // gęsty, ciemny krzew od samej ziemi
      for (let i = 0; i < 150; i++) { const t = i / 150, r = h * .42 * Math.sqrt(1 - t * t * .8); galaz(cis, x, z + .2 + t * h * .85, -y, i * 2.4 + los(i, d) * .6, r * (.7 + los(i, d + 9) * .5), r * .9, -.25, .65 + los(i, d + 4) * .5); }
      return;
    }
    const pien = new T.Mesh(new T.CylinderGeometry(.03, h * .022, h, 8), kora); pien.position.set(x, z + h / 2, -y); pien.castShadow = true; gr.add(pien);
    const M = { P, N, U, C, I }, ile = 130;
    for (let i = 0; i < ile; i++) {
      const t = i / ile, wys = h * (.22 + .77 * t), dl = h * (.27 * (1 - t) + .045) * (.65 + los(i, d + 2) * .6), kat = i * 2.4 + los(i, d + 3) * .9;
      const opad = .2 - t * .34, v = .75 + los(i, d + 5) * .45; galaz(M, x, z + wys, -y, kat, dl, dl * .8, opad, v); galaz(M, x, z + wys - dl * .06, -y, kat, dl * .92, dl * .55, opad, v * .85, 1.25);
    }
    for (let i = 0; i < 4; i++) galaz(M, x, z + h * (.95 + i * .012), -y, i * 1.7, h * .055, h * .045, -.5, 1); // czub
  });
  const siatka = (M, mapa, blask = .3) => {
    if (!M.I.length) return;
    const g = new T.BufferGeometry(); for (const [n, a, ile] of [['position', M.P, 3], ['normal', M.N, 3], ['uv', M.U, 2], ['color', M.C, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(a, ile)); g.setIndex(M.I);
    const o = new T.Mesh(g, new T.MeshStandardMaterial({ map: mapa, alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: 1, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: blask })); o.castShadow = o.receiveShadow = true; gr.add(o);
  };
  siatka({ P, N, U, C, I }, galazka(gola, ['#6c8f3e', '#83a54a', '#587a36', '#94b257']));
  siatka(cis, galazka(false, ['#2c4527', '#38552e', '#243a22']));
  if (wierzby.I.length) siatka(wierzby, witki(), .75); if (roze.I.length) siatka(roze, rozane());
  return gr;
}
