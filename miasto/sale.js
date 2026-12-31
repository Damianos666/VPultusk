// Wnętrza dwóch sal: kino „Narew” i synagoga przy Kotlarskiej. Osobna scena, miasto się w środku nie rysuje.
// kino – według zdjęć Mazovia Warsaw Film Commission i pultusk.pl (2021): okładziny foyer, sala, fotele, balkon, scena. Wymiary i układ foyer przybliżone.
// synagoga – układ okien i drzwi ze zdjęcia ruiny od środka, wyposażenie z opisu w Księdze pamięci Pułtuska (JewishGen, s. 88–92):
//   prosta sala bez malowideł, pulpity, ławki, stoły i szafa ołtarzowa. Zdjęcia z wyposażeniem nie znaleziono: kształt sprzętów, bima, babiniec i strop są hipotezą.
import { SYNAGOGA, OKNA_BOK } from './synagoga.js';
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { faktura } from './dom.js';
import { deski as deskiF } from './faktury.js';

const plotno = (w, h, f, powt = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (powt) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
const plamki = (c, w, h, n, a = .1) => { for (let i = 0; i < n; i++) { c.fillStyle = h01(i, 5) < .5 ? `rgba(0,0,0,${a})` : `rgba(255,245,230,${a})`; c.fillRect(h01(i, 6) * w, h01(i, 7) * h, 1 + h01(i, 8) * 2.5, 1 + h01(i, 9) * 2.5); } };
const gladka = (kol, a = .06) => plotno(256, 256, c => { c.fillStyle = kol; c.fillRect(0, 0, 256, 256); plamki(c, 256, 256, 2600, a); });
const deski = (kol, n = 8) => plotno(256, 256, c => { const s = 256 / n; for (let i = 0; i < n; i++) { c.fillStyle = kol[i % kol.length]; c.fillRect(i * s, 0, s, 256); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(i * s, 0, 1.5, 256); } for (let i = 0; i < 500; i++) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(h01(i, 7) * 256, h01(i, 8) * 256, 1, 8 + h01(i, 9) * 34); } });
// posadzka z łamanego kamienia: najbliższy z rozrzuconych punktów, jasna fuga na granicy
const lamany = () => plotno(384, 384, c => { const n = 7, P = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P.push([(i + .15 + h01(i, j + 3) * .7) / n, (j + .15 + h01(j, i + 40) * .7) / n, h01(i * n + j, 77)]); const im = c.createImageData(384, 384);
  for (let y = 0; y < 384; y++) for (let x = 0; x < 384; x++) { let a = 9, b = 9, k = 0; for (const [px, py, q] of P) { let dx = Math.abs(x / 384 - px), dy = Math.abs(y / 384 - py); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; k = q; } else if (d < b) b = d; } const f = b - a < .012, s = .82 + k * .36 + (h01(x, y) - .5) * .06, o = (y * 384 + x) * 4; im.data.set(f ? [196, 184, 160, 255] : [132 * s, 104 * s, 82 * s, 255], o); } c.putImageData(im, 0, 0); });
const okladzina = () => plotno(256, 256, c => { c.fillStyle = '#6e5638'; c.fillRect(0, 0, 256, 256); const K = ['#c4aa80', '#b59a70', '#cdb48c', '#ae9168']; for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { c.fillStyle = K[h01(i + 4, j + 20) * 4 | 0]; c.fillRect(i * 64 + (j % 2) * 30 + 1, j * 64 + 1, 62, 62); } plamki(c, 256, 256, 2600, .08); });

/** `budowa` – funkcja budująca salę z innego pliku (poczekalnia.js); bez niej kino albo synagoga. */
export function sala(nazwa, rok, foto, zalanie = 0, budowa = null) {
  const scena = new T.Scene(), kam = new T.PerspectiveCamera(70, 1, .05, 80), blok = [], sprz = [], S = o => (sprz.push(o), o);
  const M = (o, rep) => { if (o.map) { S(o.map); if (rep) o.map.repeat.set(...rep); } return S(new T.MeshStandardMaterial({ roughness: .9, ...o })); }, swieci = o => S(new T.MeshBasicMaterial({ toneMapped: false, ...o }));
  const kw = S(new T.BoxGeometry(1, 1, 1)), siatka = (g, m, p = [0, 0, 0], o = scena) => { const q = new T.Mesh(g, m); q.position.set(...p); o.add(q); return q; };
  // pudło od–do; tekstury układają się w metrach (1 kafel = 1/rep)
  const box = (x0, x1, y0, y1, z0, z1, m, o) => { let g = kw; if (m.map) { g = S(new T.BoxGeometry(1, 1, 1)); const u = g.attributes.uv, W = [z1 - z0, z1 - z0, x1 - x0, x1 - x0, x1 - x0, x1 - x0], V = [y1 - y0, y1 - y0, z1 - z0, z1 - z0, y1 - y0, y1 - y0]; for (let i = 0; i < 24; i++) u.setXY(i, u.getX(i) * W[i >> 2], u.getY(i) * V[i >> 2]); } const q = siatka(g, m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], o); q.scale.set(x1 - x0, y1 - y0, z1 - z0); return q; };
  const stop = (x0, x1, z0, z1) => blok.push([x0, x1, z0, z1]);
  const kopie = (g, m, L, kolor) => { const q = new T.InstancedMesh(g, m, L.length), E = new T.Matrix4(); L.forEach((p, i) => q.setMatrixAt(i, E.makeRotationY(p[3] || 0).setPosition(p[0], p[1], p[2]))); scena.add(q); S(q); return q; };
  const ksztalt = (pts, gr, m, p, ry = 0, dziury = []) => { const s = new T.Shape(); pts.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); s.holes.push(...dziury); const q = siatka(S(new T.ExtrudeGeometry(s, { depth: gr, bevelEnabled: false, curveSegments: 20 })), m, p); q.rotation.y = ry; return q; };
  const swiatlo = (kol, moc, zas, p) => { const l = new T.PointLight(kol, moc, zas, 1.6); l.position.set(...p); scena.add(l); return l; };
  const w = (budowa || (nazwa === 'kino' ? salaKina : salaSynagogi))({ T, scena, M, S, swieci, siatka, box, stop, kopie, ksztalt, swiatlo, rok, foto, zalanie, kw });

  // wszystko, co się nie rusza, łączymy w jedną siatkę na materiał: mniej pracy dla telefonu
  { scena.updateMatrixWorld(true); const K = new Map(); scena.traverse(o => { if (o.isMesh && !o.isInstancedMesh) (K.get(o.material) || K.set(o.material, []).get(o.material)).push(o); });
    for (const [m, L] of K) { if (L.length < 2) continue; const G = L.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); o.removeFromParent(); return g; }), n = G.reduce((a, g) => a + g.attributes.position.count, 0), b = S(new T.BufferGeometry());
      for (const [k, i] of [['position', 3], ['normal', 3], ['uv', 2]]) { const t = new Float32Array(n * i); let d = 0; for (const g of G) { t.set(g.attributes[k].array, d); d += g.attributes[k].array.length; } b.setAttribute(k, new T.BufferAttribute(t, i)); } G.forEach(g => g.dispose()); scena.add(new T.Mesh(b, m)); } }

  const st = { ...w.start, krok: 0, siedzi: false }; st.h = w.poziom(st.x, -st.y, 0);
  const wolne = (x, y) => { const z = -y; return (!w.dostep || w.dostep(x, z, st.h)) && w.obszar.some(([a, b, c, d]) => x > a + .3 && x < b - .3 && z > c + .3 && z < d - .3) && !blok.some(([a, b, c, d]) => x > a - .25 && x < b + .25 && z > c - .25 && z < d + .25); };
  if (zalanie > 0) siatka(S(new T.PlaneGeometry(40, 60)), S(new T.MeshStandardMaterial({ color: 0x5a5a48, roughness: .12, metalness: .2, transparent: true, opacity: .82 })), [0, zalanie, -10]).rotation.x = -Math.PI / 2;
  const ustaw = glowa => { kam.position.set(st.x, st.h + (st.siedzi ? 1.22 : 1.62) + (glowa ? Math.sin(st.krok) * .016 : 0), -st.y); kam.rotation.set(st.pit, st.yaw, 0, 'YXZ'); };
  ustaw();
  const wyn = {
    scena, kam, st, wolne, koniec: () => null, tytul: w.tytul, tekst: w.tekst, przycisk: null,
    get gdzie() { return w.gdzie(st); },
    ruch(dt, f, b, glowa) {
      let l = Math.hypot(f, b); if (st.siedzi && l > .35) { Object.assign(st, w.wstan); st.siedzi = false; }
      if (!st.siedzi && l > .02) { if (l > 1) { f /= l; b /= l; l = 1; } const v = 2.4 * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw), dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v; if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; st.krok += l * dt * 8; }
      st.h += (w.poziom(st.x, -st.y, st.h) - st.h) * Math.min(1, dt * 9); w.klatka?.(dt, st); ustaw(glowa && !st.siedzi); },
    plan(cv) { const c = cv.getContext('2d'), W = cv.width, [x0, x1, z0, z1] = w.rzut, k = Math.min((W - 16) / (x1 - x0), (W - 16) / (z1 - z0)), X = x => W / 2 + (x - (x0 + x1) / 2) * k, Y = z => W / 2 + (z - (z0 + z1) / 2) * k; c.clearRect(0, 0, W, W);
      c.fillStyle = 'rgba(176,138,82,.55)'; for (const [a, b, d, e] of blok) c.fillRect(X(a), Y(d), (b - a) * k, (e - d) * k); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; for (const [a, b, d, e] of w.obszar.filter(q => !q[4])) c.strokeRect(X(a), Y(d), (b - a) * k, (e - d) * k);
      c.fillStyle = '#ffd34d'; for (const [x, z] of w.punkty || []) { c.beginPath(); c.arc(X(x), Y(z), 3, 0, 7); c.fill(); } // miejsca zdjęć
      c.save(); c.translate(X(st.x), Y(-st.y)); c.rotate(-st.yaw); c.fillStyle = '#ff7a50'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore(); },
    zamknij() { w.zamknij?.(); sprz.forEach(o => o.dispose()); },
  };
  if (w.zdjecieTu) wyn.zdjecieTu = () => w.zdjecieTu(st);
  if (w.film) wyn.przycisk = { get opis() { return w.film.gra ? 'Zatrzymaj' : 'Puść film'; }, klik() { if (w.film.gra) { w.film.stop(); if (st.siedzi) { Object.assign(st, w.wstan); st.siedzi = false; } } else { w.film.start(); Object.assign(st, w.fotel, { siedzi: true }); } } };
  return wyn;
}

// ---------- kino „Narew” ----------
// Układ: x w prawo, z ku placowi; drzwi z ulicy przy z = 0, foyer do z = -5.4, sala do sceny przy z = -19.4.
function salaKina({ scena, M, S, swieci, siatka, box, stop, kopie, ksztalt, swiatlo, foto, zalanie }) {
  const F = -5.4, SC = -19.4, KON = -23, B = 5.3, WYS = 7.2, spad = z => z > -7.5 ? 0 : Math.max(-.62, (z + 7.5) * .055);
  scena.background = new T.Color(0x0b0708);
  const biel = M({ map: gladka('#e7dfcf', .03) }, [.5, .5]), krem = M({ color: 0xe6d3ad }), roz = M({ map: gladka('#a07a78', .07) }, [.6, .6]), boaz = M({ map: deski(['#47291f', '#53301f', '#3d231b'], 6), roughness: .6 }, [.7, .4]), kamien = M({ map: lamany(), roughness: .35 }, [.42, .42]), plyty = M({ map: okladzina(), roughness: .7 }, [.62, .62]), dywan = M({ map: gladka('#7c3a40', .12), roughness: 1 }, [.7, .7]), braz = M({ map: deski(['#6d3f1f', '#7a4824', '#633819'], 5), roughness: .5 }, [1.2, .5]), sufit = M({ map: gladka('#cfc2b2', .08) }, [.5, .5]), czern = M({ color: 0x15110f }), kot = M({ color: 0x4d1218, roughness: 1 }), bord = M({ color: 0x8e2436, roughness: .95 }), skora = M({ color: 0xa61c2a, roughness: .45 }), zloto = M({ color: 0xc9a24e, roughness: .4, metalness: .5 }), listwa = M({ color: 0x7a4a24, roughness: .6 }), chrom = M({ color: 0xb8bcc0, metalness: .7, roughness: .35 });
  // --- foyer ---
  box(-B, B, -.2, 0, F, .3, kamien); box(-B, B, 3.1, 3.25, F, .3, biel);
  for (const s of [-1, 1]) { const x = s * (B + .1); box(Math.min(x - .1, x + .1), Math.max(x - .1, x + .1), 1.95, 3.1, F, .3, biel); box(Math.min(x - .13, x + .1), Math.max(x - .1, x + .13), 0, 1.95, F, .3, plyty); }
  // ściana między foyer a salą, dwoje otwartych drzwi
  const DR = [-3, 3], przez = (y0, y1, z0, z1, m) => { for (const [a, b] of [[-B, -3.95], [-2.05, 2.05], [3.95, B]]) box(a, b, y0, y1, z0, z1, m); };
  przez(0, 1.95, F - .02, F + .12, plyty); przez(1.95, 3.1, F - .02, F + .1, biel); for (const x of DR) box(x - .95, x + .95, 2.35, 3.1, F - .02, F + .1, biel);
  for (const x of DR) { for (const d of [-1, 1]) { box(x + d * .95 - .07, x + d * .95 + .07, 0, 2.35, F - .3, F + .16, listwa); const o = new T.Group(); o.position.set(x + d * .88, 0, F - .28); o.rotation.y = d * 1.45; scena.add(o); box(d < 0 ? 0 : -.88, d < 0 ? .88 : 0, .02, 2.3, -.05, 0, braz, o); for (const h of [.35, .95, 1.55]) box(d < 0 ? .14 : -.74, d < 0 ? .74 : -.14, h, h + .45, -.08, .03, listwa, o); } box(x - 1.02, x + 1.02, 2.3, 2.44, F - .3, F + .16, listwa); }
  // ściana od ulicy: dwoje drzwi z szybami w kratkę
  box(-B, B, 2.45, 3.1, .1, .3, biel); for (const [a, b] of [[-B, -2.3], [-.5, .5], [2.3, B]]) { box(a, b, 0, 1.95, .1, .3, plyty); box(a, b, 1.95, 2.45, .1, .3, biel); }
  const ulica = swieci({ map: S(plotno(256, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#cfe0ec'); g.addColorStop(.55, '#dfe6e4'); g.addColorStop(.56, '#8aa07a'); g.addColorStop(.7, '#6f7a66'); g.addColorStop(.71, '#8f8c86'); g.addColorStop(1, '#a5a19a'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); })) });
  for (const x of [-1.4, 1.4]) { siatka(S(new T.PlaneGeometry(1.8, 2.45)), ulica, [x, 1.22, .24]).rotation.y = Math.PI; for (let i = 0; i <= 6; i++) box(x - .9 + i * .3 - .025, x - .9 + i * .3 + .025, 0, 2.45, .12, .2, biel); for (let i = 0; i <= 5; i++) box(x - .9, x + .9, i * .48 - .03, i * .48 + .03, .12, .2, biel); }
  // tablice w srebrnych ramach (na zdjęciu opisy historii kina; tu bez treści), kanapy, stolik, grzejnik
  const tab = i => swieci({ map: S(plotno(128, 180, c => { c.fillStyle = '#2b2422'; c.fillRect(0, 0, 128, 180); c.fillStyle = '#b98f74'; c.fillRect(14, 14, 100, 152); c.fillStyle = '#4a3227'; c.fillRect(34, 24, 60, 5); for (let k = 0; k < 17; k++) c.fillRect(22, 40 + k * 7, 50 + h01(k, i) * 34, 2); })), color: 0xbfb3a4 });
  const obraz = (x, y, z, ry, sz, wy, m) => { const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; scena.add(o); box(-sz / 2 - .04, sz / 2 + .04, -wy / 2 - .04, wy / 2 + .04, 0, .03, chrom, o); siatka(S(new T.PlaneGeometry(sz, wy)), m, [0, 0, .04], o); };
  [-1.35, 0, 1.35].forEach((x, i) => obraz(x, 1.95, F + .13, 0, .72, 1, tab(i))); for (const z of [-1.4, -3]) { obraz(-B + .08, 1.95, z, Math.PI / 2, .72, 1, tab(z * 5 | 0)); obraz(B - .08, 1.95, z, -Math.PI / 2, .72, 1, tab(z * 7 | 0)); }
  const kanapa = (x, z, dl, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry; scena.add(o); box(-dl / 2, dl / 2, .16, .46, -.36, .36, skora, o); box(-dl / 2, dl / 2, .4, .8, -.42, -.22, skora, o); for (const s of [-1, 1]) box(Math.min(s * dl / 2, s * (dl / 2 - .16)), Math.max(s * dl / 2, s * (dl / 2 - .16)), .16, .66, -.36, .36, skora, o); for (const a of [-1, 1]) for (const b of [-.28, .28]) box(a * (dl / 2 - .1) - .025, a * (dl / 2 - .1) + .025, 0, .16, b - .025, b + .025, chrom, o); };
  kanapa(0, F + .62, 1.9, 0); stop(-1, 1, F, F + 1); kanapa(-B + .6, -2.2, .9, Math.PI / 2); stop(-B, -B + 1, -2.7, -1.7); box(-.45, .45, .42, .47, F + 1.35, F + 1.85, listwa); for (const a of [-.4, .4]) for (const b of [1.4, 1.8]) box(a - .03, a + .03, 0, .42, F + b - .03, F + b + .03, listwa); stop(-.5, .5, F + 1.3, F + 1.9);
  // okienko kasy na bocznej ścianie: położenie umowne
  box(B - .12, B, .9, 1.9, -4.7, -3.7, czern); box(B - .3, B, .86, .92, -4.8, -3.6, listwa); { const k = siatka(S(new T.PlaneGeometry(.9, .24)), swieci({ map: S(plotno(192, 52, c => { c.fillStyle = '#efe7d3'; c.fillRect(0, 0, 192, 52); c.fillStyle = '#7d1c22'; c.font = '700 38px sans-serif'; c.textAlign = 'center'; c.fillText('KASA', 96, 40); })) }), [B - .02, 2.1, -4.2]); k.rotation.y = -Math.PI / 2; }
  const kl = swieci({ color: 0xfff3d6 }); for (const x of [-2.6, 2.6]) siatka(S(new T.SphereGeometry(.2, 16, 8, 0, 7, Math.PI / 2, Math.PI / 2)), kl, [x, 3.1, -2.6]); const lampF = [swiatlo(0xfff0dc, 11, 10, [0, 2.7, -2.4])];

  // --- sala ---
  { const g = S(new T.PlaneGeometry(2 * B, 14.6, 1, 40)); g.rotateX(-Math.PI / 2); g.translate(0, 0, -12.6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, spad(p.getZ(i))); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); g.computeVertexNormals(); siatka(g, dywan); }
  // ściana tylna sali (pod balkonem i nad nim)
  for (const [a, b] of [[-B, -4.02], [-1.98, 1.98], [4.02, B]]) { box(a, b, 0, 2, F - .34, F - .3, boaz); box(a, b, 2, 3.1, F - .34, F - .3, roz); box(a, b, 2, 2.1, F - .38, F - .3, krem); } for (const x of DR) box(x - 1.02, x + 1.02, 2.44, 3.1, F - .34, F - .3, roz); box(-B, B, 3.1, WYS, F - .34, F + .1, roz);
  // ściany boczne: boazeria, kremowe listwy, różowe pola, wyjścia z bordową kotarą
  const kinkiety = [];
  for (const s of [-1, 1]) { const q = (a, b, y0, y1, z0, z1, m) => box(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, z0, z1, m);
    q(B, B + .1, -1, 1.95, SC - 1.7, F, boaz); q(B, B + .1, 1.95, WYS, SC - 1.7, F, roz); q(B - .04, B, 1.92, 2.05, SC, F, krem); q(B - .04, B, 6.2, 6.32, SC, F, krem);
    for (const z of [-5.9, -9.2, -12.6, -16, -19.2]) { q(B - .06, B, 2, 6.3, z - .16, z + .16, krem); if (z < -6 && z > -19) { for (const h of [0, .28, .56]) siatka(S(new T.SphereGeometry(.13, 12, 8)), kinkiety.m ||= swieci({ color: 0xfff0c8 }), [s * (B - .16), 3.7 + h, z]); } }
    for (const z of [-11, -17.6]) { const h = spad(z); q(B - .1, B, h, h + 2.35, z - .85, z + .85, listwa); for (let i = 0; i < 9; i++) siatka(S(new T.CylinderGeometry(.1, .1, 2.15, 8)), kot, [s * (B - .14), h + 1.08, z - .7 + i * .175]); }
    // skośny strop przy ścianach
    ksztalt([[0, 0], [-1.5, 0], [-1.5, .06], [0, -1.05]], F - SC + 1.4, sufit, [s > 0 ? B : -B, WYS + .1, s > 0 ? SC - 1.4 : F], s > 0 ? 0 : Math.PI);
    q(B - .35, B, 6.1, 6.25, SC, F, krem); }
  box(-B, B, WYS, WYS + .1, SC - 1.7, F, sufit);
  for (const z of [-10.5, -16]) kinkiety.push(swiatlo(0xffe3c6, 24, 16, [0, 4.8, z]));
  // balkon
  box(-B, B, 3.15, 3.4, -9.2, F - .3, sufit); box(-B, B, 3.1, 4.25, -9.35, -9.2, roz); box(-B, B, 4.2, 4.32, -9.42, -9.12, listwa); box(-B, B, 3.08, 3.2, -9.4, -9.15, krem); for (const y of [3.3, 3.38]) box(-B, B, y, y + .03, -9.38, -9.3, krem);
  for (const x of [-3.2, 3.2]) { siatka(S(new T.BoxGeometry(.36, .5, .3)), czern, [x, 3.75, -9.58]).rotation.x = .25; siatka(S(new T.SphereGeometry(.13, 12, 8)), kinkiety.m, [x, 2.65, F - .42]); } swiatlo(0xffe6cc, 6, 8, [0, 2.7, -7]);
  box(-.5, .5, 5.3, 5.9, F - .4, F - .3, czern); // okienka kabiny projekcyjnej (nad balkonem, umowne)
  // fotele
  const RZ = 12, W = 14, KR = .58, oparcia = [], X0 = -(W - 1) * KR / 2, zR = i => -8.1 - i * .82;
  for (let i = 0; i < RZ; i++) for (let k = 0; k < W; k++) oparcia.push([X0 + k * KR, spad(zR(i)), zR(i)]);
  const op = new T.Shape(); op.moveTo(-.25, .42); op.lineTo(.25, .42); op.lineTo(.25, .78); op.bezierCurveTo(.25, 1.02, -.25, 1.02, -.25, .78); op.closePath();
  kopie(S(new T.ExtrudeGeometry(op, { depth: .09, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 2 }).translate(0, 0, .1)), bord, oparcia); kopie(S(new T.BoxGeometry(.48, .13, .42).translate(0, .42, -.13)), bord, oparcia); kopie(S(new T.BoxGeometry(.05, .06, .42).translate(.29, .62, -.08)), listwa, oparcia); kopie(S(new T.BoxGeometry(.05, .6, .1).translate(.29, .3, .05)), czern, oparcia);
  const kr = -X0 + .35; stop(-kr, kr, zR(RZ - 1) - .35, zR(0) + .25);
  // scena z łukowym brzegiem, portal, kurtyny, ekran
  const ls = [[-B, 0], [B, 0]]; for (let i = 0; i <= 24; i++) { const x = B - 2 * B * i / 24; ls.push([x, 1.3 + .6 * (1 - (x / B) ** 2)]); }
  const HS = .42, sc = ksztalt(ls, .06, braz, [0, HS, SC - 1.35]); sc.rotation.x = Math.PI / 2; box(-B, B, HS - .06, HS, KON, SC - 1.3, braz);
  for (let i = 0; i < 24; i++) { const a = ls[i + 2], b = ls[i + 3], g = siatka(S(new T.PlaneGeometry(Math.hypot(a[0] - b[0], a[1] - b[1]), HS + .7)), kot, [(a[0] + b[0]) / 2, (HS - .7) / 2, SC - 1.35 + (a[1] + b[1]) / 2]); g.rotation.y = Math.atan2(a[1] - b[1], a[0] - b[0]) * -1; if (i % 3 === 0) box(a[0] - .025, a[0] + .025, -.7, HS, SC - 1.35 + a[1] - .01, SC - 1.35 + a[1] + .02, zloto); }
  { const o = new T.Path(); o.moveTo(-4, 0); o.lineTo(4, 0); o.lineTo(4, 5); o.quadraticCurveTo(0, 6.3, -4, 5); o.lineTo(-4, 0); const r = new T.Path(); r.moveTo(-3.7, 0); r.lineTo(3.7, 0); r.lineTo(3.7, 4.85); r.quadraticCurveTo(0, 6, -3.7, 4.85); r.lineTo(-3.7, 0);
    ksztalt([[-B, -1], [B, -1], [B, WYS], [-B, WYS]], .25, roz, [0, HS, SC - 1.65], 0, [o]); ksztalt([[-4.05, 0], [4.05, 0], [4.05, 5.05], [2, 5.8], [0, 6.02], [-2, 5.8], [-4.05, 5.05]], .4, krem, [0, HS, SC - 1.65], 0, [r]); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) siatka(S(new T.CylinderGeometry(.09, .1, 5.4, 8)), kot, [s * (3.65 - i * .12), HS + 2.7, SC - 1.95 - (i % 2) * .08]);
  for (let i = 0; i < 40; i++) siatka(S(new T.CylinderGeometry(.1, .1, .8, 6)), kot, [-3.7 + i * .19, HS + 5.45, SC - 1.95]);
  box(-B, B, HS, WYS, KON + .1, KON + .2, czern); box(-3.4, 3.4, HS, HS + 5.6, SC - 2.75, SC - 2.7, czern);
  // ekran: biały albo film ze starych zdjęć miasta
  const pl = document.createElement('canvas'); pl.width = 1024; pl.height = 576; const c = pl.getContext('2d'), tx = S(new T.CanvasTexture(pl)); tx.colorSpace = T.SRGBColorSpace; const mE = swieci({ map: tx, color: 0xbdb3a8 }); siatka(S(new T.PlaneGeometry(6, 3.375)), mE, [0, HS + 2.75, SC - 2.6]);
  const pusty = () => { c.fillStyle = '#e9e4da'; c.fillRect(0, 0, 1024, 576); tx.needsUpdate = true; }; pusty();
  const blask = swiatlo(0xdfe6ff, 0, 18, [0, 3, SC + 1]), amb = new T.HemisphereLight(0xfff0dc, 0x5a3a34, 1.1); scena.add(amb);
  const film = { gra: false, t: 0, jasno: 1, start() { this.gra = true; this.t = 0; this.nr = -1; ladujKadry(); }, stop() { this.gra = false; pusty(); } };
  // przezrocza z albumu: [plik, podpis]
  const KADRY = [['stare/f1912554', 'Rynek i ratusz, 1898–1901'], ['stare/f1948017', 'Plac Teatralny, 1907–1911'], ['stare/f1535445', 'Targ na Rynku, 1907'], ['stare/f2740922', 'Most Świętojański, 1911'], ['stare/f1800430', 'Ulica 3 Maja, 1910–1912'], ['stare/a03', 'Plac Teatralny po wojnie, 1945'], ['stare/a20', 'Rynek, 1945'], ['stare/f854522', 'Rynek i kolegiata, 1977–1980'], ['powodz/01', 'Powódź, 1979'], ['powodz/07', 'Kino „Narew” w czasie powodzi, 1979']];
  const obr = []; const ladujKadry = () => { if (!obr.length) KADRY.forEach(([p], i) => { const o = new Image(); o.src = foto(p + '.jpg'); obr[i] = o; }); };
  const CZ = 5.5, WST = 7, napisF = (a, b) => { c.fillStyle = '#141210'; c.fillRect(0, 0, 1024, 576); c.strokeStyle = '#cfc8ba'; c.lineWidth = 3; c.strokeRect(60, 60, 904, 456); c.fillStyle = '#ece6d8'; c.textAlign = 'center'; c.font = '700 76px Georgia, serif'; c.fillText(a, 512, 290, 820); c.font = '400 38px Georgia, serif'; c.fillText(b, 512, 366, 820); };
  const klatka = (dt, st) => {
    film.jasno += ((film.gra ? .1 : 1) - film.jasno) * Math.min(1, dt * 1.6); const j = film.jasno; amb.intensity = 1.1 * (st.y > -F ? j : 1); kinkiety.forEach(l => l.intensity = 24 * j); kinkiety.m.color.setRGB(.25 + .75 * j, .2 + .74 * j, .14 + .64 * j); lampF.forEach(l => l.intensity = 11 * (.35 + .65 * j)); mE.color.setHex(film.gra ? 0xffffff : 0xbdb3a8); blask.intensity = film.gra ? 9 + Math.sin(film.t * 23) * .8 : 0;
    if (!film.gra) return; film.t += dt; const nr = Math.floor(film.t * 14); if (nr === film.nr) return; film.nr = nr; const t = film.t - WST, i = Math.floor(t / CZ);
    if (film.t < 3) { const n = 3 - Math.floor(film.t), k = film.t % 1 * Math.PI * 2; c.fillStyle = '#b9b2a4'; c.fillRect(0, 0, 1024, 576); c.fillStyle = 'rgba(40,36,32,.45)'; c.beginPath(); c.moveTo(512, 288); c.arc(512, 288, 700, -Math.PI / 2, k - Math.PI / 2); c.fill(); c.strokeStyle = '#2b2723'; c.lineWidth = 5; for (const r of [150, 185]) { c.beginPath(); c.arc(512, 288, r, 0, 7); c.stroke(); } c.fillStyle = '#2b2723'; c.textAlign = 'center'; c.font = '700 220px Georgia, serif'; c.fillText(n, 512, 362); }
    else if (t < 0) napisF('PUŁTUSK', 'na starych zdjęciach');
    else if (i >= KADRY.length) { napisF('KONIEC', 'zdjęcia z albumu miasta'); if (t > KADRY.length * CZ + 4) film.stop(); if (!film.gra) return; }
    else { const o = obr[i], f = t % CZ, z = 1.03 + f * .012; c.fillStyle = '#0d0c0b'; c.fillRect(0, 0, 1024, 576); if (o?.complete && o.naturalWidth) { const s = Math.min(1024 / o.naturalWidth, 500 / o.naturalHeight) * z, W = o.naturalWidth * s, H = o.naturalHeight * s; c.save(); c.beginPath(); c.rect(0, 0, 1024, 506); c.clip(); c.globalAlpha = Math.min(1, f * 2, (CZ - f) * 2); c.drawImage(o, 512 - W / 2, 253 - H / 2, W, H); c.restore(); } c.fillStyle = '#ece6d8'; c.textAlign = 'center'; c.font = '400 34px Georgia, serif'; c.fillText(KADRY[i][1], 512, 552, 960); }
    // rysy i pyłki na taśmie
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; for (let k = 0; k < 2; k++) { const x = h01(nr + k, 91) * 1024; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, 576); c.stroke(); } for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? 'rgba(0,0,0,.4)' : 'rgba(255,255,255,.3)'; c.fillRect(h01(nr, k + 60) * 1024, h01(nr, k + 80) * 576, 2 + k % 3, 2); } c.fillStyle = `rgba(0,0,0,${h01(nr, 33) * .06})`; c.fillRect(0, 0, 1024, 576); tx.needsUpdate = true; };
  const obszar = [[-B, B, F, .1], [-B, B, SC + .8, F - .3]]; for (const x of DR) obszar.push([x - 1, x + 1, F - 1.2, F + .9, 1]); // przejścia przez drzwi
  return { tytul: 'Kino „Narew”', start: { x: 0.2, y: .9, yaw: .12, pit: .02 }, obszar, rzut: [-B, B, SC, 0], poziom: (x, z) => spad(z), klatka, film: zalanie > 0 ? null : film,
    fotel: { x: X0 + 7 * KR, y: -zR(5), yaw: 0, pit: .1 }, wstan: { x: B - .7, y: -zR(5), yaw: .5, pit: .05 }, gdzie: st => st.y < -F ? 'Kino „Narew”: foyer' : 'Kino „Narew”: sala',
    tekst: (zalanie > 0 ? `Powódź 1979: woda w środku, w modelu ok. ${zalanie.toFixed(1).replace('.', ',')} m (poziom przybliżony). Suwakiem na zewnątrz możesz ją opuścić. ` : 'Wejdź do sali i stuknij „Puść film”: usiądziesz w fotelu i obejrzysz stare zdjęcia Pułtuska. ') + 'Wygląd ze zdjęć z ostatnich lat; wymiary i układ foyer są przybliżone.' };
}

// ---------- synagoga ----------
// Układ: x w prawo dla wchodzącego, z ku ulicy; drzwi przy z = 0, ściana wschodnia modelu z aron ha-kodesz przy z = -D.
function salaSynagogi({ scena, M, S, swieci, siatka, box, stop, ksztalt, swiatlo }) {
  const B = 7.45, D = SYNAGOGA.D - 1.1, WYS = 8.5, BAB = 4.35, GL = 4.4; // pół szerokości, głębokość, wysokość, poziom i głębokość babińca
  scena.background = new T.Color(0x9fb4c4);
  // materiały z mapami barwy, wypukłości i chropowatości; mosiądz i lakierowane drewno odbijają uproszczone wnętrze
  const env = S(plotno(256, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#8a7250'); g.addColorStop(.42, '#e6dcc6'); g.addColorStop(.62, '#8b7658'); g.addColorStop(1, '#2c1f15'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) c.fillRect(10 + i * 32, 34, 8, 24); })); env.mapping = T.EquirectangularReflectionMapping;
  const pbr = (f, rep, o) => { for (const t of Object.values(f)) { S(t); t.repeat.set(...rep); } const { ns = 1, ...r } = o; return M({ map: f.barwa, normalMap: f.wypukla, normalScale: new T.Vector2(ns, ns), roughnessMap: f.szorstka, roughness: 1, envMap: env, envMapIntensity: .35, ...r }); };
  const tynk = pbr(faktura(1, .1, .86, .98, 1.5), [.42, .42], { color: 0xe6dcc8, envMapIntensity: .15, ns: .8 }), podl = pbr(deskiF([[126, 88, 56], [140, 100, 64], [112, 77, 48]], 6, 2), [.8, .5], { envMapIntensity: .5 }), strop = pbr(deskiF([[196, 168, 128], [206, 179, 139], [184, 155, 116]], 5, 9), [.7, .35], { envMapIntensity: .1 }), drewno = pbr(deskiF([[110, 72, 44], [116, 77, 47]], 2, 5, 1.6, 0), [1.1, .8], { roughness: .75, envMapIntensity: .6 }),
    ciemne = pbr(deskiF([[78, 50, 31], [70, 44, 27]], 2, 7, 1.4, 0), [1.4, .9], { roughness: .7, envMapIntensity: .6 }), mosiadz = M({ color: 0xc89b45, metalness: .9, roughness: .28, envMap: env, envMapIntensity: 1 }), zaslona = pbr(faktura(17, .3, .9, 1, 2), [3, 3], { color: 0x7a2032, envMapIntensity: .1 }), kamien = pbr(faktura(7, .3, .5, .85, 2.4), [.7, .7], { color: 0xb3a792 }), papier = M({ color: 0xeee6d2 }), plomien = swieci({ color: 0xffdf9a });
  const niebo = swieci({ map: S(plotno(64, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#bcd3e6'); g.addColorStop(1, '#eef2ee'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }, false)) });
  box(-B, B, -.2, 0, -D, 0, podl); box(-B, B, WYS, WYS + .1, -D, 0, strop); for (let z = -2; z > -D; z -= 2.6) box(-B, B, WYS - .24, WYS, z - .13, z + .13, drewno);
  const luk = (a, w, y0, y1) => { const r = w / 2, p = new T.Path(); p.moveTo(a - r, y0); p.lineTo(a + r, y0); p.lineTo(a + r, y1 - r); p.absarc(a, y1 - r, r, 0, Math.PI, false); p.lineTo(a - r, y0); return p; }, prost = (a, w, y0, y1) => { const p = new T.Path(); p.moveTo(a - w / 2, y0); p.lineTo(a + w / 2, y0); p.lineTo(a + w / 2, y1); p.lineTo(a - w / 2, y1); p.closePath(); return p; };
  // ściana z otworami; lokalnie x w prawo dla patrzącego od środka, z = 0 to lico wewnętrzne, mur za nim
  const sciana = (szer, p, ry, okna) => { const o = new T.Group(); o.position.set(...p); o.rotation.y = ry; scena.add(o); const m = ksztalt([[-szer / 2, 0], [szer / 2, 0], [szer / 2, WYS], [-szer / 2, WYS]], .55, tynk, [0, 0, -.55], 0, okna.map(q => q.kolo ? new T.Path().absarc(q.a, q.y, q.kolo, 0, Math.PI * 2, true) : q.luk ? luk(q.a, q.w, q.y0, q.y1) : prost(q.a, q.w, q.y0, q.y1))); o.add(m);
    for (const q of okna) { if (q.drzwi) continue; const y0 = q.kolo ? q.y - q.kolo : q.y0, y1 = q.kolo ? q.y + q.kolo : q.y1, w = q.kolo ? q.kolo * 2 : q.w; siatka(S(new T.PlaneGeometry(w + .1, y1 - y0 + .1)), niebo, [q.a, (y0 + y1) / 2, -.5], o); const l = (x0, x1, a, b) => box(x0, x1, a, b, -.46, -.41, papier, o);
      if (q.kolo) { for (let i = 0; i < 4; i++) { const b = box(q.a - q.kolo, q.a + q.kolo, q.y - .025, q.y + .025, -.46, -.41, papier, o); b.rotation.z = i * Math.PI / 4; } continue; }
      const hs = q.luk ? y1 - w / 2 : y1; for (const t of q.luk ? [-w / 6, w / 6] : [-w / 4, 0, w / 4]) l(q.a + t - .025, q.a + t + .025, y0, hs); for (let y = y0 + .6; y < hs; y += .6) l(q.a - w / 2, q.a + w / 2, y - .02, y + .02);
      if (q.luk) { l(q.a - w / 2, q.a + w / 2, hs - .04, hs + .04); for (let i = 1; i < 5; i++) { const t = i / 5 * Math.PI, b = box(q.a, q.a + 1, hs - .02, hs + .02, -.46, -.41, papier, o); b.scale.x = w / 2; b.position.x = q.a + Math.cos(t) * w / 4; b.position.y = hs + Math.sin(t) * w / 4; b.rotation.z = t; } } } return o; };
  const front = sciana(2 * B, [0, 0, 0], Math.PI, [...[-4.55, 4.55].flatMap(a => [{ a, w: 1.6, y0: 1.55, y1: 3.3 }, { a, w: 1.5, y0: 4.95, y1: 7.45, luk: 1 }]), { a: 0, kolo: .8, y: 6.75 }, { a: 0, w: 1.96, y0: .02, y1: 3.4, drzwi: 1 }]);
  box(-.98, .98, 0, 3.4, -.38, -.3, drewno, front); for (const a of [-.49, .49]) for (const [y, h] of [[.3, .8], [1.3, 1.1], [2.55, .7]]) box(a - .33, a + .33, y, y + h, -.3, -.25, ciemne, front); box(-.02, .02, 0, 3.4, -.3, -.23, ciemne, front);
  sciana(2 * B, [0, 0, -D], 0, [-3.6, 3.6].map(a => ({ a, w: 1.3, y0: 4.9, y1: 7.6, luk: 1 }))); // okna boczne jak na elewacji
  for (const s of [-1, 1]) sciana(D, [s * B, 0, -D / 2], -s * Math.PI / 2, OKNA_BOK.map(a => ({ a: s * a, w: 1.5, y0: 4.9, y1: 7.6, luk: 1 })));
  // babiniec nad wejściem: na zdjęciu ruiny widać ślad stropu między rzędami okien
  box(-B, B, BAB - .25, BAB, -GL, 0, drewno); box(-B, B, BAB - .3, BAB + .1, -GL - .12, -GL, ciemne); box(-B, B, BAB + 1.02, BAB + 1.12, -GL - .1, -GL + .02, ciemne); for (let x = -B + .15; x < B; x += .19) box(x - .025, x + .025, BAB, BAB + 1.05, -GL - .07, -GL - .02, drewno);
  for (const x of [-4.4, -1.6, 1.6, 4.4]) { siatka(S(new T.CylinderGeometry(.11, .13, BAB - .25, 14)), drewno, [x, (BAB - .25) / 2, -GL + .12]); box(x - .2, x + .2, 0, .25, -GL - .08, -GL + .32, ciemne); stop(x - .16, x + .16, -GL - .05, -GL + .28); }
  // bima pośrodku: podest, balustrada, stół do czytania
  const ZB = -14.6, R = 1.75; box(-R, R, 0, .22, ZB - R, ZB + R, ciemne); box(-R + .22, R - .22, .22, .42, ZB - R + .22, ZB + R - .22, drewno); stop(-R, R, ZB - R, ZB + R);
  for (const s of [-1, 1]) { for (const z of [-1, 1]) { const x = s * (R - .32), q = ZB + z * (R - .32); box(x - .07, x + .07, .42, 1.62, q - .07, q + .07, ciemne); siatka(S(new T.SphereGeometry(.1, 12, 8)), mosiadz, [x, 1.71, q]); }
    const x = s * (R - .32); box(x - .04, x + .04, 1.36, 1.44, ZB - R + .32, ZB + R - .32, ciemne); for (let i = 0; i < 12; i++) box(x - .02, x + .02, .42, 1.38, ZB - 1.3 + i * .236 - .02, ZB - 1.3 + i * .236 + .02, drewno);
    for (const a of [-1, 1]) { const z = ZB + s * (R - .32); box(a < 0 ? -R + .32 : .5, a < 0 ? -.5 : R - .32, 1.36, 1.44, z - .04, z + .04, ciemne); for (let i = 0; i < 4; i++) { const t = a * (.55 + i * .25); box(t - .02, t + .02, .42, 1.38, z - .02, z + .02, drewno); } } }
  box(-.7, .7, .42, 1.3, ZB - .38, ZB + .38, drewno); { const b = box(-.78, .78, 1.3, 1.36, ZB - .46, ZB + .46, zaslona); b.rotation.x = .08; } for (const s of [-1, 1]) siatka(S(new T.CylinderGeometry(.075, .075, .8, 14)), papier, [s * .16, 1.44, ZB]).rotation.x = Math.PI / 2;
  // aron ha-kodesz: stopnie, szafa z kolumnami, zasłona, tablice przykazań, wieczna lampka
  const Z = -D; for (let i = 0; i < 3; i++) box(-2.1 + i * .22, 2.1 - i * .22, i * .16, (i + 1) * .16, Z, Z + 1.75 - i * .32, kamien); stop(-2.1, 2.1, Z, Z + 1.75);
  box(-1.35, 1.35, .48, 4.1, Z, Z + .7, drewno); box(-.85, .85, .7, 3.35, Z + .7, Z + .74, ciemne); for (let i = 0; i < 11; i++) siatka(S(new T.CylinderGeometry(.085, .095, 2.5, 8)), zaslona, [-.75 + i * .15, 1.98, Z + .76]); box(-.86, .86, 3.2, 3.32, Z + .7, Z + .88, mosiadz);
  for (const s of [-1, 1]) { siatka(S(new T.CylinderGeometry(.13, .15, 3, 18)), drewno, [s * 1.12, 2.08, Z + .86]); box(s * 1.12 - .2, s * 1.12 + .2, .48, .62, Z + .66, Z + 1.06, ciemne); box(s * 1.12 - .2, s * 1.12 + .2, 3.55, 3.72, Z + .66, Z + 1.06, mosiadz); }
  box(-1.55, 1.55, 3.72, 3.98, Z, Z + 1.12, ciemne); box(-1.45, 1.45, 3.98, 4.1, Z, Z + 1, mosiadz); ksztalt([[-1.3, 0], [1.3, 0], [.75, .5], [0, .68], [-.75, .5]], .3, drewno, [0, 4.1, Z + .4]);
  { const t = S(plotno(256, 200, c => { c.clearRect(0, 0, 256, 200); c.fillStyle = '#e8dcc0'; for (const x of [12, 132]) { c.beginPath(); c.moveTo(x, 196); c.lineTo(x, 60); c.arc(x + 56, 60, 56, Math.PI, 0); c.lineTo(x + 112, 196); c.fill(); } c.fillStyle = '#3a2a18'; c.font = '700 25px serif'; c.textAlign = 'center'; 'אבגדהוזחטי'.split('').forEach((l, i) => c.fillText(l, i < 5 ? 188 : 68, 58 + i % 5 * 30)); }, false)); siatka(S(new T.PlaneGeometry(1.1, .86)), S(new T.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .8 })), [0, 5.12, Z + .62]); }
  siatka(S(new T.CylinderGeometry(.012, .012, 2.9, 6)), mosiadz, [0, 6.95, Z + 1.7]); siatka(S(new T.CylinderGeometry(.14, .07, .22, 14)), mosiadz, [0, 5.45, Z + 1.7]); siatka(S(new T.SphereGeometry(.07, 10, 8)), swieci({ color: 0xff9a5a }), [0, 5.62, Z + 1.7]);
  // ławki z pulpitami, twarzą do aronu; stoły pod ścianami
  const lawka = (x0, x1, z) => { box(x0, x1, .42, .48, z - .2, z + .2, drewno); box(x0, x1, .48, 1, z + .18, z + .23, drewno); for (const x of [x0 + .04, (x0 + x1) / 2, x1 - .04]) box(x - .035, x + .035, 0, .98, z - .2, z + .2, ciemne); const p = box(x0, x1, .98, 1.02, z - .82, z - .48, drewno); p.rotation.x = .28; box(x0, x1, .15, .95, z - .8, z - .77, drewno); for (const x of [x0 + .04, x1 - .04]) box(x - .03, x + .03, 0, .95, z - .8, z - .5, ciemne); };
  for (const s of [-1, 1]) { const a = s < 0 ? -5.9 : 2.5, b = a + 3.4; for (let i = 0; i < 15; i++) lawka(a, b, -6 - i * 1.3); stop(a, b, -6 - 14 * 1.3 - .85, -5.75);
    const x0 = s < 0 ? -B + .35 : B - 1.75; box(x0, x0 + 1.4, .74, .8, -3.6, -1, drewno); for (const x of [x0 + .1, x0 + 1.3]) for (const z of [-3.5, -1.1]) box(x - .05, x + .05, 0, .74, z - .05, z + .05, ciemne); stop(x0, x0 + 1.4, -3.6, -1); for (let i = 0; i < 3; i++) { const k = box(x0 + .35, x0 + .75, .8, .83 + i * .02, -3.1 + i * .8, -2.82 + i * .8, i % 2 ? zaslona : ciemne); k.rotation.y = i * .3 - .2; } }
  // świeczniki wiszące
  const swiecznik = (x, z, y, sw = 1) => { siatka(S(new T.CylinderGeometry(.015, .015, WYS - y, 6)), mosiadz, [x, (WYS + y) / 2, z]); siatka(S(new T.SphereGeometry(.15, 14, 10)), mosiadz, [x, y - .2, z]); const t = siatka(S(new T.TorusGeometry(.55, .022, 6, 28)), mosiadz, [x, y, z]); t.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, X = x + Math.cos(a) * .55, Q = z + Math.sin(a) * .55; siatka(S(new T.CylinderGeometry(.02, .02, .2, 6)), papier, [X, y + .12, Q]); siatka(S(new T.SphereGeometry(.03, 8, 6)), plomien, [X, y + .26, Q]).scale.y = 1.7; const r = box(x, x + 1, y - .13, y - .1, z - .012, z + .012, mosiadz); r.scale.x = .55; r.position.set(x + Math.cos(a) * .275, y - .08, z + Math.sin(a) * .275); r.rotation.y = -a; } if (sw) swiatlo(0xffcf90, 14, 14, [x, y + .3, z]); };
  swiecznik(0, ZB, 4.3); for (const s of [-1, 1]) for (const z of [-8, ZB, -21.4]) swiecznik(s * 4.2, z, 4.2, 0); swiatlo(0xffcf90, 16, 14, [0, 4.6, -23.5]); swiatlo(0xffd9a0, 5, 7, [0, 3.2, -2.2]);
  scena.add(new T.HemisphereLight(0xeaf2fa, 0x7a6248, 1.35)); const sl = new T.DirectionalLight(0xfff3dc, .8); sl.position.set(6, 9, 4); scena.add(sl);
  return { tytul: 'Synagoga', start: { x: 0, y: 1.6, yaw: 0, pit: .04 }, obszar: [[-B, B, -D, 0]], rzut: [-B, B, -D, 0], poziom: () => 0, gdzie: st => 'Synagoga przy Kotlarskiej',
    tekst: 'Okna i drzwi odtworzono ze zdjęć ruiny; długość sali (ok. 29 m) oszacowano ze zdjęcia bocznej ściany. Księga pamięci Pułtuska mówi o prostej sali bez malowideł, z ławkami, pulpitami i szafą na zwoje Tory. Zdjęcia wyposażenia nie ma, więc kształt sprzętów, bima i babiniec to hipoteza.' };
}
