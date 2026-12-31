// Osada na wzgórzu zamkowym, XIII–XIV w. Przerysowana z rys. 3 artykułu: K. Koszewski, S. Kowal, J. Słyk, S. Wrona (Politechnika
// Warszawska), „Digital Method for Verifying Archaeological Hypotheses”, Studies in Digital Heritage 1(2), 2017,
// doi:10.14434/sdh.v1i2.23412. Na rysunku są relikty z wykopalisk i chaty domyślne autorów (odkryto mniej niż 40% terenu).
// Ściany, wysokości, dachy i palisada w tym pliku to uproszczenie i hipoteza.
import { h01, prost } from './bryly.js';

// piksel rysunku z artykułu -> piksel rzutu muzealnego -> metry modelu (dopasowanie do obrysu zamku)
const M = ([u, v]) => { const px = (637 - v) / 1.12 - 13, py = (u - 1) / 1.12 + 13; return [.175401 * px - .003054 * py + 167.26, -.003054 * px - .175401 * py - 81]; };
const SKALA = .175401 / 1.12; // metry na piksel rysunku

// chaty: środek x, y, boki, obrót w stopniach, 1 = odkryta w wykopaliskach
const CHATY = [[242,130,28,25,0,1],[270,150,24,26,0,1],[296,148,24,26,0,1],[327,129,26,25,0,1],[354,128,19,19,0,1],[358,148,28,22,0,1],[395,141,32,36,0,1],[248,180,18,15,0,1],[268,186,22,20,8,1],[293,186,22,18,12,1],[318,195,30,23,3,1],[350,192,26,25,4,1],[386,200,28,26,5,1],[316,223,28,27,4,0],[350,222,28,29,4,0],[384,236,29,29,5,0],[242,236,28,30,-35,1],[238,213,20,18,-35,0],[184,288,32,31,-8,1],[182,220,24,62,-6,0],[241,290,19,30,-30,1],[226,314,22,24,-25,1],[256,315,22,22,-32,1],[265,300,18,18,-35,1],[206,336,24,22,-20,1],[236,338,28,28,-10,0],[272,334,30,25,-35,1],[252,368,28,28,-35,1],[272,362,20,22,-35,0],[294,394,28,22,40,1],[301,366,18,20,30,0],[265,266,28,29,-40,0],[296,281,28,29,40,0],[312,314,25,25,40,0],[342,326,28,28,40,0],[324,350,25,25,40,0],[350,255,20,18,40,0],[370,279,32,20,40,0],[369,348,30,29,40,0],[340,389,30,28,40,0],[394,381,30,29,40,0],[370,399,18,18,40,0],[429,140,38,34,0,1],[464,140,34,34,0,1],[503,140,26,29,0,0],[514,156,20,12,12,0],[536,159,28,28,25,0],[562,172,28,28,20,0],[595,190,26,26,40,0],[626,204,25,25,40,0],[620,243,28,26,8,0],[445,200,28,25,5,0],[466,199,12,22,5,1],[490,202,31,32,10,1],[509,205,15,28,12,1],[524,226,30,29,12,1],[472,226,22,20,10,1],[496,232,22,20,12,1],[422,235,28,29,5,0],[450,244,18,20,5,0],[474,266,29,29,12,0],[512,260,19,20,12,0],[552,252,29,29,12,0],[520,294,28,30,10,0],[557,290,29,28,12,0],[548,330,28,29,10,0],[629,292,45,31,18,1],[620,329,28,26,18,0],[594,361,28,28,22,0],[418,278,20,18,40,0],[441,328,22,48,40,0],[470,300,18,18,40,0],[560,401,25,28,40,0],[512,425,20,16,-35,0],[426,378,15,28,-35,0]];
const WAL = [[190,128],[245,106],[300,99],[380,103],[450,104],[520,106],[550,112],[590,125],[625,137],[650,175],[668,240],[672,290],[655,345],[615,400],[575,440],[537,462],[485,468],[425,468],[350,452],[290,436],[250,424],[207,412],[182,385],[152,315],[147,240],[150,190],[160,155]]; // przerwa między końcami to brama przy moście
const ULICE = [[[215,162],[250,165],[330,170],[420,175],[470,182],[525,192],[560,210],[578,240],[590,275],[588,320],[575,350],[545,368]],[[213,168],[214,220],[218,270],[222,300],[215,320]],[[215,172],[260,215],[300,250],[350,290],[395,325],[440,355]]];
const MOST = [[170,140],[120,86],[62,32],[8,14]];

export const OSADA = { wal: WAL.map(M), srodek: M([410, 285]), brama: M([188, 147]), straze: [[222, 172], [248, 160], [212, 234], [310, 262], [430, 167], [392, 322], [560, 214]].map(M) };
/** czy punkt mapy leży w obrębie wału (z marginesem w metrach) */
export function wOsadzie(x, y, margines = 0) {
  const r = OSADA.wal; let w = false, m = 1e9;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[i], [bx, by] = r[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w;
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return w || m < margines;
}

const BELKA = [.86, .74, .6], CIEMNA = [.55, .45, .36], DESKA = [.6, .55, .47];
const odcinek = (a, b) => ({ d: Math.hypot(b[0] - a[0], b[1] - a[1]), o: Math.atan2(b[1] - a[1], b[0] - a[0]) });

function chata(g, H, [u, v, sz, wy, kat, odkryta], i) {
  // boki rysunku -> punkty mapy; kalenica biegnie wzdłuż dłuższego boku
  const c = Math.cos(kat * Math.PI / 180), s = Math.sin(kat * Math.PI / 180);
  let r = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => M([u + a * sz / 2 * c - b * wy / 2 * s, v + a * sz / 2 * s + b * wy / 2 * c]));
  if (odcinek(r[0], r[1]).d < odcinek(r[1], r[2]).d) r = [r[1], r[2], r[3], r[0]];
  if ((r[1][0] - r[0][0]) * (r[2][1] - r[1][1]) - (r[1][1] - r[0][1]) * (r[2][0] - r[1][0]) < 0) r = [r[1], r[0], r[3], r[2]];
  const { d: l, o } = odcinek(r[0], r[1]), w = odcinek(r[1], r[2]).d;
  const hs = r.map(p => H(p[0], p[1])), z = Math.min(...hs) - .2, sr = hs.reduce((a, b) => a + b) / 4;
  const h = sr + (l > 5.2 ? 3.4 : 2.3) + h01(i, 3) * .7, kol = h01(i, 5) < .35 ? CIEMNA : BELKA;
  g.cert = odkryta; // zielone: położenie z wykopalisk, szare: chata domyślna
  g.mur('drewno', r, z, h, { kol });
  g.panel('drewno', r[0], r[1], l * (.35 + h01(i, 7) * .3), .9, sr, sr + 1.7, [.28, .22, .17]);
  // zrąb: wystające końce belek w narożach
  for (const p of r) for (let q = sr + .15, n = 0; q < h - .1; q += .42, n++) g.mur('drewno', prost(p[0], p[1], .55, .24, o + (n % 2) * Math.PI / 2), q, q + .22, { kol: CIEMNA });
  g.dwuspad('drewno', 'drewno', r, h, w * .42, DESKA, kol, .4);
}

export function osada(g, H) {
  CHATY.forEach((q, i) => chata(g, H, q, i));
  // moszczone ulice: kłody w poprzek i legary po bokach
  g.cert = 1;
  for (const L of ULICE) for (let s = 0; s + 1 < L.length; s++) {
    const a = M(L[s]), b = M(L[s + 1]), { d, o } = odcinek(a, b);
    for (let t = 0; t < d; t += .36) {
      const x = a[0] + (b[0] - a[0]) * t / d, y = a[1] + (b[1] - a[1]) * t / d;
      g.plaski('drewno', prost(x, y, .3, 2.2 + h01(t, s) * .4, o), H(x, y) + .14, h01(x, y) < .5 ? CIEMNA : DESKA);
    }
  }
  g.cert = 0; // wał, palisada i most to hipoteza
  const R = OSADA.wal;
  for (let i = 0; i + 1 < R.length; i++) {
    const a = R[i], b = R[i + 1], { d, o } = odcinek(a, b), n = Math.max(1, Math.round(d / 3)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    for (let k = 0; k < n; k++) {
      const x = a[0] + u[0] * d * (k + .5) / n, y = a[1] + u[1] * d * (k + .5) / n, z = H(x, y) - .4;
      g.profil('gruz', prost(x, y, d / n + .6, 4.4, o), [[1, z], [.86, z + 1.7]], [.34, .27, .19]);
      g.plaski('gruz', prost(x, y, (d / n + .6) * .86, 3.8, o), z + 1.7, [.34, .27, .19]);
      g.mur('drewno', prost(x, y, d / n - .1, 1.3, o), z + 1.6, z + 2.6, { kol: CIEMNA });
    }
    for (let t = 0; t < d; t += .42) {
      const x = a[0] + u[0] * t, y = a[1] + u[1] * t, z = H(x, y) - .4, h = z + 4.3 + h01(x, y) * .45, q = prost(x, y, .34, .34, o);
      g.mur('drewno', q, z + 2.5, h, { kol: BELKA });
      g.profil('drewno', q, [[1, h], [0, h + .45]], DESKA);
    }
  }
  // brama i drewniany most od północnego wschodu
  const P = MOST.map(M), h0 = H(P[0][0], P[0][1]) + .3;
  { const { o } = odcinek(P[0], P[1]), [x, y] = P[0], bok = [-Math.sin(o) * 2.4, Math.cos(o) * 2.4];
    for (const k of [-1, 1]) g.mur('drewno', prost(x + bok[0] * k, y + bok[1] * k, 3.6, 1.6, o), h0 - .5, h0 + 5, { kol: BELKA });
    g.dwuspad('drewno', 'drewno', prost(x, y, 6.6, 4.4, o + Math.PI / 2), h0 + 5, 1.8, DESKA, CIEMNA, .3); }
  for (let s = 0; s + 1 < P.length; s++) {
    const a = P[s], b = P[s + 1], { d, o } = odcinek(a, b);
    for (let t = 0; t < d; t += .5) {
      const k = (s + t / d) / (P.length - 1), x = a[0] + (b[0] - a[0]) * t / d, y = a[1] + (b[1] - a[1]) * t / d, z = h0 * (1 - k) + (H(P[3][0], P[3][1]) + .3) * k;
      g.plaski('drewno', prost(x, y, .46, 3.2, o), z, h01(x, y) < .5 ? CIEMNA : DESKA);
      if (Math.round(t / .5) % 8 === 0) for (const e of [-1.4, 1.4]) g.mur('drewno', prost(x - Math.sin(o) * e, y + Math.cos(o) * e, .35, .35, o), H(x, y) - 1, z + 1, { kol: CIEMNA });
    }
  }
}
