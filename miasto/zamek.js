// Dom Polonii od strony miasta: ryzalit z frontonem i bramą, most bramny z łukiem i latarniami, scena pod zamkiem.
// Wzór: zdjęcia z Wikimedia Commons z lat 2007–2009 (Bazie, Red 81, geo573); wymiary dobrane na oko.

const OSN = 221.85, SZ = 1.95, POCZ = -62, KON = -96; // oś i połowa szerokości pomostu, jego końce
const CEGLA = [1, .9, .86], KREM = [1.1, 1.02, .78], KAM = [.62, .62, .6], CIEM = [.14, .12, .11], BIEL = [1.16, 1.14, 1.04], BEZ = [1.08, .98, .76], DREWNO = [.34, .2, .13];

const pomost = (H, y) => { const a = H(OSN, POCZ) + .06, b = H(OSN, KON) + .06, t = Math.max(0, Math.min(1, (POCZ - y) / (POCZ - KON))); return a + (b - a) * t; };
/** Wysokość pomostu pod stopami (albo null) i ściany mostu, przez które nie da się przejść. */
export const naMoscieZamku = (H, x, y) => Math.abs(x - OSN) <= SZ && y <= POCZ && y >= KON ? pomost(H, y) : null;
export const murMostu = (x, y) => y < -64 && y > -89 && Math.abs(x - OSN) > SZ - .25 && Math.abs(x - OSN) < SZ + .8;

const prostokat = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function mostZamkowy(g, H, dzis) {
  g.cert = .5;
  const TYNK = dzis ? 'wz_tynk' : 'tynk', K = dzis ? [.7, .65, .5] : KREM, KA = dzis ? 'wz_kamien' : 'tynk';
  const N = 17;
  for (let i = 0; i < N; i++) {
    const ya = POCZ + (KON - POCZ) * i / N, yb = POCZ + (KON - POCZ) * (i + 1) / N, za = pomost(H, ya), zb = pomost(H, yb);
    g.poly(dzis ? 'wz_bruk' : 'gruz', [[OSN - SZ, za, -ya], [OSN + SZ, za, -ya], [OSN + SZ, zb, -yb], [OSN - SZ, zb, -yb]], null, null, dzis ? [.85, .83, .8] : [.6, .58, .55]); // bruk
    if (ya < -88) continue; // dalej pomost biegnie między wieżyczkami
    for (const s of [-1, 1]) {
      const xw = OSN + s * SZ, xz = OSN + s * (SZ + .35), dol = Math.min(H(xz, ya), H(xz, yb)) - .4;
      const sciana = (x, z0a, z0b, z1a, z1b, mat, kol) => { const v = [[x, z0a, -ya], [x, z0b, -yb], [x, z1b, -yb], [x, z1a, -ya]]; g.poly(mat, v, null, null, kol); g.poly(mat, [v[3], v[2], v[1], v[0]], null, null, kol); };
      sciana(xz, dol, dol, za, zb, 'cegla', CEGLA); // mur pod pomostem
      sciana(xz, za, zb, za + .95, zb + .95, TYNK, K); sciana(xw, za, zb, za + .95, zb + .95, TYNK, K); // balustrada
      g.poly(KA, [[xw - s * .06, za + .97, -ya], [xz + s * .06, za + .97, -ya], [xz + s * .06, zb + .97, -yb], [xw - s * .06, zb + .97, -yb]].map(v => v), null, null, KAM);
      g.poly(KA, [[xw - s * .06, zb + .97, -yb], [xz + s * .06, zb + .97, -yb], [xz + s * .06, za + .97, -ya], [xw - s * .06, za + .97, -ya]], null, null, KAM);
    }
  }
  // łuk w murze mostu, widoczny z obu stron
  const yl = -79, dol = H(OSN, yl), wys = Math.max(1.6, pomost(H, yl) - dol - .45);
  for (const [s, a, b] of [[-1, [OSN - SZ - .35, yl + 3], [OSN - SZ - .35, yl - 3]], [1, [OSN + SZ + .35, yl - 3], [OSN + SZ + .35, yl + 3]]]) {
    g.panel('cegla', a, b, 3, 4.1, dol - .3, dol + wys + .15, [.8, .55, .45], 1.8, .03); g.panel('tynk', a, b, 3, 3.4, dol - .3, dol + wys - .15, CIEM, 1.6, .06);
  }
  for (const [y, s] of [[-65, -1], [-65, 1], [-85.5, -1], [-85.5, 1]]) { // latarnie
    const x = OSN + s * (SZ + .17), z = pomost(H, y) + .95, p = (a, b) => prostokat(x - a, x + a, y - b, y + b);
    g.mur('blacha', p(.06, .06), z, z + 2.2, { kol: CIEM }); g.profil('blacha', p(.12, .12), [[1, z], [.6, z + .4]], CIEM);
    g.mur('tynk', p(.17, .17), z + 2.2, z + 2.6, { kol: [1.15, 1.1, .85] }); g.profil('blacha', p(.23, .23), [[1, z + 2.6], [0, z + 2.92]], CIEM);
  }
}

/** Ryzalit z bramą i trójkątnym frontonem od północy; zg to poziom przyziemia zamku. */
export function fronton(g, H, zg, dzis) {
  g.cert = 1;
  const T_ = dzis ? 'wz_tynk' : 'tynk', BIEL_ = dzis ? [.84, .83, .77] : BIEL, BEZ_ = dzis ? [.7, .66, .55] : BEZ;
  const Y = -99.75, a = [228.2, Y], b = [214.8, Y], L = 13.4, m = L / 2, dol = Math.min(H(215, Y), H(228, Y)) - .4;
  if (!dzis) g.mur(T_, prostokat(214.8, 228.2, -100.7, Y), dol, zg + 8, { kol: BEZ_ });
  for (let h = .55; !dzis && h < 7.4; h += .55) g.panel(T_, a, b, m, L - .1, zg + h, zg + h + .05, [.84, .76, .58], 0, .012); // boniowanie
  if (!dzis) { g.panel(T_, a, b, m, 3.1, zg, zg + 3.45, BIEL_, 1.45, .03); g.panel('drewno', a, b, m, 2.5, zg, zg + 3.15, DREWNO, 1.2, .05); g.panel('drewno', a, b, m, .06, zg, zg + 3.1, CIEM, 0, .07); }
  g.panel(T_, a, b, m, .95, zg + 3.65, zg + 4.45, [.72, .72, .7], .2, .05); // kartusz z orłem
  for (const t of dzis ? [] : [m - 4.3, m, m + 4.3]) {
    g.panel(T_, a, b, t, 2, zg + 4.6, zg + 7.3, BIEL_, .9, .03); g.panel(T_, a, b, t, 1.25, zg + 4.85, zg + 6.95, CIEM, 0, .05);
    g.panel(T_, a, b, t, .08, zg + 4.85, zg + 6.95, BIEL_, 0, .07); g.panel(T_, a, b, t, 1.25, zg + 6.2, zg + 6.27, BIEL_, 0, .07);
    if (t !== m) { g.panel(T_, a, b, t, 1.55, zg + 1.15, zg + 3.1, BIEL_, 0, .03); g.panel(T_, a, b, t, 1.2, zg + 1.3, zg + 2.95, CIEM, 0, .05); g.panel(T_, a, b, t, .08, zg + 1.3, zg + 2.95, BIEL_, 0, .07); }
  }
  g.panel(T_, a, b, m, L + .5, zg + 7.65, zg + 8.1, BIEL_, 0, .22); for (let t = .3; t < L; t += .42) g.panel(T_, a, b, t, .18, zg + 7.45, zg + 7.65, BIEL_, 0, .16); // gzyms z ząbkami
  const P = (t, h, d) => [a[0] - t, h, -(a[1] + d)], tr = (p, q, r, kol, mat = T_) => g.poly(mat, [p, q, r], null, null, kol);
  tr(P(-.25, zg + 8.1, .15), P(L + .25, zg + 8.1, .15), P(m, zg + 11.4, .15), BIEL_);
  tr(P(.55, zg + 8.35, .17), P(L - .55, zg + 8.35, .17), P(m, zg + 11.05, .17), BEZ_);
  g.panel(T_, a, b, m, 1.6, zg + 8.8, zg + 9.55, BIEL_, .7, .19); g.panel(T_, a, b, m, 1.3, zg + 8.92, zg + 9.52, [.8, .78, .7], .58, .21);
  for (const s of [-1, 1]) g.poly('dach', s < 0 ? [P(-.3, zg + 8.15, .25), P(m, zg + 11.5, .25), P(m, zg + 11.5, -4), P(-.3, zg + 8.15, -4)] : [P(m, zg + 11.5, .25), P(L + .3, zg + 8.15, .25), P(L + .3, zg + 8.15, -4), P(m, zg + 11.5, -4)], null, null, [.6, .28, .2]);
}

/** Strzelnice, ceglany gzyms i chorągiewka na wieżyczce bramnej; k: obrys, z: podstawa. */
export function ozdobyWiezyczki(g, k, z) {
  g.profil('cegla', k, [[1, z + 7.3], [1.12, z + 7.55], [1.12, z + 7.8]], CEGLA);
  k.forEach((a, i) => { const b = k[(i + 1) % k.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i % 3 === 0) for (const [p, q] of [[a, b], [b, a]]) g.panel('tynk', p, q, l / 2, .34, z + 5.2, z + 6.3, CIEM, .15, .03); });
  const x = k.reduce((s, p) => s + p[0], 0) / k.length, y = k.reduce((s, p) => s + p[1], 0) / k.length;
  g.mur('blacha', prostokat(x - .04, x + .04, y - .04, y + .04), z + 11.5, z + 12.7, { kol: CIEM }); g.mur('blacha', prostokat(x, x + .55, y - .02, y + .02), z + 12.4, z + 12.65, { kol: [.6, .12, .1] });
}

/** Scena z dachem w biało-czerwone pasy i rzędy ławek po zachodniej stronie mostu. */
export function scena(g, H) {
  g.cert = .5;
  const X0 = 211.3, X1 = 218.6, Y0 = -81, Y1 = -70, z = H(214.8, -75.4);
  g.mur('drewno', prostokat(X0, X1, Y0, Y1), z - .3, z + .9, { kol: DREWNO }); g.plaski('drewno', prostokat(X0, X1, Y0, Y1), z + .9, [.5, .36, .26]);
  for (const x of [X0 + .25, X1 - .25]) for (const y of [Y0 + .35, (Y0 + Y1) / 2, Y1 - .35]) { g.mur('drewno', prostokat(x - .1, x + .1, y - .1, y + .1), z + .9, z + 4.3, { kol: CIEM }); if (y !== (Y0 + Y1) / 2) g.mur('drewno', prostokat(x - .06, x + .06, y - .9, y + .9), z + 3.9, z + 4.05, { kol: CIEM }); }
  const gran = (Y0 + Y1) / 2, okapN = Y1 + .9, okapS = Y0 - .9, ze = z + 4.3, zk = z + 5.8;
  for (let i = 0, x = X0 - 1; x < X1 + .2; x += .34, i++) {
    const kol = i % 2 ? [1.2, 1.15, 1.05] : [.95, .2, .14];
    for (const yo of [okapN, okapS]) { const v = [[x, ze, -yo], [x + .34, ze, -yo], [x + .34, zk, -gran], [x, zk, -gran]]; g.poly('tynk', v, null, null, kol); g.poly('tynk', [v[3], v[2], v[1], v[0]], null, null, kol);
      const f = [[x, ze - .28, -yo], [x + .34, ze - .28, -yo], [x + .34, ze, -yo], [x, ze, -yo]]; g.poly('tynk', f, null, null, kol); g.poly('tynk', [f[3], f[2], f[1], f[0]], null, null, kol); }
  }
  for (let x = 209.3; x > 200; x -= 1.15) for (const [y0, y1] of [[-83.5, -76.4], [-74.6, -67.5]]) { // ławki widowni
    const zz = H(x, (y0 + y1) / 2); g.mur('drewno', prostokat(x - .17, x + .17, y0, y1), zz + .34, zz + .43, { kol: [.2, .28, .17] }); g.plaski('drewno', prostokat(x - .17, x + .17, y0, y1), zz + .43, [.24, .33, .2]);
    for (const y of [y0 + .3, (y0 + y1) / 2, y1 - .3]) g.mur('drewno', prostokat(x - .1, x + .1, y - .07, y + .07), zz - .1, zz + .34, { kol: CIEM });
  }
}
/** Widownia i scena: tu nie rosną drzewa z mapy. */
export const naScenie = (x, y) => x > 199 && x < 229 && y > -95 && y < -60; // razem z mostem

// ogrodzenia od frontu (zdjęcia DP11, DP14, DP15, DP48 z lat 2008–2015); przebieg przybliżony
const MUR = [[[219.6, -62.3], [215, -60.4], [187.2, -60.2]], [[182.8, -60.2], [166, -60], [150, -57.5], [142.6, -54.1]], [[224.1, -62.3], [231, -62.3]]]; // przerwa przy x=185: furta nad ścieżką
// Skraj ukośnej alejki od strony kaplicy (przebieg narysowany przez właściciela): jedyna przerwa to wejście do kaplicy.
// Od skweru z fontanną w stronę ulicy Rynek muru nie ma. Dalej dookoła parku: Słowackiego i Gajkowicza do kładki (przerwy tam, gdzie mapa ma ścieżki).
// Bramka kaplicy stoi w tym murze na wprost dużego okna (zdjęcia „Magdalenka”); mur i bramkę rysuje kaplica.js.
export const BRAMKA = { x: 124.2, y: -61.9, na: Math.atan2(.912, -.411), pol: 1.35, otwor: .75 };
const BOK = s => [BRAMKA.x + s * .912 * BRAMKA.pol, BRAMKA.y + s * .411 * BRAMKA.pol];
export const MUR_KAPLICY = [[[142.6, -54.1], [129.7, -59.4], BOK(1)], [BOK(-1), [120.6, -63.5], [83.3, -81]]];
const SLUPKI = [1, -1].map(s => [[BRAMKA.x + s * .912 * BRAMKA.otwor, BRAMKA.y + s * .411 * BRAMKA.otwor], BOK(s)]); // boki bramki
const PARK = [[[80.2, -81.6], [91.2, -143.9]],
  [[91.7, -146.6], [93.5, -157], [107.5, -222], [109, -237], [144, -251.5], [253, -302.5]]];
const PLOT = [[[216.2, -92.6], [208, -98], [199.5, -105.5]], [[227.3, -92.6], [236, -97], [245.5, -106]]];
const odcinki = L => L.flatMap(l => l.slice(1).map((b, i) => [l[i], b]));
/** Czy punkt leży na murze lub płocie (w spacerze nie da się przez nie przejść). */
export const naPlocie = (x, y) => odcinki([...MUR, ...MUR_KAPLICY, ...SLUPKI, ...PARK, ...PLOT]).some(([[ax, ay], [bx, by]]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) < .45; });

/** Sztacheta, słupek lub przęsło: ściana grubości 2g między a i b, idąca po terenie od h0 do h1 nad gruntem. */
function przeslo(g, H, mat, a, b, gr, h0, h1, kol) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * gr, ny = (b[0] - a[0]) / l * gr, za = H(a[0], a[1]), zb = H(b[0], b[1]);
  const P = (p, z, s) => [p[0] + nx * s, z, -(p[1] + ny * s)], q = v => { g.poly(mat, v, null, null, kol); g.poly(mat, [v[3], v[2], v[1], v[0]], null, null, kol); };
  for (const s of [1, -1]) q([P(a, za + h0, s), P(b, zb + h0, s), P(b, zb + h1, s), P(a, za + h1, s)]);
  q([P(a, za + h1, 1), P(b, zb + h1, 1), P(b, zb + h1, -1), P(a, za + h1, -1)]);
}
const slup = (g, H, [x, y], a, h, mat, kol) => g.mur(mat, prostokat(x - a, x + a, y - a, y + a), H(x, y) - .3, H(x, y) + h, { kol });
const czapka = (g, H, [x, y], a, h) => g.profil('dach', prostokat(x - a, x + a, y - a, y + a), [[1, H(x, y) + h], [0, H(x, y) + h + a * .9]], [.75, .36, .26]);
const po = ([a, b], krok, f) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / krok)), P = i => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; for (let i = 0; i < n; i++) f(P(i), P(i + 1)); };

export function ogrodzenie(g, H) {
  g.cert = .5;
  for (const s of odcinki([...MUR, ...PARK])) po(s, 2.5, (a, b) => { przeslo(g, H, 'tynk', a, b, .18, -.3, 1.15, [.92, .88, .76]); przeslo(g, H, 'dach', a, b, .26, 1.15, 1.3, [.72, .34, .24]); });
  for (const p of [[219.6, -62.3], [224.1, -62.3], [231, -62.3], [187.2, -60.2], [182.8, -60.2], [166, -60], [150, -57.5], [142.6, -54.1], [83.3, -81], ...PARK.flatMap(l => [l[0], l.at(-1)])]) { slup(g, H, p, .36, 1.75, 'tynk', [.95, .9, .78]); czapka(g, H, p, .48, 1.75); }
  for (let x = 183.3; x < 187; x += .28) przeslo(g, H, 'blacha', [x, -60.2], [x + .06, -60.2], .03, .1, 1.35, CIEM); // furta
  for (const h of [.25, 1.15]) przeslo(g, H, 'blacha', [183.2, -60.2], [186.8, -60.2], .03, h, h + .06, CIEM);
  for (const s of odcinki(PLOT)) po(s, 1.3, (a, b) => { // drewniana krata
    slup(g, H, a, .07, 1.3, 'drewno', CIEM);
    for (const h of [.12, 1.08]) przeslo(g, H, 'drewno', a, b, .04, h, h + .12, DREWNO);
    for (let i = 0; i < 4; i++) for (const [u, v] of [[i, i + 1], [i + 1, i]]) { const P = t => [a[0] + (b[0] - a[0]) * t / 4, a[1] + (b[1] - a[1]) * t / 4], A = P(u), B = P(v), za = H(A[0], A[1]), zb = H(B[0], B[1]);
      const w = [[A[0], za + .24, -A[1]], [B[0], zb + 1.08, -B[1]], [B[0], zb + .99, -B[1]], [A[0], za + .15, -A[1]]]; g.poly('drewno', w, null, null, DREWNO); g.poly('drewno', [w[3], w[2], w[1], w[0]], null, null, DREWNO); }
  });
  // żelazna bramka między wieżyczkami: jedno skrzydło otwarte, drugie zamknięte
  const zb = pomost(H, -91), pret = (x, y, h) => g.mur('blacha', prostokat(x - .025, x + .025, y - .025, y + .025), zb, zb + h, { kol: CIEM });
  for (let t = 0; t <= 1.7; t += .21) { pret(222 + t, -91, 1.45); pret(220.05, -91 - t, 1.45); }
  for (const h of [.2, 1.3]) { g.mur('blacha', prostokat(222, 223.75, -91.03, -90.97), zb + h, zb + h + .06, { kol: CIEM }); g.mur('blacha', prostokat(220.02, 220.08, -92.7, -91), zb + h, zb + h + .06, { kol: CIEM }); }
}
