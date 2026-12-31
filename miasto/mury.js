// Mury miejskie (od 1508 r.), baszty, brama główna i relikty w jezdni Świętojańskiej.
// Źródła: K. Wiśniewski, „Pułtuskie grody i miasta lokacyjne…”, s. 147-150 (ok. 450 m muru tylko od zachodu, grubość 1,4 m,
// wysokość 6,3 m przy zakrystii, brama na Benedyktyńskiej, baszta ok. 150 m na południe od bramy głównej, brama odchylona ok. 10°);
// W. Pela 1980 (wnęki z łukami); baszta: obrys z OpenStreetMap, karta ewidencyjna (2013), zdjęcia z 2012 i 2020 r.; zdjęcia jezdni z 26.07.2020 (fot. T. Gajewski).
// Punkty między bramą na Benedyktyńskiej, zakrystią, basztą i bramą główną są pewniejsze niż południe (liczone z samej odległości).
import * as T from './vendor/three.min.js';
import { nkat, prost, h01 } from './bryly.js';
import { mur as cegly } from './dom.js';

export const BASZTA = [-243.7, 35.15], BRAMA = [-218, -29]; // brama na osi Świętojańskiej
const ZAKR = [-266, 106], PLD = [-122, -144]; // baszta południowa 150 m od bramy głównej
const DROGA = [.502, .865]; // oś bramy: Świętojańska odchylona o ok. 10° ku północy
const CEG = [1, 1, 1], CIEM = [.66, .58, .54], KAM = [.55, .54, .5], OTW = [.07, .06, .06], CZAPA = [.62, .5, .46], BIEL = [1, .985, .94], DACH = [.62, .66, .68];
// odcinki z miastem po lewej; przerwa między nimi to ulica Benedyktyńska (brama rozebrana na początku XVII w.)
const LINIE = [[[-281, 199], [-280.6, 193]], [[-279, 182], ZAKR, BASZTA, BRAMA, PLD, [-118, -149]]];
/** Cegła murów: układ gotycki (wozówka i główka na przemian), jasna fuga, nierówne lico. */
export function materialyMurow(material) {
  const c = cegly(512, 512, 4, 18, [[164, 84, 62], [150, 74, 56], [166, 90, 67], [136, 68, 54], [170, 92, 66], [132, 70, 57], [158, 80, 58]], [178, 164, 146], 87, .5, 4, 2.6, true), s = 1.84;
  const m = material(c.barwa, c.wypukla, s, 1.12, { sciana: 1, ds: 1 }); c.szorstka.repeat.set(1 / s, 1 / s); m.roughnessMap = c.szorstka; m.roughness = 1; return { mur_cegla: m };
}
const odl = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };

/** Czy budynek schematu wchodzi w mur (wtedy go pomijamy). */
export function wMurze(b) {
  for (let i = 0; i < b.p.length; i += 2) { const p = [b.p[i] / 10, b.p[i + 1] / 10]; if (LINIE.some(L => L.some((a, j) => j + 1 < L.length && odl(p, a, L[j + 1]) < 4))) return true; }
  return false;
}

export function mury(g, H, R) {
  if (R < 1508) return;
  if (R < 1850) {
    const nizej = R >= 1700; // w XVIII w. mury częściowo rozebrano
    LINIE.forEach((L, nr) => { for (let i = 0; i + 1 < L.length; i++) {
      let a = L[i], b = L[i + 1];
      // przęsła kończą się na licu baszt i bramy
      for (const [c, r] of [[BASZTA, 3.5], [BRAMA, 4.6], [PLD, 3.8]]) { const ku = (z, ost) => { const l = Math.hypot(ost[0] - z[0], ost[1] - z[1]); return [z[0] + (ost[0] - z[0]) / l * r, z[1] + (ost[1] - z[1]) / l * r]; }; if (a === c) a = ku(a, b); if (b === c) b = ku(b, a); }
      const dl = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(dl / 6.94));
      for (let k = 0; k < n; k++) {
        const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], q = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n];
        g.cert = nr === 1 && i < 3 ? .5 : 0;
        przeslo(g, H, p, q, nizej ? 2.6 + h01(i * 9 + k, 3) * 2.6 : 6.1);
      }
    } });
    if (!nizej) { brama(g, H); basztaPld(g, H); }
  } else { // po rozbiórce: tylko krótkie odcinki po bokach baszty
    g.cert = .5;
    for (const [c, h] of [[ZAKR, 3.2], [BRAMA, 4.2]]) { const u = [c[0] - BASZTA[0], c[1] - BASZTA[1]], l = Math.hypot(...u), P = d => [BASZTA[0] + u[0] / l * d, BASZTA[1] + u[1] / l * d];
      if (R >= 1960) continue; if (c === ZAKR) przeslo(g, H, P(11), P(3.5), h); else przeslo(g, H, P(3.5), P(11), h); }
    if (R >= 1960) { // „mur wytyczający od pd.-wsch. własność kościelną” (karta zabytku): wzdłuż granicy działki 142/2, do narożnika sąsiedniego domu
      parkan(g, H, { p: [-240.4, 33.3], q: [-228.9, 41.9], ile: 5, W: 2.6, luk: 1.65 }, ['mur_cegla', CEG], ['mur_cegla', CEG]);
      for (const m of MURY_ALEJEK) parkan(g, H, m, ['tynk', BIEL], ['tynk', BIEL]);
    }
  }
  baszta(g, H, R);
}

/** Przęsło p-q (miasto po lewej): cokół z kamieni, ściana, od miasta filary i łuki wnęk, u góry prosta korona. */
function przeslo(g, H, p, q, wys) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], w = [-u[1], u[0]];
  const xy = (s, d) => [p[0] + u[0] * s + w[0] * d, p[1] + u[1] * s + w[1] * d];
  const z = Math.min(H(...p), H(...q)) - .4, T = .93, G = 1.4 /* grubość z wnękami */;
  const czworo = (s0, s1, d0, d1) => [xy(s0, d0), xy(s1, d0), xy(s1, d1), xy(s0, d1)];
  const blok = (s0, s1, d0, d1, h0, h1, kol = CEG, mat = 'mur_cegla') => { const r = czworo(s0, s1, d0, d1); g.mur(mat, r, z + h0, z + h1, { kol }); g.plaski(mat, r, z + h1, kol); };
  const P = (s, d, h) => { const a = xy(s, d); return [a[0], z + h, -a[1]]; };
  g.mur('gruz', czworo(0, l, -.14, G + .1), z, z + .75, { kol: KAM }); g.plaski('gruz', czworo(0, l, -.14, G + .1), z + .75, KAM);
  blok(0, l, 0, T, .7, wys);
  if (wys < 4.6) return; // resztka muru bez wnęk
  const ile = Math.max(1, Math.round(l / 3.47)), m = l / ile, filar = .97;
  for (let j = 0; j < ile; j++) {
    const s0 = j * m + filar, s1 = (j + 1) * m, N = 8, luk = k => 3.05 + Math.sin(k / N * Math.PI) * .6;
    blok(j * m, s0, T, G, .7, 3.9);
    g.poly('mur_cegla', [P(s1, T + .02, .75), P(s0, T + .02, .75), P(s0, T + .02, 3.05), P(s1, T + .02, 3.05)], null, null, CIEM);
    for (let k = 0; k < N * 2; k++) { const a = s0 - .1 + (s1 - s0 + .2) * k / (N * 2), b = a + (s1 - s0 + .2) / (N * 2) - .025, f = (s, o) => luk(Math.max(0, Math.min(N, (s - s0) / (s1 - s0) * N))) + o; g.poly('mur_cegla', [P(b, G + .025, f(b, 0)), P(a, G + .025, f(a, 0)), P(a, G + .025, f(a, .29)), P(b, G + .025, f(b, .29))], null, null, k % 3 ? [.9, .84, .8] : [.7, .62, .6]); } // łuk z cegieł ustawionych na rąb
    for (let k = 0; k < N; k++) { const a = s0 + (s1 - s0) * k / N, b = s0 + (s1 - s0) * (k + 1) / N;
      g.poly('mur_cegla', [P(b, G, luk(k + 1)), P(a, G, luk(k)), P(a, G, 3.9), P(b, G, 3.9)], null, null, CEG); // pachy łuku
      g.poly('mur_cegla', [P(a, T, luk(k)), P(a, G, luk(k)), P(b, G, luk(k + 1)), P(b, T, luk(k + 1))], null, null, CIEM); } // podniebienie
  }
  g.plaski('mur_cegla', czworo(0, l, T, G), z + 3.9, CEG);
  if (wys > 5.8) { blok(0, l, -.04, .55, wys, wys + .2, CZAPA); for (let s = 1.2; s < l - .6; s += 2.3) g.panel('mur_cegla', p, q, s, .14, z + 4.6, z + 5.5, OTW, 0, .01); } // strzelnice
}

// Łuk muru wokół środka baszty: kąty od a0 do a1, promień; zew – lico na zewnątrz albo do środka. Normalne gładkie.
function lico(g, C, a0, a1, r, h0, h1, zew, z, kol = CEG) {
  if (h1 - h0 < .06 || a1 - a0 < .004) return;
  const n = Math.max(1, Math.ceil((a1 - a0) / .16)), P = a => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
  for (let i = 0; i < n; i++) { let p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; if (!zew) [p, q] = [q, p]; const b = g.buf('mur_cegla'), o = b.n.length, s = zew ? 1 : -1;
    const A = P(p), B = P(q), d = zew ? 1 : -1; g.poly('mur_cegla', [[A[0], z + h0, -A[1]], [B[0], z + h0, -B[1]], [B[0], z + h1, -B[1]], [A[0], z + h1, -A[1]]], [[p * r * d, h0], [q * r * d, h0], [q * r * d, h1], [p * r * d, h1]], null, kol);
    [p, q, q, p].forEach((a, k) => { b.n[o + k * 3] = Math.cos(a) * s; b.n[o + k * 3 + 1] = 0; b.n[o + k * 3 + 2] = -Math.sin(a) * s; }); }
}
// pierścień między dwoma promieniami na jednej wysokości (półka, wierzch, nadproże); hw – wysokość na wewnętrznym brzegu
function polka(g, C, a0, a1, r0, r1, h, z, kol = CEG, hw = h, mat = 'mur_cegla') {
  const n = Math.max(1, Math.ceil((a1 - a0) / .16)), P = (a, r, w) => [C[0] + Math.cos(a) * r, z + w, -(C[1] + Math.sin(a) * r)];
  for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; g.poly(mat, [P(p, r0, hw), P(p, r1, h), P(q, r1, h), P(q, r0, hw)], null, null, kol); }
}
// wycinek pierścienia ze wszystkimi licami
function wycinek(g, C, a0, a1, r0, r1, h0, h1, z, kol = CEG) {
  lico(g, C, a0, a1, r1, h0, h1, true, z, kol); lico(g, C, a0, a1, r0, h0, h1, false, z, kol); polka(g, C, a0, a1, r0, r1, h1, z, kol); polka(g, C, a0, a1, r0, r1, h0, z, CIEM);
  for (const a of [a0, a1]) { const P = (r, h) => [C[0] + Math.cos(a) * r, z + h, -(C[1] + Math.sin(a) * r)]; g.poly('mur_cegla', [P(r0, h0), P(r1, h0), P(r1, h1), P(r0, h1)], null, null, kol); }
}

/** Baszta: otwarta od miasta, obrys z mapy, nisze strzelnicze, przedpiersie i blanki według karty z 2013 r. i zdjęć. */
function baszta(g, H, R) {
  g.cert = 1;
  const C = BASZTA, ro = 3.85, ri = 2.8, st = Math.PI / 180, A0 = 104 * st, A1 = 324 * st, z = Math.min(...nkat(...C, ro, 8).map(p => H(...p))) - .3, zew = 214 * st, n = [Math.cos(zew), Math.sin(zew)];
  const NISZE = [128, 171, 214, 257, 300].map(a => a * st), sn = .2, ss = .025, N0 = 6.55, N1 = 8.35, GORA = 9.2; // nisze ze szczelinami na wylot w górnej partii
  // dół i pas nad niszami
  wycinek(g, C, A0, A1, ri, ro, 0, N0, z); wycinek(g, C, A0, A1, ri, ro, N1, GORA, z);
  let a = A0; for (const k of [...NISZE, null]) { wycinek(g, C, a, k === null ? A1 : k - sn, ri, ro, N0, N1, z); if (k === null) break; a = k + sn; // filary między niszami
    for (const [p, q] of [[k - sn, k - ss], [k + ss, k + sn]]) wycinek(g, C, p, q, ro - .42, ro, N0, N1, z); // cienka ścianka po bokach szczeliny
    for (const [h0, h1] of [[N0, N0 + .35], [N1 - .3, N1]]) wycinek(g, C, k - ss, k + ss, ro - .42, ro, h0, h1, z); }
  wycinek(g, C, A0, A1, ri - .03, ri + .02, N1 + .15, N1 + .43, z, [.86, .8, .78]); // pas cegieł ustawionych pionowo
  polka(g, C, A0, A1, ri, ro - .55, GORA + .45, z, CEG, GORA); // spadek do wewnątrz pod przedpiersiem
  wycinek(g, C, A0, A1, ro - .55, ro, GORA, GORA + .5, z); wycinek(g, C, A0, A1, ro - .5, ro + .07, GORA - .02, GORA + .1, z, CZAPA); // gzymsik
  // blanki: szerokie zęby, wąskie przerwy, okapnik (po rekonstrukcji kryty blachą miedzianą)
  const podDachem = R >= 1700 && R < 1875; if (podDachem) wycinek(g, C, A0, A1, ro - .55, ro, GORA + .5, GORA + 1, z); // na akwareli nie ma blanków, dach leży wprost na murze
  const ile = podDachem ? 0 : 11, krok = (A1 - A0) / ile; for (let i = 0; i < ile; i++) { const p = A0 + i * krok + (i ? .045 : 0), q = A0 + (i + 1) * krok - (i < ile - 1 ? .045 : 0), h = GORA + 1.62; wycinek(g, C, p, q, ro - .55, ro, GORA + .5, h, z); wycinek(g, C, p - .012, q + .012, ro - .6, ro + .06, h, h + .07, z, R >= 1960 ? [.36, .27, .24] : CZAPA); }
  // otwory po rusztowaniach: rzędy małych, ciemnych dziur
  for (let w = 0; w < 6; w++) for (let i = 0; i < 9; i++) { const k = A0 + .22 + (i + (w % 2) * .4 + h01(w * 9 + i, 4) * .18) * (A1 - A0 - .4) / 9, h = 1.5 + w * 1.12 + h01(i, w + 7) * .12, r = ro + .006, d = .085 / ro, P = (x, y) => [C[0] + Math.cos(x) * r, z + y, -(C[1] + Math.sin(x) * r)]; if (k < A1 - .1 && !NISZE.some(q => Math.abs(q - k) < .08 && h > N0 - .1)) g.poly('mur_cegla', [P(k - d, h), P(k + d, h), P(k + d, h + .15), P(k - d, h + .15)], null, null, OTW); }
  g.mur('gruz', [...Array(17)].map((_, i) => { const k = A0 + (A1 - A0) * i / 16; return [C[0] + Math.cos(k) * (ro + .08), C[1] + Math.sin(k) * (ro + .08)]; }), z, z + .55, { kol: KAM });
  // wnęka ze schodami w grubości muru, przy końcu południowo-wschodnim (karta: jeden bieg, zachowane resztki)
  { const k = A1 - .28, P = q => [C[0] + Math.cos(q) * (ri - .02), C[1] + Math.sin(q) * (ri - .02)]; g.panel('mur_cegla', P(k + .16), P(k - .16), .45, .75, z + .5, z + 2.35, OTW, .18, .02); for (let i = 0; i < 4; i++) wycinek(g, C, k - .15 + i * .07, k + .15, ri - .06, ri + .02, .3 + i * .2, .5 + i * .2, z, [.8, .72, .68]); }
  // resztki muru po bokach: po rozbiórce schodkowe uskoki z okapnikami
  if (R >= 1850) for (const s of [A0 + .16, A1 - .16]) { const u = [Math.cos(s), Math.sin(s)]; for (const [dl, sz, h] of [[1.25, 1.25, 1.75], [1.02, 1.12, 3.4], [.8, 1, 4.95]]) { const q = prost(C[0] + u[0] * (ro - .3 + dl / 2), C[1] + u[1] * (ro - .3 + dl / 2), dl + .3, sz, s), o = prost(C[0] + u[0] * (ro - .3 + dl / 2), C[1] + u[1] * (ro - .3 + dl / 2), dl + .42, sz + .12, s); g.mur('mur_cegla', q, z, z + h, { od: z }); g.mur('mur_cegla', o, z + h, z + h + .1, { od: z, kol: CZAPA }); g.plaski('mur_cegla', o, z + h + .1, CZAPA); } }
  const okno = (k, w, h0, h1, kol, d, mat = 'tynk') => { const P = q => [C[0] + Math.cos(q) * ro, C[1] + Math.sin(q) * ro], p = P(k - .16), q = P(k + .16); g.panel(mat, p, q, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, w, z + h0, z + h1, kol, 0, d); };
  if (R >= 1875 && R < 1960) { const k = 200 * st; okno(k, 1.05, .9, 2.35, BIEL, .09); okno(k, .85, 1, 2.25, OTW, .11); okno(k, .06, 1, 2.25, BIEL, .13); okno(k, .85, 1.62, 1.68, BIEL, .13); } // okno domu ogrodnika
  if (podDachem) { // dach z akwareli „Szczątki muru miejskiego”
    const q = prost(C[0] + n[0] * .5, C[1] + n[1] * .5, 3.6, 6.9, zew); g.plaski('mur_cegla', nkat(...C, ro, 24), z + GORA + 1, CIEM); g.dwuspad('dach', 'mur_cegla', q, z + GORA + 1, 4.2, DACH, CEG, .5); }
}

/** Baszta południowa (ok. 150 m od bramy): znana z badań, kształt domyślny. */
function basztaPld(g, H) {
  g.cert = 0;
  const [X, Y] = PLD, zew = Math.atan2(-.643, -.766), N = 12, z = Math.min(...nkat(X, Y, 4, 8).map(p => H(...p))) - .3;
  const pkt = (i, r) => { const a = zew - Math.PI / 2 + i / N * Math.PI; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { const r = [pkt(i, 4), pkt(i + 1, 4), pkt(i + 1, 2.6), pkt(i, 2.6)]; g.mur('mur_cegla', r, z, z + 8, {}); g.plaski('mur_cegla', r, z + 8, CZAPA);
    if (i % 3 === 1) g.panel('mur_cegla', r[0], r[1], Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]) / 2, .18, z + 6.2, z + 7.3, OTW, 0, .03); }
}

/** Mury od strony alejek, przy baszcie: niski z trzema arkadami i wyższy przed domem (granica działki placu 140/1, zdjęcia z 2020 i 2022 r.). Na nich jest mural. */
export const MURY_ALEJEK = [{ p: [-241.5, 31.6], q: [-239.9, 25.9], ile: 3, W: 2.75, luk: 1.75 }, { p: [-240, 25.7], q: [-234.5, 17.9], ile: 4, W: 4.1, luk: 1.75 }];
export const arkada = (m, H) => { const l = Math.hypot(m.q[0] - m.p[0], m.q[1] - m.p[1]); return { l, u: [(m.q[0] - m.p[0]) / l, (m.q[1] - m.p[1]) / l], z: Math.min(H(...m.p), H(...m.q)) - .2, m: l / m.ile, fi: .5, F: .24, B: .1, dol: .35, gora: m.luk + .5 }; };

/** Mur z łukowymi wnękami po obu stronach. prawa, lewa: materiał i kolor lica patrząc od p do q; daszek jednospadowy. */
function parkan(g, H, mur, prawa, lewa) {
  g.cert = .5;
  const { p, ile, W } = mur, { l, u, z, m, fi, F: gr, B: gl, dol, gora } = arkada(mur, H), N = 8;
  const P = (s, d, h) => [p[0] + u[0] * s - u[1] * d, z + h, -(p[1] + u[1] * s + u[0] * d)], luk = (t, s0, s1) => mur.luk + .5 * Math.sin((t - s0) / (s1 - s0) * Math.PI);
  for (const [st, [mat, kol]] of [[-1, prawa], [1, lewa]]) for (let i = 0; i < ile; i++) {
    const cegla = mat === 'mur_cegla', cien = kol.map(v => v * (cegla ? .7 : .84)), s0 = i * m + fi / 2, s1 = (i + 1) * m - fi / 2, F = st * gr, B = st * gl, pole = (a, b, h0, h1, d = F, k = kol) => g.poly(mat, st < 0 ? [P(a, d, h0), P(b, d, h0), P(b, d, h1), P(a, d, h1)] : [P(b, d, h0), P(a, d, h0), P(a, d, h1), P(b, d, h1)], null, null, k);
    if (cegla) for (let k = 0; k < N * 2; k++) { const t = k / (N * 2), e = 1 / (N * 2), a = s0 + (s1 - s0) * t, b = s0 + (s1 - s0) * (t + e) - .02, G = F + st * .02; g.poly(mat, [P(a, G, luk(a, s0, s1)), P(b, G, luk(b, s0, s1)), P(b, G, luk(b, s0, s1) + .24), P(a, G, luk(a, s0, s1) + .24)], null, null, k % 3 ? [1.1, 1, .95] : [.75, .66, .62]); } // łuk z cegieł na rąb
    pole(i * m, s0, 0, W); pole(s1, (i + 1) * m, 0, W); pole(s0, s1, 0, dol); pole(s0, s1, dol, gora, B, cien);
    g.poly(mat, [P(s0, F, dol), P(s1, F, dol), P(s1, B, dol), P(s0, B, dol)], null, null, kol); for (const s of [s0, s1]) g.poly(mat, [P(s, F, dol), P(s, B, dol), P(s, B, mur.luk), P(s, F, mur.luk)], null, null, cien);
    for (let k = 0; k < N; k++) { const a = s0 + (s1 - s0) * k / N, b = s0 + (s1 - s0) * (k + 1) / N, ha = luk(a, s0, s1), hb = luk(b, s0, s1); g.poly(mat, st < 0 ? [P(a, F, ha), P(b, F, hb), P(b, F, W), P(a, F, W)] : [P(b, F, hb), P(a, F, ha), P(a, F, W), P(b, F, W)], null, null, kol); g.poly(mat, [P(a, F, ha), P(b, F, hb), P(b, B, hb), P(a, B, ha)], null, null, cien); }
  }
  for (const s of [0, l]) g.poly(prawa[0], [P(s, -gr, 0), P(s, gr, 0), P(s, gr, W), P(s, -gr, W)], null, null, prawa[1]);
  const D = [[-.36, W - .02], [-.36, W + .06], [.36, W + .3], [.36, W + .2]], kd = [.62, .5, .46]; D.forEach((a, i) => { const b = D[(i + 1) % 4]; g.poly('mur_cegla', [P(0, ...a), P(l, ...a), P(l, ...b), P(0, ...b)], null, null, kd); }); for (const s of [0, l]) g.poly('mur_cegla', D.map(a => P(s, ...a)), null, null, kd); // jednospadowy daszek
}

/** Relikty w jezdni (2020): mozaika zrzutowana ze zdjęć M06 i M05 (fot. T. Gajewski) i położona na Świętojańskiej. */
let mozTex;
export function mozaika(H) {
  mozTex ??= Object.assign(new T.TextureLoader().load(new URL('foto/mozaika.webp', import.meta.url).href), { colorSpace: T.SRGBColorSpace, anisotropy: 8 });
  // Obraz jest zrzutowany ze zdjęcia na płaszczyznę jezdni w metrach: góra ku miastu (wzdłuż ulicy), prawo to prawa strona.
  const b0 = -1.714, b1 = 6.214, a0 = 1.5, a1 = 14.857, t = [.644, .764], n = [.764, -.644];
  const q = new T.PlaneGeometry(1, 1, 6, 24), p = q.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = b0 + (p.getX(i) + .5) * (b1 - b0) - 1.9, w = a0 + (p.getY(i) + .5) * (a1 - a0) - 10, x = BRAMA[0] + n[0] * u + t[0] * w, y = BRAMA[1] + n[1] * u + t[1] * w; p.setXYZ(i, x, H(x, y) + .09, -y); }
  q.computeVertexNormals();
  const m = new T.Mesh(q, new T.MeshStandardMaterial({ map: mozTex, color: 0xd2d0cc, transparent: true, alphaTest: .5, roughness: .9, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.receiveShadow = true; return m;
}

/** Brama główna przy Świętojańskiej: miejsce z tablicy i jezdni, bryła domyślna. */
function brama(g, H) {
  g.cert = 0;
  const [X, Y] = BRAMA, kat = Math.atan2(DROGA[1], DROGA[0]), w = [-DROGA[1], DROGA[0]], z = Math.min(...nkat(X, Y, 5, 8).map(p => H(...p))) - .3;
  const bok = s => prost(X + w[0] * s, Y + w[1] * s, 6, 2.6, kat);
  for (const s of [-3.4, 3.4]) g.mur('mur_cegla', bok(s), z, z + 4.4, {});
  const gora = prost(X, Y, 6, 9.4, kat);
  g.mur('mur_cegla', gora, z + 4.4, z + 10, {});
  g.plaski('mur_cegla', prost(X, Y, 6, 4.2, kat), z + 4.4, CIEM);
  for (const [a, b] of [[gora[1], gora[2]], [gora[3], gora[0]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const P = (t, h) => [a[0] + (b[0] - a[0]) * (l / 2 + t) / l, z + h, -(a[1] + (b[1] - a[1]) * (l / 2 + t) / l)], luk = t => 2.9 + 1.5 * Math.sqrt(Math.max(0, 1 - (t / 2.15) ** 2));
    for (let k = 0; k < 14; k++) { const t0 = -2.15 + k * 4.3 / 14, t1 = t0 + 4.3 / 14; g.poly('mur_cegla', [P(t0, luk(t0)), P(t1, luk(t1)), P(t1, 4.4), P(t0, 4.4)], null, null, CEG); } // łuk przejazdu
    for (const t of [-2.6, 0, 2.6]) g.panel('tynk', a, b, l / 2 + t, .7, z + 7.2, z + 8.8, OTW, .35, .04); }
  g.profil('dach', gora, [[1.1, z + 9.9], [.55, z + 12.6], [0, z + 14.5]], DACH);
}
