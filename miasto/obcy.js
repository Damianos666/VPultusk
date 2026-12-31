// Żart w osadzie: mieszkańcy zauważają obcego i pieklą się w komiksowych dymkach (bez słów). To zabawa, nie rekonstrukcja.
import * as T from './vendor/three.min.js';
import { OSADA } from './osada.js';

const DYMKI = ['!', '?!', '#@%!', '!!!', '☠ !', '⚡@⚡', '? ?', '>:( !'];

function dymek(napis) { // poszarpany dymek z ogonkiem
  const c = document.createElement('canvas'); c.width = 256; c.height = 200; const x = c.getContext('2d');
  x.beginPath();
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, r = i % 2 ? .8 : 1; x.lineTo(128 + Math.cos(a) * 122 * r, 84 + Math.sin(a) * 80 * r); }
  x.closePath(); x.fillStyle = '#fffdf4'; x.strokeStyle = '#1c2422'; x.lineWidth = 6; x.lineJoin = 'round'; x.fill(); x.stroke();
  x.beginPath(); x.moveTo(100, 146); x.lineTo(92, 196); x.lineTo(142, 150); x.fill(); x.stroke();
  x.fillRect(100, 136, 40, 13);
  x.fillStyle = '#b3261e'; x.font = `900 ${napis.length > 3 ? 56 : 82}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(napis, 128, 86);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function chlop(i, zDragiem = true) {
  const g = new T.Group(), mat = k => new T.MeshStandardMaterial({ color: k, roughness: 1 });
  const suknia = mat([0x8a6a45, 0x6d6a4a, 0x8d4f36, 0x55606a][i % 4]), skora = mat(0xd9a57e), ciemne = mat(0x4a3526);
  const dodaj = (geo, m, x, y, z, do_ = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; do_.add(o); return o; };
  for (const s of [-.13, .13]) dodaj(new T.CylinderGeometry(.09, .08, .75, 7), ciemne, s, .37, 0);
  dodaj(new T.CylinderGeometry(.21, .34, .78, 9), suknia, 0, 1.08, 0);
  dodaj(new T.SphereGeometry(.17, 10, 8), skora, 0, 1.66, 0);
  dodaj(new T.SphereGeometry(.18, 10, 6, 0, 6.2832, 0, 1.5), ciemne, 0, 1.69, -.01);
  dodaj(new T.BoxGeometry(.19, .17, .1), ciemne, 0, 1.55, .13); // broda
  const reka = s => { const r = new T.Group(); r.position.set(s * .27, 1.38, 0); r.rotation.z = s * .25; dodaj(new T.CylinderGeometry(.065, .055, .6, 6), suknia, 0, -.3, 0, r); dodaj(new T.SphereGeometry(.07, 7, 6), skora, 0, -.62, 0, r); g.add(r); return r; };
  const l = reka(-1), p = reka(1);
  if (zDragiem) dodaj(new T.CylinderGeometry(.025, .025, 1.9, 6), ciemne, 0, -.45, 0, p); // drąg w prawej ręce
  g.userData = { l, p }; return g;
}

export function obcy(H) {
  const gr = new T.Group(); gr.name = 'zaczepki';
  const napisy = DYMKI.map(dymek);
  const ludzie = OSADA.straze.map(([x, y], i) => {
    const c = chlop(i); c.position.set(x, H(x, y) + .15, -y); c.rotation.y = i * 2.4; gr.add(c);
    const d = new T.Sprite(new T.SpriteMaterial({ map: napisy[i % napisy.length], transparent: true })); d.visible = false; d.center.set(.4, 0); gr.add(d);
    return { c, d, x, y, z: H(x, y) + .15, od: 0 };
  });
  const dziad = zebrak(H); gr.add(dziad);
  gr.userData.rusz = (st, teraz, spacer) => { dziad.userData.rusz(st, teraz, spacer); ludzie.forEach((m, i) => {
    const q = Math.hypot(st.x - m.x, st.y - m.y), widzi = spacer && q < (m.od ? 17 : 13); // raz spostrzeżony obcy nie znika im z oczu od razu
    if (widzi && !m.od) m.od = teraz + i % 3 * 180; else if (!widzi) m.od = 0;
    const t = m.od ? (teraz - m.od) / 1000 : -1, zly = t >= 0, { l, p } = m.c.userData;
    m.d.visible = zly && q > 2;
    m.c.position.y = m.z + (zly ? Math.abs(Math.sin(t * 9)) * .16 : 0);
    l.rotation.x = zly ? -2.4 + Math.sin(t * 14) * .5 : 0; p.rotation.x = zly ? -.9 + Math.sin(t * 11) * .35 : 0;
    if (!zly) return;
    m.c.rotation.y = Math.atan2(st.x - m.x, m.y - st.y); // twarzą do obcego
    const k = Math.min(1, t * 6), s = 1.5 * k * (1 + Math.sin(t * 10) * .05);
    m.d.material.map = napisy[(i + Math.floor(t / 1.1)) % napisy.length];
    m.d.position.set(m.x, m.z + 2.05, -m.y); m.d.scale.set(s, s * .78, 1);
  }); };
  return gr;
}

// ---------- przy bramie grodu: „Kierowniku, daj złotego!” (celowy anachronizm) ----------
function dymekTekst(wiersze) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220; const x = c.getContext('2d');
  x.fillStyle = '#fffdf4'; x.strokeStyle = '#1c2422'; x.lineWidth = 7; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(40, 8); x.arcTo(504, 8, 504, 160, 44); x.arcTo(504, 160, 8, 160, 44); x.lineTo(190, 160); x.lineTo(150, 214); x.lineTo(140, 160); x.arcTo(8, 160, 8, 8, 44); x.arcTo(8, 8, 504, 8, 44); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#1c2422'; x.font = '700 48px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  wiersze.forEach((w, i) => x.fillText(w, 256, 84 + (i - (wiersze.length - 1) / 2) * 58));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function zebrak(H) {
  const gr = new T.Group(), prosi = dymekTekst(['Kierowniku,', 'daj złotego!']), jeszcze = dymekTekst(['Chociaż', 'denara!']);
  const [x, y] = OSADA.brama, z = H(x, y) + .15, c = chlop(2, false); c.position.set(x, z, -y); gr.add(c);
  const len = new T.MeshStandardMaterial({ color: 0x6b5b43, roughness: 1 }), glina = new T.MeshStandardMaterial({ color: 0x9a5a38, roughness: .9 });
  const kaptur = new T.Mesh(new T.ConeGeometry(.23, .34, 9), len), dzban = new T.Mesh(new T.SphereGeometry(.11, 9, 7), glina), szyjka = new T.Mesh(new T.CylinderGeometry(.045, .06, .1, 8), glina);
  kaptur.position.set(0, 1.9, -.03); c.add(kaptur); dzban.position.set(0, -.7, .03); szyjka.position.set(0, -.57, .03); c.userData.p.add(dzban, szyjka);
  const d = new T.Sprite(new T.SpriteMaterial({ map: prosi, transparent: true })); d.visible = false; d.center.set(.29, 0); d.position.set(x, z + 2.1, -y); gr.add(d);
  let od = 0, bylBlisko = false;
  gr.userData.rusz = (st, teraz, spacer) => {
    const q = Math.hypot(st.x - x, st.y - y), widzi = spacer && q < 16, { l } = c.userData;
    if (!widzi) { od = 0; bylBlisko = false; } else if (q < 10) { od ||= teraz; bylBlisko = true; }
    d.visible = widzi && !!od && q > 1.6;
    l.rotation.x = d.visible ? -1.25 + Math.sin(teraz / 260) * .12 : 0; // wyciągnięta dłoń
    c.rotation.z = Math.sin(teraz / 700) * .05; // lekko się kiwa
    if (!d.visible) return;
    c.rotation.y = Math.atan2(st.x - x, y - st.y);
    const s = 2.3 * Math.min(1, (teraz - od) / 200); d.material.map = bylBlisko && q > 10 ? jeszcze : prosi; d.scale.set(s, s * .43, 1);
  };
  return gr;
}
