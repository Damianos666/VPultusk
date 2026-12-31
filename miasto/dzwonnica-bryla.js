// Dzwonnica z zewnątrz w 2026 r.: boniowanie, wnęki z klińcami, białe gzymsy, galeryjka i hełm.
// Wygląd według współczesnych zdjęć z Mapillary od strony Rynku; wysokości brył jak w pozostałych latach modelu,
// głębokości i wymiary detali przyjęte na oko. Ściany od południowego i północnego zachodu nie były sfotografowane.
import { nkat, prost } from './bryly.js';

const KREM = [.62, .51, .33], FUGA = [.34, .28, .19], WNEKA = [.42, .34, .22], BIEL = [.83, .82, .78], BLACHA = [.07, .08, .09], ZELAZO = [.03, .033, .036], ZALUZJA = [.2, .07, .045], DREWNO = [.4, .32, .25];

export function dzwonnicaDzis(g, d, cx, cy, z) {
  const sc = k => d.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
  const profil = (prof, kol, m = 'wz_tynk', r = d) => g.profil(m, r, prof.map(([k, h]) => [k, z + h]), kol);
  // trzon: dolna kondygnacja i wyższa, lekko zbieżne
  profil([[1, 0], [.95, 8.6]], FUGA);
  profil([[.9, 9.2], [.87, 21.2]], FUGA);
  // gzyms nad parterem, gzyms pod półkolistym oknem, gzyms wieńczący i balkon
  profil([[.95, 8.4], [.97, 8.6], [1.02, 8.8]], BIEL); profil([[1.02, 8.8], [1.02, 9.1]], BIEL); profil([[1.02, 9.1], [.9, 9.3]], BLACHA, 'wz_metal');
  profil([[.87, 16.9], [.9, 17.05], [.9, 17.3], [.87, 17.4]], BIEL);
  profil([[.87, 21], [.89, 21.2], [.89, 21.45]], BIEL); profil([[.89, 21.45], [.93, 21.55], [.93, 22]], KREM);
  profil([[.93, 22], [1, 22.3], [1, 22.6]], BIEL); profil([[1, 22.6], [1.02, 22.62], [1.02, 22.75], [.3, 22.9]], BLACHA, 'wz_metal');

  for (let i = 0; i < 4; i++) {
    const widoczna = i < 2; // boki 0 i 1 (od Rynku i od ulicy) widać na zdjęciach
    // punkt ściany: u = metry od osi, h = wysokość, e = wysunięcie; k = skala bryły na tej wysokości
    const sciana = k0 => {
      const P = (u, h, e = 0, k = k0(h)) => {
        const r = sc(k), a = r[i], b = r[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        return [(a[0] + b[0]) / 2 + t[0] * u + t[1] * e, z + h, -((a[1] + b[1]) / 2 + t[1] * u - t[0] * e)];
      };
      P.pol = h => { const r = sc(k0(h)); return Math.hypot(r[(i + 1) % 4][0] - r[i][0], r[(i + 1) % 4][1] - r[i][1]) / 2; };
      return P;
    };
    const dol = sciana(h => 1 - .05 * h / 8.6), trzon = sciana(h => .9 - .03 * (h - 9.2) / 12), gora = sciana(() => .42);
    const lico = (P, pkt, e, kol, m = 'wz_tynk') => g.poly(m, pkt.map(([u, h]) => P(u, h, e)), null, null, kol);
    // płyta wysunięta przed ścianę, z bokami – rzuca cień
    const plyta = (P, pkt, e, kol, m = 'wz_tynk') => {
      lico(P, pkt, e, kol, m);
      pkt.forEach((a, j) => { const b = pkt[(j + 1) % pkt.length]; g.poly(m, [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], e), P(a[0], a[1], e)], null, null, kol); });
    };
    const pas = (P, u0, u1, h0, h1, e, kol, m) => plyta(P, [[u0, h0], [u1, h0], [u1, h1], [u0, h1]], e, kol, m);
    // bonie: rzędy bloków z fugami, co drugi przesunięty o pół bloku; omijają otwory
    const bonie = (P, h0, h1, otwory) => {
      const WYS = .62, DL = 1.35, F = .07;
      for (let h = h0, n = 0; h + .3 < h1; h += WYS, n++) {
        const g1 = Math.min(h + WYS - F, h1), pol = P.pol(h + WYS / 2) - .04;
        for (let u = -pol - (n % 2) * DL / 2; u < pol; u += DL) {
          let pola = [[Math.max(u, -pol), Math.min(u + DL - F, pol)]];
          for (const [a, b, c, e] of otwory) if (g1 > c && h < e) pola = pola.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]]);
          for (const [p, q] of pola) if (q - p > .12) pas(P, p, q, h, g1, .07, KREM);
        }
      }
    };

    // ---- parter: wnęka z klińcami i białym zwornikiem, nad nią okienko z żaluzją
    const R = 1.85, Z = 2.45, N = 11;
    bonie(dol, .55, 8.35, [[-3, 3, .5, Z + 2.55], [-.95, .95, 4.6, 7.55]]);
    pas(dol, -dol.pol(0), dol.pol(0), -.1, .5, .09, KREM);
    const luk = (r, j) => { const a = j / N * Math.PI; return [Math.cos(a) * r, Z + Math.sin(a) * r]; };
    for (let j = 0; j < N; j++) plyta(dol, [luk(R + .05, j + .07), luk(2.85, j + .07), luk(2.85, j + .93), luk(R + .05, j + .93)], .13, KREM);
    for (const s of [-1, 1]) for (let h = .55; h < Z - .1; h += .62) pas(dol, Math.min(s * (R + .05), s * 2.85), Math.max(s * (R + .05), s * 2.85), h, Math.min(h + .54, Z), .13, KREM);
    if (widoczna) {
      lico(dol, [[-R, .5], [R, .5], [R, Z]].concat(Array.from({ length: N + 1 }, (_, j) => luk(R, j)).slice(1, N), [[-R, Z]]), .012, WNEKA);
      pas(dol, -R, R, .5, .72, .14, KREM);
    } else { // bok niesfotografowany: brama jak dotąd
      lico(dol, [[-1.5, .1], [1.5, .1], [1.5, Z]].concat(Array.from({ length: N + 1 }, (_, j) => luk(1.5, j)).slice(1, N), [[-1.5, Z]]), .06, DREWNO, 'drewno');
    }
    plyta(dol, [[-.34, Z + R - .25], [.34, Z + R - .25], [.66, 6.05], [-.66, 6.05]], .16, BIEL);
    pas(dol, -.85, .85, 6.15, 7.35, .02, ZALUZJA, 'drewno');
    for (let h = 6.22; h < 7.3; h += .17) pas(dol, -.8, .8, h, h + .08, .05, ZALUZJA, 'drewno');

    // ---- naczółek z białymi gzymsami
    { const P = sciana(() => .95), w = P.pol(9.1) + .3, s = 2.3 / w;
      g.poly('wz_tynk', [P(-w, 9.1, .42), P(w, 9.1, .42), P(0, 11.4, .42)], null, null, KREM);
      for (const [a, b] of [[[-w - .15, 9.02], [0, 11.4]], [[0, 11.4], [w + .15, 9.02]]]) {
        const pkt = [a, b, [b[0], b[1] + .34], [a[0], a[1] + .34]];
        g.poly('wz_tynk', pkt.map(([u, h]) => P(u, h, .6)), null, null, BIEL);
        g.poly('wz_tynk', [P(a[0], a[1], .42), P(b[0], b[1], .42), P(b[0], b[1], .6), P(a[0], a[1], .6)], null, null, BIEL);
        g.poly('wz_metal', [P(a[0], a[1] + .34, .6), P(b[0], b[1] + .34, .6), P(b[0], b[1] + .34, -.9), P(a[0], a[1] + .34, -.9)], null, null, BLACHA);
      }
      lico(P, [[-w + .1 / s, 9.02], [w - .1 / s, 9.02], [w - .1 / s, 9.18], [-w + .1 / s, 9.18]], .5, BIEL);
    }

    // ---- wyższa kondygnacja: bonie, okienko, półkoliste okno z żaluzjami
    bonie(trzon, 9.35, 16.85, [[-.85, .85, 12.3, 13.5]]);
    pas(trzon, -.65, .65, 12.5, 13.3, .03, ZALUZJA, 'drewno');
    for (let h = 12.56; h < 13.25; h += .16) pas(trzon, -.6, .6, h, h + .08, .07, ZALUZJA, 'drewno');
    bonie(trzon, 17.45, 21, [[-2.75, 2.75, 17.4, 20.3]]);
    { const M = 16, p = (r, j) => { const a = j / M * Math.PI; return [Math.cos(a) * r, 17.55 + Math.sin(a) * r]; };
      lico(trzon, Array.from({ length: M + 1 }, (_, j) => p(2.15, j)), .03, ZALUZJA, 'drewno');
      for (let h = 17.62; h < 19.55; h += .22) { const w = Math.sqrt(2.1 ** 2 - (h - 17.55) ** 2); pas(trzon, -w, w, h, h + .1, .09, ZALUZJA, 'drewno'); }
      for (let j = 0; j < M; j++) plyta(trzon, [p(2.15, j), p(2.65, j), p(2.65, j + 1), p(2.15, j + 1)], .16, BIEL);
    }
    // ząbki pod gzymsem
    { const P = sciana(() => .93), w = P.pol(21.8); for (let u = -w + .15; u < w - .3; u += .6) pas(P, u, u + .3, 21.62, 21.98, .2, BIEL); }

    // ---- balustrada galeryjki
    { const P = sciana(() => .99), w = P.pol(22.75) - .06;
      for (let u = -w; u <= w + .01; u += w / 9) pas(P, u - .022, u + .022, 22.75, 23.85, -.02, ZELAZO, 'wz_metal');
      for (const h of [23.3, 23.85]) g.poly('wz_metal', [P(-w, h, -.02), P(w, h, -.02), P(w, h + .06, -.02), P(-w, h + .06, -.02)], null, null, ZELAZO);
    }
    // ---- biały kwadrat na górnej kondygnacji
    pas(gora, -.62, .62, 24.9, 26.15, .06, BIEL);
  }

  // górna kondygnacja, jej gzyms i ostrosłup hełmu z gałką i krzyżem
  profil([[1, 22.75], [.96, 27.4]], KREM, 'wz_tynk', sc(.42));
  profil([[.96, 27.4], [1.04, 27.6], [1.04, 28.1]], BIEL, 'wz_tynk', sc(.42)); profil([[1.04, 28.1], [1.18, 28.6], [1.2, 29.05]], BIEL, 'wz_tynk', sc(.42));
  profil([[1.22, 29.05], [1.22, 29.2], [.3, 29.45]], BLACHA, 'wz_metal', sc(.42));
  profil([[1.1, 29.2], [1.1, 29.55], [.85, 29.65], [.45, 35.3], [.3, 35.45]], BLACHA, 'wz_metal', sc(.17));
  profil([[.2, 35.4], [.8, 35.55], [1, 35.8], [.8, 36.05], [.2, 36.2]], BLACHA, 'wz_metal', nkat(cx, cy, .34, 8));
  g.mur('wz_metal', prost(cx, cy, .09, .09, .8), z + 36.2, z + 38.4, { kol: ZELAZO }); g.mur('wz_metal', prost(cx, cy, .09, .72, .8), z + 37.7, z + 37.82, { kol: ZELAZO });
}
