// Port Pułtusk w zatokach Narwi pod zamkiem, rozmieszczony według zdjęcia satelitarnego przysłanego przez właściciela (2026):
// pomosty, łodzie w miejscach, w których je widać, pawilon portu, parasole tarasu i korty. Wygląd z bliska jest przykładowy.
// Przeliczenie ze zdjęcia: x = 331 + (px − 320) / 6, y = −250 − (py − 1268) / 6.

const DESKI = [.56, .42, .28], PAL = [.2, .14, .1], BURTA = [[1.15, 1.13, 1.06], [.16, .28, .5], [.6, .12, .09], [1.15, 1.13, 1.06], [.2, .36, .3]];
/** Łodzie z zdjęcia: [x, y, dokąd patrzy dziób (stopnie od wschodu), długość]. */
const LODZIE = [
  // wschodni brzeg północnej zatoki
  ...[[343.5, -189], [346.5, -192.5], [349.5, -196], [352, -199.5], [354, -203], [356, -206.5], [358, -210], [360, -213.5], [362, -217], [363.5, -220.5], [365, -224], [366.5, -228]].map(([x, y], i) => [x, y, 28, 4.6 + i % 3 * .6]),
  [319.5, -201.5, 135, 5.2], [323.5, -207, 140, 5.6], [328.5, -212, 150, 4.4],
  // małe łódki przy północnym brzegu zachodniej zatoki
  ...Array.from({ length: 10 }, (_, i) => [303 + i * 2, -222 - i * .85, 67, 3.1]),
  // przy półwyspie, przy zachodnim brzegu i od południa
  [321.5, -232.5, 147, 4.6], [318.5, -237.5, 147, 4.8], [315.5, -242.5, 147, 4.6], [313, -248, 147, 5], [309.5, -252, 147, 4.6],
  [295.5, -235, 92, 5], [295, -247, 88, 5.4], [295.8, -256, 85, 4.6], [311, -266, 165, 4.8],
];
const POMOSTY = [
  [[339, -183], [347, -186.5], [354, -196], [360.5, -207], [365, -215], [369.5, -224], [371, -233]],
  [[299, -217.5], [310, -220.5], [323, -227.5]],
  [[325.5, -229.5], [321, -237], [316, -245], [311, -253.5]],
];
const PARASOLE = [[313.5, -173], [316.3, -169], [319.3, -164.5], [327, -162], [332, -158], [335, -153]];
const KORTY = [[321, -103], [361, -118], [345, -148], [316, -131]]; // rogi: pn.-zach., pn.-wsch., pd.-wsch., pd.-zach.

export function przystan(g, H) {
  g.cert = .5;
  /** Wielokąt z listy [wzdłuż, w bok] wokół punktu p zwróconego w kierunku u. */
  const obrys = (p, u, pkt) => pkt.map(([a, b]) => [p[0] + u[0] * a - u[1] * b, p[1] + u[1] * a + u[0] * b]);
  const bryla = (mat, r, z0, z1, kol, gora = kol) => { g.mur(mat, r, z0, z1, { kol }); g.plaski(mat, r, z1, gora); };
  const deska = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    bryla('drewno', obrys(a, u, [[-.2, -w], [l + .2, -w], [l + .2, w], [-.2, w]]), .2, .42, PAL, DESKI);
    for (let t = 0; t <= l; t += 3.2) for (const s of [-w, w]) bryla('drewno', obrys(a, u, [[t - .11, s - .11], [t + .11, s - .11], [t + .11, s + .11], [t - .11, s + .11]]), -1.2, .85, PAL); };
  for (const l of POMOSTY) for (let i = 0; i + 1 < l.length; i++) deska(l[i], l[i + 1], .8);
  LODZIE.forEach(([x, y, kat, L], nr) => {
    const a = kat * Math.PI / 180, p = [x, y], u = [Math.cos(a), Math.sin(a)], mala = L < 4, W = mala ? .65 : .9 + nr % 2 * .15, kol = BURTA[nr % BURTA.length];
    const kadlub = k => obrys(p, u, [[-L / 2, -W * .8 * k], [L * .1, -W * k], [L * .36, -W * .65 * k], [L / 2 * (.9 + .1 * k), 0], [L * .36, W * .65 * k], [L * .1, W * k], [-L / 2, W * .8 * k]]);
    bryla('tynk', kadlub(1), -.15, mala ? .34 : .52, kol, [.9, .86, .76]);
    g.plaski('drewno', kadlub(.72), mala ? .355 : .535, DESKI);
    if (mala) return;
    if (nr % 4 === 1) { // żaglówka: maszt, bom i zrolowany żagiel
      bryla('tynk', obrys(p, u, [[.3, -.05], [.4, -.05], [.4, .05], [.3, .05]]), .5, 6.2, [.8, .8, .82]);
      bryla('tynk', obrys(p, u, [[-1.8, -.11], [.3, -.11], [.3, .11], [-1.8, .11]]), 1.15, 1.38, [1.1, 1.08, 1]);
    }
    if (nr % 4 !== 2) { // nadbudówka z oknami i silnik
      bryla('tynk', obrys(p, u, [[-.6, -W * .6], [.9, -W * .55], [1.2, 0], [.9, W * .55], [-.6, W * .6]]), .52, nr % 4 === 1 ? .82 : 1.15, [1.15, 1.13, 1.06]);
      if (nr % 4 !== 1) bryla('tynk', obrys(p, u, [[.55, -W * .57], [.95, -W * .54], [1.22, 0], [.95, W * .54], [.55, W * .57]]), .82, 1.04, [.06, .08, .1], [1.15, 1.13, 1.06]);
      bryla('blacha', obrys(p, u, [[-L / 2 - .35, -.18], [-L / 2 - .02, -.18], [-L / 2 - .02, .18], [-L / 2 - .35, .18]]), .2, .85, [.08, .08, .09]);
    }
  });
  { // pawilon portu na platformie, z białym dachem
    const p = [320.5, -186], u = [.87, -.5], r = (a, b) => obrys(p, u, [[-a, -b], [a, -b], [a, b], [-a, b]]);
    bryla('drewno', r(5.5, 3.6), -.6, .5, PAL, DESKI);
    for (const a of [-4.6, 0, 4.6]) for (const b of [-2.8, 2.8]) bryla('blacha', obrys(p, u, [[a - .08, b - .08], [a + .08, b - .08], [a + .08, b + .08], [a - .08, b + .08]]), .5, 2.9, [.7, .7, .72]);
    g.profil('tynk', r(5.2, 3.3), [[1, 2.9], [1, 3.05], [.55, 4], [0, 4.2]], [1.15, 1.13, 1.08]);
  }
  for (const [x, y] of PARASOLE) { const z = H(x, y), o = (w, n = 8) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * w, y + Math.sin(i / n * 6.2832) * w]);
    g.mur('blacha', o(.06, 5), z, z + 2.3, { kol: [.3, .3, .32] }); g.profil('tynk', o(1.7), [[1, z + 2.15], [1, z + 2.3], [0, z + 2.9]], [1.15, 1.13, 1.08]); }
  korty(g, H);
}

/** Dwa korty z mączki: nawierzchnia po terenie, linie i siatki. */
function korty(g, H) {
  const [a, b, c, d] = KORTY, m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const P = (s, t) => m(m(a, b, s), m(d, c, s), t), V = (s, t, w) => { const [x, y] = P(s, t); return [x, H(x, y) + w, -y]; };
  const lata = (s0, s1, t0, t1, w, kol) => { const n = 8; for (let i = 0; i < n; i++) { const u = s0 + (s1 - s0) * i / n, v = s0 + (s1 - s0) * (i + 1) / n; g.poly('tynk', [V(u, t0, w), V(u, t1, w), V(v, t1, w), V(v, t0, w)], null, null, kol); } };
  for (let j = 0; j < 4; j++) lata(0, 1, j / 4, (j + 1) / 4, .08, [.72, .34, .2]);
  const BIALY = [1.15, 1.13, 1.08];
  for (const [s0, s1] of [[.05, .47], [.53, .95]]) { // dwa boiska obok siebie, dłuższy bok w poprzek placu
    for (const s of [s0, s1, s0 + (s1 - s0) * .16, s1 - (s1 - s0) * .16]) lata(s, s + .004, .08, .92, .1, BIALY);
    for (const t of [.08, .3, .7, .92]) lata(s0, s1, t, t + .004, .1, BIALY);
    const v = [V(s0, .5, .1), V(s1, .5, .1), V(s1, .5, 1.05), V(s0, .5, 1.05)]; g.poly('blacha', v, null, null, [.12, .14, .12]); g.poly('blacha', [v[3], v[2], v[1], v[0]], null, null, [.12, .14, .12]);
  }
}
/** Na kortach nie rosną drzewa. */
export const naKortach = (x, y) => x > 313 && x < 364 && y > -150 && y < -101;
