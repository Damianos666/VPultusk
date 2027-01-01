// Zamek (Dom Polonii) po 2000 r.: wnęki okienne w murze, krużganek na dziedzińcu, wieża zegarowa, lukarny i kominy.
// Wzór: zdjęcia z Wikimedia Commons z lat 2008–2026 (miasto/foto/stare/zamek-*). Wysokości i rozstaw okien na oko;
// układ ścian z obrysu OpenStreetMap. Most, wieżyczki, fronton i scena są w zamek.js.
import * as T from './vendor/three.min.js';
import { warsztat } from './kosciol.js';
import { dachowka } from './kaplica.js';

const TYNK = 'tynk|#e6dcc0', BIEL = 'tynk|#f1ede0', BLEDY = 'tynk|#d9d2bc', COKOL = 'kamien|#8d877a', SZKLO = 'szklo|#2c3038';
const DREWNO = 'metal|#5a2f1c', RYNNA = 'metal|#4b4a47', BLACHA = 'metal|#6f7f78', ZELAZO = 'metal|#23211f', FLAGA = 'metal|#c3162e';
const HG = 8; // okap nad przyziemiem
const WIEZA = { x: 190.2, y: -149, r: 3.75, obrot: 1.42, hg: 19.2 };

export function zamekNowy(H, dane) {
  const b = dane.buildings.find(b => b.m === 'zamek'), r = [];
  for (let i = 0; i < b.p.length; i += 2) r.push([b.p[i] / 10, b.p[i + 1] / 10]);
  const wys = r.map(p => H(p[0], p[1])), zg = wys.reduce((s, h) => s + h, 0) / r.length, dol = Math.min(...wys) - zg - .6;
  const w = warsztat([0, 0], [1, 0], [0, 1], zg, { TYNK, COKOL });
  const { P, sciana, polac, pret, dodaj, zbuduj } = w;

  const prost = (x, h0, h1, sz) => [[x - sz / 2, h0], [x + sz / 2, h0], [x + sz / 2, h1], [x - sz / 2, h1]];
  /** Otwór z nadprożem w łuku: nasada hs, strzałka f; `ostry` – łuk ostry. */
  const luk = (x, h0, hs, sz, f, ostry) => [[x - sz / 2, h0], [x + sz / 2, h0], ...Array.from({ length: 11 }, (_, i) => {
    const t = 1 - i / 5, u = Math.abs(t); return [x + t * sz / 2, hs + f * (ostry ? 1 - u ** 1.6 : Math.sqrt(1 - t * t))];
  })];
  /** Okno we wnęce: rama, szyby, szprosy, parapet. */
  const okno = (F, x, h0, h1, sz, f = 0) => {
    const o = f ? luk(x, h0, h1 - f, sz, f) : prost(x, h0, h1, sz), g = F.wneka(o, .28) ? .28 : 0, hs = h1 - f;
    F.plyta(DREWNO, o, -g, .02 - g); F.plyta(SZKLO, f ? luk(x, h0 + .07, hs - .03, sz - .14, f) : prost(x, h0 + .07, h1 - .07, sz - .14), -g, .04 - g);
    F.pas(DREWNO, x - .035, x + .035, h0, h1 - .04, .04 - g, .08 - g);
    for (const q of [.38, .68]) F.pas(DREWNO, x - sz / 2, x + sz / 2, h0 + (hs - h0) * q - .025, h0 + (hs - h0) * q + .025, .04 - g, .07 - g);
    F.pas(COKOL, x - sz / 2 - .14, x + sz / 2 + .14, h0 - .13, h0 - .02, -g, .14);
  };
  /** Ślepy łuk nad oknem piętra, jak na elewacjach zewnętrznych. */
  const slepy = (F, x, h, sz) => { const p = i => [x + Math.cos(i / 10 * Math.PI) * sz / 2, h + Math.sin(i / 10 * Math.PI) * .45]; for (let i = 0; i < 10; i++) F.plyta(BIEL, [p(i), p(i + 1), [p(i + 1)[0], p(i + 1)[1] + .11], [p(i)[0], p(i)[1] + .11]], 0, .09); F.pas(BIEL, x - .1, x + .1, h + .42, h + .75, 0, .11); };
  const gzymsy = F => { const p = F.L / 2; F.pas(COKOL, -p - .05, p + .05, dol, .45, 0, .08); F.pas(BIEL, -p - .06, p + .06, 3.75, 3.92, 0, .11); F.pas(BIEL, -p - .08, p + .08, HG - .55, HG - .25, 0, .18); F.pas(BIEL, -p - .16, p + .16, HG - .25, HG + .04, 0, .36); };
  const rynna = (F, x) => pret(F.S(x, .1, .16), F.S(x, HG - .2, .16), .065, RYNNA);

  const zwykla = (a, c, dwor) => {
    const F = sciana(a, c); F.lico(TYNK, -F.L / 2, F.L / 2, dol, HG); gzymsy(F);
    if (F.L < 2.4) return;
    const n = Math.max(1, Math.round(F.L / 3.1)), k = F.L / n, sz = Math.min(1.15, k - .9);
    for (let i = 0; i < n; i++) {
      const x = -F.L / 2 + (i + .5) * k;
      okno(F, x, 1.05, 2.85, sz, .14); okno(F, x, 4.65, 6.7, sz);
      if (dwor) F.pas(BIEL, x - sz / 2 - .2, x + sz / 2 + .2, 6.9, 7.02, 0, .13); else slepy(F, x, 6.78, sz + .3);
      if (F.S(x, -1.2, .3).y > H(F.S(x, 0, .6).x, -F.S(x, 0, .6).z) + .1) okno(F, x, -1.9, -.75, sz); // przyziemie od strony skarpy
    }
    if (F.L > 9) { rynna(F, -F.L / 2 + .25); }
  };
  /** Skrzydło z krużgankiem od dziedzińca: dołem ostrołukowe arkady, piętrem loggia z balustradą. */
  const kruzganek = (a, c) => {
    const F = sciana(a, c), L = F.L, n = Math.round(L / 2.85), k = L / n;
    F.lico(TYNK, -L / 2, L / 2, dol, HG); F.pas(COKOL, -L / 2, L / 2, dol, .4, 0, .08);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (i + .5) * k, sz = k - .55;
      // arkada: głęboka wnęka, w niej przeszklenie w ostrym łuku
      if (F.wneka(luk(x, .05, 2.2, sz, 1.5, true), .75)) {
        F.plyta(DREWNO, luk(x, .05, 2.15, sz - .3, 1.3, true), -.75, -.71); F.plyta(SZKLO, luk(x, .16, 2.12, sz - .5, 1.18, true), -.75, -.69);
        F.pas(DREWNO, x - .04, x + .04, .1, 3.25, -.69, -.65); F.pas(DREWNO, x - sz / 2 + .2, x + sz / 2 - .2, 1.35, 1.43, -.69, -.65);
      }
      // loggia
      if (F.wneka(prost(x, 4.45, 7.05, k - .42), .8)) {
        F.plyta(DREWNO, prost(x, 4.5, 6.75, k - .75), -.8, -.76); F.plyta(SZKLO, prost(x, 4.6, 6.65, k - .9), -.8, -.74);
        F.pas(DREWNO, x - .04, x + .04, 4.5, 6.75, -.74, -.7);
      }
      const x0 = x - k / 2 + .21, x1 = x + k / 2 - .21;
      F.pas(DREWNO, x0, x1, 5.35, 5.46, -.1, -.02); F.pas(DREWNO, x0, x1, 4.52, 4.6, -.1, -.02);
      for (let q = x0 + .12; q < x1 - .06; q += .17) F.pas(DREWNO, q - .022, q + .022, 4.55, 5.38, -.08, -.04);
    }
    for (let i = 0; i <= n; i++) { const x = -L / 2 + i * k; F.pas(BIEL, Math.max(-L / 2, x - .17), Math.min(L / 2, x + .17), 4.25, 7.2, 0, .14); }
    F.pas(TYNK, -L / 2, L / 2, 3.95, 4.42, 0, .42); F.pas(BIEL, -L / 2 - .05, L / 2 + .05, 7.15, 7.5, 0, .55); F.pas(TYNK, -L / 2 - .1, L / 2 + .1, 7.5, HG + .05, 0, .8);
    rynna(F, -L / 2 + .3);
  };
  const ostatni = r.length - 1;
  for (let i = 0; i <= ostatni; i++) {
    const a = r[i], c = r[i === ostatni ? 0 : i + 1];
    if (i === 40) continue; // ścianę z bramą zastępuje ryzalit
    if (i === 18 || i === 19) kruzganek(a, c); else zwykla(a, c, i >= 20 && i <= 27);
  }

  // ryzalit z bramą: łukowe drzwi, trzy okna piętra we wnękach, dwa na dole, boniowanie
  {
    const F = sciana([228.2, -99.72], [214.8, -99.72]), p = F.L / 2;
    F.lico(TYNK, -p, p, dol, HG);
    for (const s of [-1, 1]) sciana(s < 0 ? [228.2, -100.5] : [214.8, -99.72], s < 0 ? [228.2, -99.72] : [214.8, -100.5]).lico(TYNK, -.39, .39, dol, HG);
    if (F.wneka(luk(0, 0, 2.15, 2.5, 1.25), .45)) { F.plyta(DREWNO, luk(0, 0, 2.15, 2.5, 1.25), -.45, -.41); for (let x = -.95; x < 1; x += .38) F.pas(ZELAZO, x - .012, x + .012, .05, 2.1 + Math.sqrt(1.5625 - x * x), -.41, -.39); }
    for (const x of [-4.4, 0, 4.4]) { okno(F, x, 4.55, 6.6, 1.2); slepy(F, x, 6.68, 1.75); }
    for (const x of [-4.4, 4.4]) okno(F, x, 1.1, 2.9, 1.15, .14);
    for (let h = .55; h < 7.4; h += .55) for (const [x0, x1] of [[-p, -5.15], [-3.65, -1.7], [1.7, 3.65], [5.15, p]]) F.pas(BLEDY, x0, x1, h, h + .05, 0, .012);
    F.pas(COKOL, -p, -1.65, dol, .45, 0, .08); F.pas(COKOL, 1.65, p, dol, .45, 0, .08);
  }

  // dach: połacie z obrysu, każda z dachówką ułożoną wzdłuż okapu
  const V = b.v, troj = [];
  for (let i = 0; i < b.f.length; i += 3) {
    const t = [0, 1, 2].map(j => { const k = b.f[i + j]; return [V[k * 3] / 10, V[k * 3 + 1] / 10, HG + V[k * 3 + 2] / 10 * .95]; });
    troj.push(t);
    const q = [0, 1, 2].map(j => [t[j], t[(j + 1) % 3], t[(j + 2) % 3]]).sort((m, n) => Math.abs(m[0][2] - m[1][2]) - Math.abs(n[0][2] - n[1][2]))[0];
    polac(...q.map(p => P(p[0], p[1], p[2])));
  }
  const naDachu = (x, y) => { for (const [a, c, d] of troj) { const D = (c[1] - d[1]) * (a[0] - d[0]) + (d[0] - c[0]) * (a[1] - d[1]); if (Math.abs(D) < 1e-6) continue; const u = ((c[1] - d[1]) * (x - d[0]) + (d[0] - c[0]) * (y - d[1])) / D, v = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / D; if (u >= -.001 && v >= -.001 && u + v <= 1.001) return u * a[2] + v * c[2] + (1 - u - v) * d[2]; } return null; };

  // lukarny wzdłuż okapów i kominy przy kalenicy
  const uzyte = [];
  const wolne = (x, y, d) => Math.hypot(x - WIEZA.x, y - WIEZA.y) > 6 && !uzyte.some(([u, v]) => Math.hypot(u - x, v - y) < d);
  for (let i = 0; i <= ostatni; i++) {
    const a = r[i], c = r[i === ostatni ? 0 : i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (L < 8 || i === 40) continue;
    const u = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], n = [u[1], -u[0]], ile = Math.floor(L / 6.5) || 1;
    for (let j = 0; j < ile; j++) {
      const t = (j + .5) * L / ile, xy = e => [a[0] + u[0] * t - n[0] * e, a[1] + u[1] * t - n[1] * e];
      const [x, y] = xy(1.5), h = naDachu(x, y), tyl = naDachu(...xy(3));
      if (h !== null && tyl !== null && tyl > h + .4 && wolne(x, y, 4)) {
        uzyte.push([x, y]);
        const h0 = h - .35, h1 = h0 + 1.35, F = sciana([x - u[0] * .7, y - u[1] * .7], [x + u[0] * .7, y + u[1] * .7]);
        F.pas(BIEL, -.65, .65, h0, h1, -1.5, 0); F.pas(DREWNO, -.36, .36, h0 + .3, h1 - .15, 0, .03); F.pas(SZKLO, -.3, .3, h0 + .36, h1 - .21, 0, .05); F.pas(DREWNO, -.025, .025, h0 + .36, h1 - .21, .05, .07);
        F.plyta(BIEL, [[-.8, h1], [.8, h1], [0, h1 + .6]], -.1, .1);
        for (const s of [-1, 1]) { const q = [F.S(s * .85, h1 - .02, .16), F.S(0, h1 + .66, .16), F.S(0, h1 + .66, -2.1), F.S(s * .85, h1 - .02, -2.1)]; polac(...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); }
      }
      const [kx, ky] = [a[0] + u[0] * (t + 1.9) - n[0] * 4.6, a[1] + u[1] * (t + 1.9) - n[1] * 4.6], kh = naDachu(kx, ky);
      if (kh !== null && j % 2 === 0 && wolne(kx, ky, 3)) {
        uzyte.push([kx, ky]);
        const K = sciana([kx - u[0] * .5, ky - u[1] * .5], [kx + u[0] * .5, ky + u[1] * .5]);
        K.pas(TYNK, -.45, .45, kh - .5, kh + 1.7, -.3, .3); K.pas(BLACHA, -.6, .6, kh + 1.7, kh + 1.88, -.45, .45);
      }
    }
  }

  // wieża zegarowa: ośmiobok, wysokie białe wsporniki pod okapem, hełm z dachówki, maszt z flagą
  {
    const { x, y, r: R, obrot, hg } = WIEZA, n = 8, kat = i => obrot + (i + .5) / n * 2 * Math.PI, pkt = (i, q) => [x + Math.cos(kat(i)) * q, y + Math.sin(kat(i)) * q];
    for (let i = 0; i < n; i++) {
      const F = sciana(pkt(i, R), pkt(i + 1, R)), p = F.L / 2, nx = Math.cos(kat(i) + Math.PI / n), ny = Math.sin(kat(i) + Math.PI / n);
      F.lico(TYNK, -p, p, dol, hg);
      if (i % 2 === 1) for (const h of [10.6, 13.8]) { F.wneka(prost(0, h, h + 1.15, .42), .3, SZKLO); }
      for (const s of [-1, 1]) okno(F, s * .5, hg - 1.45, hg - .35, .55);
      for (const q of [-p + .08, -p / 2.1, 0, p / 2.1, p - .08]) F.plyta(BIEL, [[q - .09, hg - 1.9], [q + .09, hg - 1.9], [q + .13, hg], [q - .13, hg]], 0, .32);
      F.pas(BIEL, -p - .2, p + .2, hg, hg + .3, -.2, .55);
      if (i === 3 || i === 6) { // tarcze zegara od dziedzińca i od miasta
        const cz = 15.6, rz = .95;
        F.pas(ZELAZO, -1.08, 1.08, cz - 1.08, cz + 1.08, 0, .03); F.pas(BIEL, -1.01, 1.01, cz - 1.01, cz + 1.01, 0, .045);
        for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, c = (k + 1) / 24 * 6.2832; pret(F.S(Math.cos(a) * rz, cz + Math.sin(a) * rz, .09), F.S(Math.cos(c) * rz, cz + Math.sin(c) * rz, .09), .04, ZELAZO, 4); }
        for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; pret(F.S(Math.cos(a) * .68, cz + Math.sin(a) * .68, .09), F.S(Math.cos(a) * .9, cz + Math.sin(a) * .9, .09), .028, ZELAZO, 4); }
        pret(F.S(0, cz, .12), F.S(.38, cz + .22, .12), .045, ZELAZO, 4); pret(F.S(0, cz, .13), F.S(-.06, cz + .72, .13), .03, ZELAZO, 4);
      }
    }
    for (let i = 0; i < n; i++) { // hełm: dwa spadki, łagodniejszy u okapu
      const q = (j, rr, h) => P(...pkt(j, rr), h), a = [R + .75, hg + .3], c = [R - .55, hg + 1.9], d = [.2, hg + 7.6];
      polac(q(i, ...a), q(i + 1, ...a), q(i + 1, ...c), q(i, ...c)); polac(q(i, ...c), q(i + 1, ...c), q(i + 1, ...d), q(i, ...d));
    }
    const s = (dx, h) => P(x + dx, y, h);
    pret(s(0, hg + 7.5), s(0, hg + 11.4), .05, ZELAZO); pret(s(-.8, hg + 7.9), s(.8, hg + 7.9), .05, ZELAZO);
    for (const [k, h] of [[FLAGA, 11.35], ['tynk|#f4f4f0', 10.9]]) { dodaj(k, [s(.06, hg + h - .45), s(1.7, hg + h - .6), s(1.7, hg + h - .15), s(.06, hg + h)]); }
  }

  return zbuduj('zamek', dachowka(), .1);
}
