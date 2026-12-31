// Ratusz i wieża ratuszowa w 2026 r. w bryle zamiast płaskich zdjęć i gładkiej cegły.
// Ratusz: położenia okien odczytane z wyprostowanych wycinków elewacji (miasto/tex/fasady0.jpg); głębokości na oko.
// Wieża: według zdjęć Mapillary (od południowego zachodu); pozostałe strony przez analogię.
import { nkat } from './bryly.js';
import { sciana } from './kolegiata-bryla.js';

const BIEL = [.86, .855, .83], GZYMS = [.98, .97, .94], ZOLC = [.72, .5, .17], RAMA = [.85, .85, .83], DREWNO = [.14, .05, .025], ZELAZO = [.025, .027, .03], CYNK = [.3, .32, .34], DACHOWKA = [.2, .06, .04], SZYBA = [1, 1, 1], KWIATY = [[.5, .03, .03], [.55, .1, .25], [.6, .5, .5]], LISCIE = [.05, .13, .03];

// ---------- ratusz: wymiary w pikselach wycinka 852 × 476 (x od lewego końca ściany, y od góry) ----------
const W = 852, V = 476;
const gora = x => x.map(([a, b]) => [a, b, 62, 122, 'luk']), pietro = (x, y0, y1) => x.map(([a, b]) => [a, b, y0, y1, 'naczolek']), parter = (x, y0, y1) => x.map(([a, b]) => [a, b, y0, y1]);
const FRONT = {
  okna: [...gora([[101, 137], [293, 330], [403, 440], [512, 550], [714, 752]]), ...pietro([[98, 141], [291, 335], [400, 446], [509, 553], [713, 760]], 198, 297),
    ...parter([[96, 146], [283, 331], [505, 563], [712, 760]], 335, 397)],
  drzwi: [402, 440, 336, 440], balkon: [282, 558], tablice: [[34, 76, 331, 392], [227, 269, 330, 392], [580, 608, 313, 384], [772, 846, 233, 296], [370, 424, 308, 330]],
  pilastry: [210, 633], kwiaty: true,
};
const TYL = {
  okna: [...gora([[91, 134], [304, 345], [412, 456], [521, 563], [708, 752]]), ...pietro([[89, 135], [301, 347], [409, 456], [519, 566], [707, 755]], 204, 296), ...parter([[85, 135], [299, 350], [408, 459], [517, 568], [703, 755]], 340, 403)],
  pilastry: [215, 633], tablice: [], kwiaty: true,
};
const BOK = { ...TYL, kwiaty: false }; // boków nie ma na zdjęciach: rytm okien jak z tyłu, bez drzwi i szyldów
/** r: obrys, z: poziom podstawy, ft: wpis z fasady.json, atlas: rozmiar arkusza ze zdjęciami. */
export function ratuszDzis(g, r, z, ft, atlas) {
  r.forEach((a, i) => elewacja(g, a, r[(i + 1) % r.length], z, i === 2 ? FRONT : i === 3 ? TYL : BOK, i === 2 && ft.s.find(q => q[0] === 2), atlas));
}

function elewacja(g, a, b, z, U, q, atlas) {
  const S = sciana(g, a, b), L = S.L, X = px => px / W * L, Y = py => z + (1 - py / V) * 11.9;
  const bryla = (m, t0, t1, h0, h1, e, k) => S.pas(m, t0, t1, h0, h1, e, k);
  const plat = (m, p, e, k) => S.pole(m, p, e, k);
  const otwory = [...U.okna, ...(U.drzwi ? [U.drzwi] : [])].map(([x0, x1, y0, y1]) => [X(x0), X(x1), Y(y1), Y(y0)]);
  // mur z otworami; parter żółty, wyżej biel
  const tx = [...new Set([0, L, ...otwory.flatMap(o => [o[0], o[1]])])].sort((p, s) => p - s), hy = [...new Set([z, z + 11.9, Y(307), ...otwory.flatMap(o => [o[2], o[3]])])].sort((p, s) => p - s);
  for (let i = 0; i < tx.length - 1; i++) for (let j = 0; j < hy.length - 1; j++) {
    const t = (tx[i] + tx[i + 1]) / 2, h = (hy[j] + hy[j + 1]) / 2;
    if (!otwory.some(o => t > o[0] && t < o[1] && h > o[2] && h < o[3])) plat('wz_tynk', [[tx[i], hy[j]], [tx[i + 1], hy[j]], [tx[i + 1], hy[j + 1]], [tx[i], hy[j + 1]]], 0, h < Y(307) ? ZOLC : BIEL);
  }
  U.okna.forEach(([x0, x1, y0, y1, rodzaj]) => {
    const t0 = X(x0), t1 = X(x1), h0 = Y(y1), h1 = Y(y0), c = (t0 + t1) / 2, w = -.18;
    // ościeża, szyba w głębi, rama i szprosy
    for (const t of [t0, t1]) S.plyta('wz_tynk', [[t, h0], [t, h0], [t, h1], [t, h1]].map((p, k) => [p[0] + (k === 1 || k === 2 ? (t === t0 ? .06 : -.06) : 0), p[1]]), 0, GZYMS);
    plat('wz_szklo', [[t0, h0], [t1, h0], [t1, h1], [t0, h1]], w, SZYBA);
    for (const x of [t0 + .03, c, t1 - .03]) bryla('wz_stolarka', x - .035, x + .035, h0, h1, w + .04, RAMA);
    for (const h of [h0 + .03, h0 + (h1 - h0) * .36, h0 + (h1 - h0) * .68, h1 - .03]) bryla('wz_stolarka', t0, t1, h - .025, h + .025, w + .035, RAMA);
    bryla('wz_tynk', t0 - .13, t0, h0, h1, .06, GZYMS); bryla('wz_tynk', t1, t1 + .13, h0, h1, .06, GZYMS);
    if (rodzaj === 'luk') { // nadproże łukowe
      const R = (t1 - t0) / 2, hs = h1 - .18, p = (k, d) => [c + Math.cos(k / 8 * Math.PI) * (R + d), hs + Math.sin(k / 8 * Math.PI) * (.18 + d)];
      for (let k = 0; k < 8; k++) { S.plyta('wz_tynk', [p(k, 0), p(k, .14), p(k + 1, .14), p(k + 1, 0)], .07, GZYMS); plat('wz_tynk', [p(k, 0), [p(k, 0)[0], h1], [p(k + 1, 0)[0], h1], p(k + 1, 0)], .03, BIEL); }
    } else bryla('wz_tynk', t0 - .13, t1 + .13, h1, h1 + .14, .08, GZYMS);
    bryla('wz_tynk', t0 - .18, t1 + .18, h0 - .11, h0, .13, GZYMS);
    if (rodzaj === 'naczolek') { // trójkątny naczółek z okapnikiem
      const hb = Y(171), ha = Y(137), pol = (t1 - t0) / 2 + .32;
      bryla('wz_tynk', c - pol, c + pol, hb - .1, hb, .2, GZYMS); S.plyta('wz_tynk', [[c - pol + .08, hb], [c + pol - .08, hb], [c, ha - .1]], .07, [.66, .65, .62]);
      for (const s of [-1, 1]) S.plyta('wz_stolarka', [[c + s * (pol + .04), hb], [c + s * pol, hb + .12], [c, ha + .06], [c, ha - .08]], .22, DACHOWKA);
    }
    if (U.kwiaty && rodzaj === 'naczolek') { // krata i skrzynka z kwiatami
      for (let x = t0; x <= t1 + .01; x += (t1 - t0) / 6) bryla('wz_metal', x - .012, x + .012, h0, h0 + .75, .14, ZELAZO);
      bryla('wz_metal', t0 - .04, t1 + .04, h0 + .73, h0 + .79, .17, ZELAZO); bryla('wz_stolarka', t0, t1, h0 + .72, h0 + .9, .3, DREWNO);
      for (let k = 0; k < 7; k++) { const x = t0 + (k + .5) * (t1 - t0) / 7, h = h0 + .9 + (k % 3) * .04; plat('wz_tynk', [[x - .09, h - .06], [x + .09, h - .06], [x + .05, h + .12], [x - .05, h + .12]], .32, k % 2 ? LISCIE : KWIATY[k % 3 ? 0 : 1]); }
    }
  });
  // pilastry, gzymsy, cokół, boniowanie parteru
  for (const x of U.pilastry) bryla('wz_tynk', X(x) - .07, X(x) + .07, Y(298), Y(20), .09, BIEL);
  const drz = U.drzwi ? [X(U.drzwi[0]) - .45, X(U.drzwi[1]) + .45] : null;
  for (let h = z + .95; h < Y(312); h += .4) {
    let pola = [[0, L]];
    for (const o of otwory) if (h + .03 > o[2] - .12 && h < o[3] + .16) pola = pola.flatMap(([p, s]) => [[p, Math.min(s, o[0] - .15)], [Math.max(p, o[1] + .15), s]]).filter(([p, s]) => s - p > .05);
    for (const [p, s] of pola) bryla('wz_tynk', p, s, h, h + .035, .025, [.6, .41, .13]);
  }
  for (const [p, s] of drz ? [[0, drz[0] + .2], [drz[1] - .2, L]] : [[0, L]]) bryla('wz_kamien', p, s, z, z + .65, .09, [.32, .32, .33]);
  [[316, 309, .08], [309, 303, .16], [303, 298, .24]].forEach(([y0, y1, e]) => bryla('wz_tynk', -e, L + e, Y(y0), Y(y1), e, GZYMS)); bryla('wz_metal', -.27, L + .27, Y(298), Y(298) + .03, .28, CYNK);
  [[30, 20, .12], [20, 11, .28], [11, 0, .45]].forEach(([y0, y1, e]) => bryla('wz_tynk', -e, L + e, Y(y0), Y(y1), e, GZYMS)); bryla('wz_metal', -.48, L + .48, z + 11.9, z + 11.95, .48, CYNK);
  for (const x of U.drzwi ? [212, 635] : [635]) bryla('wz_metal', X(x), X(x) + .1, z + .2, Y(20), .19, [.08, .07, .065]); // rury spustowe
  if (U.drzwi) { // wejście we wnęce z łukiem i białym portalem
    const [t0, t1, h0, h1] = [X(U.drzwi[0]), X(U.drzwi[1]), Y(U.drzwi[3]), Y(U.drzwi[2])], c = (t0 + t1) / 2, R = (t1 - t0) / 2, hs = h1 - R;
    const luk = Array.from({ length: 9 }, (_, k) => [c + Math.cos(k / 8 * Math.PI) * R, hs + Math.sin(k / 8 * Math.PI) * R]);
    plat('wz_stolarka', [[t0, z], [t1, z], ...luk], -.14, DREWNO); plat('wz_tynk', [[t0, z], [t1, z], [t1, h0], [t0, h0]], -.13, [.3, .3, .3]);
    for (let k = 0; k < 8; k++) plat('wz_tynk', [luk[k], [luk[k][0], h1], [luk[k + 1][0], h1], luk[k + 1]], 0, ZOLC);
    for (let k = 0; k < 8; k++) S.plyta('wz_tynk', [luk[k], luk[k + 1]].flatMap((p, j) => { const o = [c + (p[0] - c) * 1.3, hs + (p[1] - hs) * 1.3]; return j ? [o, p] : [p, o]; }), .06, GZYMS);
    for (const s of [-1, 1]) { bryla('wz_tynk', c + s * R - (s < 0 ? .16 : 0), c + s * R + (s > 0 ? .16 : 0), z, hs, .06, GZYMS); bryla('wz_tynk', c + s * (R + .75) - .22, c + s * (R + .75) + .22, z, Y(312), .14, ZOLC); }
    bryla('wz_metal', c - .012, c + .012, z, hs + R * .9, -.11, ZELAZO);
  }
  if (U.balkon) { // balkon nad wejściem
    const t0 = X(U.balkon[0]), t1 = X(U.balkon[1]), h = Y(295);
    bryla('wz_tynk', t0, t1, h - .16, h, .85, GZYMS); for (const x of [t0 + .4, (t0 + t1) / 2 - 1.3, (t0 + t1) / 2 + 1.3, t1 - .55]) bryla('wz_tynk', x, x + .15, h - .45, h - .16, .45, GZYMS);
    for (let x = t0 + .04; x < t1; x += .16) bryla('wz_metal', x, x + .025, h, h + 1.05, .82, ZELAZO);
    for (const hh of [h + .08, h + 1.02]) bryla('wz_metal', t0, t1, hh, hh + .06, .84, ZELAZO);
    for (const x of [t0, t1 - .05]) for (let e = .1; e < .8; e += .17) bryla('wz_metal', x, x + .03, h, h + 1.05, e, ZELAZO);
  }
  if (q) for (const [x0, x1, y0, y1] of U.tablice) { // tablice i szyldy: wycinki zdjęcia na płytkach
    const [aw, av] = atlas, u = x => (q[2] + x) / aw, v = y => 1 - (q[3] + y) / av, t0 = X(x0), t1 = X(x1), h0 = Y(y1), h1 = Y(y0), e = x0 === 370 ? .1 : .08;
    bryla('wz_metal', t0, t1, h0, h1, e - .012, CYNK);
    g.poly('fot' + q[1], [S.P(t0, h0, e), S.P(t1, h0, e), S.P(t1, h1, e), S.P(t0, h1, e)], [[u(x0), v(y1)], [u(x1), v(y1)], [u(x1), v(y0)], [u(x0), v(y0)]], null, [1, 1, 1]);
  }
}

// ---------- wieża ----------
const CEGLA = [.6, .47, .46], CEGLA2 = [.42, .33, .33], WNEKA = [.72, .68, .58], CIEMNE = [.04, .04, .045], MIEDZ = [.2, .34, .28];

/** q: czworobok u podstawy, k: ośmiobok, z: poziom gruntu. */
export function wiezaDzis(g, q, k, z) {
  const boki = (r, f) => { const ccw = r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? [...r].reverse() : r; ccw.forEach((a, i) => f(sciana(g, a, ccw[(i + 1) % ccw.length]), i)); };
  const luk = (S, t, h0, h1, w, m, kol, e) => { const R = w / 2, hs = h1 - R, p = [[t - R, h0], [t + R, h0]]; for (let i = 0; i <= 8; i++) p.push([t + Math.cos(i / 8 * Math.PI) * R, hs + Math.sin(i / 8 * Math.PI) * R]); S.pole(m, p, e, kol); };
  const wneka = (S, t, h0, h1, w) => { luk(S, t, h0 - .1, h1 + .12, w + .22, 'cegla', CEGLA2, .02); luk(S, t, h0, h1, w, 'wz_tynk', WNEKA, .035); };
  const okienko = (S, t, h0, h1, w) => { luk(S, t, h0 - .08, h1 + .1, w + .18, 'cegla', CEGLA2, .04); luk(S, t, h0, h1, w, 'wz_szklo', CIEMNE, .055); };
  const zabki = (S, h) => { S.pas('cegla', -.05, S.L + .05, h, h + .14, .1, CEGLA); for (let t = .08; t < S.L - .1; t += .26) S.pas('cegla', t, t + .13, h - .12, h, .08, CEGLA2); };
  g.mur('cegla', q, z, z + 14, { kol: CEGLA }); g.profil('cegla', q, [[1, z + 13.9], [1.02, z + 14.1], [.86, z + 15.4]], CEGLA);
  const azymut = S => { const a = S.P(0, 0, 0), b = S.P(0, 0, 1); return Math.atan2(b[0] - a[0], a[2] - b[2]); }; // od północy w prawo
  boki(q, S => {
    const m = S.L / 2, front = Math.abs(azymut(S) + 2.1) < .8; // wejście od południowego zachodu
    S.pas('wz_tynk', -.04, S.L + .04, z + 7.2, z + 7.75, .05, WNEKA); S.pas('cegla', -.06, S.L + .06, z, z + .7, .1, CEGLA2);
    okienko(S, m - .5, z + 9.3, z + 10.4, .62);
    if (front) {
      luk(S, m, z, z + 3.1, 2.3, 'wz_tynk', GZYMS, .08); luk(S, m, z, z + 2.65, 1.5, 'wz_stolarka', DREWNO, .1);
      okienko(S, m, z + 4.5, z + 6.2, 1.1);
    } else okienko(S, m + .5, z + 3.6, z + 4.7, .6);
  });
  g.mur('cegla', k, z + 14, z + 26.4, { kol: CEGLA });
  boki(k, S => {
    const m = S.L / 2, glowna = Math.abs(Math.cos(2 * (azymut(S) + 2.1))) > .7; // co druga ściana ośmioboku
    for (const h of [19.55, 22.3, 24.75]) zabki(S, z + h);
    if (glowna) { for (const s of [-.75, 0, .75]) wneka(S, m + s, z + 15.4, z + 18.4, .55); for (const s of [-.45, .45]) wneka(S, m + s, z + 18.75, z + 19.3, .4); okienko(S, m, z + 16.4, z + 17.3, .32); }
    else { wneka(S, m, z + 18.2, z + 19.25, .5); okienko(S, m, z + 15.6, z + 16.3, .3); }
    okienko(S, m, z + 20.6, z + 21.45, .46); okienko(S, m, z + 23.3, z + 24.1, .42);
    for (let c = 0; c < 4; c++) { const t = S.L * (c + .5) / 4; S.pas('wz_tynk', t - .22, t + .22, z + 25.1, z + 26.05, .03, WNEKA); }
    S.pas('cegla', -.08, S.L + .08, z + 26.15, z + 26.4, .14, CEGLA);
  });
  // hełm z zielonej blachy, ciemny okap, maszt z kulą
  g.profil('blacha', k, [[1.02, z + 26.35], [1.16, z + 26.42], [1.16, z + 26.62]], CIEMNE);
  g.profil('wz_miedz', k, [[1.16, z + 26.62], [.92, z + 27.3], [0, z + 32.6]], MIEDZ);
  g.profil('blacha', nkat(-.8, 69.2, .07, 5), [[1, z + 32.2], [1, z + 33.9], [0, z + 34.3]], CIEMNE); g.profil('blacha', nkat(-.8, 69.2, .24, 8), [[0, z + 32.8], [1, z + 33.05], [0, z + 33.3]], CIEMNE);
}
