// Kościół św. Krzyża na cmentarzu parafialnym, jak dziś (2026): kremowy tynk, czerwona dachówka, rzut krzyża
// z wielobocznymi końcami (obrys z OpenStreetMap), front na zachód ze szczytem i spływami, skarpy z daszkami.
// Ze zdjęć (Dysk „Kościoły”: krzyz-…). Wysokości oszacowane; strona północna przez analogię. Nagrobki umowne.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { warsztat } from './kosciol.js';
import { dachowka } from './kaplica.js';
import { cegla } from './archiwum.js';

const O = [-352, 1390], HM = 9, HK = 14; // okap, kalenica
const naMape = ([s, t]) => [O[0] + s, O[1] + t];
// narożniki ścian (przeciwnie do zegara), metry od O: x na wschód, y na północ
const W1 = [-10.6, 2.68], W2 = [-10.36, -3.23], W3 = [-7.36, -6.5], CSW = [-1.82, -6.36];
const S1 = [-1.6, -10.3], S2 = [.77, -13.18], S3 = [4.68, -13.36], S4 = [7.27, -10.14], CSE = [7.25, -6.35];
const E1 = [13.3, -6.36], E2 = [16.3, -3.27], E3 = [17.2, .68], E4 = [15.2, 4.4], CNE = [6.9, 4.73];
const N1 = [7, 9.18], N2 = [4.95, 11.73], N3 = [1.45, 11.95], N4 = [-.9, 10], CNW = [-1.14, 4.82];
const MURY = [CNW, W1, W2, W3, CSW, S1, S2, S3, S4, CSE, E1, E2, E3, E4, CNE, N1, N2, N3, N4];
const ZAKRYSTIA = [S4, [10.27, -10], [10.22, -6.3]];
// skarpy: czwórki punktów z obrysu mapy i ich wysokość
const SKARPY = [
  [[-10.3, 3.1], [-10.9, 3.6], [-11.6, 2.8], [-10.9, 2.2], 7.6],
  [[-10.6, -2.6], [-11.6, -3.1], [-11.0, -4.2], [-10.1, -3.8], 7.8],
  [[-7.7, -6.2], [-8.1, -7.0], [-7.1, -7.6], [-6.7, -6.8], 7.8],
  [[-1.5, -9.9], [-2.4, -10.2], [-2.0, -11.1], [-1.2, -10.7], 6.2],
  [[0.5, -12.8], [0.1, -13.3], [1.0, -13.9], [1.4, -13.3], 6.2],
  [[4.3, -13.4], [4.7, -14.0], [5.5, -13.6], [5.1, -12.9], 6.2],
  [[12.6, -6.2], [12.9, -7.0], [13.9, -6.5], [13.6, -5.8], 5.6],
  [[16.0, -3.5], [16.7, -3.9], [17.2, -3.0], [16.5, -2.5], 5.6],
  [[17.2, 0.1], [18.1, 0.3], [17.9, 1.3], [17.1, 1.1], 5.6],
  [[15.4, 4.1], [16.0, 4.7], [15.2, 5.4], [14.6, 4.7], 5.6],
  [[7.0, 9.0], [7.8, 9.5], [7.3, 10.3], [6.6, 10.0], 5.6],
  [[5.2, 11.4], [5.7, 12.1], [4.7, 12.7], [4.3, 12.0], 5.6],
  [[1.6, 11.9], [1.3, 12.6], [0.3, 12.2], [0.7, 11.5], 5.6],
  [[-0.4, 10.1], [-1.0, 10.6], [-1.5, 9.9], [-1.0, 9.5], 5.6],
];
const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// dzwonnica: kwadrat z mapy ok. 25 m na południowy zachód od wejścia
const DZW = [[-19.9, -32], [-13.9, -32], [-14.1, -25.8], [-20, -25.9]];
export const OBRYSY = [MURY, [S4, ...ZAKRYSTIA.slice(1), CSE], ...SKARPY.map(s => s.slice(0, 4)), DZW].map(o => o.map(naMape));

/** Dzwonnica: kwadratowa, z pilastrami w narożach, oknami z żaluzjami i hełmem z latarnią (zdjęcia 2018 i 2026). */
export function dzwonnicaKrzyza(H) {
  const z = Math.min(...DZW.map(p => H(...naMape(p))));
  const TYNK = 'tynk|#dfd2b6', BIEL = 'tynk|#f4f0e4', CIEMNY = 'metal|#3b3c40', DREWNO = 'drewno|#3a2018';
  const { P, dodaj, geo, pret, sciana, zLukiem, opaska, rynna, krzyz, zbuduj } = warsztat(O, [1, 0], [0, 1], z, { TYNK, COKOL: TYNK, RYNNA: 'metal|#5c6358' });
  const HG = 9;
  for (let i = 0; i < 4; i++) {
    const f = sciana(DZW[i], DZW[(i + 1) % 4]), h = f.L / 2;
    f.lico(TYNK, -h, h, -.5, HG); f.pas(TYNK, -h - .08, h + .08, -.5, .9, 0, .1);
    for (const s of [-1, 1]) { f.pas(TYNK, s * h - (s > 0 ? .75 : 0), s * h + (s < 0 ? .75 : 0), .9, HG - .5, 0, .14); f.pas(BIEL, s * (h - .38) - .48, s * (h - .38) + .48, .9, 1.25, 0, .2); f.pas(BIEL, s * (h - .38) - .48, s * (h - .38) + .48, HG - 1.4, HG - 1.05, 0, .22); }
    for (const y of [4.3, 4.55]) f.pas(BIEL, -h - .05, h + .05, y, y + .09, 0, .17);
    f.pas(BIEL, -h - .16, h + .16, HG - .95, HG - .8, 0, .2); f.pas(BIEL, -h - .2, h + .2, HG - .35, HG - .15, 0, .3); f.pas(BIEL, -h - .3, h + .3, HG - .15, HG, 0, .42);
    const g = f.wneka(zLukiem(0, 5.9, 6.9, .85), .25) ? .25 : 0;
    f.plyta(DREWNO, zLukiem(0, 5.9, 6.9, .85), -g, .02 - g);
    for (let y = 6; y < 7.55; y += .17) { const w = y < 6.9 ? .82 : Math.sqrt(Math.max(0, .82 ** 2 - (y - 6.9) ** 2)); f.pas(DREWNO, -w, w, y, y + .08, .02 - g, .09 - g); }
    opaska(f, BIEL, 0, 5.9, 6.9, .85, .16, .08); f.pas(BIEL, -1.25, 1.25, 5.55, 5.88, 0, .2);
    if (i === 0) { f.pas(BIEL, -.95, .95, 2.75, 2.88, 0, .04); f.pas(TYNK, -.95, -.6, 0, 2.75, 0, .06); f.pas(TYNK, .6, .95, 0, 2.75, 0, .06); f.pas(TYNK, -.65, .65, 3.25, 3.95, 0, .05); }
    if (i === 3) rynna(f, -h + .2, HG);
  }
  // dach namiotowy, ośmioboczna latarnia i hełm z blachy
  const [x, y] = [-16.98, -28.9], okap = [[-20.5, -32.5], [-13.4, -32.5], [-13.6, -25.3], [-20.5, -25.4]];
  for (let i = 0; i < 4; i++) dodaj(CIEMNY, [P(...okap[i], HG + .02), P(...okap[(i + 1) % 4], HG + .02), P(x, y, HG + 1.5)]);
  const srodek = P(x, y, 0);
  const bryla = (pkt) => geo(CIEMNY, new T.LatheGeometry(pkt.map(([r, h]) => new T.Vector2(r, h)), 8).toNonIndexed().translate(srodek.x, srodek.y, srodek.z));
  bryla([[1.05, HG + .7], [1.05, HG + 2.6], [1.28, HG + 2.65], [1.28, HG + 2.82], [.85, HG + 3], [1.1, HG + 3.4], [.95, HG + 3.85], [.45, HG + 4.2], [.35, HG + 4.4], [.48, HG + 4.45], [.42, HG + 4.95], [.55, HG + 5.05], [.5, HG + 5.25], [.2, HG + 5.45], [.28, HG + 5.7], [.08, HG + 5.95], [0, HG + 6]]);
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, q = r => P(x + Math.sin(a) * r, y - Math.cos(a) * r, HG + 1.95); pret(q(.9), q(1.02), .3, 'metal|#191a1d', 10); }
  krzyz(P(x, y, HG + 5.9), .9);
  const gr = zbuduj('dzwonnicaKrzyza', dachowka(), .14); gr.children.pop(); // bez połaci z dachówki
  return gr;
}

export function krzyzKosciol(H) {
  const z = Math.min(...MURY.map(p => H(...naMape(p))));
  const TYNK = 'tynk|#eadbb4', BIEL = 'tynk|#f4f0e4', COKOL = 'tynk|#dcc394', CEGLA = 'cegla|#a8533a', DACHOWKA = 'tynk|#a84a32', DREWNO = 'drewno|#3a2018', ZELAZO = 'metal|#2a2725';
  const { XY, P, dol, dodaj, polac, pret, sciana, zLukiem, opaska, okno, mur, rynna, krzyz, zbuduj } = warsztat(O, [1, 0], [0, 1], z, { TYNK, COKOL, SZKLO: 'szklo|#2a2c34', RAMA: 'metal|#4a2c22', ZELAZO });
  const F = (a, b) => sciana(a, b);
  const pasy = f => { const h = f.L / 2; for (const y of [4.55, 4.85]) f.pas(BIEL, -h - .03, h + .03, y, y + .11, 0, .05); };
  const lata = (f, x, h, w, wys) => { f.pas(CEGLA, x - w / 2, x + w / 2, h, h + wys, 0, .02); f.pas(CEGLA, x - w / 2, x - w / 6, h + wys, h + wys + .2, 0, .02); };

  for (let i = 0; i < MURY.length; i++) {
    const a = MURY[i], b = MURY[(i + 1) % MURY.length];
    if (a === W1 || a === S4) continue; // front i zakrystia osobno
    const f = F(a, b); mur(f, HM); pasy(f);
    // okna według zdjęć: skośne ściany frontu i końce ramion
    if (a === W2 || a === CNW) okno(f, 0, 5.1, 6.4, 1.25);
    if (a === S1 || a === N2 || a === E1 || a === E3) { okno(f, 0, 4.5, 6.9, 1.15); opaska(f, BIEL, 0, 4.35, 6.9, .82, .14, .09); }
    if (f.L > 3 && (i % 3 !== 2)) lata(f, h01(i, 3) * f.L * .4 - f.L * .2, .75 + h01(i, 5) * .6, Math.min(2, f.L * .5), .35 + h01(i, 7) * .3);
    if ((a === CSW || a === CNW || a === CSE || a === CNE) && f.L > 3) rynna(f, -f.L / 2 + .25, HM);
  }
  { // zakrystia w południowo-wschodnim narożu, z dachem pulpitowym
    for (let i = 0; i < 2; i++) { const f = F(ZAKRYSTIA[i], ZAKRYSTIA[i + 1]); mur(f, 4.2, [], { bezGzymsu: true }); f.pas(BIEL, -f.L / 2 - .1, f.L / 2 + .1, 3.95, 4.2, 0, .18); }
    polac(P(7.1, -10.45, 4.15), P(10.6, -10.3, 4.15), P(10.5, -6.3, 5.5), P(7.1, -6.35, 5.5));
    dodaj(TYNK, [P(10.25, -10, 4.2), P(10.22, -6.3, 5.45), P(10.22, -6.3, 4.2)]);
  }
  // ---------- skarpy ----------
  for (const [a, b, c, d, hg] of SKARPY) {
    const q = [a, b, c, d], m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4];
    // dwa pierwsze i ostatni punkt: u nasady; daszek opada od muru
    const g = [hg + .35, hg - .05, hg - .05, hg + .35];
    for (let i = 0; i < 4; i++) {
      const p = q[i], r = q[(i + 1) % 4], j = (i + 1) % 4;
      dodaj(TYNK, [P(...p, dol), P(...r, dol), P(...r, g[j]), P(...p, g[i])]);
      dodaj(COKOL, [P(...p.map((v, k) => v + (v - m[k]) * .06), dol), P(...r.map((v, k) => v + (v - m[k]) * .06), dol), P(...r.map((v, k) => v + (v - m[k]) * .06), .7), P(...p.map((v, k) => v + (v - m[k]) * .06), .7)]);
    }
    dodaj(DACHOWKA, q.map((p, i) => P(...p.map((v, k) => v + (v - m[k]) * .15), g[i] + .1)));
  }

  // ---------- dachy: krzyż z wielobocznymi końcami ----------
  {
    const X = [2.9, -.8, HK], M = [2.9, -.8];
    const okap = p => { const d = [p[0] - M[0], p[1] - M[1]], l = Math.hypot(...d); return P(p[0] + d[0] / l * .45, p[1] + d[1] / l * .45, HM - .05); };
    const x = P(...X), Rw = P(-9.9, -.3, HK), Re = P(12.4, -.8, HK), Rs = P(2.9, -9.4, HK - .6), Rn = P(3, 8, HK - .6);
    const [w1, w2, w3, csw, s1, s2, s3, s4, cse, e1, e2, e3, e4, cne, n1, n2, n3, n4, cnw] = [W1, W2, W3, CSW, S1, S2, S3, S4, CSE, E1, E2, E3, E4, CNE, N1, N2, N3, N4, CNW].map(okap);
    for (const pkt of [
      [cnw, w1, P(-9.95, 2.7, HM + .5), Rw, x], [w3, csw, x, Rw, P(-9.9, -3.2, HM + .5)], // od frontu dach chowa się za szczytem
      [e4, cne, x, Re], [cse, e1, Re, x], [e1, e2, Re], [e2, e3, Re], [e3, e4, Re],
      [csw, s1, Rs, x], [s1, s2, Rs], [s2, s3, Rs], [s3, s4, Rs], [s4, cse, x, Rs],
      [cne, n1, Rn, x], [n1, n2, Rn], [n2, n3, Rn], [n3, n4, Rn], [n4, cnw, x, Rn],
    ]) polac(...pkt);
    for (const r of [Rw, Re, Rs, Rn]) pret(x, r, .12, DACHOWKA);
    for (const [r, lista] of [[Re, [e1, e2, e3, e4]], [Rs, [s1, s2, s3, s4]], [Rn, [n1, n2, n3, n4]]]) for (const p of lista) pret(p, r, .08, DACHOWKA);
  }

  // ---------- front: portal, data, półokrągłe okno i szczyt ze spływami ----------
  {
    const f = F(W1, W2), h = f.L / 2;
    mur(f, HM); pasy(f);
    const drzwi = [[-.9, 0], [.9, 0], [.9, 3.25], [-.9, 3.25]];
    f.wneka(drzwi, .35, DREWNO);
    for (const x of [-.45, .45]) for (const [a, b] of [[.25, 1.2], [1.4, 3]]) f.pas(DREWNO, x - .3, x + .3, a, b, -.35, -.3);
    f.pas(BIEL, -1.18, -.9, 0, 3.55, 0, .12); f.pas(BIEL, .9, 1.18, 0, 3.55, 0, .12); f.pas(BIEL, -1.18, 1.18, 3.25, 3.85, 0, .1); f.pas(BIEL, -1.45, 1.45, 3.85, 4, 0, .35);
    f.plyta(BIEL, [[-1.45, 4], [1.45, 4], [0, 4.75]], 0, .18);
    for (let i = -3; i <= 3; i++) f.pas(COKOL, i * .24 - .07, i * .24 + .07, 3.48, 3.62, .1, .13);
    // okno półokrągłe nad portalem
    const pol = (r) => Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * Math.PI) * r, 6.05 + Math.sin(i / 12 * Math.PI) * r]);
    const g = f.wneka(pol(.92), .25) ? .25 : 0;
    f.plyta('szklo|#2a2c34', pol(.92), -g, .03 - g);
    for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; pret(f.S(0, 6.06, .05 - g), f.S(Math.cos(a) * .9, 6.06 + Math.sin(a) * .9, .05 - g), .018, DREWNO); }
    f.pas(BIEL, -1.15, 1.15, 5.88, 6.05, 0, .1); f.pas(ZELAZO, -1.15, -.75, 2.1, 2.55, .13, .15);
    opaska(f, BIEL, 0, 6.05, 6.05, 1.5, .16, .06);
    // szczyt: trzon z niszą, pilastry, spływy ze ślimacznicami i naczółek z trzema krzyżami
    f.lico(TYNK, -2.6, 2.6, HM, 13.2);
    f.pas(TYNK, -2.6, 2.6, HM, 9.5, 0, .14);
    for (const x of [-2.35, -1, 1, 2.35]) f.pas(TYNK, x - .22, x + .22, 9.5, 12.75, 0, .12);
    f.pas(BIEL, -2.8, 2.8, 12.75, 13.2, -.5, .26);
    f.wneka(zLukiem(0, 10.1, 11.7, .55), .35);
    opaska(f, BIEL, 0, 10.1, 11.7, .55, .12, .07); f.pas(BIEL, -.8, .8, 9.88, 10.1, 0, .2);
    // figura w niszy
    f.plyta(BIEL, [[-.3, 10.1], [.3, 10.1], [.17, 11.35], [-.17, 11.35]], -.3, -.08); f.plyta(BIEL, [[-.14, 11.35], [.14, 11.35], [.11, 11.65], [-.11, 11.65]], -.28, -.1); f.pas(BIEL, -.42, .42, 10.9, 11.05, -.2, -.08);
    for (const s of [-1, 1]) {
      const k = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [s * (2.6 + 2 * q), 9.75 + 3 * (1 - q) ** 2.2]; });
      for (let i = 0; i < 8; i++) {
        f.plyta(TYNK, [[k[i][0], HM], [k[i + 1][0], HM], k[i + 1], k[i]], -.45, -.02);
        f.plyta(ZELAZO, [k[i], k[i + 1], [k[i + 1][0], k[i + 1][1] + .1], [k[i][0], k[i][1] + .1]], -.5, .08);
      }
      for (let i = 0; i < 28; i++) { const q = j => { const a = j * .5, r = .44 - j * .0135; return f.S(s * (4.15 + Math.cos(a) * r), 9.65 + Math.sin(a) * r, .07); }; pret(q(i), q(i + 1), .05, BIEL, 5); }
    }
    f.plyta(TYNK, [[-2.6, 13.2], [2.6, 13.2], [0, 14.85]], -.45, 0);
    for (const s of [-1, 1]) f.plyta(BIEL, [[s * 2.85, 13.2], [0, 15], [0, 14.72], [s * 2.35, 13.2]], -.5, .22);
    for (const [x, y] of [[-2.2, 13.9], [0, 15.05], [2.2, 13.9]]) { f.pas(TYNK, x - .28, x + .28, y - .75, y, -.45, .05); f.pas(ZELAZO, x - .34, x + .34, y, y + .1, -.5, .1); krzyz(f.S(x, y + .1, -.2), .95); }
    polac(f.S(-h - .3, HM - .02, .55), f.S(h + .3, HM - .02, .55), f.S(h + .3, HM + .3, .1), f.S(-h - .3, HM + .3, .1));
    lata(f, -2.2, .75, .9, .35);
  }

  const gr = zbuduj('krzyz', dachowka(), .14, { cegla: cegla() });
  { // data 1531 nad oknem
    const m = new T.MeshStandardMaterial({ transparent: true, alphaTest: .4, roughness: .8, map: plotno(256, 96, c => { c.fillStyle = '#26211d'; c.font = 'bold 72px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1531', 128, 52); }) });
    const f = F(W1, W2), a = f.S(-.6, 7.75, .03), b = f.S(.6, 7.75, .03), q = new T.Mesh(new T.PlaneGeometry(a.distanceTo(b), .45), m);
    q.position.copy(f.S(0, 7.95, .03)); q.lookAt(f.S(0, 7.95, 2)); gr.add(q);
  }
  return gr;
}

/** Nagrobki na cmentarzach: rzędy płyt z tablicami i krzyżami, umowne (nie są to prawdziwe groby). */
export function cmentarz(H, dane) {
  const gr = new T.Group(); gr.name = 'cmentarz';
  const wW = (p, x, y) => { let w = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[i] / 10, ay = p[i + 1] / 10, bx = p[j] / 10, by = p[j + 1] / 10; if (ay > y !== by > y && x < ax + (bx - ax) * (y - ay) / (by - ay)) w = !w; } return w; };
  const odc = (p, x, y) => { let m = 99; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, ay = p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dy = p[i + 3] / 10 - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; };
  const drogi = dane.roads.filter(r => r.p.some((v, i) => i % 2 && v > 8000)), domy = dane.buildings.filter(b => b.yy > 950);
  const kafle = new Map();
  for (const c of dane.cmentarz || []) {
    const xs = c.filter((_, i) => !(i % 2)), ys = c.filter((_, i) => i % 2);
    for (let y = Math.min(...ys) / 10 + 2, rz = 0; y < Math.max(...ys) / 10 - 1; y += 2.1, rz++) for (let x = Math.min(...xs) / 10 + 1.5; x < Math.max(...xs) / 10 - 1.5; x += 3.1) {
      const los = h01(rz, x | 0);
      if (los < .12 || !wW(c, x, y) || !wW(c, x + 1.2, y) || !wW(c, x - 1.2, y) || Math.hypot((x - 2.9 - O[0]) / 22, (y + .8 - O[1]) / 19) < 1) continue;
      if (drogi.some(r => odc(r.p, x, y) < r.w / 2 + 1.3) || domy.some(b => Math.hypot(b.x - x, b.yy - y) < 8 && (wW(b.p, x, y) || odc([...b.p, b.p[0], b.p[1]], x, y) < 1.5))) continue;
      const k = `${x / 80 | 0},${y / 80 | 0}`; kafle.has(k) || kafle.set(k, []); kafle.get(k).push([x, y, los]);
    }
  }
  const plyta = new T.BoxGeometry(2.1, .34, 1).translate(0, .12, 0), tablica = new T.BoxGeometry(.16, .8, .95).translate(-.98, .55, 0);
  const pion = new T.BoxGeometry(.09, .75, .09).translate(-.98, 1.3, 0), ramie = new T.BoxGeometry(.09, .09, .42).translate(-.98, 1.43, 0);
  const zlacz = czesci => { const g = new T.BufferGeometry(), l = czesci.map(c => c.toNonIndexed()); for (const n of ['position', 'normal']) g.setAttribute(n, new T.Float32BufferAttribute(l.flatMap(c => Array.from(c.attributes[n].array)), 3)); return g; };
  const bez = zlacz([plyta, tablica]), z = zlacz([plyta, tablica, pion, ramie]);
  const mat = new T.MeshStandardMaterial({ roughness: .55 }), KOL = ['#8f8b84', '#5d5a57', '#2c2a2b', '#a39b90', '#6e4a42', '#b9b4aa'].map(c => new T.Color(c));
  const M = new T.Matrix4();
  for (const lista of kafle.values()) { // kafel 80 m: dwie siatki; z daleka nagrobki znikają (tanio dla telefonu)
    const cx = lista.reduce((s, g) => s + g[0], 0) / lista.length, cy = lista.reduce((s, g) => s + g[1], 0) / lista.length, ch = H(cx, cy);
    const blisko = new T.Group(), lod = new T.LOD(); lod.position.set(cx, ch, -cy); lod.addLevel(blisko, 0); lod.addLevel(new T.Group(), 450);
    for (const [geo, L] of [[bez, lista.filter(g => g[2] <= .45)], [z, lista.filter(g => g[2] > .45)]]) {
      if (!L.length) continue;
      const m = new T.InstancedMesh(geo, mat, L.length);
      L.forEach(([x, y, l], i) => { M.makeRotationY((h01(x | 0, y | 0) - .5) * .08).setPosition(x - cx, H(x, y) - ch, cy - y); m.setMatrixAt(i, M); m.setColorAt(i, KOL[(l * 997 | 0) % KOL.length]); });
      m.receiveShadow = true; m.computeBoundingSphere?.(); blisko.add(m);
    }
    gr.add(lod);
  }
  return gr;
}
