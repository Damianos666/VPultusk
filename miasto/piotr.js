// Kościół św. Piotra i Pawła (pojezuicki) jak dziś (2026): bazylika z wysoką nawą i niższymi nawami bocznymi,
// dwukondygnacyjna fasada ze szczytem, dwie niskie wieże z daszkami, szara blacha.
// Ze zdjęć (Dysk „Kościoły”: fasada 2017 r., dwa boki od strony boiska i ogrodu). Rzut dopasowany do obrysu z mapy;
// wysokości oszacowane. Strona północna i sam tył prezbiterium częściowo przez analogię.
import * as T from './vendor/three.min.js';
import { warsztat, blacha } from './kosciol.js';

// układ kościoła: s – od tyłu (zachód) do fasady (wschód), t – od ściany południowej na północ
const O = [-245.7, 90.7], U = [.9716, .2367], V = [-.2367, .9716];
const L = 41.6, W = 23.6, NAWA = 5.3; // NAWA: szerokość nawy bocznej
const HB = 12, HA = 14.4, HN = 18.6, HK = 22.6; // okap naw bocznych, ich dach przy nawie głównej, okap nawy, kalenica

/** Obrys bryły dla spaceru (obrys z mapy jest od północy o ok. 0,7 m węższy). */
export const OBRYSY = [[[-.2, -.2], [L + .2, -.2], [L + .2, W + .2], [-.2, W + .2]]].map(o => o.map(([s, t]) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t]));

let dachM = null;
export function piotr(H) {
  const XY = (s, t) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
  const z = Math.min(...[[0, 0], [L, 0], [L, W], [0, W], [-14, 20]].map(([s, t]) => H(...XY(s, t))));
  const TYNK = 'tynk|#fff3d0', BOK = 'tynk|#ddd2ae', BIEL = 'tynk|#f7f4e8', COKOL = 'tynk|#c9c0a4', CEGLA = 'tynk|#9a6a55';
  const SZKLO = 'szklo|#2a2c34', RAMA = 'metal|#4a4440', DREWNO = 'drewno|#5a3222', RDZA = 'metal|#8a6a5c';
  const { P, dol, polac, pret, sciana, zLukiem, opaska, owal, rynna, krzyz, zbuduj } = warsztat(O, U, V, z, { TYNK, COKOL, RAMA, RYNNA: 'metal|#3c3d40' });

  const gzyms = (F, h, x0 = -F.L / 2, x1 = F.L / 2) => { F.pas(BIEL, x0 - .08, x1 + .08, h - .9, h - .72, 0, .16); F.pas(BIEL, x0 - .18, x1 + .18, h - .42, h - .18, 0, .34); F.pas(BIEL, x0 - .3, x1 + .3, h - .18, h, 0, .55); };
  const pilaster = (F, x, a, b, k, w = .8) => { F.pas(k, x - w / 2, x + w / 2, a, b, 0, .18); F.pas(BIEL, x - w / 2 - .1, x + w / 2 + .1, b - .35, b, 0, .3); F.pas(BIEL, x - w / 2 - .08, x + w / 2 + .08, a, a + .3, 0, .26); };
  /** Okno w głębokiej łukowej wnęce: wycięty mur, w głębi biała rama, szyby i kraty. */
  const okno = (F, x, h0, hs, w, kolor = BOK) => {
    const r = w / 2, g = F.wneka(zLukiem(x, h0, hs, r, .3), .4) ? .4 : 0;
    opaska(F, kolor, x, h0 - .3, hs, r + .3, .2, .08);
    F.plyta(BIEL, zLukiem(x, h0, hs, r, .12), -g, .03 - g); F.plyta(SZKLO, zLukiem(x, h0, hs, r), -g, .05 - g);
    for (const q of [-r / 3, r / 3]) F.pas(RAMA, x + q - .03, x + q + .03, h0, hs + Math.sqrt(r * r - q * q), .05 - g, .08 - g);
    for (let h = h0 + .5; h < hs + .2; h += .5) F.pas(RAMA, x - r, x + r, h - .02, h + .02, .05 - g, .085 - g);
    F.pas(BIEL, x - r - .35, x + r + .35, h0 - .42, h0 - .28, -g, .24);
  };
  const blenda = (F, x, h0, hs, r, k = TYNK) => { if (!F.wneka(zLukiem(x, h0, hs, r), .25, BIEL)) F.plyta(BIEL, zLukiem(x, h0, hs, r), 0, .02); opaska(F, k, x, h0, hs, r, .16, .07); F.pas(BIEL, x - r - .25, x + r + .25, h0 - .18, h0, 0, .2); };
  const kolo = (F, x, h, r, szyba, k = BOK) => {
    const g = F.wneka(owal(x, h, r + .15, r + .15), .3) ? .3 : 0; if (!g) F.plyta(k, owal(x, h, r + .25, r + .25), 0, .1);
    F.plyta(szyba ? SZKLO : BIEL, owal(x, h, r, r), -g, (g ? .04 : .12) - g); if (szyba) { F.pas(RAMA, x - .02, x + .02, h - r, h + r, .04 - g, .07 - g); F.pas(RAMA, x - r, x + r, h - .02, h + .02, .04 - g, .07 - g); } };

  // ---------- nawy boczne: długie ściany ----------
  const przesla = [3.2, 9, 14.8, 20.6, 26.4, 32.2], S_PIL = [.5, 6.1, 11.9, 17.7, 23.5, 29.3, 35.4, L - .5];
  for (const [a, b, x] of [[[0, 0], [L, 0], s => s - L / 2], [[L, W], [0, W], s => L / 2 - s]]) {
    const F = sciana(a, b);
    F.lico(BOK, -L / 2, L / 2, dol, HB); F.pas(COKOL, -L / 2 - .1, L / 2 + .1, dol, .9, 0, .12); gzyms(F, HB);
    for (const s of S_PIL) pilaster(F, x(s), .9, HB - .9, BOK);
    for (const s of [...przesla, 38.4]) { okno(F, x(s), 3.1, 5.6, 1.4); kolo(F, x(s), 8.9, .55, true); }
    for (const s of [11.9, 29.3]) rynna(F, x(s) + .6, HB);
  }
  // ---------- nawa główna: okna nad nawami bocznymi ----------
  for (const [a, b, x] of [[[0, NAWA], [35.6, NAWA], s => s - 17.8], [[35.6, W - NAWA], [0, W - NAWA], s => 17.8 - s]]) {
    const F = sciana(a, b);
    F.lico(BIEL, -17.8, 17.8, HB, HN); gzyms(F, HN);
    for (const s of [.4, 6.1, 11.9, 17.7, 23.5, 29.3, 35.2]) F.pas(TYNK, x(s) - .3, x(s) + .3, HA, HN - .9, 0, .12);
    for (const s of przesla) okno(F, x(s), 15, 16.7, 1.25, TYNK);
    rynna(F, x(11.9) + .5, HN);
  }

  // ---------- tył (zachód): nawy boczne z blendami, nad nimi szczyt nawy głównej ----------
  {
    const F = sciana([0, W], [0, 0]), h = W / 2, n = h - NAWA;
    F.lico(BOK, -h, h, dol, HB); F.pas(COKOL, -h - .1, h + .1, dol, .9, 0, .12); gzyms(F, HB);
    for (const x of [-h + .5, -n, -2.4, 2.4, n, h - .5]) pilaster(F, x, .9, HB - .9, BOK);
    for (const x of [-9.1, 9.1]) kolo(F, x, 9.4, .6, false);
    F.lico(BOK, -n, n, HB, HN); gzyms(F, HN);
    for (const x of [-n + .35, n - .35]) pilaster(F, x, HA - .4, HN - .9, BOK, .6);
    okno(F, 0, 14.4, 16.2, 1.5);
    for (const x of [-3.5, 3.5]) blenda(F, x, 14.5, 16, .55, BOK);
    F.plyta(BOK, [[-n, HN], [n, HN], [0, HK - .05]], -.4, 0);
    for (const s of [-1, 1]) F.plyta(BIEL, [[s * (n + .35), HN], [0, HK + .2], [0, HK - .15], [s * (n - .25), HN]], -.4, .25);
    for (const [x, w] of [[-2.4, .35], [-.35, .28], [.35, .28], [2.4, .35]]) F.plyta(CEGLA, zLukiem(x, HN + .5, HN + (Math.abs(x) > 1 ? 1.2 : 2.2), w / 2), 0, .03);
  }

  // ---------- dachy ----------
  for (const [t0, t1, odwroc] of [[-.6, NAWA, false], [W + .6, W - NAWA, true]]) {
    const pkt = odwroc ? [P(35.6, t0, HB - .05), P(-.2, t0, HB - .05), P(-.2, t1, HA), P(35.6, t1, HA)] : [P(-.2, t0, HB - .05), P(35.6, t0, HB - .05), P(35.6, t1, HA), P(-.2, t1, HA)];
    polac(...pkt);
  }
  for (const s of [0, 35.6]) for (const [t, t1] of [[0, NAWA], [W, W - NAWA]]) sciana(s ? [s, Math.min(t, t1)] : [s, Math.max(t, t1)], s ? [s, Math.max(t, t1)] : [s, Math.min(t, t1)]).plyta(BOK, (() => { const h = NAWA / 2, x = (s ? 1 : -1) * (t1 > t ? 1 : -1) * h; return [[-h, HB], [h, HB], [x, HA]]; })(), -.3, 0);
  polac(P(-.3, NAWA - .55, HN - .05), P(L - .6, NAWA - .55, HN - .05), P(L - .6, W / 2, HK), P(-.3, W / 2, HK));
  polac(P(L - .6, W - NAWA + .55, HN - .05), P(-.3, W - NAWA + .55, HN - .05), P(-.3, W / 2, HK), P(L - .6, W / 2, HK));
  pret(P(-.3, W / 2, HK + .05), P(L - .6, W / 2, HK + .05), .12, 'metal|#6c6f74');

  // ---------- dwie wieże przy fasadzie ----------
  const WS = 6, WG = 20.4;
  for (const t0 of [0, W - WS]) {
    const s0 = L - WS, t1 = t0 + WS, boki = [[[s0, t0], [L, t0]], [[L, t1], [s0, t1]], [[s0, t1], [s0, t0]], [[L, t0], [L, t1]]];
    boki.forEach(([a, b], i) => {
      const F = sciana(a, b), zewn = i < 2 && (i === 0) === (t0 === 0);
      if (i !== 3) F.lico(BIEL, -WS / 2, WS / 2, HB, WG); else F.pas(TYNK, -WS / 2, WS / 2, 19.4, WG, -.3, 0);
      if (i === 3) return; // front ma własny wystrój niżej
      gzyms(F, WG);
      for (const x of [-WS / 2 + .35, WS / 2 - .35]) pilaster(F, x, zewn ? HB + .4 : HA, WG - .9, TYNK, .65);
      okno(F, 0, 15.2, 17.2, 1.3, TYNK);
    });
    const o = .45, q = [[s0 - o, t0 - o], [L + o, t0 - o], [L + o, t1 + o], [s0 - o, t1 + o]], w = P(L - WS / 2, t0 + WS / 2, WG + 2.3);
    for (let i = 0; i < 4; i++) { const a = P(...q[i], WG), b = P(...q[(i + 1) % 4], WG); polac(a, b, w); pret(a, w, .08, 'metal|#6c6f74'); }
    krzyz(P(L - WS / 2, t0 + WS / 2, WG + 2.2), 1.2);
  }

  // ---------- fasada ----------
  {
    const F = sciana([L, 0], [L, W]), h = W / 2;
    F.lico(TYNK, -h, h, dol, HB); F.pas(COKOL, -h - .1, h + .1, dol, 1.1, 0, .14);
    for (const x of [2.45, 3.95, 7.4, 11.15]) for (const s of [-1, 1]) pilaster(F, s * x, 1.1, 10.2, BIEL, .9);
    F.pas(BIEL, -h, h, 10.2, 10.45, 0, .2); gzyms(F, 12.3);
    F.pas('metal|#6c6f74', -h - .3, h + .3, 12.3, 12.42, 0, .6);
    for (const x of [5.7, 9.3]) for (const s of [-1, 1]) { blenda(F, s * x, 3, 5.4, .65); F.pas(BIEL, s * x - .8, s * x + .8, 7.5, 9, 0, .07); }
    // wejście: drzwi otwarte, nad nimi wnęka w ramie
    for (const [x0, x1, h0, h1] of [[-1.55, -1.25, 0, 4.15], [1.25, 1.55, 0, 4.15], [-1.25, 1.25, 3.9, 4.15]]) F.pas(BIEL, x0, x1, h0, h1, 0, .1);
    F.wneka([[-1.25, 0], [1.25, 0], [1.25, 3.9], [-1.25, 3.9]], .35, 'drewno|#1c130e');
    for (const s of [-1, 1]) F.pas(DREWNO, s * 1.25 - (s > 0 ? .62 : 0), s * 1.25 + (s < 0 ? .62 : 0), 0, 3.9, -.3, -.2);
    F.pas('kamien|#9a948a', -2, 2, dol, .08, 0, .8);
    F.pas(BIEL, -1.5, 1.5, 4.9, 5.15, 0, .3); blenda(F, 0, 6.2, 7.5, .6, BIEL);
    for (const [a, b, c, d] of [[-1.25, 1.25, 8.9, 9.02], [-1.25, -1.13, 5.9, 9], [1.13, 1.25, 5.9, 9]]) F.pas(BIEL, a, b, c, d, 0, .14);
    // druga kondygnacja
    F.lico(TYNK, -h, h, HB, 19.4); F.pas(BIEL, -h - .1, h + .1, 13.3, 13.5, 0, .22);
    for (const x of [2.9, 4.1, 7.0, 11.15]) for (const s of [-1, 1]) { pilaster(F, s * x, 13.5, 17.7, BIEL, .75); F.pas(TYNK, s * x - .5, s * x + .5, 12.4, 13.3, 0, .24); }
    gzyms(F, 19.5);
    kolo(F, 0, 15.6, 1.05, true, BIEL); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); pret(F.S(-c, 15.6 - s, -.22), F.S(c, 15.6 + s, -.22), .025, RAMA, 4); }
    for (const s of [-1, 1]) { blenda(F, s * 5.55, 14, 16.1, .5); okno(F, s * 9.1, 14.1, 16, 1.1, TYNK); opaska(F, BIEL, s * 9.1, 16.9, 16.9, 1.2, .18, .22); }
    // szczyt: środkowa attyka ze spływami i trójkątem
    F.lico(TYNK, -3.9, 3.9, 19.5, 22.4);
    for (const s of [-1, 1]) {
      F.plyta(TYNK, [[s * 3.9, 19.5], [s * 5.4, 19.5], [s * 3.9, 20.9]], -.45, 0); F.plyta(BIEL, [[s * 5.4, 19.5], [s * 5.65, 19.6], [s * 3.9, 21.2], [s * 3.9, 20.9]], -.45, .12);
      pilaster(F, s * 3.45, 19.6, 22.2, TYNK, .6);
      F.plyta('metal|#55524e', [[s * 4.1, 22.35], [0, 24.35], [0, 24.5], [s * 4.25, 22.45]], -.5, .25);
    }
    F.plyta(TYNK, [[-3.9, 22.4], [3.9, 22.4], [0, 24.3]], -.45, 0); F.pas(BIEL, -4.05, 4.05, 22.25, 22.45, 0, .2);
    okno(F, 0, 20, 21.5, .95, BIEL);
    krzyz(F.S(0, 24.4, -.2), 1.1);
    F.pas(CEGLA, -2.2, 2.2, 19.5, 22, -1.6, -.45); // mur za szczytem, widoczny z boku
    for (const s of [-1, 1]) rynna(F, s * (h - .1), HB);
  }

  // ---------- niski łącznik od tyłu ----------
  {
    const a = -15, b = 0, t0 = 17.4, t1 = 23.4, Hl = 4.4, Rl = 6.4;
    for (const [p, q] of [[[a, t0], [b, t0]], [[b, t1], [a, t1]], [[a, t1], [a, t0]]]) { const F = sciana(p, q); F.pas('tynk|#cfc8b4', -F.L / 2, F.L / 2, dol, Hl, -.3, 0); }
    const B = sciana([a, t0], [b, t0]); B.pas(BIEL, -2.9, -1.9, 1.5, 3.1, 0, .06); B.pas(SZKLO, -2.75, -2.05, 1.65, 2.95, 0, .08);
    const tm = (t0 + t1) / 2;
    sciana([a, t1], [a, t0]).plyta('tynk|#cfc8b4', [[-3, Hl], [3, Hl], [0, Rl - .05]], -.3, 0);
    const pkt = [[P(a - .3, t0 - .4, Hl), P(b, t0 - .4, Hl), P(b, tm, Rl), P(a - .3, tm, Rl)], [P(b, t1 + .4, Hl), P(a - .3, t1 + .4, Hl), P(a - .3, tm, Rl), P(b, tm, Rl)]];
    for (const p of pkt) polac(...p);
    pret(P(a - .3, tm, Rl + .04), P(b, tm, Rl + .04), .1, RDZA);
  }

  return zbuduj('piotr', dachM ||= blacha([128, 133, 140], .55, 6), .14);
}
