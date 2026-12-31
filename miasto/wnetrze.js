// Wnętrza, do których można wejść. Osobna scena: w środku miasto się nie rysuje.
// piwnice – plan i wysokości: D. Stabrowska, Rocznik Mazowiecki 13 (badania z 1996 r.), wygląd: zdjęcia Muzeum Regionalnego.
// dworzec – poczekalnia ze zdjęć sprzed zamknięcia; wymiary hali są przybliżone.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { kolegiata } from './kolegiata.js';

const plotno = (w, h, f, powt = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (powt) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
const szum = (c, w, h, n, s) => { for (let i = 0; i < n; i++) { c.fillStyle = h01(i, s) < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,240,220,.14)'; c.fillRect(h01(i, s + 1) * w, h01(i, s + 2) * h, 1 + h01(i, s + 3) * 3, 1 + h01(i, s + 4) * 3); } };
// cegła 29 × 5,5 cm (wymiary z badań); kafel tekstury = 1,2 × 0,56 m
const cegly = (kolory, fuga, s) => plotno(512, 256, c => { c.fillStyle = fuga; c.fillRect(0, 0, 512, 256); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { const x = k * 128 + (r % 2) * 64, i = r * 9 + ((k + 4) % 4); c.fillStyle = kolory[h01(i, s) * kolory.length | 0]; c.fillRect(x + 3 + h01(i, s + 1) * 3, r * 32 + 3 + h01(i, s + 2) * 3, 119 + h01(i, s + 3) * 5, 25); } szum(c, 512, 256, 2600, s + 4); });
const ziemia = () => plotno(512, 512, c => { c.fillStyle = '#8c7454'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const x = h01(i, 1) * 512, y = h01(i, 2) * 512, r = 18 + h01(i, 3) * 60, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, ['rgba(60,45,30,.28)', 'rgba(170,145,100,.25)', 'rgba(45,36,28,.22)'][i % 3]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } szum(c, 512, 512, 7000, 9); });
const lastryko = () => plotno(256, 256, c => { c.fillStyle = '#8d8a86'; c.fillRect(0, 0, 256, 256); szum(c, 256, 256, 3000, 21); c.strokeStyle = 'rgba(40,38,36,.5)'; c.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });
const listwy = () => plotno(256, 256, c => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#b9762a', '#a86a24', '#c4842f'][i % 3]; c.fillRect(i * 16, 0, 13, 256); c.fillStyle = '#6e4415'; c.fillRect(i * 16 + 13, 0, 3, 256); } });
const gladka = (kol, s) => plotno(128, 128, c => { c.fillStyle = kol; c.fillRect(0, 0, 128, 128); szum(c, 128, 128, 500, s); });

// ---------- prymitywy rzutu ----------
// korytarz: odcinek a–b o szerokości 2w; kolo: komora; h – wysokość w kluczu, l – strzałka łuku, m – materiał
const kor = (a, b, w, h, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L]; return { a, u, L, w, h, l: Math.min(w, .62), m: 'c', ...o }; };
const kolo = (c, r, h, o = {}) => ({ c, r, h, l: h * .6, m: 'z', ...o });
const lamana = (pts, w, h, o) => pts.slice(1).map((p, i) => kor(pts[i], p, w, h, o)).concat(pts.slice(1, -1).map(p => kolo(p, w, h, { m: 'c', l: .3, ...o })));
const sdf = (p, x, y) => { if (p.c) return Math.hypot(x - p.c[0], y - p.c[1]) - p.r; const s = (x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1], t = -(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0], qx = Math.abs(s - p.L / 2) - p.L / 2, qy = Math.abs(t) - p.w; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0); };
const sklep = (p, x, y) => { if (p.plaski) return p.h; const t = p.c ? Math.hypot(x - p.c[0], y - p.c[1]) / p.r : Math.abs(-(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0]) / p.w; return p.h - p.l + p.l * Math.sqrt(Math.max(0, 1 - Math.min(1, t) ** 2)); };

// plan z ryc. 1 w pikselach skanu; 30 px = 1 m
const P = (x, y) => [(x - 760) / 30, (850 - y) / 30];
const prostokat = (x0, y0, x1, y1, h, o) => kor(P(x0, (y0 + y1) / 2), P(x1, (y0 + y1) / 2), (y1 - y0) / 60, h, { l: .3, ...o });
function planPiwnic() {
  const w = .72, C0 = [945, 1002], U = [-.592, -.806], N = [.806, -.592];
  const wneka = (s, str, szer, gl, h) => { const ax = C0[0] + U[0] * s, ay = C0[1] + U[1] * s; return kor(P(ax + N[0] * str * 14, ay + N[1] * str * 14), P(ax + N[0] * str * (22 + gl), ay + N[1] * str * (22 + gl)), szer / 60, h, { l: .28 }); };
  return [
    kor(P(948, 1140), P(948, 1022), w, 1.8),                                  // G – dzisiejsze wejście
    kor(P(988, 1024), P(575, 1030), w, 1.9), ...biegi(),                                  // A
    ...lamana([P(455, 1128), P(560, 992)], w, 1.6),                           // B
    kor(P(565, 985), P(548, 964), .7, 1.5), kor(P(548, 1014), P(590, 1028), .55, 1.6),
    kor(P(948, 1012), P(757, 745), w, 2.11),                                  // C
    wneka(92, 1, 36, 36, 1.75), wneka(92, -1, 36, 36, 1.75), wneka(178, 1, 50, 28, 1.55), wneka(178, -1, 50, 28, 1.55),
    ...lamana([P(755, 752), P(866, 690), P(940, 667), P(1040, 667), P(1132, 696), P(1235, 737), P(1442, 796)], .7, 1.75), // D, E, H
    prostokat(648, 982, 708, 1018, 1.55), prostokat(578, 1040, 636, 1082, 1.55), prostokat(648, 1040, 690, 1076, 1.45), // wielkie wnęki w A
    prostokat(815, 1040, 832, 1060, 1.35), prostokat(838, 1040, 864, 1064, 1.4),                                           // małe wnęki w A
    kor(P(958, 665), P(946, 590), .45, 1.31, { l: .2 }), kolo(P(945, 560), 2.35, 1.8, { ceglana: 1 }),                                     // przejście i sala F
    kor(P(1005, 578), P(1048, 578), .5, .65, { m: 'z', l: .1 }), kolo(P(1068, 578), 1.35, 1.25), kolo(P(1132, 560), .75, .7), // J
    kor(P(945, 500), P(945, 466), .5, .55, { m: 'z', l: .1 }), kolo(P(946, 450), 1.45, 1.3), kor(P(942, 440), P(918, 335), .8, 1.25, { m: 'z', l: .3 }), // K
  ];
}

// schody przy wejściu i wyjściu (stan po remoncie): początek biegu, kierunek na zewnątrz, wysokość
const G0 = P(948, 1140), H0 = P(1442, 796), HU = (([ax, ay]) => { const dx = H0[0] - ax, dy = H0[1] - ay, L = Math.hypot(dx, dy); return [dx / L, dy / L]; })(P(1235, 737));
const SCHODY = [{ nazwa: 'wejscie', o: G0, u: [0, -1], h: 1.6, dl: 3.7 }, { nazwa: 'wyjscie', o: H0, u: HU, h: 1.4, dl: 3.4 }];
const naBiegu = (s, x, y) => [(x - s.o[0]) * s.u[0] + (y - s.o[1]) * s.u[1], Math.abs((x - s.o[0]) * s.u[1] - (y - s.o[1]) * s.u[0])];
// poziom podłogi według ryc. 2 (0 = dno korytarzy A i C, ok. 82,4 m n.p.m.): D, E i komory leżą ok. 0,6 m wyżej
const DNO = [[[988, 1024], 0, [575, 1030], 0], [[455, 1128], 0, [560, 992], 0], [[948, 1140], 0, [948, 1022], 0], [[948, 1012], 0, [850, 878], 0], [[850, 878], 0, [755, 752], .3],
  [[755, 752], .3, [866, 690], .6], [[866, 690], .6, [940, 667], .6], [[940, 667], .6, [1040, 667], .6], [[1040, 667], .6, [1132, 696], .6], [[1132, 696], .6, [1235, 737], .6], [[1235, 737], .6, [1442, 796], .6],
  [[958, 665], .6, [945, 560], .6], [[945, 560], .6, [1132, 560], .6], [[945, 560], .6, [918, 335], .6]].map(([a, ha, b, hb]) => [P(...a), ha, P(...b), hb]);
const dno = (x, y) => { let s = 0, n = 0; for (const [a, ha, b, hb] of DNO) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))), w = 1 / (((x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2) ** 3 + 1e-4); s += w * (ha + (hb - ha) * t); n += w; } return s / n; };
const stopnie = (x, y) => { for (const s of SCHODY) { const [d, t] = naBiegu(s, x, y); if (d > 0 && t < 1.4) return Math.min(s.h, Math.ceil(d / .34) * .18); } return 0; };
const poziom = (x, y) => dno(x, y) + stopnie(x, y);
const biegi = () => SCHODY.map(s => kor([s.o[0] - s.u[0] * .6, s.o[1] - s.u[1] * .6], [s.o[0] + s.u[0] * s.dl, s.o[1] + s.u[1] * s.dl], .88, 2.3, { m: 'n', l: .85 }));
const naSchodach = (s, d) => [s.o[0] + s.u[0] * d, s.o[1] + s.u[1] * d];

const SCENY = {
  piwnice: {
    tytul: 'Piwnice we Wzgórzu Abrahama', tlo: 0x050403, oko: 1.6, v: 1.9, start: { x: naSchodach(SCHODY[0], 2.6)[0], y: naSchodach(SCHODY[0], 2.6)[1], yaw: 0, pit: -.3 }, pz: poziom, dno, schody: SCHODY, starty: { wyjscie: { x: naSchodach(SCHODY[1], 2.3)[0], y: naSchodach(SCHODY[1], 2.3)[1], yaw: Math.atan2(HU[0], -HU[1]), pit: -.3 } }, polnoc: [.96, -.29], amb: [.13, .11, .095],
    tekst: 'Jezuickie magazyny żywności, budowane od ok. 1583 r. Plan i wysokości z badań z 1996 r., beczki i worki jak na dzisiejszej ekspozycji.',
    prym: planPiwnic,
    lampy: [[948, 1205], [1500, 812], [948, 1070], [960, 1020], [760, 1015], [610, 1035], [500, 1075], [870, 900], [775, 775], [850, 705], [990, 668], [1140, 700], [1300, 765], [1420, 790], [930, 575], [1068, 578], [945, 450]].map(([x, y]) => [...P(x, y), 1.35]),
  },
  dworzec: {
    tytul: 'Poczekalnia dworca PKS', tlo: 0xbfd0dc, oko: 1.65, v: 2.6, start: { x: 0, y: 1.6, yaw: 0, pit: .04 }, polnoc: null, amb: [.72, .72, .7],
    tekst: 'Układ i wyposażenie ze zdjęć zrobionych przed zamknięciem dworca (2017 r.). W latach 90. mogło wyglądać trochę inaczej. Wymiary hali przybliżone.',
    prym: () => [kor([-10, 6.5], [10, 6.5], 6.5, 4.2, { plaski: 1, m: 's' })],
    lampy: [[-6, 4, 4], [0, 4, 4], [6, 4, 4], [-6, 9, 4], [0, 9, 4], [6, 9, 4]],
  },
};

export function wnetrze(nazwa, skad, rok) {
  if (nazwa === 'kolegiata') return kolegiata(rok);
  const dzis = rok > 2000, zamurowane = rok >= 1945 && !dzis; // przed remontem: bez stopni i tabliczki, a 1945–1999 bez wyjścia
  const S = SCENY[nazwa], prym = S.prym(), scena = new T.Scene(), kam = new T.PerspectiveCamera(70, 1, .05, 80), dw = nazwa === 'dworzec';
  scena.background = new T.Color(S.tlo);
  const pz = S.pz || (() => 0), lampy = S.lampy.map(([x, y, z]) => [x, y, z + pz(x, y)]);
  const swiatlo = (x, y, z) => { const c = [...S.amb]; for (const [lx, ly, lz] of lampy) { const d2 = (x - lx) ** 2 + (y - ly) ** 2 + (z - lz) ** 2, k = dw ? .3 / (1 + d2 * .12) : .95 / (1 + d2 * .6); c[0] += k; c[1] += k * (dw ? .98 : .86); c[2] += k * (dw ? .94 : .66); } return c.map(v => Math.min(1.15, v)); };
  const mat = map => new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide, toneMapped: false });
  const M = {
    sciana_c: mat(cegly(['#a8705a', '#94604c', '#bd9273', '#7d6660', '#c2a284', '#8a5848'], '#aca396', 3)), sufit_c: mat(cegly(['#976350', '#865544', '#a97f64', '#72605c', '#b08f74'], '#9c9388', 17)),
    podloga_c: mat(cegly(['#c2a58a', '#b1937b', '#cdb59a', '#a98068'], '#7a6e60', 31)),
    sciana_z: mat(ziemia()), sufit_z: null, podloga_z: null,
    sciana_n: mat(cegly(['#b98a66', '#a9744f', '#c29a74', '#9a7a62', '#b07e5c'], '#6d655c', 53)), sufit_n: mat(cegly(['#a67a5a', '#976a49', '#b08a68', '#8a6c56'], '#625a52', 59)), podloga_n: mat(gladka('#9a958c', 61)),
    sciana_s: mat(gladka('#dccf93', 41)), sufit_s: mat(gladka('#e6e2d6', 43)), podloga_s: mat(lastryko()),
  };
  M.sufit_z = M.podloga_z = M.sciana_z;
  const kubly = {}; const dodaj = (klucz, pts, uvs) => { const k = kubly[klucz] ||= { p: [], u: [], c: [] }; for (let i = 0; i < pts.length; i++) { const [x, y, z] = pts[i]; k.p.push(x, z, -y); k.u.push(...uvs[i]); const czern = klucz.endsWith('_z') && z > 1.15 ? .5 : 1; k.c.push(...swiatlo(x, y, z).map(v => v * czern)); } }; // w lessie ślady czernienia pod kopułą

  // ---------- siatka: kontur sumy prymitywów (maszerujące kwadraty) ----------
  const bb = [1e9, 1e9, -1e9, -1e9]; for (const p of prym) for (const [x, y, r] of p.c ? [[...p.c, p.r]] : [[...p.a, p.w], [p.a[0] + p.u[0] * p.L, p.a[1] + p.u[1] * p.L, p.w]]) { bb[0] = Math.min(bb[0], x - r); bb[1] = Math.min(bb[1], y - r); bb[2] = Math.max(bb[2], x + r); bb[3] = Math.max(bb[3], y + r); }
  const K = dw ? .5 : .08, nx = Math.ceil((bb[2] - bb[0]) / K) + 3, ny = Math.ceil((bb[3] - bb[1]) / K) + 3, gx = i => bb[0] + (i - 1) * K, gy = j => bb[1] + (j - 1) * K;
  const D = (x, y) => { let m = 9; for (const p of prym) m = Math.min(m, sdf(p, x, y)); return m; };
  const gdzie = (x, y) => { let w = null, h = 0; for (const p of prym) if (sdf(p, x, y) <= .045) { const z = sklep(p, x, y); if (z > h) { h = z; w = p; } } return { p: w || prym[0], h: h || .5 }; };
  const F = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = D(gx(i), gy(j));
  const uvPlan = (p, x, y) => p.c ? (p.m === 'z' ? [x / 2.4, y / 2.4] : [x / 1.2, y / .56]) : [((x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1]) / 1.2, (-(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0]) / .56];
  const kontur = [];
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const R = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ x: gx(a), y: gy(b), f: F[b * nx + a] }));
    if (R.every(q => q.f >= 0)) continue;
    const poly = [], ciecia = [];
    for (let k = 0; k < 4; k++) { const a = R[k], b = R[(k + 1) % 4]; if (a.f < 0) poly.push([a.x, a.y]); if ((a.f < 0) !== (b.f < 0)) { const t = a.f / (a.f - b.f), q = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]; poly.push(q); ciecia.push(q); } }
    if (ciecia.length >= 2) for (let k = 0; k + 1 < ciecia.length; k += 2) kontur.push([ciecia[k], ciecia[k + 1]]);
    for (let k = 1; k + 1 < poly.length; k++) {
      const tr = [poly[0], poly[k], poly[k + 1]], { p } = gdzie((tr[0][0] + tr[1][0] + tr[2][0]) / 3, (tr[0][1] + tr[1][1] + tr[2][1]) / 3);
      dodaj('podloga_' + (p.ceglana ? 'c' : p.m), tr.map(([x, y]) => [x, y, pz(x, y)]), tr.map(([x, y]) => uvPlan(p, x, y)));
      dodaj('sufit_' + p.m, tr.map(([x, y]) => [x, y, pz(x, y) + gdzie(x, y).h]), tr.map(([x, y]) => uvPlan(p, x, y)));
    }
  }
  for (const [a, b] of kontur) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ua = (a[0] * dx + a[1] * dy) / L / 1.2, ub = (b[0] * dx + b[1] * dy) / L / 1.2, ga = gdzie(...a), gb = gdzie(...b), n = dw ? 8 : 5, m = ga.p.m;
    for (let r = 0; r < n; r++) { const pa = pz(...a), pb = pz(...b), za = pa + ga.h * r / n, zb = pb + gb.h * r / n, zc = pb + gb.h * (r + 1) / n, zd = pa + ga.h * (r + 1) / n; const q = [[...a, za], [...b, zb], [...b, zc], [...a, za], [...b, zc], [...a, zd]]; dodaj('sciana_' + m, q, q.map((v, i) => [[0, 3, 5].includes(i) ? ua : ub, v[2] / .56])); }
  }
  for (const [n, k] of Object.entries(kubly)) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(k.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(k.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(k.c, 3)); scena.add(new T.Mesh(g, M[n])); }

  // ---------- wyposażenie ----------
  const przeszkody = [], baza = {};
  const jedno = (kol, map) => baza[kol + (map?.uuid || '')] ||= new T.MeshBasicMaterial({ color: kol, map: map || null, toneMapped: false });
  const podn = S.dno || (() => 0);
  const stoi = (g, kol, x, y, z, map) => { z += podn(x, y); const s = swiatlo(x, y, z + .3), c = new T.Color(kol).multiply(new T.Color().setRGB(...s.map(v => Math.min(1, v)))); const m = new T.Mesh(g, map ? jedno(c.getHex(), map) : jedno(c.getHex())); m.position.set(x, z, -y); scena.add(m); return m; };
  const pudlo = (x, y, z, dx, dz, dy, kol, map) => stoi(new T.BoxGeometry(dx, dz, dy), kol, x, y, z, map);
  const kartka = (t, w, h, x, y, z, ry, tlo = '#e6c9a8', kol = '#2a1a10', font = 'serif') => { const tx = plotno(256, Math.round(256 * h / w), c => { c.fillStyle = tlo; c.fillRect(0, 0, 256, 256); c.fillStyle = kol; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.min(150 * h / w, 360 / t.length + 8)}px ${font}`; c.fillText(t, 128, 128 * h / w, 240); }, false); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, toneMapped: false, transparent: true })); m.position.set(x, z + podn(x, y), -y); m.rotation.y = ry; scena.add(m); return m; };
  if (!dw) {
    const beczka = (x, y, napis) => { const prof = [[0, 0], [.27, 0], [.32, .2], [.345, .45], [.32, .7], [.27, .9], [0, .9]].map(([r, h]) => new T.Vector2(r, h)); stoi(new T.LatheGeometry(prof, 16), 0x8a6844, x, y, 0, listwy()); for (const [h, r] of [[.1, .295], [.3, .337], [.6, .337], [.8, .295]]) stoi(new T.TorusGeometry(r, .012, 5, 20).rotateX(Math.PI / 2), 0x3a2c22, x, y, h); przeszkody.push([x, y, .36]); if (napis) kartka(napis, .34, .1, x, y - .36, .55, 0); };
    const worek = (x, y, napis, s = 1) => { stoi(new T.SphereGeometry(.22 * s, 10, 8).scale(1, 1.5, .85), 0xc2a878, x, y, .3 * s); stoi(new T.CylinderGeometry(.09 * s, .04 * s, .16 * s, 8), 0xab9266, x, y, .68 * s); przeszkody.push([x, y, .2 * s]); if (napis) kartka(napis, .2, .07, x, y - .2 * s, .34 * s, 0); };
    const skrzynia = (x, y) => { pudlo(x, y, .26, .85, .46, .5, 0x6e4f2a, listwy()); for (const d of [-.3, 0, .3]) pudlo(x + d, y, .27, .05, .5, .54, 0x3b2a18); przeszkody.push([x, y, .46]); };
    skrzynia(...P(678, 990)); worek(...P(658, 1000), 'Gryka'); worek(...P(699, 1000), 'Groch');
    beczka(...P(596, 1064), 'Kapusta'); worek(...P(620, 1070), 'Marchew'); worek(...P(615, 1052), '', .8);
    beczka(...P(886, 955)); beczka(...P(826, 862), 'Piwo'); worek(...P(915, 876), ''); worek(...P(905, 862), '', .8);
    beczka(...P(903, 545), ''); worek(...P(912, 582), '');
    // nisza z butelką miodu (mała wnęka w korytarzu A)
    { const [x, y] = P(851, 1055); pudlo(x, y, .42, .8, .84, .42, 0xa06a4c, cegly(['#9a5a42', '#8d4f3c', '#a96b4c'], '#a39684', 3)); stoi(new T.SphereGeometry(.09, 10, 8), 0x1c1a18, x, y, .93); stoi(new T.CylinderGeometry(.022, .035, .16, 8), 0x1c1a18, x, y, 1.07); kartka('Miód pitny', .16, .06, x, y + .1, .93, Math.PI); }
    // zasyp we wschodnim końcu korytarza B i zamurowane wyjście H
    { const [x, y] = P(466, 1114); for (let i = 0; i < 40; i++) stoi(new T.DodecahedronGeometry(.12 + h01(i, 61) * .2), 0x8c7350, x + (h01(i, 62) - .5) * .8, y + (h01(i, 63) - .5) * .8, h01(i, 64) * .6); przeszkody.push([x, y, .75]); }
    // stopnie, poręcze i rama drzwi na dole schodów
    for (const s of dzis ? S.schody : []) {
      const ry = Math.atan2(s.u[1], s.u[0]), bok = [-s.u[1], s.u[0]], n = Math.round(s.h / .18);
      const listwa = (d, t, z, dl, gr, sz, kol, nach = 0) => { const m = pudlo(s.o[0] + s.u[0] * d + bok[0] * t, s.o[1] + s.u[1] * d + bok[1] * t, z, dl, gr, sz, kol); m.rotation.set(0, ry, nach, 'YZX'); return m; };
      for (let i = 0; i < n; i++) listwa(i * .34 + .03, 0, (i + 1) * .18, .07, .04, 1.72, 0xd6d0c4);
      const dl = n * .34; for (const t of [-.8, .8]) listwa(dl / 2, t, .95 + s.h / 2, Math.hypot(dl, s.h), .06, .05, 0x1d1d20, Math.atan2(s.h, dl));
      for (const t of [-.78, .78]) listwa(-.1, t, 1.0, .18, 2.0, .2, 0x9c968c); listwa(-.1, 0, 2.0, .18, .2, 1.76, 0x9c968c);
    }
    if (dzis) { const [x, y] = naSchodach(S.schody[0], .02); kartka('UWAGA! NISKI STROP', .7, .12, x, y, 2.12, 0, '#e8c22a', '#111', 'sans-serif'); }
    if (zamurowane) { const s = S.schody[1], [x, y] = naSchodach(s, .1), o = pudlo(x, y, stopnie(x, y) + 1.1, .3, 2.4, 2, 0xc99a80, cegly(['#b98a66', '#a9744f', '#c29a74'], '#8d857a', 77)); o.rotation.y = Math.atan2(s.u[1], s.u[0]); przeszkody.push([x, y, .9], [x - s.u[1] * .6, y + s.u[0] * .6, .5], [x + s.u[1] * .6, y - s.u[0] * .6, .5]); }
    for (const [x, y] of lampy) pudlo(x, y, stopnie(x, y) + gdzie(x, y).h - .05, .09, .04, .09, 0xffffff).material = new T.MeshBasicMaterial({ color: 0xfff1cc, toneMapped: false });
  } else {
    // okienka i kiosk przy ścianie w głębi (y = 13), przeszklony front (y = 0)
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2.6; pudlo(x, 12.82, .5, 2.4, 1, .3, 0xefeee8); pudlo(x, 12.64, 1.03, 2.45, .05, .1, 0x9aa0a4); pudlo(x, 12.93, 1.95, 2.4, 1.8, .06, 0x6f8a86); for (const d of [-1.2, 0, 1.2]) pudlo(x + d, 12.86, 1.95, .06, 1.8, .06, 0xd9dcda); pudlo(x, 12.86, 2.2, 2.4, .05, .06, 0xd9dcda); }
    kartka('KASY', 1.2, .32, -2.4, 12.78, 3.05, 0, '#e6e2d6', '#8a2b1f', 'sans-serif'); kartka('ZEGARMISTRZ', 1.9, .26, -5, 12.8, 2.0, 0, 'rgba(0,0,0,0)', '#e0702a', 'sans-serif');
    pudlo(-9.93, 9, 1.2, .1, 2.4, 7.8, 0xffffff, (t => (t.repeat.set(4, 1), t))(listwy())); pudlo(-9.84, 8, 1.75, .08, 1.1, 1.7, 0xc29a66); for (let i = 0; i < 8; i++) kartka('', .24, .32, -9.79, 7.4 + (i % 4) * .38, 1.95 - (i / 4 | 0) * .42, Math.PI / 2, '#f4f2ea');
    pudlo(-9.85, 11.4, 1.05, .08, 2.1, .95, 0xf2f1ec);
    for (let x = -9.9; x < 10; x += .22) { pudlo(x, 12.9, 3.8, .07, .75, .14, 0xcfc9b8); } // żaluzje nad okienkami
    for (const x of [-4, 4]) { pudlo(x, 8.6, 2.1, .55, 4.2, .55, 0x8f8a82, gladka('#b4aea4', 77)); pudlo(x, 8.3, 2.9, .22, .28, .05, 0xc98a44); przeszkody.push([x, 8.6, .45]); }
    const lawka = (x, y) => { for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) pudlo(x, y + s * (.1 + i * .075), .45, 2.3, .05, .062, 0xe09a22); pudlo(x, y + s * .09, .8, 2.3, .17, .045, 0xe09a22); } for (const d of [-.8, .8]) { pudlo(x + d, y, .42, .07, .84, .07, 0x2b2b2e); pudlo(x + d, y, .42, .07, .05, 1.0, 0x2b2b2e); } for (const d of [-.8, 0, .8]) przeszkody.push([x + d, y, .55]); };
    lawka(-5.2, 5.2); lawka(5.2, 5.2); lawka(-1.2, 6.2);
    for (const [x, y] of [[-3.3, 8.2], [8.8, 2]]) { stoi(new T.CylinderGeometry(.24, .22, .9, 12), 0xc9cdd0, x, y, .45); stoi(new T.SphereGeometry(.24, 12, 6, 0, 7, 0, 1.6), 0xb4b9bd, x, y, .9); przeszkody.push([x, y, .3]); }
    // front: plac i ulica widziane przez szyby
    const widok = plotno(1024, 256, c => { const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#8fb6dc'); g.addColorStop(1, '#dbe6ee'); c.fillStyle = g; c.fillRect(0, 0, 1024, 150); for (let i = 0; i < 60; i++) { c.fillStyle = ['#47693a', '#587a42', '#3b5a34'][i % 3]; c.beginPath(); c.ellipse(h01(i, 81) * 1024, 135 - h01(i, 82) * 20, 18 + h01(i, 83) * 22, 24 + h01(i, 84) * 30, 0, 0, 7); c.fill(); } c.fillStyle = '#77736f'; c.fillRect(0, 160, 1024, 45); c.fillStyle = '#9a6a5c'; c.fillRect(0, 205, 1024, 51); }, false);
    pudlo(0, -.02, 2.1, 20, 4.2, .02, 0xffffff).material = new T.MeshBasicMaterial({ map: widok, toneMapped: false });
    for (let x = -10; x <= 10; x += 2) pudlo(x, .05, 2.1, .09, 4.2, .09, 0x3c3f42); for (const z of [.5, 2.7]) pudlo(0, .05, z, 20, .08, .07, 0x3c3f42); pudlo(0, .06, .24, 20, .48, .06, 0x3a2c28);
    for (const x of [-1.1, 0, 1.1]) pudlo(x, 1.1, 1.25, .08, 2.5, .08, 0xe4e6e4); pudlo(0, .6, 2.55, 2.4, .12, 1.1, 0xe4e6e4); kartka('WYJŚCIE EWAKUACYJNE', 1.1, .24, 0, 1.17, 2.75, 0, '#1d7a43', '#fff', 'sans-serif'); przeszkody.push([-1.1, 1.1, .2], [1.1, 1.1, .2]);
    for (const [x, y] of S.lampy) pudlo(x, y, 4.17, 1.4, .05, .3, 0xffffff).material = new T.MeshBasicMaterial({ color: 0xfffdf2, toneMapped: false });
  }

  // ---------- chodzenie ----------
  const st = { ...(S.starty?.[skad] || S.start), krok: 0 }; st.z = pz(st.x, st.y) + S.oko;
  const wolne = (x, y) => D(x, y) < -.22 && gdzie(x, y).h > .95 && !przeszkody.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r + .18) ** 2);
  function ruch(dt, f, b, ruchGlowy) {
    let l = Math.hypot(f, b); if (l > 1) { f /= l; b /= l; l = 1; } const v = S.v * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw), dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v;
    if (l > .02) { if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; }
    const z = pz(st.x, st.y) + Math.min(S.oko, gdzie(st.x, st.y).h - .14); st.z += (z - st.z) * Math.min(1, dt * 8); st.krok += l * dt * 8;
    kam.position.set(st.x, st.z + (ruchGlowy ? Math.sin(st.krok) * .016 : 0), -st.y); const cp = Math.cos(st.pit); kam.lookAt(st.x - s * cp, st.z + Math.sin(st.pit), -(st.y + c * cp));
  }
  // mały plan w rogu: korytarze, miejsce patrzącego, północ
  function plan(cv) {
    const w = cv.width, c = cv.getContext('2d'), k = Math.min((w - 16) / (bb[2] - bb[0]), (w - 16) / (bb[3] - bb[1])), X = x => 8 + (x - bb[0]) * k, Y = y => w - 8 - (y - bb[1]) * k;
    c.clearRect(0, 0, w, w); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; c.beginPath(); for (const [a, b] of kontur) { c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); } c.stroke();
    c.save(); c.translate(X(st.x), Y(st.y)); c.rotate(-st.yaw); c.fillStyle = '#ff7a50'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
    if (S.polnoc) { const [a, b] = S.polnoc, ox = w - 22, oy = 22; c.strokeStyle = c.fillStyle = '#e8d9b8'; c.beginPath(); c.moveTo(ox - a * 9, oy + b * 9); c.lineTo(ox + a * 9, oy - b * 9); c.stroke(); c.font = '700 13px sans-serif'; c.fillText('N', ox + a * 15 - 4, oy - b * 15 + 4); }
  }
  const zamknij = () => scena.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
  // szczyt schodów: przez te drzwi wychodzi się na zewnątrz
  const koniec = () => S.schody?.find(s => { const [d, t] = naBiegu(s, st.x, st.y); return d > s.dl - .4 && t < 1.2; })?.nazwa;
  return { scena, kam, st, ruch, plan, zamknij, wolne, koniec, tytul: S.tytul, tekst: S.tekst };
}
