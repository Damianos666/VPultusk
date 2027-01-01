// Dzisiejszy Most Świętojański według zdjęć z 2020 i 2025 r. (Dysk „Mosty i kanały”): płaski pomost, betonowe podpory,
// czarna balustrada z pionowych prętów i szare słupki. Wymiary oszacowane; rur pod mostem i tablic z nazwą nie ma.
const BETON = [.66, .64, .6], SLUPEK = [.72, .73, .74], CZARNY = [.1, .11, .12];

/** `P(t, s, dh)` – punkt na pomoście (t 0..1 wzdłuż, s w bok); `w` – połowa szerokości, `kat` – kierunek, `dl` – długość. */
export function mostSwietojanski(g, P, w, kat, dl) {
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
    for (let i = 0; i <= pola; i++) { const t = i / pola; kostka(t, bok, .24, .24, 0, 1.12, 'tynk', SLUPEK); kostka(t, bok, .14, .14, 1.12, 1.24, 'blacha', CZARNY); }
    for (let i = 0; i < pola; i++) { const a = i / pola, b = (i + 1) / pola, ile = Math.round(dl / pola / .17);
      pas(a, b, bok, 1, 1.08, 'blacha', CZARNY); pas(a, b, bok, .14, .19, 'blacha', CZARNY);
      for (let j = 1; j < ile; j++) { const t = a + (b - a) * j / ile; pas(t - .018 / dl, t + .018 / dl, bok, .19, 1, 'blacha', CZARNY); } }
  }
  for (const t of [.06, .68, .94]) { const q = P(t, 0, 0); kostka(t, 0, t === .68 ? .8 : 1.6, w * 2 - .3, -q[1] - 3, -.55, 'tynk', BETON); } // przyczółki i filar
}
