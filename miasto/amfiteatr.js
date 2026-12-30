// Amfiteatr przy Wzgórzu Abrahama (lata 1970–1999). Miejsce, obrys sceny i spadek widowni z pomiaru LiDAR (2025),
// drewniane ławki w łukach według zdjęcia „Amfiteatr lata 70”; liczba rzędów jest przybliżona.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

export const SRODEK = [-419, 236];
const SCENA = [[-418.7, 234.6], [-416.7, 237.9], [-405.8, 242.7], [-402, 240], [-402, 235.8], [-404, 232.9], [-408.7, 231.7], [-418.3, 232]];
export const naAmfiteatrze = (x, y) => Math.hypot(x - SRODEK[0], y - SRODEK[1]) < 16.5 || (x > -421 && x < -399 && y > 229 && y < 245);

export function amfiteatr(H) {
  const gr = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), os = new T.Vector3(0, 1, 0);
  const pudla = (L, color) => { const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color, roughness: .92 }), L.length);
    L.forEach(([x, z, y, a, dx, dy, dz], i) => { q.setFromAxisAngle(os, a); m.setMatrixAt(i, M.compose(v.set(x, z, -y), q, s.set(dx, dy, dz))); m.setColorAt(i, c.setScalar(.82 + h01(i, 3) * .3)); }); m.castShadow = m.receiveShadow = true; gr.add(m); };
  const luk = (r, od, doo, krok, f) => { const n = Math.ceil((doo - od) * Math.PI / 180 * r / krok); for (let i = 0; i < n; i++) { const a = (od + (i + .5) * (doo - od) / n) * Math.PI / 180; f(SRODEK[0] + r * Math.cos(a), SRODEK[1] + r * Math.sin(a), a + Math.PI / 2, (doo - od) * Math.PI / 180 * r / n, a * 180 / Math.PI); } };
  const lawki = [], nogi = [], mur = [];
  for (let r = 4.6; r < 13.4; r += .95) luk(r, 112, 246, 1.3, (x, y, a, dl, kat) => { if (Math.abs(kat - 178) < 4.5) return; // przejście środkiem
    const z = H(x, y); lawki.push([x, z + .42, y, a, dl + .03, .09, .32]); if (h01(x, y) < .55) nogi.push([x, z + .18, y, a, .14, .45, .22]); });
  luk(14.6, 108, 250, 1.1, (x, y, a, dl) => mur.push([x, H(x, y) + .25, y, a, dl + .08, 1.1 + h01(x, y) * .18, .6])); // mur z kamienia u góry widowni
  pudla(lawki, 0x8d6c48); pudla(nogi, 0x6b655c); pudla(mur, 0x8b857a);
  // scena: kamienna platforma z jasną nawierzchnią i obrzeżem
  const gora = Math.max(...SCENA.map(([x, y]) => H(x, y)), H(-410, 237)) + .12, dol = Math.min(...SCENA.map(([x, y]) => H(x, y))) - .6;
  const ksztalt = new T.Shape(SCENA.map(([x, y]) => new T.Vector2(x, y)));
  const bryla = new T.ExtrudeGeometry(ksztalt, { depth: gora - dol, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, dol, 0);
  const scena = new T.Mesh(bryla, [new T.MeshStandardMaterial({ color: 0xb9b3a6, roughness: .95 }), new T.MeshStandardMaterial({ color: 0x7d776c, roughness: 1 })]); scena.receiveShadow = scena.castShadow = true; gr.add(scena);
  const obrzeze = []; SCENA.forEach(([x, y], i) => { const [bx, by] = SCENA[(i + 1) % SCENA.length]; obrzeze.push([(x + bx) / 2, gora + .09, (y + by) / 2, Math.atan2(by - y, bx - x), Math.hypot(bx - x, by - y) + .2, .2, .38]); }); pudla(obrzeze, 0xcfc9bc);
  return gr;
}
