// Fontanny na Rynku i ławeczka Krzysztofa Klenczona. Jeszcze niepodpięte: czekają na dokładne miejsca.
// Stara (lata 70.): foto/fontanna.jpg i foto/fontanna-dzieci.jpg. Nowa (posadzkowa): zdjęcie z pultuszczak.pl, 2023.
// Wymiary są szacunkiem ze zdjęć. Ławeczka: tylko ogólny układ (siedząca postać z gitarą), bez zdjęcia wzorcowego.
import * as T from './vendor/three.min.js';

const mat = (color, roughness = .9, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const siatka = (gr, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
const los = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const woda = () => new T.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: .55, roughness: .15, depthWrite: false });

// Okrągły basen z łamanego kamienia (średnica ok. 11 m) ze stożkiem z otoczaków pośrodku.
export function fontannaStara() {
  const gr = new T.Group(), R = 5.5, H = .75, kamien = [0x8d8880, 0x77726b, 0x9c958a].map(c => mat(c)), ciemny = [0x3f3d39, 0x55524c].map(c => mat(c, .45));
  const bryla = new T.DodecahedronGeometry(1, 0);
  const glaz = (x, y, z, sx, sy, sz, m, i) => { const o = siatka(gr, bryla, m, x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = -Math.atan2(z, x) + Math.PI / 2 + (los(i) - .5) * .3; };
  for (let w = 0; w < 3; w++) for (let i = 0; i < 78; i++) { const a = (i + (w % 2) * .5 + los(i + w * 99) * .25) / 78 * Math.PI * 2; glaz(Math.cos(a) * R, .13 + w * .24, Math.sin(a) * R, .25 + los(i + w) * .05, .14, .2, kamien[(i * 7 + w) % 3], i + w * 80); }
  const beton = mat(0x9a968e);
  siatka(gr, new T.LatheGeometry([[R - .3, .1], [R - .3, H], [R + .24, H], [R + .24, H - .08]].map(p => new T.Vector2(...p)), 64), new T.MeshStandardMaterial({ color: 0x9a968e, roughness: .9, side: T.DoubleSide }));
  siatka(gr, new T.CircleGeometry(R - .3, 64), beton, 0, .08).rotation.x = -Math.PI / 2;
  siatka(gr, new T.CircleGeometry(R - .3, 64), woda(), 0, H - .18).rotation.x = -Math.PI / 2;
  for (let w = 0, i = 0; w < 7; w++) { const r = 1.3 * (1 - w / 8), n = Math.max(5, Math.round(r * 20)); for (let k = 0; k < n; k++, i++) { const a = (k + w * .4) / n * Math.PI * 2; glaz(Math.cos(a) * r, H - .15 + w * .22, Math.sin(a) * r, .2, .15, .17, ciemny[i % 2], i); } }
  return gr;
}

// Fontanna posadzkowa: róża wiatrów z szarego i czerwonego granitu, 25 dysz (środek, 8, 16).
export function fontannaNowa() {
  const gr = new T.Group(), R = 5.5, c = document.createElement('canvas'); c.width = c.height = 1024;
  const x = c.getContext('2d'), P = (r, a) => [512 + Math.cos(a) * r * 512, 512 + Math.sin(a) * r * 512], kolo = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(512, 512, r * 512, 0, 7); x.fill(); };
  const wielokat = (pkt, f) => { x.fillStyle = f; x.beginPath(); pkt.forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); x.stroke(); };
  x.strokeStyle = '#2d2b2b'; x.lineWidth = 3;
  kolo(1, '#a9a6a3'); kolo(.93, '#a4705c'); kolo(.82, '#63616a'); kolo(.62, '#77747a');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.beginPath(); x.moveTo(...P(.2, a)); x.lineTo(...P(.82, a)); x.stroke(); }
  for (const [n, przes, dl] of [[8, Math.PI / 8, .5], [8, 0, .68]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + przes; wielokat([P(0, 0), P(.2, a - .36), P(dl, a)], '#b9785c'); wielokat([P(0, 0), P(dl, a), P(.2, a + .36)], '#8a5546'); }
  kolo(.17, '#6a676d'); kolo(.08, '#b9785c');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  siatka(gr, new T.CircleGeometry(R, 64), new T.MeshStandardMaterial({ map: t, roughness: .3 }), 0, .02).rotation.x = -Math.PI / 2;
  const dysza = mat(0xb8bcc0, .4, .8), w = woda(), strumienie = [];
  const punkt = (r, a, h) => { const px = Math.cos(a) * r, pz = Math.sin(a) * r; siatka(gr, new T.CylinderGeometry(.11, .11, .02, 10), dysza, px, .03, pz); const s = siatka(gr, new T.CylinderGeometry(.045, .03, 1, 6).translate(0, .5, 0), w, px, .03, pz); s.castShadow = false; strumienie.push({ s, h, a }); };
  punkt(0, 0, 2.4); for (let i = 0; i < 8; i++) punkt(R * .36, i / 8 * Math.PI * 2, 1.1); for (let i = 0; i < 16; i++) punkt(R * .77, (i + .5) / 16 * Math.PI * 2, .6);
  gr.userData.ruch = czas => { for (const { s, h, a } of strumienie) s.scale.y = h * (.7 + .3 * Math.sin(czas * 2 + a * 2)); };
  gr.userData.ruch(0);
  return gr;
}

// Grająca ławeczka (2017). Nagrań Klenczona nie dodajemy: są chronione prawem autorskim.
export function laweczka() {
  const gr = new T.Group(), braz = mat(0x4d4234, .45, .7), drewno = mat(0x6b4526, .7), kamien = mat(0x77777a);
  const walek = (a, b, r, m = braz) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), o = siatka(gr, new T.CapsuleGeometry(r, va.distanceTo(vb), 4, 10), m); o.position.copy(va).add(vb).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.sub(va).normalize()); };
  siatka(gr, new T.BoxGeometry(2.2, .07, .55), drewno, 0, .46); siatka(gr, new T.BoxGeometry(2.2, .42, .06), drewno, 0, .8, -.27);
  for (const s of [-.95, .95]) siatka(gr, new T.BoxGeometry(.12, .43, .55), kamien, s, .215);
  for (const s of [-.13, .13]) { walek([-.4 + s, .6, -.05], [-.4 + s * 1.2, .58, .38], .085); walek([-.4 + s * 1.2, .55, .4], [-.4 + s * 1.3, .08, .44], .07); }
  walek([-.4, .65, -.08], [-.4, 1.08, -.1], .18);
  siatka(gr, new T.SphereGeometry(.125, 16, 12), braz, -.4, 1.43, -.06);
  for (const s of [-1, 1]) { walek([-.4 + s * .23, 1.1, -.08], [-.4 + s * .32, .85, .05], .055); walek([-.4 + s * .32, .85, .05], [-.4 + s * .16, .84 + (s > 0 ? .1 : 0), .19], .045); }
  siatka(gr, new T.SphereGeometry(.2, 20, 12), braz, -.47, .8, .19).scale.set(1, .85, .35);
  walek([-.35, .86, .21], [.15, 1.08, .17], .028);
  return gr;
}
