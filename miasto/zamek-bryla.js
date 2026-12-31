// Dom Polonii i kaplica św. Marii Magdaleny w 2026 r.: okna w bryle, gzymsy, brama, kaplica w tynku.
// Wzór: cztery zdjęcia z Wikimedia Commons z lat 2008–2009 (miasto/foto/stare/z1–z4); wymiary i rozstaw na oko.
import { nkat, prost } from './bryly.js';
import { sciana, okno } from './kolegiata-bryla.js';

export const ZAMEK_KREM = [.7, .66, .55], ZAMEK_BIEL = [.84, .83, .77];
const DREWNO = [.09, .045, .03], CIEMNE = [.08, .07, .065], CEGLA = [1, .9, .86], TUJA = [.05, .1, .05], KAPLICA = [.68, .65, .56];
const RAMA = { opaska: ZAMEK_BIEL, kraty: DREWNO, m: 'wz_stolarka' };

const ccw = r => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? [...r].reverse() : r;
const boki = (g, r, f) => ccw(r).forEach((a, i, q) => { const b = q[(i + 1) % q.length], S = sciana(g, a, b); if (S.L > .3) f(S, a, b); });

/** Okna i gzymsy skrzydeł zamku; r: obrys, zg: poziom przyziemia. */
export function zamekDzis(g, r, zg) {
  boki(g, r, (S, a, b) => {
    S.pas('wz_kamien', -.08, S.L + .08, zg - 1.2, zg + .45, .08, [.5, .47, .42]); // cokół
    S.pas('wz_tynk', -.08, S.L + .08, zg + 3.75, zg + 4, .14, ZAMEK_BIEL); // gzyms między piętrami
    S.pas('wz_tynk', -.08, S.L + .08, zg + 7.45, zg + 7.65, .16, ZAMEK_BIEL); S.pas('wz_tynk', -.15, S.L + .15, zg + 7.65, zg + 8, .34, ZAMEK_BIEL);
    const pod = Math.max(a[1], b[1]) > -101.5 && Math.min(a[0], b[0]) > 213 && Math.max(a[0], b[0]) < 230; // tę ścianę zasłania ryzalit
    if (pod || S.L < 2.4) return;
    const n = Math.max(1, Math.floor(S.L / 2.9));
    for (let i = 0; i < n; i++) {
      const t = (i + .5) * S.L / n;
      okno(S, t, zg + 1.05, 1.75, 1.05, true, { ...RAMA, plaskie: true });
      okno(S, t, zg + 4.75, 2.1, 1.15, true, RAMA);
    }
  });
}

/** Ryzalit z bramą: łukowe drzwi, okno, okrągłe okienko we frontonie i dwie tuje przed wejściem. */
export function frontonDzis(g, H, zg) {
  const S = sciana(g, [228.2, -99.62], [214.8, -99.62]), m = 6.7;
  const luk = (r, h) => Array.from({ length: 13 }, (_, i) => [m + Math.cos(i / 12 * Math.PI) * r, h + Math.sin(i / 12 * Math.PI) * r]);
  const brama = [[m - 1.25, zg], [m + 1.25, zg], ...luk(1.25, zg + 2.15)];
  S.pole('wz_stolarka', brama, .09, DREWNO);
  for (let i = 0; i < 12; i++) S.plyta('wz_tynk', [luk(1.25, zg + 2.15)[i], luk(1.62, zg + 2.15)[i], luk(1.62, zg + 2.15)[i + 1], luk(1.25, zg + 2.15)[i + 1]], .2, ZAMEK_BIEL);
  for (const s of [-1, 1]) S.pas('wz_tynk', m + s * 1.25 - (s < 0 ? .37 : 0), m + s * 1.25 + (s > 0 ? .37 : 0), zg, zg + 2.15, .2, ZAMEK_BIEL);
  for (let x = -.95; x < 1; x += .38) S.pas('wz_stolarka', m + x - .012, m + x + .012, zg + .05, zg + 2.1 + Math.sqrt(1.25 ** 2 - x * x), .11, CIEMNE);
  for (const t of [m - 4.3, m, m + 4.3]) okno(S, t, zg + 4.85, 2.1, 1.2, true, RAMA);
  for (const t of [m - 4.3, m + 4.3]) okno(S, t, zg + 1.2, 1.8, 1.15, true, { ...RAMA, plaskie: true });
  const F = sciana(g, [228.2, -99.5], [214.8, -99.5]); okno(F, m, zg + 8.9, 0, 1.05, true, RAMA);
  for (const x of [219, 224]) { const y = -98.7, z = H(x, y); g.profil('wz_tynk', nkat(x, y, .42, 8), [[.5, z], [1, z + .5], [.75, z + 1.4], [0, z + 2.4]], TUJA); }
}

/** Kaplica św. Marii Magdaleny: kremowy tynk w pasy, łukowe okna, dach z dachówki i wieżyczka z latarnią. */
export function kaplicaDzis(g, r, v, f, z, DACH) {
  g.mur('wz_tynk', r, z, z + 7, { kol: KAPLICA });
  boki(g, r, S => {
    const duze = S.L > 2.6;
    for (let h = z + .9; h < z + 6.4; h += .55) S.pas('wz_tynk', -.02, S.L + .02, h, h + .42, .06, KAPLICA);
    S.pas('wz_kamien', -.1, S.L + .1, z, z + .8, .12, [.45, .43, .4]); S.pas('wz_tynk', -.15, S.L + .15, z + 6.65, z + 7, .28, ZAMEK_BIEL);
    if (duze) { const t = S.L / 2; S.pas('wz_tynk', t - 1, t + 1, z + 2.1, z + 5.6, .09, KAPLICA); okno(S, t, z + 2.5, 2.7, 1.45, true, { ...RAMA, e: .1 }); }
  });
  g.dachF('dach', v, f, z + 7, DACH, 1.5);
  // wieżyczka: ośmiobok z otworami, hełm, kula i krzyż
  const w = k => nkat(138.5, -71.8, k, 8), h = z + 11.2;
  g.mur('blacha', w(.62), h, h + 1.6, { kol: CIEMNE });
  boki(g, w(.62), S => { S.pas('wz_tynk', S.L * .28, S.L * .72, h + .65, h + 1.35, .04, ZAMEK_BIEL); });
  g.profil('blacha', w(1), [[.85, h + 1.55], [.82, h + 1.75], [.66, h + 2.1], [.3, h + 2.4], [.08, h + 2.55], [0, h + 2.6]], CIEMNE);
  g.mur('blacha', prost(138.5, -71.8, .06, .06), h + 2.55, h + 3.5, { kol: CIEMNE }); g.mur('blacha', prost(138.5, -71.8, .45, .05), h + 3.15, h + 3.22, { kol: CIEMNE });
}

export { CEGLA };
