// Mury miejskie (od 1508 r.), baszty, brama główna i relikty w jezdni Świętojańskiej.
// Źródła: K. Wiśniewski, „Pułtuskie grody i miasta lokacyjne…”, s. 147-150 (ok. 450 m muru tylko od zachodu, grubość 1,4 m,
// wysokość 6,3 m przy zakrystii, brama na Benedyktyńskiej, baszta ok. 150 m na południe od bramy głównej, brama odchylona ok. 10°);
// W. Pela 1980 (wnęki z łukami); karta ewidencyjna i zdjęcia baszty; zdjęcia jezdni z 26.07.2020 (fot. T. Gajewski).
// Punkty między bramą na Benedyktyńskiej, zakrystią, basztą i bramą główną są pewniejsze niż południe (liczone z samej odległości).
import * as T from './vendor/three.min.js';
import { nkat, prost, h01 } from './bryly.js';

export const BASZTA = [-246, 41], BRAMA = [-218, -29]; // brama na osi Świętojańskiej
const ZAKR = [-266, 106], PLD = [-122, -144]; // baszta południowa 150 m od bramy głównej
const DROGA = [.502, .865]; // oś bramy: Świętojańska odchylona o ok. 10° ku północy
const CEG = [1, 1, 1], CIEM = [.66, .58, .54], KAM = [.55, .54, .5], OTW = [.07, .06, .06], CZAPA = [.62, .5, .46], BIEL = [1, .985, .94], DACH = [.62, .66, .68];
// odcinki z miastem po lewej; przerwa między nimi to ulica Benedyktyńska (brama rozebrana na początku XVII w.)
const LINIE = [[[-281, 199], [-280.6, 193]], [[-279, 182], ZAKR, BASZTA, BRAMA, PLD, [-118, -149]]];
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
      for (const [c, r] of [[BASZTA, 4.3], [BRAMA, 4.6], [PLD, 3.8]]) { const ku = (z, ost) => { const l = Math.hypot(ost[0] - z[0], ost[1] - z[1]); return [z[0] + (ost[0] - z[0]) / l * r, z[1] + (ost[1] - z[1]) / l * r]; }; if (a === c) a = ku(a, b); if (b === c) b = ku(b, a); }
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
      if (c === ZAKR) przeslo(g, H, P(11), P(4), h); else if (R < 1960) przeslo(g, H, P(4), P(11), h); else parkan(g, H, P(4.2), P(13)); }
  }
  baszta(g, H, R);
}

/** Przęsło p-q (miasto po lewej): cokół z kamieni, ściana, od miasta filary i łuki wnęk, u góry prosta korona. */
function przeslo(g, H, p, q, wys) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], w = [-u[1], u[0]];
  const xy = (s, d) => [p[0] + u[0] * s + w[0] * d, p[1] + u[1] * s + w[1] * d];
  const z = Math.min(H(...p), H(...q)) - .4, T = .93, G = 1.4 /* grubość z wnękami */;
  const czworo = (s0, s1, d0, d1) => [xy(s0, d0), xy(s1, d0), xy(s1, d1), xy(s0, d1)];
  const blok = (s0, s1, d0, d1, h0, h1, kol = CEG, mat = 'cegla') => { const r = czworo(s0, s1, d0, d1); g.mur(mat, r, z + h0, z + h1, { kol }); g.plaski(mat, r, z + h1, kol); };
  const P = (s, d, h) => { const a = xy(s, d); return [a[0], z + h, -a[1]]; };
  g.mur('gruz', czworo(0, l, -.14, G + .1), z, z + .75, { kol: KAM }); g.plaski('gruz', czworo(0, l, -.14, G + .1), z + .75, KAM);
  blok(0, l, 0, T, .7, wys);
  if (wys < 4.6) return; // resztka muru bez wnęk
  const ile = Math.max(1, Math.round(l / 3.47)), m = l / ile, filar = .97;
  for (let j = 0; j < ile; j++) {
    const s0 = j * m + filar, s1 = (j + 1) * m, N = 8, luk = k => 3.05 + Math.sin(k / N * Math.PI) * .6;
    blok(j * m, s0, T, G, .7, 3.9);
    g.poly('cegla', [P(s1, T + .02, .75), P(s0, T + .02, .75), P(s0, T + .02, 3.05), P(s1, T + .02, 3.05)], null, null, CIEM);
    for (let k = 0; k < N; k++) { const a = s0 + (s1 - s0) * k / N, b = s0 + (s1 - s0) * (k + 1) / N;
      g.poly('cegla', [P(b, G, luk(k + 1)), P(a, G, luk(k)), P(a, G, 3.9), P(b, G, 3.9)], null, null, CEG); // pachy łuku
      g.poly('cegla', [P(a, T, luk(k)), P(a, G, luk(k)), P(b, G, luk(k + 1)), P(b, T, luk(k + 1))], null, null, CIEM); } // podniebienie
  }
  g.plaski('cegla', czworo(0, l, T, G), z + 3.9, CEG);
  if (wys > 5.8) { blok(0, l, -.04, .55, wys, wys + .2, CZAPA); for (let s = 1.2; s < l - .6; s += 2.3) g.panel('cegla', p, q, s, .14, z + 4.6, z + 5.5, OTW, 0, .01); } // strzelnice
}

/** Baszta: otwarty od miasta półwalec z otworami maculcowymi, strzelnicami i blankami (zdjęcia 1910-1915 i późniejsze). */
function baszta(g, H, R) {
  g.cert = 1;
  const [X, Y] = BASZTA, u = [BRAMA[0] - ZAKR[0], BRAMA[1] - ZAKR[1]]; // na zewnątrz: prostopadle do muru, ku kanałowi
  const zew = Math.atan2(-u[0], u[1]) , N = 18, ro = 4.5, ri = 2.9, z = Math.min(...nkat(X, Y, ro, 8).map(p => H(...p))) - .3;
  const n = [Math.cos(zew), Math.sin(zew)], a = i => zew - Math.PI / 2 + i / N * Math.PI, pkt = (i, r) => [X + Math.cos(a(i)) * r, Y + Math.sin(a(i)) * r];
  for (let i = 0; i < N; i++) {
    const r = [pkt(i, ro), pkt(i + 1, ro), pkt(i + 1, ri), pkt(i, ri)], o = r[0], o1 = r[1], L = Math.hypot(o1[0] - o[0], o1[1] - o[1]);
    g.mur('cegla', r, z, z + 9.2, {}); g.plaski('cegla', r, z + 9.2, CEG);
    for (let k = 0; k < 4; k++) if ((i + k) % 3 === 0) g.panel('cegla', o, o1, L * .5, .26, z + 2 + k * 1.55, z + 2.26 + k * 1.55, OTW, 0, .02); // otwory po rusztowaniach
    if (i % 4 === 2) g.panel('cegla', o, o1, L * .5, .18, z + 7.6, z + 8.75, OTW, 0, .03); // strzelnice
    if (i % 4 === 1) for (const h of [.9, 5.4]) g.panel('cegla', r[2], r[3], L * ri / ro * .5, .9, z + h, z + h + 1.7, OTW, .45, .03); // wnęki od środka
    const obw = (i0, i1) => [pkt(i0, ro + .03), pkt(i1, ro + .03), pkt(i1, ro - .5), pkt(i0, ro - .5)], cz = (r, h0, h1, kol = CEG) => { g.mur('cegla', r, z + h0, z + h1, { kol }); g.plaski('cegla', r, z + h1, kol); };
    cz([pkt(i, ro + .12), pkt(i + 1, ro + .12), pkt(i + 1, ro - .5), pkt(i, ro - .5)], 9.2, 9.36, CZAPA); cz(obw(i, i + 1), 9.36, 9.75); // gzyms i przedpiersie
    for (const [i0, i1] of i % 2 ? [[i, i + .66]] : [[i, i + 1]]) { cz(obw(i0, i1), 9.75, 10.9); cz(obw(i0, i1), 10.9, 11, CZAPA); } // szerokie blanki z wąskimi przerwami
  }
  g.mur('gruz', nkat(X, Y, ro + .12, N, zew - Math.PI / 2).slice(0, N / 2 + 1), z, z + .7, { kol: KAM });
  if (R >= 1875 && R < 1960) { const i = 5, o = pkt(i, ro), o1 = pkt(i + 1, ro), s = Math.hypot(o1[0] - o[0], o1[1] - o[1]) / 2; // okno domu ogrodnika
    g.panel('tynk', o, o1, s, 1.05, z + .9, z + 2.35, BIEL, 0, .09); g.panel('tynk', o, o1, s, .85, z + 1, z + 2.25, OTW, 0, .11); g.panel('tynk', o, o1, s, .06, z + 1, z + 2.25, BIEL, 0, .13); g.panel('tynk', o, o1, s, .85, z + 1.62, z + 1.68, BIEL, 0, .13); }
  if (R >= 1700 && R < 1875) { // dach z akwareli „Szczątki muru miejskiego”
    const c = [X + n[0] * 2, Y + n[1] * 2], q = prost(c[0], c[1], 6.4, 10, zew); g.dwuspad('dach', 'cegla', q, z + 10.9, 4.6, DACH, CEG, .5); }
}

/** Baszta południowa (ok. 150 m od bramy): znana z badań, kształt domyślny. */
function basztaPld(g, H) {
  g.cert = 0;
  const [X, Y] = PLD, zew = Math.atan2(-.643, -.766), N = 12, z = Math.min(...nkat(X, Y, 4, 8).map(p => H(...p))) - .3;
  const pkt = (i, r) => { const a = zew - Math.PI / 2 + i / N * Math.PI; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { const r = [pkt(i, 4), pkt(i + 1, 4), pkt(i + 1, 2.6), pkt(i, 2.6)]; g.mur('cegla', r, z, z + 8, {}); g.plaski('cegla', r, z + 8, CZAPA);
    if (i % 3 === 1) g.panel('cegla', r[0], r[1], Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]) / 2, .18, z + 6.2, z + 7.3, OTW, 0, .03); }
}

/** Dzisiejszy otynkowany mur ogrodowy z płytkimi wnękami na południe od baszty (zdjęcia 2020). */
function parkan(g, H, p, q) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], z = Math.min(H(...p), H(...q)) - .2;
  const r = d => [[p[0] - u[1] * d, p[1] + u[0] * d], [q[0] - u[1] * d, q[1] + u[0] * d]], obw = [...r(-.25), ...r(.25).reverse()];
  g.mur('tynk', obw, z, z + 2.7, { kol: BIEL }); g.mur('dach', [...r(-.34), ...r(.34).reverse()], z + 2.7, z + 2.95, { kol: DACH }); g.plaski('dach', [...r(-.34), ...r(.34).reverse()], z + 2.95, DACH);
  for (let s = 1.5; s < l - 1; s += 2.9) g.panel('tynk', p, q, s, 2.2, z + .25, z + 1.8, [.78, .76, .72], .55, .27);
}

/** Relikty w jezdni (2020): mozaika wyprostowana ze zdjęć i położona na osi Świętojańskiej. */
let mozTex;
export function mozaika(H) {
  mozTex ??= Object.assign(new T.TextureLoader().load(new URL('foto/mozaika.webp', import.meta.url).href), { colorSpace: T.SRGBColorSpace, anisotropy: 8 });
  const S = 3.2, u0 = -1.45, u1 = 1.1, w0 = -3.3, w1 = 1.02; // w bokach prostokąta; obraz: góra ku mostowi (SW), prawo na NW
  const q = new T.PlaneGeometry(1, 1, 4, 24), p = q.attributes.position, t = [.644, .764], n = [-.766, .643]; // pas cegieł wzdłuż ulicy, prostokąt od strony miasta (jak wskazują cienie na zdjęciach i właściciel)
  for (let i = 0; i < p.count; i++) { const u = (u0 + (p.getX(i) + .5) * (u1 - u0) - .24) * S, w = (w0 + (.5 - p.getY(i)) * (w1 - w0) + 1.1) * S, x = BRAMA[0] + n[0] * u + t[0] * w, y = BRAMA[1] + n[1] * u + t[1] * w; p.setXYZ(i, x, H(x, y) + .09, -y); }
  q.computeVertexNormals();
  const m = new T.Mesh(q, new T.MeshStandardMaterial({ map: mozTex, color: 0xd2d0cc, transparent: true, alphaTest: .5, roughness: .9, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.receiveShadow = true; return m;
}

/** Brama główna przy Świętojańskiej: miejsce z tablicy i jezdni, bryła domyślna. */
function brama(g, H) {
  g.cert = 0;
  const [X, Y] = BRAMA, kat = Math.atan2(DROGA[1], DROGA[0]), w = [-DROGA[1], DROGA[0]], z = Math.min(...nkat(X, Y, 5, 8).map(p => H(...p))) - .3;
  const bok = s => prost(X + w[0] * s, Y + w[1] * s, 6, 2.6, kat);
  for (const s of [-3.4, 3.4]) g.mur('cegla', bok(s), z, z + 4.4, {});
  const gora = prost(X, Y, 6, 9.4, kat);
  g.mur('cegla', gora, z + 4.4, z + 10, {});
  g.plaski('cegla', prost(X, Y, 6, 4.2, kat), z + 4.4, CIEM);
  for (const [a, b] of [[gora[1], gora[2]], [gora[3], gora[0]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const P = (t, h) => [a[0] + (b[0] - a[0]) * (l / 2 + t) / l, z + h, -(a[1] + (b[1] - a[1]) * (l / 2 + t) / l)], luk = t => 2.9 + 1.5 * Math.sqrt(Math.max(0, 1 - (t / 2.15) ** 2));
    for (let k = 0; k < 14; k++) { const t0 = -2.15 + k * 4.3 / 14, t1 = t0 + 4.3 / 14; g.poly('cegla', [P(t0, luk(t0)), P(t1, luk(t1)), P(t1, 4.4), P(t0, 4.4)], null, null, CEG); } // łuk przejazdu
    for (const t of [-2.6, 0, 2.6]) g.panel('tynk', a, b, l / 2 + t, .7, z + 7.2, z + 8.8, OTW, .35, .04); }
  g.profil('dach', gora, [[1.1, z + 9.9], [.55, z + 12.6], [0, z + 14.5]], DACH);
}
