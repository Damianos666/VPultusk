// „Zajrzyj pod Rynek”: poglądowy wykop w płycie rynku. Stoi przy fontannie z lat 70. (wskazanie właściciela;
// fontanna ok. x 87, y -28, odczytana ze zdjęć), dokładne miejsce, głębokość i układ warstw są umowne.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

export const DOL = { x: 69, y: -14, dl: 12, sz: 5.5, gl: 2.8 };
const AX = -.63, AY = .777; // oś rynku (mapa)

export function uniformDolu() { return { uDol: { value: new T.Vector4(DOL.x, -DOL.y, DOL.dl, DOL.sz) }, uDolO: { value: new T.Vector3(AX, -AY, 0) } }; }
export const DOL_GLSL = `uniform vec4 uDol;uniform vec3 uDolO;
bool wDole(vec3 p){vec2 d=p.xz-uDol.xy;return uDolO.z>.5&&abs(dot(d,uDolO.xy))<uDol.z&&abs(dot(d,vec2(-uDolO.y,uDolO.x)))<uDol.w;}`;

const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

export function wykop(scena, H, bruk) {
  const gr = new T.Group(), dol = new T.Group(), z = Math.max(H(DOL.x, DOL.y), 2.7);
  gr.position.set(DOL.x, 0, -DOL.y); gr.rotation.y = Math.atan2(AY, AX); // lokalne x wzdłuż rynku
  // profil ściany: od góry bruk, nasypy, na dole warstwy drewna
  const profil = plotno(512, 256, c => {
    const pas = (a, b, kol) => { c.fillStyle = kol; c.fillRect(0, a * 256, 512, (b - a) * 256 + 1); };
    pas(0, .08, '#77736c'); pas(.08, .2, '#b7a47c'); pas(.2, .42, '#7a6248'); pas(.42, .62, '#5d4a38'); pas(.62, .8, '#4a3a2c'); pas(.8, 1, '#32261c');
    for (let i = 0; i < 2600; i++) { const x = h01(i, 1) * 512, y = 20 + h01(i, 2) * 236, r = 1 + h01(i, 3) * 3; c.fillStyle = h01(i, 4) < .5 ? 'rgba(0,0,0,.28)' : 'rgba(220,200,170,.22)'; c.fillRect(x, y, r * 1.6, r); }
    for (let i = 0; i < 70; i++) { c.fillStyle = h01(i, 7) < .5 ? '#8a6238' : '#6e4a2a'; c.fillRect(h01(i, 5) * 512, (.8 + h01(i, 6) * .18) * 256, 14 + h01(i, 8) * 46, 5); }
  });
  const sciana = (ax, az, bx, bz) => {
    const L = Math.hypot(bx - ax, bz - az), g = new T.PlaneGeometry(L, DOL.gl), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 8);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: profil, side: T.DoubleSide, color: 0xd8d8d8 })); m.position.set((ax + bx) / 2, z - DOL.gl / 2, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); dol.add(m);
  };
  const { dl: a, sz: b } = DOL; sciana(-a, -b, a, -b); sciana(a, -b, a, b); sciana(a, b, -a, b); sciana(-a, b, -a, -b);
  const dno = new T.Mesh(new T.PlaneGeometry(2 * a, 2 * b).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2b2017, roughness: 1 })); dno.position.y = z - DOL.gl; dol.add(dno);
  const drewno = [0x8a6238, 0x76522f, 0x9a7146].map(color => new T.MeshStandardMaterial({ color, roughness: .9 })), bal = new T.CylinderGeometry(.19, .19, 1, 7).rotateX(Math.PI / 2);
  const bale = (x0, x1, y, z0, z1) => { for (let x = x0, i = 0; x < x1; x += .42, i++) { const m = new T.Mesh(bal, drewno[h01(i, y) * 3 | 0]); m.scale.z = z1 - z0 - h01(i, 9) * .35; m.position.set(x, y, (z0 + z1) / 2); dol.add(m); } };
  bale(-a + .4, a - .2, z - DOL.gl + .2, -b + .2, .6); // nawierzchnia z bali na dnie
  // relikty dwóch chat: wieńce z bali
  for (const [cx, cz] of [[-6.5, 2.9], [3.5, 3]]) for (let w = 0; w < 2; w++) for (const [px, pz, lx, lz] of [[0, -1.5, 4, 0], [0, 1.5, 4, 0], [-2, 0, 0, 3], [2, 0, 0, 3]]) {
    const m = new T.Mesh(bal, drewno[w]); m.scale.z = (lx || lz) + .4; if (lx) m.rotation.y = Math.PI / 2; m.position.set(cx + px, z - DOL.gl + .25 + w * .36 + (lx ? 0 : .18), cz + pz); dol.add(m); }
  // półka z drogą z bali (XVI w.) wyżej, przy jednym końcu
  const polka = new T.Mesh(new T.BoxGeometry(6, .5, 2 * b - .1), new T.MeshStandardMaterial({ color: 0x5d4a38, roughness: 1 })); polka.position.set(a - 3, z - 1.45, 0); dol.add(polka);
  bale(a - 5.8, a - .1, z - 1.1, -b + .25, b - .25);
  // łata miernicza co 0,5 m
  for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.BoxGeometry(.16, .5, .16), new T.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xd8402a })); m.position.set(-a + .25, z - .25 - i * .5, -b + .25); dol.add(m); }
  // płyta rynku, która się unosi i znika
  const br = bruk.clone(); br.needsUpdate = true; br.repeat.set(2 * a / 2.6, 2 * b / 2.6);
  const plyta = new T.Mesh(new T.BoxGeometry(2 * a, .35, 2 * b), new T.MeshStandardMaterial({ map: br, color: 0xb8b2a8, transparent: true })); gr.add(dol, plyta); scena.add(gr);
  return {
    z, os: [AX, AY],
    ustaw(t) { const k = Math.min(1, Math.max(0, (t - .9) / 2.6)), e = k * k * (3 - 2 * k); plyta.position.y = z - .15 + e * 11; plyta.material.opacity = 1 - Math.max(0, (e - .45) / .55); plyta.visible = e < 1; return k === 1; },
    usun() { scena.remove(gr); gr.traverse(o => { o.geometry?.dispose(); }); }
  };
}
