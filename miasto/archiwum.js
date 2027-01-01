// Dawny kościół ewangelicki (dawny NMP), dziś Archiwum Państwowe, jak dziś (2026): czerwona cegła, biały cokół i gzymsy,
// pobielany szczyt ze spływami nad wejściem, wielobocznie zamknięte prezbiterium ze skarpami, dachówka.
// Ze zdjęć (Dysk „Kościoły”: ewangelicki-…). Rzut dopasowany do obrysu z mapy; wysokości oszacowane; bok południowy przez analogię.
import * as T from './vendor/three.min.js';
import { mapy } from './dom.js';
import { h01 } from './bryly.js';
import { warsztat } from './kosciol.js';
import { dachowka } from './kaplica.js';

// układ: s – od frontu (zachód) do prezbiterium, t – od ściany południowej na północ
const O = [-165.4, -453.9], U = [.9717, .2361], V = [-.2361, .9717];
const W = 15.2, S1 = 17.4, HM = 8, HK = 13.6; // koniec nawy, okap, kalenica
const APSYDA = [[S1, 1.4], [26.3, 1.6], [28.5, 5.4], [28.9, 9.9], [26.8, 13.8], [S1, 13.8]];
const naMape = ([s, t]) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
export const OBRYSY = [[[-.3, -.2], [S1, -.2], [S1, W + .2], [-.3, W + .2]], APSYDA].map(o => o.map(naMape));

// cegła w wątku gotyckim (wozówka, główka), kafel 1,68 × 1,32 m
let cegM = null;
export function cegla() {
  if (cegM) return cegM;
  const N = 336, M = 264, h = new Float32Array(N * M), id = new Int32Array(N * M);
  for (let y = 0; y < M; y++) { const rz = y / 22 | 0, przes = rz % 2 * 42; for (let x = 0; x < N; x++) {
    const xx = (x + przes) % N, w = xx % 84, gl = w >= 56, a = gl ? w - 56 : w, d = gl ? 28 : 56, fuga = a < 3 || y % 22 < 3;
    id[y * N + x] = (xx / 84 | 0) * 2 + (gl ? 1 : 0) + rz * 16; h[y * N + x] = fuga ? 0 : .8 + .2 * h01(x / 3 | 0, y / 3 | 0) - (a > d - 3 ? .15 : 0);
  } }
  const f = mapy(N, M, h, 3, (k, v) => { if (!v) return [188, 170, 150]; const j = .72 + .5 * h01(id[k], 7), c = h01(id[k], 3) < .07 ? .6 : 1; return [172 * j * c, 82 * j * c, 56 * j * c].map(q => Math.min(255, q)); }, () => .85);
  for (const t of Object.values(f)) t.repeat.set(1 / 1.68, 1 / 1.32);
  return (cegM = new T.MeshStandardMaterial({ map: f.barwa, normalMap: f.wypukla, normalScale: new T.Vector2(.5, .5), roughnessMap: f.szorstka, roughness: 1, side: T.DoubleSide, shadowSide: T.BackSide }));
}

export function archiwum(H) {
  const z = Math.min(...[[0, 0], [0, W], [S1, 0], [S1, W], [29, 8]].map(p => H(...naMape(p))));
  const CEGLA = 'cegla|#a8533a', BIEL = 'tynk|#f4f1ea', ROZ = 'tynk|#eddfd8', DREWNO = 'drewno|#6e3a24', ZELAZO = 'metal|#24211f', DACHOWKA = 'tynk|#b4553a';
  const { P, dol, dodaj, polac, pret, sciana, zLukiem, opaska, rynna, krzyz, zbuduj } = warsztat(O, U, V, z, { TYNK: CEGLA, COKOL: BIEL, SZKLO: 'szklo|#2a2c34', ZELAZO });
  const gzyms = F => { const h = F.L / 2; F.pas(BIEL, -h - .08, h + .08, HM - .75, HM - .55, 0, .1); F.pas(BIEL, -h - .16, h + .16, HM - .4, HM - .18, 0, .24); F.pas(BIEL, -h - .26, h + .26, HM - .18, HM, 0, .4); };
  const okno = (F, x, h0, hs, w) => {
    const r = w / 2, g = F.wneka(zLukiem(x, h0, hs, r, .12), .3) ? .3 : 0;
    opaska(F, BIEL, x, h0, hs, r + .1, .18, .06); F.pas(BIEL, x - r - .3, x + r + .3, h0 - .3, h0 - .1, -g, .1);
    F.plyta('szklo|#2c3038', zLukiem(x, h0, hs, r), -g, .03 - g);
    for (let q = -r + .25; q < r - .1; q += .25) F.pas(ZELAZO, x + q - .012, x + q + .012, h0, hs + Math.sqrt(Math.max(0, r * r - q * q)), .03 - g, .05 - g);
    for (let h = h0 + .3; h < hs + .2; h += .3) F.pas(ZELAZO, x - r, x + r, h - .012, h + .012, .03 - g, .055 - g);
  };
  const skarpa = (F, x, glab, hg) => { // dwuuskokowa, z ceglanymi daszkami
    for (const [h1, e, dalej] of [[hg * .55, glab, glab * .65], [hg, glab * .65, 0]]) {
      F.pas(CEGLA, x - .45, x + .45, dol, h1 - .4, 0, e);
      const Q = (dx, h, e2) => F.S(x + dx, h, e2), a = [Q(-.45, h1 - .4, e), Q(.45, h1 - .4, e)], b = [Q(-.45, h1, dalej), Q(.45, h1, dalej)];
      dodaj(DACHOWKA, [a[0], a[1], b[1], b[0]]);
      for (const [i, dx] of [[0, -.45], [1, .45]]) dodaj(CEGLA, [a[i], b[i], Q(dx, h1 - .4, dalej)]);
    }
  };

  // ---------- nawa: ściany boczne ----------
  for (const [a, b, okna, drzwi] of [[[0, 0], [S1, 0], [-5.6, 0, 5.6], false], [[S1, W], [0, W], [-5.6, 0, 5.6], false]]) {
    const F = sciana(a, b), h = F.L / 2;
    F.lico(CEGLA, -h, h, dol, HM); F.pas(BIEL, -h - .05, h + .05, dol, .8, 0, .16); gzyms(F);
    for (const x of okna) okno(F, x, 3.5, 5.9, 1.3);
    rynna(F, -h + .3, HM);
  }
  // wschodnie końce nawy przy prezbiterium i szczyt nad nim
  {
    const E = sciana([S1, 0], [S1, W]), h = W / 2;
    E.pas(CEGLA, -h, h, dol, HM, -.35, -.02); E.plyta(CEGLA, [[-h, HM], [h, HM], [0, HK - .05]], -.35, 0);
  }
  // ---------- prezbiterium ----------
  for (let i = 0; i + 1 < APSYDA.length; i++) {
    const F = sciana(APSYDA[i], APSYDA[i + 1]), h = F.L / 2, polnoc = i === APSYDA.length - 2;
    F.lico(CEGLA, -h, h, dol, HM); gzyms(F);
    if (i === 2) okno(F, 0, 2.9, 5.9, 1.25);
    else for (const [x0, x1] of [[-h + .5, -h * .15], [h * .15, h - .5]]) if (x1 > x0) F.pas(BIEL, x0, x1, 5.35, 5.65, 0, .03);
    if (i === 3) { F.pas(BIEL, .5, .9, 3.3, 4.1, 0, .04); F.pas('drewno|#1c130e', .58, .82, 3.38, 4, 0, .05); }
    if (polnoc) { // drzwi od podwórza i okna nad nimi
      const p = zLukiem(-h * .4, 0, 2.2, .6); F.wneka(p, .3, DREWNO); opaska(F, BIEL, -h * .4, 0, 2.2, .6, .2, .08);
      for (const x of [-h * .4, h * .3]) okno(F, x, 3.6, 5.6, 1);
    }
  }
  for (let i = 1; i + 1 < APSYDA.length; i++) { // skarpy w narożach, po dwusiecznej
    const a = APSYDA[i - 1], b = APSYDA[i], c = APSYDA[i + 1], n = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d); return [d[1] / l, -d[0] / l]; };
    const n1 = n(a, b), n2 = n(b, c), m = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...m), k = [m[0] / l, m[1] / l], u = [-k[1] * .5, k[0] * .5];
    skarpa(sciana([b[0] - u[0], b[1] - u[1]], [b[0] + u[0], b[1] + u[1]]), 0, .8, 6.3);
  }

  // ---------- dachy ----------
  polac(P(.2, -.45, HM - .05), P(S1, -.45, HM - .05), P(S1, W / 2, HK), P(.2, W / 2, HK));
  polac(P(S1, W + .45, HM - .05), P(.2, W + .45, HM - .05), P(.2, W / 2, HK), P(S1, W / 2, HK));
  pret(P(.2, W / 2, HK + .05), P(S1, W / 2, HK + .05), .13, DACHOWKA);
  {
    const o = [[S1 - .1, 1], [26.5, 1.15], [28.9, 5.2], [29.35, 10.05], [27, 14.25], [S1 - .1, 14.2]].map(([s, t]) => P(s, t, HM - .05));
    const a = P(S1 - .1, 7.7, 12), b = P(23.8, 7.7, 12);
    polac(o[0], o[1], b, a); polac(o[1], o[2], b); polac(o[2], o[3], b); polac(o[3], o[4], b); polac(o[4], o[5], a, b);
    pret(a, b, .11, DACHOWKA); for (let i = 1; i <= 4; i++) pret(o[i], b, .09, DACHOWKA);
  }

  // ---------- front ze szczytem ----------
  {
    const F = sciana([0, W], [0, 0]), h = W / 2;
    F.lico(CEGLA, -h, h, dol, HM);
    for (const s of [-1, 1]) F.pas(BIEL, s > 0 ? 1.8 : -h - .1, s > 0 ? h + .1 : -1.8, dol, .8, 0, .2);
    const rama = (x0, x1, h0, h1, g = .4) => { for (const [a, b, c, d] of [[x0, x1, h0, h0 + g], [x0, x1, h1 - g, h1], [x0, x0 + g, h0 + g, h1 - g], [x1 - g, x1, h0 + g, h1 - g]]) F.pas(BIEL, a, b, c, d, 0, .09); };
    for (const s of [-1, 1]) { const x0 = s < 0 ? -6.5 : 3.2; rama(x0, x0 + 3.3, .8, 4.2); rama(x0, x0 + 3.3, 4.35, 6.25, .38); }
    // portal
    for (const [a, b, c, d] of [[-1.85, -1.1, 0, 6.25], [1.1, 1.85, 0, 6.25], [-1.1, 1.1, 3.9, 6.25]]) F.pas(BIEL, a, b, c, d, 0, .1);
    F.pas(ROZ, -1.25, 1.25, 4.85, 5.6, 0, .14); F.pas(BIEL, -1.55, 1.55, 4.3, 4.48, 0, .34);
    const drzwi = [[-.95, 0], [.95, 0], [.95, 3.2], [.6, 3.52], [0, 3.65], [-.6, 3.52], [-.95, 3.2]];
    F.wneka(drzwi, .35, DREWNO);
    for (const x of [-.47, .47]) for (const [a, b] of [[.2, 1], [1.15, 2.4]]) F.pas(DREWNO, x - .3, x + .3, a, b, -.35, -.29);
    F.pas('szklo|#23262c', -.85, .85, 2.65, 3.3, -.35, -.32);
    for (let x = -.85; x <= .86; x += .21) F.pas(ZELAZO, x - .012, x + .012, 2.65, 3.4, -.32, -.29);
    for (const y of [2.65, 2.95, 3.25]) F.pas(ZELAZO, -.9, .9, y - .012, y + .012, -.32, -.285);
    F.pas('kamien|#8d887e', -1.4, 1.4, dol, .12, 0, .8);
    for (let i = 0; i < 8; i++) F.pas(ZELAZO, -1.8 + i * .46, -1.8 + i * .46 + .34, 6.45, 6.85, 0, .06); // litery ARCHIWUM (bez kroju)
    for (const s of [-1, 1]) { const x = s * 2.5; pret(F.S(x, 4.35, 0), F.S(x, 4.35, .45), .025, ZELAZO); F.pas(ZELAZO, x - .17, x + .17, 3.7, 4.25, .3, .62); F.pas('szklo|#c9b98a', x - .12, x + .12, 3.76, 4.18, .62, .63); }
    F.pas(ZELAZO, 2.05, 2.75, 1.1, 2.15, 0, .07);
    for (const [x, glab] of [[-h + .45, .55], [h - .45, .55]]) skarpa(F, x, glab, 5.6);
    gzyms(F);
    polac(F.S(-h - .3, HM, .55), F.S(h + .3, HM, .55), F.S(h + .3, HM + .35, .02), F.S(-h - .3, HM + .35, .02));
    // szczyt: trzon, spływy, słupki na końcach i naczółek
    F.lico(BIEL, -3.35, 3.35, HM, 12.8);
    for (const s of [-1, 1]) {
      const krzywa = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [s * (3.35 + 3.05 * q), 9.3 + 2.6 * (1 - q) ** 2]; });
      for (let i = 0; i < 8; i++) {
        F.plyta(BIEL, [[krzywa[i][0], HM], [krzywa[i + 1][0], HM], krzywa[i + 1], krzywa[i]], -.4, 0);
        F.plyta(BIEL, [krzywa[i], krzywa[i + 1], [krzywa[i + 1][0], krzywa[i + 1][1] + .18], [krzywa[i][0], krzywa[i][1] + .18]], -.42, .12);
      }
      F.plyta(ROZ, [[s * 3.6, 8.75], [s * 6, 8.75], [s * 4.7, 9.45], [s * 3.6, 10.8]], 0, .04);
      F.pas(BIEL, s * 6.9 - .45, s * 6.9 + .45, HM, 9.75, -.45, .15); F.pas(ZELAZO, s * 6.9 - .55, s * 6.9 + .55, 9.75, 9.95, -.55, .25);
      F.pas(BIEL, s * .88 - .18, s * .88 + .18, 10.05, 11.95, 0, .16);
    }
    F.pas(ROZ, -1.5, 1.5, 8.85, 9.75, 0, .08); F.pas(ROZ, -1.75, 1.75, 12.1, 12.65, 0, .05);
    F.wneka(zLukiem(0, 10.15, 11.55, .34), .2, DREWNO);
    for (let y = 10.3; y < 11.8; y += .18) F.pas('drewno|#4a2a1c', -.3, .3, y, y + .08, -.2, -.13);
    F.pas(BIEL, -3.7, 3.7, 12.8, 13.05, -.45, .3);
    F.plyta(BIEL, [[-3.65, 13.05], [3.65, 13.05], [0, 14.7]], -.45, 0);
    for (const s of [-1, 1]) F.plyta(BIEL, [[s * 3.8, 13.05], [0, 14.78], [0, 14.52], [s * 3.3, 13.05]], -.5, .22);
    polac(F.S(-3.6, 13.05, .34), F.S(3.6, 13.05, .34), F.S(3.6, 13.3, .02), F.S(-3.6, 13.3, .02));
    for (const s of [-1, 1]) rynna(F, s * (h + .05), HM);
  }

  return zbuduj('archiwum', dachowka(), .12, { cegla: cegla() });
}
