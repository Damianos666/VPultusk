// Kaplica św. Marii Magdaleny po odbudowie (1946–1951) oraz mur z bramką przed nią (od 2000 r.).
// Ze zdjęć (Dysk „Magdalenka”, Wikimedia Commons 2008–2026): okrągła nawa z pasami i lizenami, duże okno od Rynku, apsyda
// z okulusem, przedsionek ze szczytem, ośmiopołaciowy dach z dachówki, latarnia z miedzi i bramka z daszkiem.
// Rzut dopasowany do obrysu z mapy; wysokości i rozstaw lizen oszacowane ze zdjęć; tył od strony parku przez analogię.
import * as T from './vendor/three.min.js';
import { mapy } from './dom.js';
import { material, zloz } from './faktury.js';
import { h01 } from './bryly.js';
import { BRAMKA, MUR_KAPLICY } from './zamek.js';

const C = [138.2, -71.8], R = 5.45, OKAP = 7.6, ST = Math.PI / 180;
const FRONT = 144.7 * ST, APSYDA = 8 * ST, SIEN = 195 * ST; // kierunki na mapie: do bramki, apsydy i przedsionka

const norm = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l); };
function siatka(pkt, nor, uv) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pkt.flat(), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor.flat(), 3));
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv.flat(), 2));
  return g;
}

/** Zbiór kształtów: klucz 'rodzaj|#kolor' → geometrie; punkty mapy (x, y) i wysokość h. */
function zbior() {
  const m = new Map(), dodaj = (k, g) => { m.has(k) || m.set(k, []); m.get(k).push(g); };
  const P = (x, y, h) => [x, h, -y];
  // czworokąt a-b-c-d (przeciwnie do zegara, patrząc z zewnątrz)
  const quad = (k, a, b, c, d, n) => { const p = [a, b, c, a, c, d], q = n || norm(a, b, c); dodaj(k, siatka(p, p.map(() => q))); };
  const geo = (k, g) => { const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose(); dodaj(k, q); };
  /** Pierścień (lub jego wycinek) wokół (cx, cy): od kąta a0 do a1, promienie r0–r1, wysokości h0–h1. Lico gładko cieniowane. */
  const luk = (k, cx, cy, a0, a1, r0, r1, h0, h1) => {
    const n = Math.max(1, Math.ceil((a1 - a0) / (7 * ST))), Q = (a, r, h) => P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, h), p = [], q = [];
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, v = a0 + (a1 - a0) * (i + 1) / n, nu = [Math.cos(u), 0, -Math.sin(u)], nv = [Math.cos(v), 0, -Math.sin(v)];
      p.push(Q(u, r1, h0), Q(v, r1, h0), Q(v, r1, h1), Q(u, r1, h0), Q(v, r1, h1), Q(u, r1, h1)); q.push(nu, nv, nv, nu, nv, nu);
      if (r1 - r0 > .001) { quad(k, Q(u, r1, h1), Q(v, r1, h1), Q(v, r0, h1), Q(u, r0, h1), [0, 1, 0]); quad(k, Q(u, r0, h0), Q(v, r0, h0), Q(v, r1, h0), Q(u, r1, h0), [0, -1, 0]); }
    }
    dodaj(k, siatka(p, q));
    if (r1 - r0 > .001 && a1 - a0 < 6.28) { quad(k, Q(a0, r0, h0), Q(a0, r1, h0), Q(a0, r1, h1), Q(a0, r0, h1)); quad(k, Q(a1, r1, h0), Q(a1, r0, h0), Q(a1, r0, h1), Q(a1, r1, h1)); }
  };
  /** Płaska ściana: środek (x, y), kierunek na zewnątrz `a`; t – w prawo (patrząc na ścianę), e – przed lico. */
  const sciana = (x, y, a) => {
    const nx = Math.cos(a), ny = Math.sin(a), S = (t, h, e) => P(x - ny * t + nx * e, y + nx * t + ny * e, h);
    const plyta = (k, pkt, e0, e1) => {
      if (pkt.reduce((s, p, i) => { const q = pkt[(i + 1) % pkt.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pkt = [...pkt].reverse(); // obrys przeciwnie do zegara
      const n = [nx, 0, -ny];
      for (let i = 1; i + 1 < pkt.length; i++) { const p = [pkt[0], pkt[i], pkt[i + 1]].map(([t, h]) => S(t, h, e1)); dodaj(k, siatka(p, p.map(() => n))); }
      pkt.forEach((p, i) => { const q = pkt[(i + 1) % pkt.length]; quad(k, S(p[0], p[1], e0), S(q[0], q[1], e0), S(q[0], q[1], e1), S(p[0], p[1], e1)); });
    };
    const pas = (k, t0, t1, h0, h1, e0, e1) => plyta(k, [[t0, h0], [t1, h0], [t1, h1], [t0, h1]], e0, e1);
    return { S, plyta, pas };
  };
  return { m, P, quad, geo, luk, sciana };
}

// dachówka esówka: 8 rzędów pionowych wałków i 5 poziomych zakładek na kafel 1,76 × 1,75 m
let dachM = null;
export function dachowka() {
  if (dachM) return dachM;
  const N = 256, h = new Float32Array(N * N), kol = 8, rz = 5;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = .55 * Math.sin((x * kol / N % 1) * Math.PI) + .45 * (y * rz / N % 1);
  const f = mapy(N, N, h, 5, (k, v) => { const x = k % N, y = k / N | 0, j = .8 + .3 * h01(x * kol / N | 0, y * rz / N | 0), c = .55 + .5 * v; return [205 * j * c, 92 * j * c, 62 * j * c]; }, () => .78);
  for (const t of Object.values(f)) t.repeat.set(1 / 1.76, 1 / 1.75);
  return (dachM = new T.MeshStandardMaterial({ map: f.barwa, normalMap: f.wypukla, roughnessMap: f.szorstka, roughness: 1, side: T.DoubleSide }));
}

export function kaplica(H, rok) {
  const { m, P, quad, geo, luk, sciana } = zbior();
  const dzis = rok > 2000, z = Math.min(...[0, 1, 2, 3, 4, 5].map(i => H(C[0] + Math.cos(i) * R, C[1] + Math.sin(i) * R))), dol = z - .4;
  const TYNK = dzis ? 'tynk|#efe6cc' : 'tynk|#c9c2b0', BIEL = dzis ? 'tynk|#f4eedb' : 'tynk|#d3cdbc', COKOL = 'kamien|#9a948a';
  const MIEDZ = 'metal|#4a332c', RYNNA = 'metal|#6e3f2e', SZKLO = 'szklo|#28303a', KRATA = 'metal|#6a5246', DREWNO = 'drewno|#6a4128', DACHOWKA = 'tynk|#b4553a';
  const pret = (a, b, r, k, n = 6) => { const d = new T.Vector3().subVectors(b, a), g = new T.CylinderGeometry(r, r, d.length(), n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); geo(k, g); };
  const V = p => new T.Vector3(...p);

  // ---------- dachówka: osobne siatki z własnym układem faktury (u wzdłuż okapu, v po spadku) ----------
  const dach = [], dn = [], duv = [];
  const polac = (a, b, c, d) => { // a-b okap, c-d góra
    const n = norm(a, b, c), L = V(b).sub(V(a)), dl = L.length(), u = L.divideScalar(dl), uv = p => { const w = V(p).sub(V(a)), s = w.dot(u); return [s, w.addScaledVector(u, -s).length()]; };
    for (const t of [[a, b, c], [a, c, d]]) for (const p of t) { dach.push(p); dn.push(n); duv.push(uv(p)); }
  };

  // ---------- nawa: walec z pasami ----------
  const [cx, cy] = C, okno_ = 15.8 * ST, lizeny = [-68, -27, 27, 68, 122, 180, 238].map(q => FRONT + q * ST), pol = .5 / R;
  luk(TYNK, cx, cy, 0, 6.2832, R, R, dol, z + OKAP);
  // pasy boniowania: przerwane przy lizenach i przy płaskim polu okna
  const przerwy = [...lizeny.map(a => [a - pol, a + pol]), [FRONT - okno_, FRONT + okno_]].map(([a, b]) => { const s = ((a - FRONT - Math.PI) % 6.2832 + 12.5664) % 6.2832; return [s, s + b - a]; }).sort((a, b) => a[0] - b[0]);
  const odc = []; let od = 0; for (const [a, b] of przerwy) { if (a > od) odc.push([od, a]); od = Math.max(od, b); } if (od < 6.2832) odc.push([od, 6.2832]);
  for (let h = z + 1.05; h < z + 6.7; h += .52) for (const [a, b] of odc) luk(TYNK, cx, cy, FRONT + Math.PI + a, FRONT + Math.PI + b, R, R + .06, h, h + .44);
  for (const a of lizeny) { luk(BIEL, cx, cy, a - pol, a + pol, R, R + .13, z + .9, z + 7.05); luk(BIEL, cx, cy, a - pol * 1.25, a + pol * 1.25, R, R + .17, z + 6.85, z + 7.05); }
  luk(COKOL, cx, cy, 0, 6.2832, R, R + .14, dol, z + .85);
  luk(BIEL, cx, cy, 0, 6.2832, R, R + .16, z + 7.05, z + 7.25); luk(BIEL, cx, cy, 0, 6.2832, R, R + .3, z + 7.25, z + OKAP);
  luk(MIEDZ, cx, cy, 0, 6.2832, R + .3, R + .45, z + OKAP - .1, z + OKAP + .08); // rynna

  // ---------- duże okno od Rynku ----------
  const d = R * Math.cos(okno_), F = sciana(cx + Math.cos(FRONT) * d, cy + Math.sin(FRONT) * d, FRONT), hw = R * Math.sin(okno_);
  F.pas(BIEL, -hw, hw, z + .85, z + 7.05, -.05, .13);
  for (let h = z + 1.05; h < z + 2.9; h += .52) F.pas(TYNK, -hw, hw, h, h + .44, .13, .17);
  const lukOkna = (t, h0, hs, wys, o = 0) => [[t[0] - o, h0 - o], [t[1] + o, h0 - o], ...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI, s = (t[0] + t[1]) / 2, r = (t[1] - t[0]) / 2 + o; return [s + Math.cos(a) * r, hs + Math.sin(a) * (wys + o)]; })];
  /** Okno z łukiem w płaszczyźnie S: obramienie, szyba, szprosy i krata w romby. */
  const okno = (S, t, h0, hs, w, wys, e) => {
    S.plyta(BIEL, lukOkna([t - w / 2, t + w / 2], h0, hs, wys, .24), e, e + .09);
    S.plyta(SZKLO, lukOkna([t - w / 2, t + w / 2], h0, hs, wys), e, e + .11);
    const szczyt = x => hs + wys * Math.sqrt(Math.max(0, 1 - (x / (w / 2)) ** 2)), nx = w > 1.4 ? 4 : 2;
    for (let i = 0; i <= nx; i++) { const x = -w / 2 + w * i / nx, gr = i === nx / 2 ? .05 : .02; S.pas(KRATA, t + x - gr, t + x + gr, h0, szczyt(x), e + .1, e + .15); }
    for (let h = h0, i = 0; h < hs + .01; h += (hs - h0) / Math.round((hs - h0) / .62), i++) S.pas(KRATA, t - w / 2, t + w / 2, h - .025, h + .025, e + .1, e + .15);
    const ok = w / nx / 2;
    for (let i = 0; i < nx; i++) for (let h = h0 + .31; h < hs - .2; h += .62) { const x = t - w / 2 + ok * (2 * i + 1), pkt = [[x - ok, h], [x, h + .31], [x + ok, h], [x, h - .31]]; pkt.forEach((p, j) => { const q = pkt[(j + 1) % 4]; pret(V(S.S(p[0], p[1], e + .15)), V(S.S(q[0], q[1], e + .15)), .012, KRATA, 4); }); }
    S.pas(MIEDZ, t - w / 2 - .25, t + w / 2 + .25, h0 - .13, h0 - .02, e, e + .24);
  };
  okno(F, 0, z + 3.05, z + 5.75, 2.05, .65, .13);

  // ---------- apsyda (północny wschód) ----------
  const ax = Math.cos(APSYDA), ay = Math.sin(APSYDA), Ra = 2.6, Ha = 5.4, A = [cx + ax * 7.6, cy + ay * 7.6], przy = R - .9, dl = 7.6 - przy;
  luk(TYNK, A[0], A[1], APSYDA - Math.PI / 2, APSYDA + Math.PI / 2, Ra, Ra, dol, z + Ha);
  for (const s of [-1, 1]) {
    const a = APSYDA + s * Math.PI / 2, sr = (przy + 7.6) / 2, S = sciana(cx + ax * sr + Math.cos(a) * Ra, cy + ay * sr + Math.sin(a) * Ra, a), K = s * dl / 2; // K: koniec przy łuku
    S.pas(TYNK, -dl / 2, dl / 2, dol, z + Ha, -.05, 0); S.pas(COKOL, -dl / 2, dl / 2, dol, z + .85, 0, .14);
    const okienko = s > 0, ot = -.15 * s;
    for (let h = z + 1.05; h < z + 4.7; h += .52) if (okienko && h > z + 1.9 && h < z + 3.9) { S.pas(TYNK, -dl / 2, ot - .75, h, h + .44, 0, .06); S.pas(TYNK, ot + .75, dl / 2, h, h + .44, 0, .06); } else S.pas(TYNK, -dl / 2, dl / 2, h, h + .44, 0, .06);
    S.pas(BIEL, K - .25, K + .25, z + .85, z + 5.1, 0, .13); S.pas(BIEL, -dl / 2, dl / 2, z + 5.05, z + Ha, 0, .22); S.pas(MIEDZ, -dl / 2, dl / 2, z + Ha - .08, z + Ha + .08, .22, .38);
    if (okienko) okno(S, ot, z + 2.25, z + 3.3, .85, .4, .02);
    pret(V(S.S(K + .35 * s, z + .2, .22)), V(S.S(K + .35 * s, z + Ha, .22)), .055, RYNNA);
  }
  for (let h = z + 1.05; h < z + 4.7; h += .52) luk(TYNK, A[0], A[1], APSYDA - Math.PI / 2, APSYDA + Math.PI / 2, Ra, Ra + .06, h, h + .44);
  luk(COKOL, A[0], A[1], APSYDA - Math.PI / 2, APSYDA + Math.PI / 2, Ra, Ra + .14, dol, z + .85);
  luk(BIEL, A[0], A[1], APSYDA - Math.PI / 2, APSYDA + Math.PI / 2, Ra, Ra + .22, z + 5.05, z + Ha);
  luk(MIEDZ, A[0], A[1], APSYDA - Math.PI / 2, APSYDA + Math.PI / 2, Ra + .22, Ra + .38, z + Ha - .08, z + Ha + .08);
  { // okulus na końcu apsydy
    const S = sciana(A[0] + ax * (Ra + .06), A[1] + ay * (Ra + .06), APSYDA), kolo = r => Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * 6.2832) * r, z + 3.1 + Math.sin(i / 24 * 6.2832) * r]);
    S.plyta(BIEL, kolo(.8), -.3, .08); S.plyta(TYNK, kolo(.58), -.3, .1); S.plyta(SZKLO, kolo(.4), -.3, .12);
    S.pas(KRATA, -.02, .02, z + 2.7, z + 3.5, .12, .15); S.pas(KRATA, -.4, .4, z + 3.08, z + 3.12, .12, .15);
  }
  { // dach apsydy: dwie połacie i półstożek
    const re = Ra + .45, he = z + Ha, ht = z + Ha + 2.1, u = [-ay, ax], Q = (s, t, h) => P(cx + ax * s + u[0] * t, cy + ay * s + u[1] * t, h);
    polac(Q(7.6, -re, he), Q(przy, -re, he), Q(przy, 0, ht), Q(7.6, 0, ht));
    polac(Q(przy, re, he), Q(7.6, re, he), Q(7.6, 0, ht), Q(przy, 0, ht));
    for (let i = 0; i < 4; i++) { const b = j => APSYDA - Math.PI / 2 + j * Math.PI / 4, q = j => P(A[0] + Math.cos(b(j)) * re, A[1] + Math.sin(b(j)) * re, he); polac(q(i), q(i + 1), Q(7.6, 0, ht), Q(7.6, 0, ht)); }
    for (let j = 0; j <= 4; j++) { const b = APSYDA - Math.PI / 2 + j * Math.PI / 4; pret(V(P(A[0] + Math.cos(b) * re, A[1] + Math.sin(b) * re, he + .05)), V(Q(7.6, 0, ht + .05)), .09, DACHOWKA); }
    pret(V(Q(przy, 0, ht + .04)), V(Q(7.6, 0, ht + .04)), .09, DACHOWKA);
  }

  // ---------- przedsionek (południowy zachód) ----------
  {
    const a = SIEN, sx = Math.cos(a), sy = Math.sin(a), u = [-sy, sx], s0 = R - .7, s1 = 8.1, w = 1.9, Hs = 3.9, ht = 5.7, Q = (s, t, h) => P(cx + sx * s + u[0] * t, cy + sy * s + u[1] * t, h);
    for (const k of [-1, 1]) {
      const sr = (s0 + s1) / 2, S = sciana(cx + sx * sr + u[0] * w * k, cy + sy * sr + u[1] * w * k, a + k * Math.PI / 2), h2 = (s1 - s0) / 2;
      S.pas(TYNK, -h2, h2, dol, z + Hs, -.2, 0); S.pas(COKOL, -h2, h2, dol, z + .7, 0, .12); S.pas(BIEL, -h2, h2, z + Hs - .35, z + Hs, 0, .2);
      if (k < 0) { S.pas(BIEL, -.5, .5, z + 1.65, z + 2.65, 0, .07); S.pas(SZKLO, -.34, .34, z + 1.8, z + 2.5, 0, .09); S.pas(KRATA, -.02, .02, z + 1.8, z + 2.5, .09, .12); S.pas(KRATA, -.34, .34, z + 2.13, z + 2.17, .09, .12); }
      polac(k < 0 ? Q(s0, -w - .3, z + Hs) : Q(s1 + .25, w + .3, z + Hs), k < 0 ? Q(s1 + .25, -w - .3, z + Hs) : Q(s0, w + .3, z + Hs), k < 0 ? Q(s1 + .25, 0, z + ht) : Q(s0, 0, z + ht), k < 0 ? Q(s0, 0, z + ht) : Q(s1 + .25, 0, z + ht));
    }
    const S = sciana(cx + sx * s1, cy + sy * s1, a);
    S.pas(TYNK, -w, w, dol, z + Hs, -.2, 0); S.plyta(TYNK, [[-w, z + Hs], [w, z + Hs], [0, z + ht - .1]], -.2, 0);
    S.pas(BIEL, -w - .12, w + .12, z + Hs - .2, z + Hs, 0, .24);
    for (const k of [-1, 1]) S.plyta(BIEL, [[k * (w + .2), z + Hs], [0, z + ht], [0, z + ht - .22], [k * (w - .2), z + Hs]], 0, .18);
    S.pas(BIEL, -.75, .75, dol, z + 2.5, 0, .08); S.pas(DREWNO, -.6, .6, dol, z + 2.35, 0, .11); S.pas(KRATA, -.015, .015, dol, z + 2.35, .11, .13);
    pret(V(Q(s0, 0, z + ht + .04)), V(Q(s1 + .25, 0, z + ht + .04)), .09, DACHOWKA);
  }

  // ---------- dach nawy: okrągły okap, osiem połaci z grzbietami ----------
  {
    const re = R + .5, rt = .95, he = z + OKAP, ht = z + 12.3, n = 6, naroz = i => FRONT + (22.5 + 45 * i) * ST;
    for (let i = 0; i < 8; i++) for (let j = 0; j < n; j++) {
      const q = (k, r, h) => { const a0 = naroz(i), a1 = a0 + 45 * ST, f = k / n; if (r === re) { const a = a0 + (a1 - a0) * f; return P(cx + Math.cos(a) * re, cy + Math.sin(a) * re, h); } return P(cx + (Math.cos(a0) * (1 - f) + Math.cos(a1) * f) * r, cy + (Math.sin(a0) * (1 - f) + Math.sin(a1) * f) * r, h); };
      polac(q(j, re, he), q(j + 1, re, he), q(j + 1, rt, ht), q(j, rt, ht));
    }
    for (let i = 0; i < 8; i++) { const a = naroz(i); pret(V(P(cx + Math.cos(a) * re, cy + Math.sin(a) * re, he + .06)), V(P(cx + Math.cos(a) * rt, cy + Math.sin(a) * rt, ht + .06)), .11, DACHOWKA); }
    for (const q of [-45, 45, 105, 205]) { const a = FRONT + q * ST, x = cx + Math.cos(a) * (R + .24), y = cy + Math.sin(a) * (R + .24); pret(V(P(x, y, z + .15)), V(P(x, y, z + OKAP - .05)), .06, RYNNA); }
  }

  // ---------- latarnia: ośmiobok z miedzi, hełm dzwonowy, iglica i krzyż ----------
  {
    const r = .82, h0 = z + 12.05, h1 = z + 14.55;
    const beben = (r0, r1, a, b, k = MIEDZ, n = 8) => { const g = new T.CylinderGeometry(r1, r0, b - a, n, 1, false, Math.PI / 8); g.rotateY(FRONT + Math.PI / 2); g.translate(cx, (a + b) / 2, -cy); const q = g.toNonIndexed(); q.computeVertexNormals(); g.dispose(); geo(k, q); };
    beben(r + .18, r + .14, h0 - .25, h0 + .1); beben(r, r, h0, h1); beben(r + .08, r + .08, h0 + .75, h0 + .87);
    const ap = r * Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = FRONT + i * 45 * ST, S = sciana(cx + Math.cos(a) * ap, cy + Math.sin(a) * ap, a);
      S.plyta(MIEDZ, lukOkna([-.22, .22], h0 + 1.05, h0 + 1.85, .22, .07), 0, .03); S.plyta(SZKLO, lukOkna([-.22, .22], h0 + 1.05, h0 + 1.85, .22), 0, .05);
      S.pas('tynk|#d8d4c4', -.012, .012, h0 + 1.05, h0 + 2.05, .05, .065); for (const h of [1.38, 1.72]) S.pas('tynk|#d8d4c4', -.22, .22, h0 + h, h0 + h + .025, .05, .065);
    }
    beben(r + .08, r + .36, h1 - .15, h1 + .15); beben(r + .36, r + .32, h1 + .15, h1 + .25);
    const prof = [[r + .24, 0], [r + .06, .16], [r - .03, .42], [r - .22, .7], [r - .52, .88], [.12, 1.02], [.08, 1.2], [.18, 1.34], [.07, 1.48], [.04, 1.7], [0, 1.75]];
    for (let i = 0; i + 1 < prof.length; i++) beben(prof[i][0], prof[i + 1][0], h1 + .25 + prof[i][1], h1 + .25 + prof[i + 1][1], MIEDZ, 16);
    const t = h1 + 2, S = sciana(cx, cy, FRONT); S.pas(KRATA, -.025, .025, t, t + .85, -.025, .025); S.pas(KRATA, -.25, .25, t + .52, t + .57, -.025, .025);
  }

  if (rok >= 2000) mur(H, { P, quad, pret, sciana, polac, V });

  const gr = zloz(m, k => { const [rodzaj, kol] = k.split('|'); return material(rodzaj, new T.Color(kol), { brud: dzis && rodzaj === 'tynk' ? .25 : rodzaj === 'tynk' ? .6 : 0, side: T.DoubleSide }); });
  const g = siatka(dach, dn, duv), q = new T.Mesh(g, dachowka()); q.castShadow = q.receiveShadow = true; gr.add(q);
  gr.name = 'kaplica';
  return gr;
}

/** Wysoki mur z cokołem z czerwonej płytki i bramka z dwuspadowym daszkiem na wprost dużego okna; skrzydło kraty otwarte do środka. */
function mur(H, { P, quad, pret, sciana, polac, V }) {
  const SCIANA = 'tynk|#e6cd94', PLYTKA = 'tynk|#8e4332', ZELAZO = 'metal|#1d1b1a', DACHOWKA = 'tynk|#b4553a';
  const odcinek = (k, a, b, gr, h0, h1) => { // ściana po terenie od a do b
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * gr, ny = (b[0] - a[0]) / l * gr, za = H(...a), zb = H(...b), Q = (p, h, s) => P(p[0] + nx * s, p[1] + ny * s, h);
    for (const s of [1, -1]) quad(k, Q(a, za + h0, s), Q(b, zb + h0, s), Q(b, zb + h1, s), Q(a, za + h1, s));
    quad(k, Q(a, za + h1, 1), Q(b, zb + h1, 1), Q(b, zb + h1, -1), Q(a, za + h1, -1));
    for (const [p, h] of [[a, za], [b, zb]]) quad(k, Q(p, h + h0, 1), Q(p, h + h1, 1), Q(p, h + h1, -1), Q(p, h + h0, -1));
  };
  for (const linia of MUR_KAPLICY) for (let i = 0; i + 1 < linia.length; i++) {
    const a = linia[i], b = linia[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)), Q = j => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n];
    for (let j = 0; j < n; j++) { odcinek(SCIANA, Q(j), Q(j + 1), .19, -.3, 1.9); odcinek(SCIANA, Q(j), Q(j + 1), .13, 1.9, 1.98); odcinek(PLYTKA, Q(j), Q(j + 1), .22, -.3, .28); }
  }
  const { x, y, na, pol, otwor } = BRAMKA, z = H(x, y), u = [-Math.sin(na), Math.cos(na)], n = [Math.cos(na), Math.sin(na)], G = (t, e, h) => P(x + u[0] * t + n[0] * e, y + u[1] * t + n[1] * e, z + h);
  const S = sciana(x, y, na), hs = 1.65, gl = .45, hb = 2.75, ha = 3.55;
  const luk = (r, i) => [Math.cos(i / 14 * Math.PI) * r, z + hs + Math.sin(i / 14 * Math.PI) * r];
  for (const s of [-1, 1]) {
    S.pas(SCIANA, s < 0 ? -pol : otwor, s < 0 ? -otwor : pol, z - .3, z + hb, -gl, gl);
    S.pas(PLYTKA, s < 0 ? -pol - .02 : otwor + .01, s < 0 ? -otwor - .01 : pol + .02, z - .3, z + .3, -gl - .02, gl + .02);
  }
  for (let i = 0; i < 14; i++) { // nadproże łukowe i szczyt nad nim
    const a = luk(otwor, i), b = luk(otwor, i + 1), top = t => z + hb + (ha - hb) * (1 - Math.abs(t) / pol);
    const pkt = [a, [a[0], top(a[0])], [b[0], top(b[0])], b];
    S.plyta(SCIANA, pkt, -gl, gl);
  }
  for (const s of [-1, 1]) { // szczyt poza łukiem i połacie daszku
    S.plyta(SCIANA, [[s * otwor, z + hb], [s * pol, z + hb], [s * otwor, z + hb + (ha - hb) * (1 - otwor / pol)]], -gl, gl);
    const o = s * (pol + .18), dolD = hb - .06, gora = ha + .08;
    if (s < 0) polac(G(o, -gl - .15, dolD), G(o, gl + .15, dolD), G(0, gl + .15, gora), G(0, -gl - .15, gora));
    else polac(G(o, gl + .15, dolD), G(o, -gl - .15, dolD), G(0, -gl - .15, gora), G(0, gl + .15, gora));
  }
  pret(V(G(0, -gl - .18, ha + .12)), V(G(0, gl + .18, ha + .12)), .08, DACHOWKA);
  const krata = (a, b) => { // skrzydło: pręty z grotami i trzy poprzeczki
    const Q = (f, h) => V(G(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, h));
    for (let i = 0; i <= 5; i++) { pret(Q(i / 5, .06), Q(i / 5, 1.85), .016, ZELAZO); pret(Q(i / 5, 1.85), Q(i / 5, 1.97), .034, ZELAZO, 4); }
    for (const h of [.14, .55, 1.7]) pret(Q(0, h), Q(1, h), .022, ZELAZO);
  };
  krata([-otwor + .03, 0], [-otwor + .03, -2 * otwor + .06]); // otwarte, żeby dało się wejść
}
