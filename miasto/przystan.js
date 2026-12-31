// Przystań w zatokach Narwi pod zamkiem: pomosty z palami i zacumowane łodzie.
// Zatoki i półwysep są z mapy; układ pomostów i same łodzie są przykładowe (brak zdjęć z bliska).

const DESKI = [.56, .42, .28], PAL = [.2, .14, .1], BURTA = [[1.15, 1.13, 1.06], [.16, .28, .5], [.6, .12, .09], [1.15, 1.13, 1.06], [.2, .36, .3]];
/** Pomosty: linia [x, y] wzdłuż brzegu, strona (1: w lewo od kierunku linii) i długość palców. */
const POMOSTY = [
  { l: [[296, -224], [296, -240], [294, -254], [292, -264]], s: 1, d: 10, lad: [289.5, -240] },
  { l: [[329, -179], [343, -182.5], [351, -191], [357.5, -205]], s: -1, d: 8, lad: [344, -177] },
];

export function przystan(g) {
  g.cert = .5;
  /** Wielokąt z listy [wzdłuż, w bok] wokół punktu p zwróconego w kierunku u. */
  const obrys = (p, u, pkt) => pkt.map(([a, b]) => [p[0] + u[0] * a - u[1] * b, p[1] + u[1] * a + u[0] * b]);
  const bryla = (mat, r, z0, z1, kol, gora = kol) => { g.mur(mat, r, z0, z1, { kol }); g.plaski(mat, r, z1, gora); };
  const deska = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    bryla('drewno', obrys(a, u, [[-.2, -w], [l + .2, -w], [l + .2, w], [-.2, w]]), .2, .42, PAL, DESKI);
    for (let t = 0; t <= l; t += 3.2) for (const s of [-w, w]) bryla('drewno', obrys(a, u, [[t - .11, s - .11], [t + .11, s - .11], [t + .11, s + .11], [t - .11, s + .11]]), -1.2, .85, PAL); };
  const lodz = (p, u, nr) => {
    const L = 4.6 + nr % 3 * .7, W = .9 + nr % 2 * .15, kol = BURTA[nr % BURTA.length];
    const kadlub = k => obrys(p, u, [[-L / 2, -W * .8 * k], [L * .1, -W * k], [L * .36, -W * .65 * k], [L / 2 * (.9 + .1 * k), 0], [L * .36, W * .65 * k], [L * .1, W * k], [-L / 2, W * .8 * k]]);
    bryla('tynk', kadlub(1), -.15, .52, kol, [.9, .86, .76]);
    g.plaski('drewno', kadlub(.72), .535, DESKI);
    if (nr % 3 === 0) { // żaglówka: maszt, bom i zrolowany żagiel
      bryla('tynk', obrys(p, u, [[.3, -.05], [.4, -.05], [.4, .05], [.3, .05]]), .5, 6.2, [.8, .8, .82]);
      bryla('tynk', obrys(p, u, [[-1.8, -.11], [.3, -.11], [.3, .11], [-1.8, .11]]), 1.15, 1.38, [1.1, 1.08, 1]);
      bryla('tynk', obrys(p, u, [[-1.1, -.45], [1, -.45], [1.4, 0], [1, .45], [-1.1, .45]]), .52, .82, [1.15, 1.13, 1.06]);
    } else if (nr % 3 === 1) { // motorówka z kabiną i silnikiem
      bryla('tynk', obrys(p, u, [[-.6, -W * .6], [.9, -W * .55], [1.2, 0], [.9, W * .55], [-.6, W * .6]]), .52, 1.2, [1.15, 1.13, 1.06]);
      bryla('tynk', obrys(p, u, [[.55, -W * .57], [.95, -W * .54], [1.22, 0], [.95, W * .54], [.55, W * .57]]), .85, 1.08, [.06, .08, .1], [1.15, 1.13, 1.06]);
      bryla('blacha', obrys(p, u, [[-L / 2 - .35, -.18], [-L / 2 - .02, -.18], [-L / 2 - .02, .18], [-L / 2 - .35, .18]]), .2, .85, [.08, .08, .09]);
    } else for (const a of [-1, .4]) bryla('drewno', obrys(p, u, [[a, -W * .8], [a + .28, -W * .8], [a + .28, W * .8], [a, W * .8]]), .5, .66, DESKI); // wiosłówka z ławkami
  };
  let nr = 0;
  for (const P of POMOSTY) {
    for (let i = 0; i + 1 < P.l.length; i++) deska(P.l[i], P.l[i + 1], .9);
    deska(P.lad, P.l[1], .6); // trap na brzeg
    for (let i = 0; i + 1 < P.l.length; i++) { const a = P.l[i], b = P.l[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * P.s, u[0] * P.s];
      for (let t = 2; t < l - 1; t += 6.5) { const q = (s, o) => [a[0] + u[0] * (t + s) + n[0] * o, a[1] + u[1] * (t + s) + n[1] * o];
        deska(q(0, .8), q(0, P.d), .35);
        for (const s of [1.7, 4.5]) if (t + s < l && (nr * 7 + 3) % 10 !== 0) lodz(q(s, .9 + 2.9 + nr % 2 * .4), n, nr++); else nr++; }
    }
  }
}
