// Bazylika z zewnątrz w 2026 r.: okna z obramieniami, gzymsy, rury spustowe, ceglany cokół transeptu.
// Południowa strona według zdjęć z Mapillary z 2024 r.; północną i wschodnią przyjęto przez analogię (brak zdjęć).
import { prost } from './bryly.js';

export const KOL_BIEL = [.71, .715, .71], KOL_GZYMS = [.84, .84, .81], MIEDZ = [.115, .185, .15];
const OPASKA = [.6, .61, .6];
const SZYBA = [.3, .33, .37], OLOW = [.16, .17, .17], RURA = [.07, .09, .085], CEGLA = [.92, .86, .8];

const ccw = r => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? [...r].reverse() : r;
// ściana od a do b (wnętrze po lewej): t wzdłuż niej, e na zewnątrz
export function sciana(g, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const P = (t, h, e) => [a[0] + u[0] * t + u[1] * e, h, -(a[1] + u[1] * t - u[0] * e)];
  const wachlarz = n => Array.from({ length: n - 2 }, (_, i) => [0, i + 1, i + 2]).flat(); // wielokąt wypukły
  const pole = (m, pkt, e, kol) => g.poly(m, pkt.map(([t, h]) => P(t, h, e)), null, null, kol, wachlarz(pkt.length));
  const plyta = (m, pkt, e, kol) => { pole(m, pkt, e, kol); pkt.forEach((p, i) => { const q = pkt[(i + 1) % pkt.length]; g.poly(m, [P(p[0], p[1], 0), P(q[0], q[1], 0), P(q[0], q[1], e), P(p[0], p[1], e)], null, null, kol); }); };
  const pas = (m, t0, t1, h0, h1, e, kol) => plyta(m, [[t0, h0], [t1, h0], [t1, h1], [t0, h1]], e, kol);
  return { L, P, pole, plyta, pas };
}

// okno łukowe (albo okrągłe, gdy wys = 0): szyba w ołowiane pola i wystające obramienie
// o: barwa obramienia i szprosów, płaskie nadproże zamiast łuku, e: wysunięcie szyby
export function okno(S, t, h0, wys, w, kratka = true, o = {}) {
  const { opaska = OPASKA, kraty = OLOW, m = 'wz_metal', plaskie = false, e = .025 } = o;
  if (plaskie) {
    S.pole('wz_szklo', [[t - w / 2, h0], [t + w / 2, h0], [t + w / 2, h0 + wys], [t - w / 2, h0 + wys]], e, SZYBA);
    for (const s of [-1, 1]) S.pas('wz_tynk', t + s * w / 2 - (s < 0 ? .16 : 0), t + s * w / 2 + (s > 0 ? .16 : 0), h0, h0 + wys, .15, opaska);
    S.pas('wz_tynk', t - w / 2 - .16, t + w / 2 + .16, h0 + wys, h0 + wys + .2, .17, opaska); S.pas('wz_tynk', t - w / 2 - .22, t + w / 2 + .22, h0 - .12, h0, .22, opaska);
    for (const x of [-w / 2 + .04, 0, w / 2 - .04]) S.pas(m, t + x - .035, t + x + .035, h0, h0 + wys, e + .03, kraty);
    for (const h of [h0 + .04, h0 + wys * .64, h0 + wys - .04]) S.pas(m, t - w / 2, t + w / 2, h - .035, h + .035, e + .03, kraty);
    return;
  }
  const R = w / 2, okragle = wys === 0, hs = okragle ? h0 + R : h0 + wys - R, N = okragle ? 20 : 12, kat = okragle ? Math.PI * 2 : Math.PI;
  const p = (r, i) => { const a = i / N * kat; return [t + Math.cos(a) * r, hs + Math.sin(a) * r]; };
  const obrys = okragle ? Array.from({ length: N }, (_, i) => p(R, i)) : [[t - R, h0], [t + R, h0], ...Array.from({ length: N + 1 }, (_, i) => p(R, i))];
  S.pole('wz_szklo', obrys, e, SZYBA);
  for (let i = 0; i < N; i++) S.plyta('wz_tynk', [p(R, i), p(R + .2, i), p(R + .2, i + 1), p(R, i + 1)], .17, opaska);
  if (!okragle) { for (const s of [-1, 1]) S.pas('wz_tynk', t + s * R + (s < 0 ? -.2 : 0), t + s * R + (s < 0 ? 0 : .2), h0, hs, .17, opaska); S.pas('wz_metal', t - R - .24, t + R + .24, h0 - .12, h0, .2, MIEDZ); }
  if (!kratka) return;
  for (let x = -R + w / 4; x < R - .05; x += w / 4) S.pas(m, t + x - .018, t + x + .018, okragle ? hs - Math.sqrt(R * R - x * x) : h0, hs + Math.sqrt(R * R - x * x), e + .02, kraty);
  for (let h = (okragle ? hs - R : h0) + .42; h < (okragle ? hs + R : hs) - .1; h += .42) { const r = okragle || h > hs ? Math.sqrt(Math.max(0, R * R - (h - hs) ** 2)) : R; S.pas(m, t - r, t + r, h - .018, h + .018, e + .02, kraty); }
}

/** Okna i detale bazyliki. r: obrys naw bocznych, n: nawa główna, pr: prezbiterium, kaplice: ośmiokąty przy fasadzie, P(s, t): punkt w osi kościoła. */
export function kolegiataDzis(g, { r, n, pr, kaplice, transepty, P, z, os }) {
  const wzdluz = (a, b) => Math.abs(Math.cos(Math.atan2(b[1] - a[1], b[0] - a[0]) - os)) > .93;
  const boki = (ring, f) => ccw(ring).forEach((a, i, q) => { const b = q[(i + 1) % q.length], S = sciana(g, a, b); if (S.L > .4) f(S, a, b); });
  const rowno = (S, co, f) => { const k = Math.max(1, Math.round(S.L / co)); for (let i = 0; i < k; i++) f((i + .5) * S.L / k, i); };
  const gzyms = (S, h) => { S.pas('wz_tynk', -.05, S.L + .05, h - .42, h - .2, .1, KOL_GZYMS); S.pas('wz_tynk', -.1, S.L + .1, h - .2, h, .22, KOL_GZYMS); S.pas('wz_metal', -.12, S.L + .12, h, h + .07, .27, MIEDZ); };
  const rura = (S, t, h0, h1) => { S.pas('wz_metal', t - .07, t + .07, h0, h1, .17, RURA); S.pas('wz_metal', t - .14, t + .14, h1 - .35, h1, .24, RURA); };
  const srodek = P(24, 0), transept = (a, b) => transepty.some(q => [a, b].every(p => Math.max(...q.map(c => Math.hypot(c[0] - p[0], c[1] - p[1]))) < 13.5));

  // nawy boczne: małe okrągłe okna w długich ścianach, gdzie indziej niewielkie łukowe
  boki(r, (S, a, b) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = (m[0] - P(0, 0)[0]) * Math.cos(os) + (m[1] - P(0, 0)[1]) * Math.sin(os);
    gzyms(S, z + 7.6);
    if (s < 9 || S.L < 2.6 || transept(a, b)) return; // fasada z kaplicami i transepty mają własne okna
    if (wzdluz(a, b) && s < 36) rowno(S, 5.2, t => okno(S, t, z + 2.6, 0, 1.15));
    else rowno(S, 4.4, t => okno(S, t, z + 2.4, 2.6, 1.05));
  });
  // nawa główna: małe łukowe okna wysoko pod okapem, rury spustowe między nimi
  boki(n, (S, a, b) => { if (!wzdluz(a, b)) return; gzyms(S, z + 14.6); rowno(S, 5.2, (t, i) => { okno(S, t, z + 10.4, 2.2, 1.1); if (i % 2) rura(S, t + 2.6, z + 8.6, z + 14.4); }); });
  // prezbiterium (bez zdjęć): wysokie okna jak dotąd
  boki(pr, (S, a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((m[0] - P(0, 0)[0]) * Math.cos(os) + (m[1] - P(0, 0)[1]) * Math.sin(os) < 44) return; gzyms(S, z + 14.6); if (S.L > 2.4) rowno(S, 4.6, t => okno(S, t, z + 4.6, 6.4, 1.35)); });
  // kaplice przy fasadzie
  for (const q of kaplice) boki(q, S => { if (S.L > 2.4) okno(S, S.L / 2, z + 2.6, 4.2, 1.2); });
  // transepty: dwa małe okna jedno nad drugim, pod nimi odsłonięta cegła
  for (const q of transepty) boki(q, (S, a, b) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (Math.hypot(m[0] - srodek[0], m[1] - srodek[1]) < 1 || S.L < 3) return;
    gzyms(S, z + 11.5);
    const zewn = wzdluz(a, b) && Math.abs(-(m[0] - P(0, 0)[0]) * Math.sin(os) + (m[1] - P(0, 0)[1]) * Math.cos(os)) > 12;
    if (zewn) { okno(S, S.L / 2, z + 4.1, 1.9, 1.05); okno(S, S.L / 2, z + 7.1, 1.9, 1.05); rura(S, S.L - .35, z, z + 11.2); }
    S.pas('cegla', -.08, S.L + .08, z, z + 2.9, .09, CEGLA); S.pas('wz_metal', -.12, S.L + .12, z + 2.9, z + 3.05, .2, MIEDZ);
  });
  // fasada: dwa duże okna w osi, przed płaskimi niszami z bryly.js
  okno(sciana(g, P(-3.86, 5.6), P(-3.86, -5.6)), 5.6, z + 5.7, 2.5, 2);
  okno(sciana(g, P(1.09, 6.4), P(1.09, -6.4)), 6.4, z + 10.6, 3.1, 3.1);
  // tablica na cokole południowego transeptu
  const T = sciana(g, P(32.5, -13.5), P(41.5, -13.5));
  T.pas('wz_kamien', 2, 3.3, z + 1.55, z + 2.45, .16, [.5, .45, .4]);
}
