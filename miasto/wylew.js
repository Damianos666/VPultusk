/** Którędy woda z rzek może się rozlać: dla każdego węzła siatki terenu najniższy stan wody, przy którym
 *  dochodzi do niego ciągłą drogą od koryta. Zagłębienie odcięte wyższym gruntem zostaje suche, dopóki woda go nie przeleje. */
export function progiWylewu(h, nx, ny) {
  const p = new Float32Array(nx * ny).fill(Infinity), kolejka = []; // kopiec [próg, węzeł]
  const dodaj = (v, i) => { let k = kolejka.push([v, i]) - 1; for (let r; k && kolejka[r = (k - 1) >> 1][0] > v; k = r) [kolejka[k], kolejka[r]] = [kolejka[r], kolejka[k]]; };
  const zdejmij = () => { const a = kolejka[0], z = kolejka.pop(); if (kolejka.length) { kolejka[0] = z; for (let k = 0; ;) { let m = k; for (const d of [2 * k + 1, 2 * k + 2]) if (d < kolejka.length && kolejka[d][0] < kolejka[m][0]) m = d; if (m === k) break; [kolejka[k], kolejka[m]] = [kolejka[m], kolejka[k]]; k = m; } } return a; };
  h.forEach((v, i) => { if (v <= 0) { p[i] = 0; dodaj(0, i); } }); // koryto i to, co dziś stoi w wodzie
  while (kolejka.length) {
    const [v, i] = zdejmij(), x = i % nx;
    for (const j of [x ? i - 1 : -1, x < nx - 1 ? i + 1 : -1, i - nx, i + nx]) if (j >= 0 && j < p.length && p[j] === Infinity) { p[j] = Math.max(v, h[j]); dodaj(p[j], j); }
  }
  return p;
}
