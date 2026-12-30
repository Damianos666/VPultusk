// Dworzec PKS przy Nowym Rynku przed przebudową na sklepy (lata 1970–1999), według kolorowego zdjęcia z lat 90.
// Obrys z OpenStreetMap (budynek stoi do dziś), wysokości oszacowane ze zdjęć.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

export const DWORZEC = [-361.8, -477];
export const wDworcu = (x, y) => x > -371 && x < -344 && y > -486.5 && y < -460.5; // ściany dla spaceru
// plac dworca ze stanowiskami (zdjęcia z 1974 i 2017 r.); dzisiejszych hal wtedy tu nie było
export const PLAC = [[-372, -490], [-290, -490], [-262, -505], [-262, -562], [-330, -602], [-372, -602]];
export const naPlacu = (x, y) => { let w = false; for (let i = 0, j = PLAC.length - 1; i < PLAC.length; j = i++) { const [ax, ay] = PLAC[i], [bx, by] = PLAC[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w; } return w; };
const W = -370.5, E = -344.5, PN = -461, PD = -486, L = E - W;
const gora = x => 5.9 + (E - x) / L * 2.3; // spód dachu: niski od wschodu, wysoki od zachodu

const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export function dworzec(H, R) {
  const gr = new T.Group(), z = Math.min(H(W, PN), H(E, PN), H(W, PD), H(E, PD));
  const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .9, ...o });
  const dodaj = (geo, m) => { const q = new T.Mesh(geo, m); q.castShadow = q.receiveShadow = true; gr.add(q); return q; };
  const pudlo = (x, y, h, dx, dh, dy, color) => { const q = dodaj(new T.BoxGeometry(dx, dh, dy), mat(color)); q.position.set(x, z + h, -y); return q; };
  // bryła i dach (przekrój wschód-zachód wyciągnięty na głębokość budynku)
  const przekroj = (pkt, y0, y1, color) => dodaj(new T.ExtrudeGeometry(new T.Shape(pkt.map(p => new T.Vector2(...p))), { depth: y0 - y1, bevelEnabled: false }).translate(0, z, -y0), mat(color));
  przekroj([[W, 0], [E, 0], [E, gora(E)], [W, gora(W)]], PN, PD, 0xd9d6cc);
  przekroj([[W - .9, gora(W - .9)], [E + .9, gora(E + .9)], [E + .9, gora(E + .9) + 1.05], [W - .9, gora(W - .9) + 1.05]], PN + 1.4, PD - .6, 0xc4c2ba);
  // front północny: szkło, pas z napisem, ściana z brązowych płytek; kanwa: lewo = wschód, prawo = zachód
  const PX = 40, HM = 9, front = plotno(L * PX, HM * PX, c => {
    const X = m => m * PX, Y = h => (HM - h) * PX, pole = (a, b, h0, h1, kol) => { c.fillStyle = kol; c.fillRect(X(a), Y(h1), X(b - a), X(h1 - h0)); };
    pole(0, 17, 0, HM, '#26343a'); for (let a = 0; a <= 17; a += 1.13) pole(a, a + .08, 0, HM, '#4d595c'); pole(0, 17, 5.1, 5.18, '#4d595c');
    pole(0, 17, 3, 3.7, '#d8d5cc'); c.fillStyle = '#b8382a'; c.font = `700 ${PX * .62}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PUŁTUSK', X(9.5), Y(3.33));
    pole(8.2, 10.8, 4.05, 4.75, '#16191a'); c.fillStyle = '#ff9a2e'; c.fillText('11:05', X(9.5), Y(4.4));
    pole(7, 11.5, 0, 2.7, '#5a4632'); for (let a = 7.2; a < 11.4; a += 1.05) pole(a, a + .85, .1, 2.5, '#2a3438');
    const P = ['#8a4a30', '#7a3f2a', '#955535', '#6b3524']; for (let i = 0; i < 18; i++) for (let j = 0; j < 20; j++) { const s = .5, d = Math.abs(i - 4 - (j % 9)) < 2 && h01(i, j) < .75; pole(17 + i * s, 17 + (i + 1) * s - .03, j * s, (j + 1) * s - .03, d ? '#3f2118' : P[h01(i * 7, j) * 4 | 0]); }
    c.fillStyle = '#1d0f0a'; c.fillRect(X(22.3), Y(4.6), X(1.9), X(.8)); c.fillStyle = '#d8b890'; c.fillText('PKS', X(23.25), Y(4.2));
  });
  const zarys = [[E, 0], [W, 0], [W, gora(W)], [E, gora(E)]], fg = new T.BufferGeometry();
  fg.setAttribute('position', new T.Float32BufferAttribute(zarys.flatMap(([x, h]) => [x, z + h, -(PN + .06)]), 3));
  fg.setAttribute('uv', new T.Float32BufferAttribute(zarys.flatMap(([x, h]) => [(E - x) / L, h / HM]), 2)); fg.setIndex([0, 1, 2, 0, 2, 3]); fg.computeVertexNormals();
  dodaj(fg, mat(0xffffff, { map: front, roughness: .6, side: T.DoubleSide }));
  // bok zachodni: dwa rzędy okien
  const bok = plotno(512, 164, c => { c.fillStyle = '#d9d6cc'; c.fillRect(0, 0, 512, 164); for (const [a, b] of [[16, 62], [92, 140]]) { c.fillStyle = '#2b393f'; c.fillRect(40, a, 430, b - a); c.fillStyle = '#d9d6cc'; for (let x = 40; x < 470; x += 36) c.fillRect(x, a, 4, b - a); }
    // wąski pas płytek z napisem przy narożniku południowym (lewa strona patrząc od zachodu to północ)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { c.fillStyle = ['#8a4a30', '#7a3f2a', '#955535', '#3f2118'][h01(i, j + 40) * 4 | 0]; c.fillRect(380 + i * 14, j * 12, 13, 11); }
    c.fillStyle = '#1d0f0a'; c.fillRect(382, 52, 80, 20); c.fillRect(398, 92, 48, 24); c.fillStyle = '#d8b890'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 17px sans-serif'; c.fillText('PUŁTUSK', 422, 63); c.fillText('PKS', 422, 105); });
  const bq = dodaj(new T.PlaneGeometry(PN - PD, gora(W) - .1), mat(0xffffff, { map: bok })); bq.rotation.y = -Math.PI / 2; bq.position.set(W - .06, z + gora(W) / 2, -(PN + PD) / 2);
  // przed wejściem: czerwone ławki, żółta budka telefoniczna i tablica z planem miasta
  for (const x of [-350, -357.5, -362.5]) { pudlo(x, PN + .9, .45, 2.6, .12, .55, 0xb5362a); pudlo(x, PN + .66, .8, 2.6, .4, .1, 0xb5362a); for (const d of [-1.1, 1.1]) pudlo(x + d, PN + .9, .2, .12, .4, .45, 0x3a3a3a); }
  pudlo(-367.5, PN + 1.2, 1.15, 1, 2.3, 1, 0xe2b714); pudlo(-367.5, PN + 1.75, 1.35, .75, 1.4, .06, 0x3a4548);
  const plan = plotno(256, 320, c => { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#6b3524'; c.font = '700 44px sans-serif'; c.textAlign = 'center'; c.fillText('PUŁTUSK', 128, 54); c.strokeStyle = '#3f6e8c'; c.lineWidth = 12; c.beginPath(); c.moveTo(150, 80); c.bezierCurveTo(60, 150, 220, 210, 110, 300); c.stroke(); });
  const t = dodaj(new T.PlaneGeometry(2.6, 3.2), mat(0xffffff, { map: plan, side: T.DoubleSide })); t.position.set(-374.5, z + 2.5, -(PN + 1)); t.rotation.y = Math.PI;
  for (const x of [-375.6, -373.4]) pudlo(x, PN + 1, .5, .1, 1, .1, 0x555555);
  pudlo(-346, PD + 2.5, 8, 2.2, 16, 2.2, 0xdedbd2); // komin kotłowni
  for (let i = 0; i < 8; i++) { const x = -358 + i * 10.5, y = -512 - i * .6, h = H(x, y) - z, nr = 8 - i;
    pudlo(x + 1, y, h + .12, 4.5, .24, 12, 0xb9b6ad); // wysepka
    if (R < 1990) { for (const d of [-3.5, 3.5]) pudlo(x, y + d, h + 2.6, .22, 5.2, .22, 0x2e2e30); pudlo(x, y, h + 2.9, 3.4, .2, 9, 0x55524c); } // zadaszenia jak na zdjęciu z 1974 r.
    else { for (let d = -2; d <= 2; d += .8) pudlo(x, y + d, h + 1.35, .18, 2.3, .14, 0xd9d8d2); pudlo(x, y, h + 2.58, 1.6, .16, 4.6, 0xc9c8c2); } // ażurowe wiaty
    for (const d of [-1.9, 1.9]) { pudlo(x + 1.5, y + d, h + .6, .5, .08, 2.8, 0xa63a2c); pudlo(x + 1.75, y + d, h + .95, .08, .45, 2.8, 0xa63a2c); }
    pudlo(x - 1.2, y + 5, h + 1.4, .12, 2.6, .12, 0xd9a514);
    const tab = plotno(64, 64, c => { c.fillStyle = '#e8b81c'; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '700 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nr, 32, 34); });
    const q = new T.Mesh(new T.PlaneGeometry(.8, .8), mat(0xffffff, { map: tab, transparent: true, side: T.DoubleSide })); q.position.set(x - 1.2, z + h + 2.9, -(y + 5)); gr.add(q); }
  return gr;
}
