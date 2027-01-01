// Dzisiejszy Most Świętojański według zdjęć z 2020 i 2025 r. (Dysk „Mosty i kanały”): płaski pomost, betonowe podpory,
// czarna balustrada z pionowych prętów i szare słupki. Wymiary oszacowane; rur pod mostem i tablic z nazwą nie ma.
const BETON = [.66, .64, .6], SLUPEK = [.72, .73, .74], CZARNY = [.1, .11, .12];

/** `P(t, s, dh)` – punkt na pomoście (t 0..1 wzdłuż, s w bok); `w` – połowa szerokości, `kat` – kierunek, `dl` – długość. */
export function mostSwietojanski(g, P, w, kat, dl, slupki = true) { // bez słupków: sama czarna balustrada (Most Benedyktyński)
  const c = Math.cos(kat), s = Math.sin(kat);
  const kostka = (t, b, a, d, h0, h1, mat, kol) => { // pudło: a wzdłuż mostu, d w poprzek, wysokości względem pomostu
    const q = P(t, b, 0), x = q[0], y = -q[2], O = [[-a, -d], [a, -d], [a, d], [-a, d]].map(([u, v]) => [x + (u * c - v * s) / 2, y + (u * s + v * c) / 2]);
    g.mur(mat, O, q[1] + h0, q[1] + h1, { kol, od: -9 }); g.plaski(mat, O, q[1] + h1, kol);
  };
  const pas = (t0, t1, b, h0, h1, mat, kol) => { const v = [P(t0, b, h0), P(t1, b, h0), P(t1, b, h1), P(t0, b, h1)], uv = [[0, 9], [3, 9], [3, 9 + h1 - h0], [0, 9 + h1 - h0]]; g.poly(mat, v, uv, null, kol); g.poly(mat, [...v].reverse(), uv, null, kol); };
  const N = 8, pola = Math.max(4, Math.round(dl / 2.6));
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N;
    g.poly('papa', [P(a, -w, 0), P(b, -w, 0), P(b, w, 0), P(a, w, 0)], null, null, [.9, .9, .88]);
    g.poly('tynk', [P(b, -w, -.55), P(a, -w, -.55), P(a, w, -.55), P(b, w, -.55)], null, null, BETON); // spód
    for (const bok of [-w, w]) pas(a, b, bok, -.55, .1, 'tynk', BETON); }
  for (const bok of [-w + .12, w - .12]) {
    for (let i = 0; i <= pola; i++) { const t = i / pola; if (slupki) { kostka(t, bok, .24, .24, 0, 1.12, 'tynk', SLUPEK); kostka(t, bok, .14, .14, 1.12, 1.24, 'blacha', CZARNY); } else kostka(t, bok, .1, .1, 0, 1.12, 'blacha', CZARNY); }
    for (let i = 0; i < pola; i++) { const a = i / pola, b = (i + 1) / pola, ile = Math.round(dl / pola / .17);
      pas(a, b, bok, 1, 1.08, 'blacha', CZARNY); pas(a, b, bok, .14, .19, 'blacha', CZARNY);
      for (let j = 1; j < ile; j++) { const t = a + (b - a) * j / ile; pas(t - .018 / dl, t + .018 / dl, bok, .19, 1, 'blacha', CZARNY); } }
  }
  for (const t of [.06, .68, .94]) { const q = P(t, 0, 0); kostka(t, 0, t === .68 ? .8 : 1.6, w * 2 - .3, -q[1] - 3, -.55, 'tynk', BETON); } // przyczółki i filar
}

// Kładka do Popław (od 2015 r.) według zdjęć z 2016 i 2017 r.: stalowoszary dźwigar grubszy nad filarami w nurcie,
// betonowe filary z platformami na wodzie, jasna balustrada i latarnie. Liczba filarów, wysokości i strona latarni przybliżone.
const KL_A = [251.8, -308.5], KL_B = [486.3, -428.4], KL_DL = Math.hypot(KL_B[0] - KL_A[0], KL_B[1] - KL_A[1]), KL_W = 2, FILARY = 8;
const U = [(KL_B[0] - KL_A[0]) / KL_DL, (KL_B[1] - KL_A[1]) / KL_DL];
const pomostKladki = (H, t) => { const a = Math.max(H(...KL_A), 1.6) + .12, b = Math.max(H(...KL_B), 1.6) + .12; return a + (b - a) * t + Math.sin(t * Math.PI) * 4.2; };
/** Wysokość pomostu pod stopami albo null, gdy punkt nie leży na kładce. */
export function naKladce(H, x, y) {
  const dx = x - KL_A[0], dy = y - KL_A[1], t = (dx * U[0] + dy * U[1]) / KL_DL;
  return t < 0 || t > 1 || Math.abs(dy * U[0] - dx * U[1]) > KL_W + .6 ? null : pomostKladki(H, t);
}
export function kladkaPoplawy(g, H) {
  const STAL = [.6, .64, .68], JASNA = [.74, .77, .8], kat = Math.atan2(U[1], U[0]);
  const XY = (t, s) => [KL_A[0] + (KL_B[0] - KL_A[0]) * t - U[1] * s, KL_A[1] + (KL_B[1] - KL_A[1]) * t + U[0] * s];
  const P = (t, s, dh) => { const [x, y] = XY(t, s); return [x, pomostKladki(H, t) + dh, -y]; };
  const kostka = (t, s, a, d, h0, h1, mat, kol) => { const [x, y] = XY(t, s), O = [[-a, -d], [a, -d], [a, d], [-a, d]].map(([u, v]) => [x + (u * U[0] - v * U[1]) / 2, y + (u * U[1] + v * U[0]) / 2]); g.mur(mat, O, h0, h1, { kol, od: -9 }); g.plaski(mat, O, h1, kol); };
  const pas = (a, b, s, da0, db0, da1, db1, mat, kol) => { const v = [P(a, s, da0), P(b, s, db0), P(b, s, db1), P(a, s, da1)], uv = [[0, 9], [3, 9], [3, 10], [0, 10]]; g.poly(mat, v, uv, null, kol); g.poly(mat, [...v].reverse(), uv, null, kol); };
  const filary = Array.from({ length: FILARY }, (_, i) => (i + 1) / (FILARY + 1)), wNurcie = filary.filter(t => H(...XY(t, 0)) < -.3);
  const gruby = t => .9 + Math.max(0, ...wNurcie.map(f => 1.2 * (1 - Math.abs(t - f) * KL_DL / 9))); // wysokość dźwigara
  const N = 108;
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, ga = gruby(a), gb = gruby(b);
    g.poly('papa', [P(a, -KL_W, 0), P(b, -KL_W, 0), P(b, KL_W, 0), P(a, KL_W, 0)], null, null, [.8, .8, .8]);
    for (const s of [-KL_W, KL_W]) pas(a, b, s, -.25, -.25, .08, .08, 'tynk', JASNA);
    for (const s of [-1.4, 1.4]) pas(a, b, s, -ga, -gb, -.25, -.25, 'blacha', STAL);
    g.poly('blacha', [P(b, -1.4, -gb), P(a, -1.4, -ga), P(a, 1.4, -ga), P(b, 1.4, -gb)], null, null, STAL);
    g.poly('blacha', [P(b, -KL_W, -.25), P(a, -KL_W, -.25), P(a, KL_W, -.25), P(b, KL_W, -.25)], null, null, STAL);
    for (const s of [-KL_W + .08, KL_W - .08]) for (const h of [.45, .75, 1.15]) pas(a, b, s, h, h, h + .07, h + .07, 'blacha', JASNA); }
  const slupki = Math.round(KL_DL / 2);
  for (let i = 0; i <= slupki; i++) for (const s of [-KL_W + .08, KL_W - .08]) { const t = i / slupki, h = pomostKladki(H, t); kostka(t, s, .09, .09, h, h + 1.22, 'blacha', JASNA); }
  for (let t = .05; t < 1; t += .1) { const h = pomostKladki(H, t); kostka(t, KL_W - .02, .1, .1, h, h + 4, 'blacha', STAL); kostka(t, KL_W - .25, .18, .5, h + 3.9, h + 4.05, 'blacha', STAL); }
  for (const t of filary) { const woda = H(...XY(t, 0)) < -.3, gora = pomostKladki(H, t) - gruby(t);
    kostka(t, 0, 1.4, 3, -4, gora, 'tynk', [.72, .71, .68]); if (woda) kostka(t, 0, 4.2, 6, -.2, .45, 'tynk', [.76, .74, .7]); }
}
