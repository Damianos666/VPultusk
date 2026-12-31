// Pergola przy dworcu PKS: poczekalnia pod gołym niebem (tak nazwał ją właściciel, 31.12.2026).
// Wygląd ze zdjęcia dworzec/12: filary z łamanego kamienia, niski murek, belki z gęstymi listwami, pnącza, żółte ławki, blaszane kosze.
// Miejsce policzone ze zdjęcia z lotu ptaka dworzec/04 (skala ze stanowisk, dokładność ok. 1 m): od skrzydła dworca na wschód, potem łukiem na południe.
// Umowne: początek przy skrzydle (zasłania go dach), wysokość 2,9 m, dokładne miejsca ławek, ilość liści.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { material, zloz } from './faktury.js';

const X0 = -342, XL = -327.5, YL = -487.7, RS = 5.6, Y1 = -491.4, SZ = 1.6, WYS = 2.9; // początek, środek łuku, promień osi, koniec, pół szerokości, wysokość filarów
const A = XL - X0, B = A + RS * Math.PI / 2, KON = B + (YL - Y1);
// punkt w odległości t wzdłuż osi, d w bok (dodatnie na zewnątrz łuku); kąt to kierunek marszu na mapie
const punkt = (t, d) => { if (t < A) return [X0 + t, YL + RS + d, 0]; if (t < B) { const a = (t - A) / RS; return [XL + Math.sin(a) * (RS + d), YL + Math.cos(a) * (RS + d), -a]; } return [XL + RS + d, YL - (t - B), -Math.PI / 2]; };
const stopnie = a => A + RS * a * Math.PI / 180;
const PROSTE = [.7, 3.3, 5.9, 8.5, 11.1, 13.7], KONIEC = [B + .7, KON - .25];
const WEWN = [...PROSTE, stopnie(22), stopnie(60), ...KONIEC], ZEWN = [...PROSTE, stopnie(15), stopnie(43), stopnie(71), ...KONIEC];
const LAWKI = [[2, 1.05], [7.2, 1.05], [12.4, 1.05], [stopnie(29), 1], [stopnie(57), 1]]; // przy murku, jak na zdjęciu 12
export const PERGOLA = [-334, -482]; // środek prostej części
/** Czy punkt mapy leży pod pergolą (na przykład żeby nie rosło tam drzewo); `m` – zapas w metrach. */
export const podPergola = (x, y, m = 0) => { const w = SZ + .4 + m; if (x < XL) return x > X0 - m && Math.abs(y - YL - RS) < w; if (y > YL) return Math.abs(Math.hypot(x - XL, y - YL) - RS) < w; return y > Y1 - m && Math.abs(x - XL - RS) < w; };
let blok = null;
/** Filary, murek i ławki zatrzymują pieszego. */
export const wPergoli = (x, y) => {
  if (!podPergola(x, y, .6)) return false;
  blok ||= [...WEWN.map(t => [t, -SZ, .28, .28]), ...ZEWN.map(t => [t, SZ, .28, .28]), ...LAWKI.map(([t, d]) => [t, d, 1.05, .32]), ...ZEWN.slice(1, -1).map((t, i) => [(t + ZEWN[i]) / 2, SZ, (t - ZEWN[i]) / 2, .18])].map(([t, d, a, b]) => [...punkt(t, d), a, b]);
  return blok.some(([px, py, k, a, b]) => { const dx = x - px, dy = y - py, c = Math.cos(k), s = Math.sin(k); return Math.abs(dx * c + dy * s) < a + .2 && Math.abs(dy * c - dx * s) < b + .2; });
};

const KAM = [0x8f897c, 0x7d786d, 0xa09a8b, 0x868374], DREW = 0x6e6f55, LISTWA = 0x7c7f5e, ZOLTY = 0xdcc21a, STAL = 0xb8a42a, MECH = 0x5f6b40, PIEN = 0x5b5140, PLYTA = 0x96938b, KOSZ = 0xc9ae3a, OTWOR = 0x2a261c;
const MATY = { [DREW]: ['drewno'], [LISTWA]: ['drewno'], [ZOLTY]: ['drewno', { wypukle: .6 }], [MECH]: ['kamien', { wypukle: 1.6 }], [PIEN]: ['drewno', { wypukle: 2 }], [PLYTA]: ['kamien', { wypukle: .7 }], [STAL]: ['metal'], [KOSZ]: ['metal'], [OTWOR]: ['metal'] };
const mat = k => { const [r, o] = MATY[k] || ['kamien', { wypukle: .9 }]; return material(r, k, o); };

// kępka winobluszczu: pięciopalczaste liście na przezroczystym tle
const liscie = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), K = ['#4f7a34', '#3f682b', '#66913f', '#7a9a48', '#355a26'];
  for (let i = 0; i < 46; i++) { const r = Math.sqrt(h01(i, 5)) * 98, a = h01(i, 6) * 6.28, s = 15 + h01(i, 7) * 11, o = h01(i, 8) * 6.28; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(o); for (let j = -2; j <= 2; j++) { x.save(); x.rotate(j * .62); x.fillStyle = K[h01(i, 9) * 5 | 0]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * .34, -s * .6, 0, -s * (1.25 - Math.abs(j) * .17)); x.quadraticCurveTo(-s * .34, -s * .6, 0, 0); x.fill(); x.strokeStyle = 'rgba(20,40,10,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s); x.stroke(); x.restore(); } x.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export function pergola(H) {
  const gr = new T.Group(), czesci = new Map(); gr.name = 'pergola';
  const dodaj = (g, kol, m) => { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); (czesci.get(kol) || czesci.set(kol, []).get(kol)).push(g); };
  const z0 = Math.max(...[0, A / 2, A, B, KON].map(t => H(...punkt(t, 0)))) + .04; // równa posadzka
  const M = (t, d) => { const [x, y, k] = punkt(t, d); return new T.Matrix4().makeRotationY(k).setPosition(x, z0, -y); }; // miejscowo: x wzdłuż, −z na zewnątrz łuku
  const p = (m, a0, a1, h0, h1, s0, s1, kol) => dodaj(new T.BoxGeometry(a1 - a0, h1 - h0, s1 - s0).translate((a0 + a1) / 2, (h0 + h1) / 2, (s0 + s1) / 2), kol, m);
  // łamany kamień: pudło z siatką wierzchołków wypchniętych nierówno na zewnątrz
  const glaz = (m, dl, wy, gl, h, a, nr) => { const g = new T.BoxGeometry(dl, wy, gl, Math.max(2, Math.round(dl / .17)), 2, Math.max(2, Math.round(gl / .17))), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), brzeg = Math.abs(Math.abs(y) - wy / 2) < .001, s = (h01(Math.round(x * 90) + nr * 31, Math.round(z * 90) + Math.round(y * 90) * 7) - .2) * (brzeg ? .008 : .045); if (Math.abs(Math.abs(x) - dl / 2) < .001) q.setX(i, x + Math.sign(x) * s); if (Math.abs(Math.abs(z) - gl / 2) < .001) q.setZ(i, z + Math.sign(z) * s); }
    const o = g.toNonIndexed(); o.computeVertexNormals(); dodaj(o.translate(a, h + wy / 2, 0), KAM[h01(nr, 71) * 4 | 0], m); };

  // ---------- posadzka, filary, murek ----------
  for (let t = 0; t < KON - .01; t += 1.02) { const k = t >= A - 1 && t < B ? .62 : .5, m = M(Math.min(t + .5, KON - .5), 0); p(m, -k, k, -.6, 0, -SZ - .3, SZ + .3, PLYTA); }
  const filar = (t, d, nr) => { const m = M(t, d); p(m, -.2, .2, -.5, .16, -.2, .2, PLYTA); for (let j = 0, h = .16; h < WYS - .05; j++) { const w = Math.min(.27 + h01(nr, j) * .09, WYS - h); glaz(m, .5, w - .012, .5, h, 0, nr * 20 + j); h += w; } };
  WEWN.forEach((t, i) => filar(t, -SZ, i)); ZEWN.forEach((t, i) => filar(t, SZ, i + 40));
  for (let i = 0; i < ZEWN.length - 2; i++) { const a = ZEWN[i] + .25, b = ZEWN[i + 1] - .25, n = Math.max(2, Math.round((b - a) / .6)), k = (b - a) / n; for (let j = 0; j < n; j++) { const s = a + k * (j + .5), m = M(s, SZ), dl = k * (s > A && s < B ? (RS + SZ) / RS : 1); glaz(m, dl, .44, .36, -.04, 0, i * 30 + j + 900); p(m, -dl / 2, dl / 2, .39, .425, -.19, .19, MECH); } }

  // ---------- belki i listwy ----------
  for (const d of [-SZ, SZ]) for (let t = 0; t < KON; t += .8) { const b = Math.min(t + .8, KON), s = (t + b) / 2, k = (b - t) / 2 * (s > A && s < B ? (RS + d) / RS : 1) + .02; p(M(s, d), -k, k, WYS, WYS + .22, -.1, .1, DREW); }
  for (let t = .1; t < KON; t += .34) p(M(t, 0), -.035, .035, WYS + .22, WYS + .36, -SZ - .45, SZ + .45, LISTWA);

  // ---------- ławki z żółtych listew, kosze z blachy ----------
  for (const [t, d] of LAWKI) { const m = M(t, d); for (let j = 0; j < 5; j++) p(m, -1, 1, .42 + (j ? 0 : .015), .45 + (j ? 0 : .015), .28 - j * .1, .36 - j * .1, ZOLTY); for (let j = 0; j < 5; j++) dodaj(new T.BoxGeometry(2, .075, .03).rotateX(-.22).translate(0, .53 + j * .1, -.17 - j * .024), ZOLTY, m);
    for (const e of [-.75, .75]) { for (const [z, k] of [[.24, .16], [-.14, -.22]]) dodaj(new T.BoxGeometry(.035, .46, .035).rotateX(-k).translate(e, .21, z), STAL, m); p(m, e - .018, e + .018, .38, .42, -.18, .34, STAL); dodaj(new T.BoxGeometry(.035, .6, .02).rotateX(-.22).translate(e, .7, -.23), STAL, m); p(m, e - .015, e + .015, .12, .15, -.18, .28, STAL); }
    const k = M(t + (t < A ? 1.32 : 1.15), d + .08); dodaj(new T.CylinderGeometry(.16, .16, .56, 18, 1, true).translate(0, .42, 0), KOSZ, k); dodaj(new T.CylinderGeometry(.15, .15, .02, 18).translate(0, .6, 0), OTWOR, k); for (let j = 0; j < 9; j++) for (const h of [.2, .64]) { const a = j / 9 * 6.28; dodaj(new T.BoxGeometry(.05, .035, .012).rotateY(a).translate(Math.sin(a) * .16, h, Math.cos(a) * .16), OTWOR, k); } p(k, -.02, .02, 0, .16, -.02, .02, STAL); }

  // ---------- pnącza: zdrewniałe pędy przy filarach i liście ----------
  ZEWN.forEach((t, i) => { for (let j = 0; j < 3; j++) { const L = [], f = h01(i, j + 5) * 6, u = (h01(i, j + 9) - .5) * 1.1; for (let k = 0; k <= 6; k++) { const v = new T.Vector3(u * (1 - k / 8) + Math.sin(k * 1.1 + f) * .13, -.1 + k * .53, -.4 - .16 * Math.sin(k * .9 + f) + k * .05); L.push(v.applyMatrix4(M(t, SZ))); } dodaj(new T.TubeGeometry(new T.CatmullRomCurve3(L), 14, .022 + h01(i, j) * .03, 5), PIEN); } });
  const P = [], N = [], U = [], C = [], I = [], E = new T.Euler(), V = new T.Vector3();
  const kepa = (t, d, h, sz, i, plasko) => { const [x, y, k] = punkt(t, d), b = P.length / 3, j = .7 + h01(i, 3) * .5; E.set(plasko ? -Math.PI / 2 + (h01(i, 1) - .5) * 1.1 : (h01(i, 1) - .5) * .7, k + (h01(i, 2) - .5) * (plasko ? 6 : 1.4), 0, 'YXZ'); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { V.set(u * sz / 2, v * sz / 2, 0).applyEuler(E); P.push(x + V.x, z0 + h + V.y, -y + V.z); V.set(0, .8, plasko ? 0 : -.6).applyAxisAngle(new T.Vector3(0, 1, 0), k); N.push(V.x, V.y, V.z); U.push((u + 1) / 2, (v + 1) / 2); C.push(j, j, j * .95); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  let n = 0; const los = k => h01(n, k);
  for (let i = 0; i < 1000; i++, n++) kepa(los(11) * KON, (los(12) - .42) * 4.1, WYS + .38 + los(13) * .38, .6 + los(14) * .5, n, true); // dach z liści
  for (let i = 0; i < 760; i++, n++) kepa(los(11) * KON, SZ + .35 + los(12) * .5, WYS + .35 - los(13) ** 1.5 * 2.6, .5 + los(14) * .4, n, false); // zasłona od wschodu i północy
  for (let i = 0; i < 150; i++, n++) kepa(los(11) * KON, -SZ - .2 - los(12) * .25, WYS + .35 - los(13) ** 2 * .9, .45 + los(14) * .3, n, false); // krótkie zwisy od placu
  for (let i = 0; i < 70; i++, n++) kepa(KON + (los(11) - .5) * .3, (los(12) - .5) * 3.8, WYS + .3 - los(13) ** 2 * 1.1, .45 + los(14) * .3, n, false);
  const g = new T.BufferGeometry(); for (const [k, L, r] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(L, r)); g.setIndex(I);
  const l = new T.Mesh(g, new T.MeshStandardMaterial({ map: liscie(), alphaTest: .45, side: T.DoubleSide, vertexColors: true, roughness: .8 })); l.castShadow = l.receiveShadow = true; gr.add(l);
  gr.add(zloz(czesci, mat)); return gr;
}
