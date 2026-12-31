// Wzorcowy dom przy Rynku (biały z balkonem, obrys nr 324): dwie sfotografowane ściany w bryle zamiast płaskiego zdjęcia.
// Położenia i wielkości elementów odczytano z wycinków elewacji w miasto/tex/fasady0.jpg;
// głębokości (wnęki, ryzalit, gzymsy, balkon, schody) są przyjęte na oko. Szyldy i tablice to dalej wycinki zdjęcia.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

export const DOM_WZORCOWY = '324';

// ---------- materiały: barwa, wypukłość i chropowatość liczone w przeglądarce ----------
export function faktura(ziarno, rozrzut, r0, r1, sila) {
  const N = 256, h = new Float32Array(N * N);
  const los = (x, y, o) => { const s = Math.sin(x * 127.1 + y * 311.7 + o * 74.7 + ziarno) * 43758.5453; return s - Math.floor(s); };
  for (const [kom, waga] of [[4, .35], [16, .3], [64, .35]]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // szum, który się powtarza bez szwu
    const fx = x / N * kom, fy = y / N * kom, i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), L = (p, q) => los(p % kom, q % kom, kom);
    h[y * N + x] += waga * ((L(i, j) * (1 - s) + L(i + 1, j) * s) * (1 - t) + (L(i, j + 1) * (1 - s) + L(i + 1, j + 1) * s) * t);
  }
  return mapy(N, N, h, sila, (k, v) => { const g = 255 * (1 - rozrzut * (1 - v)); return [g, g, g]; }, (k, v) => r0 + (r1 - r0) * v);
}

/** Trzy mapy z tablicy wysokości h (n × m punktów, powtarzalna): barwa(k, h) → [r, g, b], szorstkosc(k, h) → 0–1. */
export function mapy(n, m, h, sila, barwa, szorstkosc) {
  const tex = (f, srgb) => {
    const c = document.createElement('canvas'); c.width = n; c.height = m; const x = c.getContext('2d'), d = x.createImageData(n, m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * n + i, [R, G, B] = f(i, j, h[k], k), o = k * 4; d.data[o] = R; d.data[o + 1] = G; d.data[o + 2] = B; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
  };
  const H = (i, j) => h[((j + m) % m) * n + (i + n) % n];
  return {
    barwa: tex((i, j, v, k) => barwa(k, v), true),
    wypukla: tex((i, j) => { const nx = (H(i - 1, j) - H(i + 1, j)) * sila, ny = (H(i, j + 1) - H(i, j - 1)) * sila, l = Math.hypot(nx, ny, 1); return [(nx / l + 1) * 127.5, (ny / l + 1) * 127.5, (1 / l + 1) * 127.5]; }),
    szorstka: tex((i, j, v, k) => { const g = 255 * szorstkosc(k, v); return [g, g, g]; }),
  };
}

export const gladko = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// mur: n cegieł w rzędzie, r rzędów; krzywizna – jak bardzo cegły są nierówne, fuga – szerokość spoiny,
// gotyk – w każdym rzędzie na przemian wozówka (długi bok) i główka (krótki)
export function mur(w, h, n, r, kolory, zaprawa, ziarno, krzywizna, fuga, sila, gotyk = false) {
  const N = 128, sz = new Float32Array(N * N), wys = new Float32Array(w * h), rgb = new Uint8Array(w * h * 3), cw = w / n, ch = h / r; let k = 0;
  for (let i = 0; i < N * N; i++) sz[i] = h01(i, ziarno + 90);
  const szum = (x, y, kom) => { const fx = x / w * kom * (w / h), fy = y / h * kom, px = kom * (w / h), i = fx | 0, j = fy | 0, a = gladko(0, 1, fx - i), b = gladko(0, 1, fy - j), L = (p, q) => sz[(q % kom) * N + (p % px)]; return (L(i, j) * (1 - a) + L(i + 1, j) * a) * (1 - b) + (L(i, j + 1) * (1 - a) + L(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
    const g = szum(x, y, 8), d = szum(x, y, 64), s = szum(x, y, 24), yy = (y + (g - .5) * krzywizna * 14 + h) % h, xx0 = x + (s - .5) * krzywizna * 8;
    const j = yy / ch | 0, xx = (xx0 + (j % 2) * cw / 2 + w) % w, i = xx / cw | 0, wx = xx - i * cw, gl = gotyk && wx > cw * .66, id = (j * n + i) * (gotyk ? 2 : 1) + gl, x0 = gl ? cw * .66 : 0, x1 = gotyk && !gl ? cw * .66 : cw;
    const lx = wx - x0, ly = yy - j * ch, m = fuga * (.7 + h01(id, ziarno) * krzywizna), brz = Math.min(lx, x1 - x0 - lx, ly, ch - ly) + (d - .5) * krzywizna * 5;
    const c = gladko(m * .5, m * .5 + 2 + krzywizna * 3, brz), wyst = .72 + (h01(id, ziarno + 1) - .3) * .4 * krzywizna, kol = kolory[h01(id, ziarno + 2) * kolory.length | 0], j2 = (.84 + h01(id, ziarno + 3) * .26) * (.8 + .22 * s + .18 * d);
    wys[k] = c * (wyst + (d - .5) * .2 * (.4 + krzywizna) + (s - .5) * .2 * krzywizna) + (1 - c) * d * .2;
    for (let q = 0; q < 3; q++) rgb[k * 3 + q] = Math.min(255, (kol[q] * j2 * c + zaprawa[q] * (.72 + .36 * d) * (1 - c)) * (.86 + .2 * g));
  }
  return mapy(w, h, wys, sila, q => [rgb[q * 3], rgb[q * 3 + 1], rgb[q * 3 + 2]], (q, v) => .78 + .2 * v);
}

/** Materiały domu; `material` to fabryka materiałów miasta (śnieg, „co jest pewne?”, animacja wzrostu). */
export function materialyDomu(material) {
  const zrob = (f, skala, jasn, op) => {
    const m = material(f.barwa, f.wypukla, skala, jasn, { ds: 1, ...op });
    f.szorstka.repeat.set(1 / skala, 1 / skala); m.roughnessMap = f.szorstka; m.roughness = 1; return m;
  };
  const tynk = faktura(1, .07, .84, .98, 1.1), kamien = faktura(7, .2, .7, .95, 2.5), metal = faktura(13, .22, .3, .6, 2);
  const szklo = new T.MeshStandardMaterial({ vertexColors: true, color: 0x8899a6, metalness: .9, roughness: .06, envMapIntensity: 1.3, side: T.DoubleSide });
  // blacha na rąbek: stojące żebra co 60 cm
  const zebra = (x) => { const c = document.createElement('canvas'); c.width = 256; c.height = 4; const k = c.getContext('2d'); for (let i = 0; i < 256; i++) { const f = (i % 64) / 64; k.fillStyle = x(f); k.fillRect(i, 0, 1, 4); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const rab = zebra(f => f < .07 ? '#ffffff' : f < .13 ? '#9a9a9a' : '#d8d8d8'), rabN = zebra(f => f < .07 ? 'rgb(48,128,210)' : f < .14 ? 'rgb(208,128,210)' : 'rgb(128,128,255)'); rab.colorSpace = T.SRGBColorSpace;
  return {
    wz_miedz: material(rab, rabN, 2.4, 1.5, { ds: 1, r: .62, me: .25 }),
    wz_tynk: zrob(tynk, 2.4, 1.02, { sciana: 1, ns: .45 }), wz_stolarka: zrob(metal, 1.2, 1.1, { sciana: 1, ns: .15 }),
    wz_kamien: zrob(kamien, 1.6, 1.15, { sciana: 1, ns: .9 }), wz_metal: zrob(metal, .8, 1.15, { me: .65, ns: .4 }), wz_szklo: szklo,
  };
}

// ---------- geometria ----------
const BIEL = [.64, .645, .65], GZYMS = [.79, .785, .77], COKOL = [.45, .46, .47], STOPIEN = [.43, .42, .4], RAMA = [.86, .86, .85], ZELAZO = [.025, .027, .03], CYNK = [.42, .45, .47], SZYBA = [1, 1, 1], FIRANA = [.5, .5, .47];

// wymiary w pikselach powiększonego (×3) wycinka zdjęcia: x od lewego końca ściany, y od góry; SZ × WYS to cały wycinek
const WYS = 906;
const SCIANY = [
  { bok: 0, sz: 1731,
    okna: [[188, 330, 118, 296], [444, 580, 118, 296], [740, 904, 132, 345, 'balkonowe'], [1126, 1275, 102, 286], [1397, 1550, 98, 284],
      [192, 336, 524, 700], [450, 586, 524, 700], [932, 1056, 522, 698], [1128, 1278, 522, 698], [1390, 1545, 518, 700]],
    drzwi: [748, 884, 515, 800], schody: [640, 888], ryzalit: [645, 1045], rury: [1062],
    gzymsy: [[0, 1731, 22, 72, .2], [0, 645, 394, 414, .09], [1045, 1731, 386, 408, .09]],
    zdjecia: [[165, 606, 440, 512, .07], [1108, 1565, 432, 505, .07]], // szyldy sklepu
    balkon: { x0: 412, x1: 962, plyta: 352, porecz: 232, glebokosc: 1.05, napis: [500, 666, 238, 342] } },
  { bok: 1, sz: 1572,
    okna: [[425, 560, 82, 268], [742, 876, 74, 262], [1086, 1222, 74, 264], [425, 566, 496, 686], [1090, 1232, 492, 694]],
    drzwi: [752, 862, 495, 822], schody: [700, 1000], rury: [],
    gzymsy: [[0, 1572, 6, 52, .2], [0, 1572, 372, 410, .09]],
    zdjecia: [[165, 678, 414, 488, .07], [165, 336, 112, 200, .06], [212, 310, 546, 630, .04], [946, 1022, 550, 602, .03]], // szyld, „Budomar”, dwie tablice
  },
];
// foto: ściany domu z miasto/data/fasady.json i wymiary atlasu (szyldy i tablice to jego wycinki)
export function domWzorcowy(g, r, zg, z0, z1, foto) {
  for (const S of SCIANY) sciana(g, r[S.bok], r[(S.bok + 1) % r.length], S, zg, z0, z1, foto.s.find(q => q[0] === S.bok), foto.atlas);
}

function sciana(g, a, b, S, zg, z0, z1, q, atlas) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], Wy = z1 - zg;
  const X = px => px / S.sz * L, Y = py => zg + (1 - py / WYS) * Wy;
  const P = (t, d, h) => [a[0] + u[0] * t + u[1] * d, h, -(a[1] + u[1] * t - u[0] * d)]; // t wzdłuż ściany, d na zewnątrz
  const czworokat = (m, v, k) => g.poly(m, v.map(p => P(...p)), null, null, k);
  const lico = (m, t0, t1, h0, h1, d, k) => czworokat(m, [[t0, d, h0], [t1, d, h0], [t1, d, h1], [t0, d, h1]], k);
  const bryla = (m, t0, t1, h0, h1, d0, d1, k) => { // prostopadłościan bez tylnej ściany
    lico(m, t0, t1, h0, h1, d1, k);
    czworokat(m, [[t0, d0, h1], [t0, d1, h1], [t1, d1, h1], [t1, d0, h1]], k); czworokat(m, [[t0, d0, h0], [t1, d0, h0], [t1, d1, h0], [t0, d1, h0]], k);
    for (const t of [t0, t1]) czworokat(m, [[t, d0, h0], [t, d1, h0], [t, d1, h1], [t, d0, h1]], k);
  };
  // mur z otworami: siatka linii z krawędzi otworów, pola wewnątrz otworów zostają puste
  const otwory = [...S.okna, S.drzwi].map(([x0, x1, y0, y1]) => [X(x0), X(x1), Y(y1), Y(y0)]);
  const rz = S.ryzalit ? [X(S.ryzalit[0]), X(S.ryzalit[1])] : null, D = t => rz && t > rz[0] && t < rz[1] ? .08 : 0;
  const tx = [...new Set([0, L, ...(rz || []), ...otwory.flatMap(o => [o[0], o[1]])])].sort((p, q) => p - q);
  const hy = [...new Set([z0, z1, ...otwory.flatMap(o => [o[2], o[3]])])].sort((p, q) => p - q);
  for (let i = 0; i < tx.length - 1; i++) for (let j = 0; j < hy.length - 1; j++) {
    const t = (tx[i] + tx[i + 1]) / 2, h = (hy[j] + hy[j + 1]) / 2;
    if (!otwory.some(o => t > o[0] && t < o[1] && h > o[2] && h < o[3])) lico('wz_tynk', tx[i], tx[i + 1], hy[j], hy[j + 1], D(t), BIEL);
  }
  if (rz) { // ryzalit: boki i pasy boniowania
    for (const t of rz) czworokat('wz_tynk', [[t, 0, z0], [t, .08, z0], [t, .08, z1], [t, 0, z1]], BIEL);
    for (let h = zg + .5; h < z1 - .7; h += .36) {
      let pola = [[rz[0], rz[1]]];
      for (const o of otwory) if (h + .31 > o[2] - .14 && h < o[3] + .14) pola = pola.flatMap(([p, q]) => [[p, Math.min(q, o[0] - .14)], [Math.max(p, o[1] + .14), q]]).filter(([p, q]) => q - p > .05);
      for (const [p, q] of pola) bryla('wz_tynk', p, q, h, h + .31, .08, .12, BIEL);
    }
  }
  const okno = ([x0, x1, y0, y1, rodzaj], drzwi) => {
    const t0 = X(x0), t1 = X(x1), h0 = Y(y1), h1 = Y(y0), d = D((t0 + t1) / 2), w = -.2, sz = t1 - t0;
    // ościeża
    czworokat('wz_tynk', [[t0, d, h0], [t0, w, h0], [t0, w, h1], [t0, d, h1]], GZYMS); czworokat('wz_tynk', [[t1, d, h0], [t1, w, h0], [t1, w, h1], [t1, d, h1]], GZYMS);
    czworokat('wz_tynk', [[t0, d, h1], [t1, d, h1], [t1, w, h1], [t0, w, h1]], GZYMS); czworokat('wz_tynk', [[t0, d, h0], [t1, d, h0], [t1, w, h0], [t0, w, h0]], GZYMS);
    // opaska wokół otworu i parapet
    bryla('wz_tynk', t0 - .11, t0, h0, h1 + .11, d, d + .035, GZYMS); bryla('wz_tynk', t1, t1 + .11, h0, h1 + .11, d, d + .035, GZYMS); bryla('wz_tynk', t0, t1, h1, h1 + .11, d, d + .035, GZYMS);
    if (!drzwi && !rodzaj) { bryla('wz_tynk', t0 - .16, t1 + .16, h0 - .11, h0, d, d + .1, GZYMS); bryla('wz_metal', t0 - .14, t1 + .14, h0, h0 + .025, d, d + .12, CYNK); }
    // szyba w głębi, rama i szprosy
    lico('wz_szklo', t0, t1, h0, h1, w, SZYBA);
    const rama = (p, q, r2, s, gr = .03) => bryla('wz_stolarka', p, q, r2, s, w, w + gr, RAMA), c = (t0 + t1) / 2;
    rama(t0, t0 + .07, h0, h1, .05); rama(t1 - .07, t1, h0, h1, .05); rama(t0, t1, h1 - .07, h1, .05); rama(t0, t1, h0, h0 + .07, .05);
    if (drzwi) { // skrzydło: dolna płycina i poprzeczka pod naświetlem
      rama(t0, t1, h0, h0 + (h1 - h0) * .3, .045); rama(t0, t1, h1 - .55, h1 - .47, .05);
      bryla('wz_metal', t1 - .2, t1 - .15, h0 + .95, h0 + 1.25, w + .06, w + .1, CYNK);
      return;
    }
    rama(c - .04, c + .04, h0, h1, .045);
    for (const s of [-1, 1]) { const m = c + s * sz / 4; rama(m - .012, m + .012, h0, h1); for (const f of [.34, .67]) rama(s < 0 ? t0 : c, s < 0 ? c : t1, h0 + (h1 - h0) * f - .012, h0 + (h1 - h0) * f + .012); }
    for (const [p, k] of [[t0 + .07, .2], [t1 - .07 - sz * .2, .2]]) lico('wz_tynk', p, p + sz * k, h0 + .07, h1 - .07, w + .006, FIRANA); // zasłony po bokach
  };
  S.okna.forEach(o => okno(o, false)); okno(S.drzwi, true);
  // gzymsy w trzech uskokach; górny z pasem cynku
  for (const [x0, x1, y0, y1, wys] of S.gzymsy) {
    const t0 = X(x0), t1 = X(x1), h0 = Y(y1), h1 = Y(y0), k = (h1 - h0) / 3;
    const odc = rz && t0 < rz[0] && t1 > rz[1] ? [[t0, rz[0], 0], [rz[0], rz[1], .12], [rz[1], t1, 0]] : [[t0, t1, D((t0 + t1) / 2)]];
    for (const [p, q2, d] of odc) { [.35, .65, 1].forEach((f, i) => bryla('wz_tynk', p, q2, h0 + i * k, h0 + (i + 1) * k, d, d + wys * f, GZYMS)); bryla('wz_metal', p, q2, h1, h1 + .025, d, d + wys + .03, CYNK); }
  }
  // cokół z otworami do piwnic, omija drzwi
  const [dx0, dx1] = [X(S.drzwi[0]), X(S.drzwi[1])];
  for (const [p, q2] of [[0, dx0], [dx1, L]]) {
    for (const [m, n] of rz ? [[p, Math.min(q2, rz[0])], [Math.max(p, rz[0]), Math.min(q2, rz[1])], [Math.max(p, rz[1]), q2]] : [[p, q2]]) if (n - m > .05) bryla('wz_kamien', m, n, z0, Y(832), D((m + n) / 2), D((m + n) / 2) + .07, COKOL);
    for (let t = p + 1.1; t < q2 - .5; t += 2.9) lico('wz_metal', t, t + .22, Y(882), Y(852), D(t) + .075, ZELAZO);
  }
  // schody pod drzwiami i poręcz
  { const t0 = X(S.schody[0]), t1 = X(S.schody[1]), gora = Y(S.drzwi[3]), n = Math.max(3, Math.round((gora - zg) / .17)), dz = (gora - zg) / n, d = D((dx0 + dx1) / 2);
    for (let i = 0; i < n; i++) bryla('wz_kamien', t0, t1, z0, gora - i * dz, d - (i ? 0 : .2), d + .34 + i * .27, STOPIEN);
    const dl = .34 + (n - 1) * .27;
    for (const t of [t0 + .05, t1 - .09]) {
      for (const [e, h] of [[.3, gora], [dl - .08, zg + dz]]) bryla('wz_metal', t, t + .04, h, h + .9, d + e - .04, d + e, ZELAZO);
      czworokat('wz_metal', [[t, d + .26, gora + .9], [t, d + dl - .08, zg + dz + .9], [t, d + dl - .08, zg + dz + .96], [t, d + .26, gora + .96]], ZELAZO);
    }
  }
  // rury spustowe z uchwytami
  for (const x of S.rury) {
    const t = X(x), d = D(t) + .14, R = .06, n = 8, kat = i => i / n * Math.PI * 2;
    for (let i = 0; i < n; i++) czworokat('wz_metal', [[t + Math.cos(kat(i)) * R, d + Math.sin(kat(i)) * R, zg + .25], [t + Math.cos(kat(i + 1)) * R, d + Math.sin(kat(i + 1)) * R, zg + .25], [t + Math.cos(kat(i + 1)) * R, d + Math.sin(kat(i + 1)) * R, z1], [t + Math.cos(kat(i)) * R, d + Math.sin(kat(i)) * R, z1]], CYNK);
    for (let h = zg + .9; h < z1; h += 1.7) bryla('wz_metal', t - .08, t + .08, h, h + .05, D(t), d + .07, CYNK);
  }
  if (S.balkon) balkon(S.balkon, { X, Y, D, bryla, czworokat, lico });
  // szyldy i tablice: płytka z wycinkiem zdjęcia
  const naZdjeciu = (x0, x1, y0, y1, d) => {
    const [W, V] = atlas, U = x => (q[2] + x / S.sz * q[4]) / W, v = y => 1 - (q[3] + y / WYS * q[5]) / V, t0 = X(x0), t1 = X(x1), h0 = Y(y1), h1 = Y(y0);
    g.poly('fot' + q[1], [P(t0, d, h0), P(t1, d, h0), P(t1, d, h1), P(t0, d, h1)], [[U(x0), v(y1)], [U(x1), v(y1)], [U(x1), v(y0)], [U(x0), v(y0)]], null, [1, 1, 1]);
  };
  for (const [x0, x1, y0, y1, d] of S.zdjecia) { bryla('wz_metal', X(x0), X(x1), Y(y1), Y(y0), D(X(x0)), D(X(x0)) + d - .005, CYNK); naZdjeciu(x0, x1, y0, y1, D(X(x0)) + d); }
  if (S.balkon) naZdjeciu(...S.balkon.napis, D(X(S.balkon.x0 + 200)) + S.balkon.glebokosc + .03);
}

function balkon(B, { X, Y, D, bryla, czworokat }) {
  const t0 = X(B.x0), t1 = X(B.x1), h = Y(B.plyta), hp = Y(B.porecz), d = D((t0 + t1) / 2), e = d + B.glebokosc;
  bryla('wz_tynk', t0, t1, h - .14, h, d, e, GZYMS); bryla('wz_tynk', t0 + .06, t1 - .06, h - .2, h - .14, d, e - .08, BIEL); bryla('wz_metal', t0, t1, h, h + .02, d, e + .02, CYNK);
  for (const t of [t0 + .5, t1 - .6]) { // wsporniki
    for (let i = 0; i < 4; i++) bryla('wz_tynk', t, t + .16, h - .2 - (i + 1) * .11, h - .2 - i * .11, d, d + .6 - i * .15, GZYMS);
  }
  // kuta balustrada: pochwyt, dolny pas, słupki i skrzyżowane pręty; front i dwa boki
  const boki = [[[t0 + .05, e - .05], [t1 - .05, e - .05]], [[t0 + .05, d], [t0 + .05, e - .05]], [[t1 - .05, e - .05], [t1 - .05, d]]];
  for (const [[pt, pd], [qt, qd]] of boki) {
    const dl = Math.hypot(qt - pt, qd - pd), n = Math.max(1, Math.round(dl / .42)), M = f => [pt + (qt - pt) * f, pd + (qd - pd) * f];
    const pret = (f0, y0, f1, y1, gr) => czworokat('wz_metal', [[...M(f0), y0], [...M(f1), y1], [...M(f1), y1 + gr], [...M(f0), y0 + gr]], ZELAZO);
    pret(0, hp - .05, 1, hp - .05, .06); pret(0, h + .09, 1, h + .09, .035); pret(0, hp - .22, 1, hp - .22, .025);
    for (let i = 0; i <= n; i++) { const [t, v] = M(i / n); bryla('wz_metal', t - .018, t + .018, h, hp, v - .018, v + .018, ZELAZO); }
    for (let i = 0; i < n; i++) { pret(i / n, h + .1, (i + 1) / n, hp - .25, .028); pret((i + 1) / n, h + .1, i / n, hp - .25, .028); }
  }
}
