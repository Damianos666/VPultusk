// Piwnice we Wzgórzu Abrahama. Osobna scena, miasto się w środku nie rysuje.
// Plan, wysokości i poziomy: D. Stabrowska, Rocznik Mazowiecki 13 (badania z 1996 r.). Wygląd cegły, lessu i ekspozycji: zdjęcia
// Muzeum Regionalnego i pultusk24.pl (2025), miasto/foto/piwnice. Umowne: miejsca lamp i eksponatów, liczba stopni, wygląd przed remontem
// (zapasy i latarnie do 1939 r. to hipoteza; w latach 1945–1999 korytarze są puste).
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { faktura, mapy } from './dom.js';
import { kor, kolo, lamana, sdf, sklep } from './rzut.js';

// plan z ryc. 1 w pikselach skanu; 30 px = 1 m
const P = (x, y) => [(x - 760) / 30, (850 - y) / 30];
const prostokat = (x0, y0, x1, y1, h, o) => kor(P(x0, (y0 + y1) / 2), P(x1, (y0 + y1) / 2), (y1 - y0) / 60, h, { l: .3, ...o });
function planPiwnic() {
  const w = .72, C0 = [945, 1002], U = [-.592, -.806], N = [.806, -.592];
  const wneka = (s, str, szer, gl, h) => { const ax = C0[0] + U[0] * s, ay = C0[1] + U[1] * s; return kor(P(ax + N[0] * str * 14, ay + N[1] * str * 14), P(ax + N[0] * str * (22 + gl), ay + N[1] * str * (22 + gl)), szer / 60, h, { l: .28 }); };
  return [
    kor(P(948, 1140), P(948, 1022), w, 1.8),                                  // G – dzisiejsze wejście
    kor(P(988, 1024), P(575, 1030), w, 1.9), ...biegi(),                                  // A
    ...lamana([P(455, 1128), P(560, 992)], w, 1.6),                           // B
    kor(P(565, 985), P(548, 964), .7, 1.5), kor(P(548, 1014), P(590, 1028), .55, 1.6),
    kor(P(948, 1012), P(757, 745), w, 2.11),                                  // C
    wneka(92, 1, 36, 36, 1.75), wneka(92, -1, 36, 36, 1.75), wneka(178, 1, 50, 28, 1.55), wneka(178, -1, 50, 28, 1.55),
    ...lamana([P(755, 752), P(866, 690), P(940, 667), P(1040, 667), P(1132, 696), P(1235, 737), P(1442, 796)], .7, 1.75), // D, E, H
    prostokat(648, 982, 708, 1018, 1.55), prostokat(578, 1040, 636, 1082, 1.55), prostokat(648, 1040, 690, 1076, 1.45), // wielkie wnęki w A
    prostokat(815, 1040, 832, 1060, 1.35), prostokat(838, 1040, 864, 1064, 1.4),                                           // małe wnęki w A
    kor(P(958, 665), P(946, 590), .45, 1.31, { l: .2 }), kolo(P(945, 560), 2.35, 1.8, { ceglana: 1, l: .7 }),                                     // przejście i sala F
    kor(P(1005, 578), P(1048, 578), .5, .65, { m: 'z', l: .1 }), kolo(P(1068, 578), 1.35, 1.25), kolo(P(1132, 560), .75, .7), // J
    kor(P(945, 500), P(945, 466), .5, .55, { m: 'z', l: .1 }), kolo(P(946, 450), 1.45, 1.3), kor(P(942, 440), P(918, 335), .8, 1.25, { m: 'z', l: .3 }), // K
  ];
}

// schody przy wejściu i wyjściu (stan po remoncie): początek biegu, kierunek na zewnątrz, wysokość
const G0 = P(948, 1140), H0 = P(1442, 796), HU = (([ax, ay]) => { const dx = H0[0] - ax, dy = H0[1] - ay, L = Math.hypot(dx, dy); return [dx / L, dy / L]; })(P(1235, 737));
const SCHODY = [{ nazwa: 'wejscie', o: G0, u: [0, -1], h: 1.6, dl: 3.7 }, { nazwa: 'wyjscie', o: H0, u: HU, h: 1.4, dl: 3.4 }];
const naBiegu = (s, x, y) => [(x - s.o[0]) * s.u[0] + (y - s.o[1]) * s.u[1], Math.abs((x - s.o[0]) * s.u[1] - (y - s.o[1]) * s.u[0])];
// poziom podłogi według ryc. 2 (0 = dno korytarzy A i C, ok. 82,4 m n.p.m.): D, E i komory leżą ok. 0,6 m wyżej
const DNO = [[[988, 1024], 0, [575, 1030], 0], [[455, 1128], 0, [560, 992], 0], [[948, 1140], 0, [948, 1022], 0], [[948, 1012], 0, [850, 878], 0], [[850, 878], 0, [755, 752], .3],
  [[755, 752], .3, [866, 690], .6], [[866, 690], .6, [940, 667], .6], [[940, 667], .6, [1040, 667], .6], [[1040, 667], .6, [1132, 696], .6], [[1132, 696], .6, [1235, 737], .6], [[1235, 737], .6, [1442, 796], .6],
  [[958, 665], .6, [945, 560], .6], [[945, 560], .6, [1132, 560], .6], [[945, 560], .6, [918, 335], .6]].map(([a, ha, b, hb]) => [P(...a), ha, P(...b), hb]);
const dno = (x, y) => { let s = 0, n = 0; for (const [a, ha, b, hb] of DNO) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))), ex = x - a[0] - dx * t, ey = y - a[1] - dy * t, e = ex * ex + ey * ey, w = 1 / (e * e * e + 1e-4); s += w * (ha + (hb - ha) * t); n += w; } return s / n; };
// bieg schodów: gładka pochylnia (sklepienie, dawne wejście) albo stopnie po remoncie
const pochylnia = (x, y) => { for (const s of SCHODY) { const [d, t] = naBiegu(s, x, y); if (d > 0 && t < 1.4) return Math.min(s.h, d / .34 * .18); } return 0; };
const stopnie = (x, y) => { for (const s of SCHODY) { const [d, t] = naBiegu(s, x, y); if (d > 0 && t < 1.4) return Math.min(s.h, Math.ceil(d / .34) * .18); } return 0; };
const biegi = () => SCHODY.map(s => kor([s.o[0] - s.u[0] * .6, s.o[1] - s.u[1] * .6], [s.o[0] + s.u[0] * s.dl, s.o[1] + s.u[1] * s.dl], .88, 2.3, { m: 'n', l: .85 }));
const naSchodach = (s, d) => [s.o[0] + s.u[0] * d, s.o[1] + s.u[1] * d];
const LAMPY = [[948, 1205], [1500, 812], [948, 1070], [960, 1020], [760, 1015], [610, 1035], [500, 1075], [870, 900], [775, 775], [850, 705], [990, 668], [1140, 700], [1300, 765], [1420, 790], [930, 575], [1068, 578], [945, 450]].map(q => P(...q));
// zdjęcia, których miejsce znamy: [numer, skąd, na co się patrzy, zasięg, czy też przed remontem]; reszta jest tylko w galerii
const ZDJECIA = [['08', [948, 1195], [948, 1140], 2.4, 1], ['07', [948, 1165], [948, 1250], 2.4], ['02', [678, 1024], [678, 990], 1.5], ['04', [606, 1024], [606, 1066], 1.3], ['05', [851, 1024], [851, 1057], 1.3], ['06', [945, 565], [900, 560], 2, 1]].map(([i, a, b, r, z]) => ({ i: `piwnice/${i}`, a: P(...a), b: P(...b), r, z }));
const POLNOC = [.96, -.29], OKO = 1.6, V = 1.9, ZAPAS = 5; // tyle prawdziwych lamp świeci naraz, zawsze te najbliżej patrzącego

// ---------- materiały ----------
const gladko = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// mur: n cegieł w rzędzie, r rzędów; krzywizna – jak bardzo cegły są nierówne, spoina – jak głęboko cofnięta
function mur(w, h, n, r, kolory, zaprawa, ziarno, krzywizna, fuga, sila) {
  const N = 128, sz = new Float32Array(N * N), wys = new Float32Array(w * h), rgb = new Uint8Array(w * h * 3), cw = w / n, ch = h / r; let k = 0;
  for (let i = 0; i < N * N; i++) sz[i] = h01(i, ziarno + 90);
  const szum = (x, y, kom) => { const fx = x / w * kom * (w / h), fy = y / h * kom, px = kom * (w / h), i = fx | 0, j = fy | 0, a = gladko(0, 1, fx - i), b = gladko(0, 1, fy - j), L = (p, q) => sz[(q % kom) * N + (p % px)]; return (L(i, j) * (1 - a) + L(i + 1, j) * a) * (1 - b) + (L(i, j + 1) * (1 - a) + L(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
    const g = szum(x, y, 8), d = szum(x, y, 64), s = szum(x, y, 24), yy = (y + (g - .5) * krzywizna * 14 + h) % h, xx0 = x + (s - .5) * krzywizna * 8;
    const j = yy / ch | 0, xx = (xx0 + (j % 2) * cw / 2 + w) % w, i = xx / cw | 0, id = j * n + i;
    const lx = xx - i * cw, ly = yy - j * ch, m = fuga * (.7 + h01(id, ziarno) * krzywizna), brz = Math.min(lx, cw - lx, ly, ch - ly) + (d - .5) * krzywizna * 5;
    const c = gladko(m * .5, m * .5 + 2 + krzywizna * 3, brz), wyst = .72 + (h01(id, ziarno + 1) - .3) * .4 * krzywizna, kol = kolory[h01(id, ziarno + 2) * kolory.length | 0], j2 = (.84 + h01(id, ziarno + 3) * .26) * (.8 + .22 * s + .18 * d);
    wys[k] = c * (wyst + (d - .5) * .2 * (.4 + krzywizna) + (s - .5) * .2 * krzywizna) + (1 - c) * d * .2;
    for (let q = 0; q < 3; q++) rgb[k * 3 + q] = Math.min(255, (kol[q] * j2 * c + zaprawa[q] * (.72 + .36 * d) * (1 - c)) * (.86 + .2 * g));
  }
  return mapy(w, h, wys, sila, q => [rgb[q * 3], rgb[q * 3 + 1], rgb[q * 3 + 2]], (q, v) => .78 + .2 * v);
}
const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

function materialy() {
  const z = f => ({ map: f.barwa, normalMap: f.wypukla, roughnessMap: f.szorstka, roughness: 1 }), N = 256;
  const stara = mur(1024, 512, 8, 16, [[158, 110, 88], [140, 98, 82], [172, 134, 108], [122, 102, 94], [178, 150, 124], [134, 92, 78], [154, 122, 102], [112, 100, 95]], [164, 156, 143], 3, .6, 5, 3);
  const nowa = mur(512, 256, 4, 8, [[200, 166, 134], [188, 150, 120], [208, 178, 146], [180, 146, 122], [192, 158, 134]], [92, 86, 80], 53, .12, 5, 2);
  const posadzka = mur(512, 512, 4, 8, [[192, 164, 136], [178, 148, 122], [202, 178, 150], [168, 134, 108], [184, 158, 138]], [104, 92, 78], 31, .45, 4, 2);
  const less = faktura(23, .3, .88, 1, 3.4), ziarno = faktura(41, .14, .6, .85, 1.6);
  const slojeH = new Float32Array(N * N), splotH = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // drewno: słoje wzdłuż osi v; płótno workowe: skośnie zachodzące nitki
    const u = x / N, v = y / N; slojeH[y * N + x] = .5 + .28 * Math.sin((u * 14 + .9 * Math.sin(v * 6.283 + u * 12.566)) * 6.283) + .16 * (h01(x, 71) - .5) + .18 * (h01(x * 7 + (y >> 4) * 3, 72) - .5);
    const a = Math.sin(u * 6.283 * 32), b = Math.sin(v * 6.283 * 32); splotH[y * N + x] = .5 + .3 * ((x >> 2) + (y >> 2) & 1 ? Math.abs(a) : Math.abs(b)) + .2 * (h01(x >> 2, y >> 2) - .5);
  }
  const drewno = mapy(N, N, slojeH, 1.1, (k, h) => { const g = 120 + 120 * h; return [g, g, g]; }, (k, h) => .42 + .3 * h), splot = mapy(N, N, splotH, 1.4, (k, h) => { const g = 110 + 150 * h; return [g, g, g]; }, () => .95);
  const opis = { cegla: z(stara), nowa: z(nowa), posadzka: z(posadzka), less: z(less), drewno: z(drewno), worek: z(splot), kamien: z(ziarno), gladkie: { roughness: .45, metalness: .25 }, szklo: { roughness: .12, metalness: .1 } }, M = {};
  for (const [n, o] of Object.entries(opis)) {
    const m = M[n] = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
    // aSw: rgb – światło odbite od murów, liczone raz przy wejściu; a – zacienienie kątów i miejsc pod sprzętami
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSw; varying vec4 vSw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw=aSw;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSw;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vSw.a;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float w=abs(dot(normal,normalize(vNormal))); totalEmissiveRadiance+=diffuseColor.rgb*vSw.rgb*w*w; }');
    };
    m.customProgramCacheKey = () => 'piwnice';
  }
  return M;
}

export function piwnice(skad, rok) {
  const dzis = rok > 2000, puste = rok >= 1945 && !dzis; // 1945–1999: wyjście zamurowane, korytarz B zasypany, bez ekspozycji
  const scena = new T.Scene(), kam = new T.PerspectiveCamera(70, 1, .05, 60), M = materialy(), prym = planPiwnic();
  scena.background = new T.Color(0x050403);
  const pm = (x, y) => dno(x, y) + (dzis ? 0 : pochylnia(x, y)), pz = (x, y) => dno(x, y) + (dzis ? stopnie : pochylnia)(x, y), sufit = (x, y, h) => dno(x, y) + pochylnia(x, y) + h; // podłoga pod stopniami, poziom chodzenia, sklepienie

  // ---------- rzut: kontur sumy prymitywów (maszerujące kwadraty) ----------
  const bb = [1e9, 1e9, -1e9, -1e9]; for (const p of prym) for (const [x, y, r] of p.c ? [[...p.c, p.r]] : [[...p.a, p.w], [p.a[0] + p.u[0] * p.L, p.a[1] + p.u[1] * p.L, p.w]]) { bb[0] = Math.min(bb[0], x - r); bb[1] = Math.min(bb[1], y - r); bb[2] = Math.max(bb[2], x + r); bb[3] = Math.max(bb[3], y + r); }
  const K = .1, nx = Math.ceil((bb[2] - bb[0]) / K) + 3, ny = Math.ceil((bb[3] - bb[1]) / K) + 3, gx = i => bb[0] + (i - 1) * K, gy = j => bb[1] + (j - 1) * K;
  const D = (x, y) => { let m = 9; for (const p of prym) m = Math.min(m, sdf(p, x, y)); return m; };
  const znane = new Map(), gdzie = (x, y) => { const k = Math.round(x * 1000) * 1e6 + Math.round(y * 1000); let q = znane.get(k); if (!q) { if (znane.size > 9e4) znane.clear(); znane.set(k, q = szukaj(x, y)); } return q; };
  const szukaj = (x, y) => { let w = null, h = 0; for (const p of prym) if (sdf(p, x, y) <= .045) { const z = sklep(p, x, y); if (z > h) { h = z; w = p; } } return { p: w || prym[0], h: h || .5 }; };
  const F = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = D(gx(i), gy(j));
  const Fi = (x, y) => { const a = (x - bb[0]) / K + 1, b = (y - bb[1]) / K + 1, i = Math.max(0, Math.min(nx - 2, a | 0)), j = Math.max(0, Math.min(ny - 2, b | 0)), s = a - i, t = b - j, q = j * nx + i; return (F[q] * (1 - s) + F[q + 1] * s) * (1 - t) + (F[q + nx] * (1 - s) + F[q + nx + 1] * s) * t; };

  // ---------- lampy ----------
  // dziś płaskie oprawy na ścianach (zdjęcie muzeum), dawniej latarnie ze świecą
  const barwa = dzis ? [1, .92, .8] : [1, .6, .28], moc = dzis ? 1 : .72;
  const lampy = [...LAMPY, ...(dzis ? [[...P(678, 998), 1], [...P(851, 1056), -1]] : [])].map(([x, y, str = 1]) => { const { p, h } = gdzie(x, y), n = p.c ? [1, 0] : [-p.u[1] * str, p.u[0] * str]; // dwie ostatnie: nad skrzynią i w niszy
    let d = 0; while (d < 2.5 && Fi(x + n[0] * d, y + n[1] * d) < -.05) d += .02; const z = sufit(x, y, Math.max(.5, (p.c ? h * .62 : p.h - p.l * .75))), sx = x + n[0] * d, sy = y + n[1] * d; return { sciana: [sx, sy, z], n: [-n[0], -n[1]], x: sx - n[0] * .3, y: sy - n[1] * .3, z }; });
  const widac = (x, y, l) => { const dx = l.x - x, dy = l.y - y, L = Math.hypot(dx, dy); let s = .12, w = 1; while (s < L - .1) { const d = -Fi(x + dx * s / L, y + dy * s / L); if (d < -.02) return 0; w = Math.min(w, .25 + 5 * d / s); s += Math.max(.1, d); } return Math.max(0, w); };
  const przeszkody = [], cienie = [];
  const swiatlo = (x, y, z, n) => { let k = 0; for (const l of lampy) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 60) continue; const v = widac(x, y, l); if (v) k += v * (.45 + .55 * Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d2 + .01))) / (1 + d2 * .75); } return barwa.map((b, i) => [.075, .07, .064][i] * (dzis ? 1 : .75) + k / (1 + k * .5) * b * moc * 1.9); };

  // ---------- składanie siatek: jedna na materiał ----------
  const kubly = {}, kubel = m => kubly[m] ||= { p: [], n: [], u: [], c: [], s: [] };
  const wierz = (k, x, y, z, n, u, c, a, sw = swiatlo(x + n[0] * .06, y + n[1] * .06, z, n)) => { k.p.push(x, z, -y); k.n.push(n[0], n[2], -n[1]); k.u.push(u[0], u[1]); k.c.push(...c); k.s.push(sw[0], sw[1], sw[2], a); };
  // mury nie są równe: less faluje o kilka centymetrów, stara cegła o centymetr, nowa przy schodach wcale
  const lessowe = prym.filter(p => p.m === 'z'), nowe = prym.filter(p => p.m === 'n');
  const faluj = ([x, y, z]) => { let a = 9, b = 9; for (const p of lessowe) a = Math.min(a, sdf(p, x, y)); for (const p of nowe) b = Math.min(b, sdf(p, x, y)); const w = gladko(-.35, 0, Fi(x, y)), s = (.012 + .05 * (1 - gladko(-.05, .25, a))) * gladko(0, .4, b), f = z - pm(x, y); return [x + w * s * (Math.sin(x * 3.1 + z * 4.3 + 1) + .6 * Math.sin(y * 7.7 - z * 6.1)), y + w * s * (Math.sin(y * 3.7 - z * 3.9 + 2) + .6 * Math.sin(x * 8.3 + z * 5.2)), z + s * gladko(.3, .8, f) * (Math.sin(x * 4.9 + y * 2.1) + .7 * Math.sin(y * 8.9 - x * 3.3)) * .8]; };
  // trójkąty z normalnymi uśrednionymi w obrębie jednej powierzchni; want – strona, od której się patrzy
  function powierzchnia(T3) {
    const S = new Map(), fala = new Map(), kl = ([x, y, z]) => `${Math.round(x * 500)},${Math.round(y * 500)},${Math.round(z * 500)}`;
    for (const t of T3) {
      t.k = t.v.map(kl); t.q = t.v.map((v, i) => { let q = fala.get(t.k[i]); if (!q) fala.set(t.k[i], q = faluj(v)); return q; });
      const [a, b, c] = t.q, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      if (n[0] * t.want[0] + n[1] * t.want[1] + n[2] * t.want[2] < 0) { n = n.map(v => -v); for (const w of [t.k, t.q, t.u, t.v]) [w[1], w[2]] = [w[2], w[1]]; }
      for (const k of t.k) { const s = S.get(k); if (s) { s[0] += n[0]; s[1] += n[1]; s[2] += n[2]; } else S.set(k, [...n]); }
    }
    for (const s of S.values()) { const l = Math.hypot(...s) || 1; s[0] /= l; s[1] /= l; s[2] /= l; }
    const jasnosc = new Map(), sw = (k, q, n) => { let v = jasnosc.get(k); if (!v) jasnosc.set(k, v = swiatlo(q[0] + n[0] * .06, q[1] + n[1] * .06, q[2], n)); return v; }; // wspólne wierzchołki liczymy raz
    for (const t of T3) for (let i = 0; i < 3; i++) wierz(kubel(t.m), ...t.q[i], S.get(t.k[i]), t.u[i], t.barwa(...t.v[i]), t.cien(...t.v[i]), sw(t.k[i], t.q[i], S.get(t.k[i])));
  }
  // czerń na lessie (ślady ognia pod stropem, zdjęcie sali F) i jaśniejsza cegła nowych wejść
  const BIEL = () => [1, 1, 1], lessB = (x, y, z) => { const f = z - dno(x, y), b = .5 + .3 * Math.sin(x * 2.3 + z * 3) + .3 * Math.sin(y * 3.1 - x * 1.7), s = gladko(.75, 1.25, f + (b - .5) * .5), c = [.60, .47, .31], d = [.17, .155, .14]; return c.map((v, i) => v * (1 - s) + d[i] * s); };
  const MAT = { c: 'cegla', n: dzis ? 'nowa' : 'cegla', z: 'less' }, barwaP = p => p.m === 'z' ? lessB : BIEL;
  const kontur = [], podloga = [], sklepienie = [], sciany = [];

  // ---------- wyposażenie (najpierw miejsca, żeby podłoga znała cienie) ----------
  const E = new T.Euler(), Q = new T.Quaternion(), J = new T.Vector3(1, 1, 1), n3 = new T.Vector3();
  const zadania = []; // bryły dokładane po ścianach
  const bryla = (m, g, x, y, z, kol = 0xffffff, ry = 0, rx = 0, rz = 0) => zadania.push([m, g, new T.Matrix4().compose(new T.Vector3(x, z, -y), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), J), kol]);
  const wstaw = ([m, g0, A, kol]) => { const g = g0.index ? g0.toNonIndexed() : g0, k = kubel(m), a = g.attributes, N = new T.Matrix3().getNormalMatrix(A), v = new T.Vector3(), c = new T.Color(kol).toArray(); for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(A); n3.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize(); wierz(k, v.x, -v.z, v.y, [n3.x, -n3.z, n3.y], [a.uv.getX(i), a.uv.getY(i)], c, 1); } g.dispose(); if (g !== g0) g0.dispose(); };
  // pudło z fakturą w metrach (sk = ile metrów ma jeden kafel)
  const pudloG = (dx, dz, dy, sk = [1, 1], obrot = 0) => { const g = new T.BoxGeometry(dx, dz, dy), u = g.attributes.uv, W = [dy, dy, dx, dx, dx, dx], H = [dz, dz, dy, dy, dz, dz]; for (let i = 0; i < 24; i++) { const a = u.getX(i) * W[i >> 2], b = u.getY(i) * H[i >> 2]; obrot ? u.setXY(i, b / sk[0], a / sk[1]) : u.setXY(i, a / sk[0], b / sk[1]); } return g; };
  const lathe = (prof, n, su, sv) => { const g = new T.LatheGeometry(prof.map(([r, h]) => new T.Vector2(r, h)), n), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); return g; };
  // napisy: jedna wspólna tekstura
  const napisy = [], kartka = (t, w, h, x, y, z, ry, styl = 0) => dzis && napisy.push({ t, w, h, x, y, z, ry, styl });
  // układ sprzętu: miejsce + kierunek przodu (kąt obrotu wokół pionu; 0 = przód w stronę −y planu)
  const obrot = (x, y, ku) => Math.atan2(ku[0] - x, y - ku[1]), przed = (x, y, r, d, b = 0) => [x + Math.sin(r) * d + Math.cos(r) * b, y - Math.cos(r) * d + Math.sin(r) * b];
  const ustaw = (x, y, r) => { przeszkody.push([x, y, r]); cienie.push([x, y, r]); };
  function beczka(x, y, ku, napis) {
    const r = obrot(x, y, ku), z = dno(x, y), n = 20;
    bryla('drewno', lathe([[.27, 0], [.31, .15], [.338, .32], [.345, .45], [.338, .58], [.31, .75], [.27, .9], [.25, .9], [.25, .865], [0, .865]], n, 5, 1.1), x, y, z, 0x7a6654, h01(x * 9 | 0, 5) * 6);
    for (const [h, q] of [[.05, .286], [.24, .328], [.64, .33], [.85, .287]]) bryla('gladkie', new T.CylinderGeometry(q + .006, q + .006, .05, n, 1, true), x, y, z + h, 0x4a352a);
    if (napis) kartka(napis, .3, .13, ...przed(x, y, r, .352), z + .5, r); ustaw(x, y, .36);
  }
  function worek(x, y, ku, napis, s = 1, ziarno = 1) {
    const r = obrot(x, y, ku), z = dno(x, y), g = lathe([[0, 0], [.2, .005], [.235, .06], [.23, .2], [.215, .36], [.18, .5], [.1, .59], [.05, .625], [.055, .65], [.1, .71], [.085, .74], [.03, .7]].map(([a, b]) => [a * s, b * s]), 18, 5, 3), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const px = a.getX(i), py = a.getY(i), pz2 = a.getZ(i), k = Math.atan2(pz2, px), t = py / s, f = 1 + .05 * Math.sin(k * 3 + ziarno + t * 5) + (t > .5 ? .16 * Math.sin(k * 9 + ziarno) : 0); a.setXYZ(i, px * f + t * t * .06 * Math.sin(ziarno * 7), py, pz2 * f * .86); }
    g.computeVertexNormals(); { const m = g.attributes.normal, w = 13; for (let j = 0; j < w - 1; j++) { const p = j, q = 18 * (w - 1) + j; if (q < m.count) { const v = [m.getX(p) + m.getX(q), m.getY(p) + m.getY(q), m.getZ(p) + m.getZ(q)]; m.setXYZ(p, ...v); m.setXYZ(q, ...v); } } } // szew zamknięcia obrotu
    bryla('worek', g, x, y, z, 0xd0bb9a, r); bryla('worek', new T.TorusGeometry(.052 * s, .011, 5, 12).rotateX(Math.PI / 2), x + .03 * s * Math.sin(ziarno * 7) * Math.cos(r), y + .03 * s * Math.sin(ziarno * 7) * Math.sin(r), z + .635 * s, 0x8a6c42);
    if (napis) kartka(napis, .15, .065, ...przed(x, y, r, .2 * s), z + .36 * s, r); ustaw(x, y, .22 * s);
  }
  function kosz(x, y, z, r) { // wiklinowy kosz z jabłkami
    bryla('worek', lathe([[0, 0], [.12, 0], [.15, .05], [.175, .13], [.18, .14], [.165, .13], [.14, .06], [0, .05]], 18, 4, 1), x, y, z, 0x8a5a34); bryla('worek', new T.TorusGeometry(.165, .011, 6, 20, Math.PI), x, y, z + .13, 0x7a4c2a, r);
    for (let i = 0; i < 8; i++) bryla('gladkie', new T.SphereGeometry(.042, 10, 8), x + Math.cos(i * 2.4) * .1 * Math.sqrt(h01(i, 7)), y + Math.sin(i * 2.4) * .1 * Math.sqrt(h01(i, 7)), z + .125 + (i % 3) * .012, [0xb8342a, 0xc9b04a, 0xa8b04a, 0xc4502e][i % 4]);
  }
  function skrzynia(x, y, ku) {
    const r = obrot(x, y, ku), z = dno(x, y), W = .92, G = .5, cz = (b, d, h, dx, dz, dy, m, kol, ob) => bryla(m, pudloG(dx, dz, dy, [.5, .9], ob), ...przed(x, y, r, d, b), z + h, kol, r);
    cz(0, 0, .3, W - .03, .5, G - .03, 'drewno', 0x4f3519, 1); cz(0, 0, .6, W, .1, G, 'drewno', 0x5a3d1e, 1); cz(0, 0, .543, W + .005, .012, G + .005, 'gladkie', 0x120c08);
    for (const b of [-W / 2 + .025, -.155, .155, W / 2 - .025]) { cz(b, 0, .3, .05, .5, G + .012, 'drewno', 0x3a2612, 0); cz(b, 0, .6, .05, .112, G + .03, 'drewno', 0x3a2612, 0); for (const h of [.09, .27, .45, .6]) bryla('gladkie', new T.SphereGeometry(.009, 6, 5), ...przed(x, y, r, G / 2 + (h > .5 ? .016 : .008), b), z + h, 0xc9a24e); }
    for (const h of [.08, .29, .515]) cz(0, 0, h, W - .01, .045, G - .005, 'drewno', 0x42290f, 1); for (const b of [-1, 1]) cz(b * (W / 2 - .06), 0, .025, .14, .05, G + .03, 'drewno', 0x3a2612, 1);
    cz(0, G / 2 + .012, .545, .1, .12, .012, 'gladkie', 0x191614); if (dzis) kosz(...przed(x, y, r, .02, 0), z + .65, r); ustaw(x, y, .46);
  }
  if (!puste) {
    const A = P(678, 1027), B = P(606, 1027), C = P(848, 877);
    skrzynia(...P(678, 991), A); worek(...P(654, 996), P(660, 1027), 'Gryka', 1, 2); worek(...P(701, 996), P(696, 1027), 'Groch', .95, 3);
    beczka(...P(619, 1066), B, 'Kapusta'); worek(...P(594, 1069), B, '', .95, 4); worek(...P(592, 1053), B, 'Marchew', .9, 5);
    beczka(...P(886, 955), P(905, 941)); beczka(...P(826, 862), C, 'Piwo'); worek(...P(915, 876), P(880, 900), '', 1, 6); worek(...P(905, 862), P(880, 900), '', .8, 7);
    beczka(...P(903, 545), P(945, 565)); worek(...P(915, 597), P(945, 565), '', 1, 8);
  }
  if (dzis) {
    { // nisza z butelką miodu: ceglana ławka zamyka dolną część wnęki, nad nią zostaje otwór
      const [x, y] = P(851, 1057), z = dno(x, y), g = pudloG(.92, .82, .6, [2.4, 1.12]); bryla('cegla', g, x, y, z + .41); bryla('kamien', pudloG(.9, .04, .56), x, y, z + .84, 0xb9a98e);
      const [bx, by] = P(851, 1054); bryla('szklo', lathe([[0, 0], [.07, 0], [.088, .03], [.09, .08], [.07, .13], [.028, .18], [.022, .29], [.027, .3], [.027, .315], [0, .32]], 18, 1, 1), bx, by, z + .86, 0x17120e); kartka('Miód pitny', .11, .05, bx, by + .092, z + .935, Math.PI); bryla('gladkie', pudloG(.05, .06, .05), x + .3, y + .2, z + .89, 0x141414);
    }
    { // manekin w sutannie przy beczce w sali wykopanej w lessie; miejsce jak beczki (na zdjęciu stoją obok siebie)
      const od = zadania.length, [x, y] = P(906, 572), r = obrot(x, y, P(945, 560)), z = dno(x, y), cz = 0x111114, sk = 0xd2a78a; // stoi w głębi, przy ścianie
      bryla('worek', lathe([[.24, .06], [.225, .3], [.185, .75], [.165, 1.0], [.185, 1.2], [.2, 1.34], [.13, 1.42], [.055, 1.46], [0, 1.46]], 18, 5, 5), x, y, z, cz, r); bryla('gladkie', new T.CylinderGeometry(.172, .176, .07, 18), x, y, z + .99, 0x1c1c22);
      bryla('kamien', new T.CylinderGeometry(.05, .055, .1, 12), x, y, z + 1.49, sk); bryla('gladkie', new T.CylinderGeometry(.058, .062, .035, 14), x, y, z + 1.465, 0xe8e6e0);
      bryla('kamien', new T.SphereGeometry(.093, 16, 12).scale(.86, 1.2, 1), ...przed(x, y, r, .012), z + 1.62, sk); bryla('worek', new T.SphereGeometry(.098, 16, 8, 0, 6.3, 0, 1.45).scale(.88, 1.12, 1.02), ...przed(x, y, r, -.008), z + 1.645, 0x7a5a38); bryla('kamien', new T.ConeGeometry(.014, .045, 6), ...przed(x, y, r, .108), z + 1.61, sk);
      for (const s of [-1, 1]) { const g = new T.CylinderGeometry(.052, .062, .56, 10); bryla('worek', g, ...przed(x, y, r, .03, s * .235), z + 1.07, cz, r, -.06, s * .1); bryla('kamien', new T.SphereGeometry(.036, 8, 6).scale(.8, 1.4, .8), ...przed(x, y, r, .05, s * .262), z + .76, sk); bryla('kamien', new T.SphereGeometry(.05, 8, 6).scale(.8, .6, 1.8), ...przed(x, y, r, .06, s * .08), z + .03, sk); }
      const A = new T.Matrix4().makeTranslation(x, z, -y).scale(new T.Vector3(.9, .9, .9)).multiply(new T.Matrix4().makeTranslation(-x, -z, y)); for (const q of zadania.slice(od)) q[2].premultiply(A); // sala ma w kluczu 1,8 m
      ustaw(x, y, .24); kosz(...P(903, 545), dno(...P(903, 545)) + .87, r);
    }
    { const [x, y] = naSchodach(SCHODY[0], -.21); kartka('UWAGA! NISKI STROP', .7, .13, x, y, 1.93 - .13, Math.PI, 1); } // widać ją, gdy schodzi się do środka
  }
  if (puste) { const [x, y] = P(466, 1114); for (let i = 0; i < 170; i++) { const g = new T.DodecahedronGeometry(.05 + h01(i, 61) ** 2 * .17).scale(1.2, .6 + h01(i, 66) * .3, .8); bryla('less', g, x + (h01(i, 62) - .5) * 1.1, y + (h01(i, 63) - .5) * 1.1, dno(x, y) + h01(i, 64) * .7, i % 4 ? 0x8a7250 : 0x7a5a4a, i, i * 2); } ustaw(x, y, .75); } // zasypany koniec korytarza B
  // koniec biegu: dziś krata i światło dnia, dawniej drzwi z desek; k – kąt w głąb
  const drzwi = (x, y, u, z, w, h) => { const ry = Math.atan2(u[0], -u[1]) + Math.PI, bok = [-u[1], u[0]]; for (let i = 0; i < 6; i++) { const t = (i - 2.5) * w / 6; bryla('drewno', pudloG(w / 6 - .008, h, .05, [.5, .9]), x + bok[0] * t, y + bok[1] * t, z + h / 2, i % 2 ? 0x5a4430 : 0x65503a, ry); } for (const q of [.22, .78]) bryla('gladkie', pudloG(w, .06, .02), x - u[0] * .035, y - u[1] * .035, z + h * q, 0x2a2420, ry); };
  for (const s of SCHODY) {
    const ry = Math.atan2(s.u[1], s.u[0]), bok = [-s.u[1], s.u[0]], n = Math.round(s.h / .18), z0 = dno(...s.o), [ex, ey] = naSchodach(s, s.dl - .05);
    const belka = (d, t, z, dl, gr, sz, m, kol, nach = 0) => bryla(m, pudloG(dl, gr, sz, [.8, .8]), s.o[0] + s.u[0] * d + bok[0] * t, s.o[1] + s.u[1] * d + bok[1] * t, z0 + z, kol, ry, 0, nach);
    if (dzis) {
      for (let i = 0; i < n; i++) { const k = i === n - 1 ? s.dl - i * .34 : .36; belka(i * .34 + k / 2, 0, (i + 1) * .09, k, (i + 1) * .18, 1.78, 'kamien', 0xb0a48f); belka(i * .34 - .005, 0, (i + 1) * .18 - .02, .05, .042, 1.78, 'kamien', 0xc9bea9); }
      const dl = n * .34; for (const t of [-.79, .79]) { belka(dl / 2, t, .95 + s.h / 2, Math.hypot(dl, s.h), .06, .04, 'gladkie', 0x17171a, Math.atan2(s.h, dl)); for (const f of [.12, .5, .88]) belka(dl * f, t * 1.05, .9 + s.h * f, .03, .05, .1, 'gladkie', 0x17171a); }
      for (const t of [-.8, .8]) belka(-.1, t, .92, .2, 1.84, .22, 'kamien', 0xaaa69c); belka(-.1, 0, 1.8 + .06, .2, .18, 1.8, 'kamien', 0xaaa69c); // rama z betonu
      for (let i = -9; i <= 9; i++) for (const q of [-1, 1]) bryla('gladkie', new T.BoxGeometry(.022, 3, .012), s.o[0] + s.u[0] * (s.dl - .14) + bok[0] * i * .16, s.o[1] + s.u[1] * (s.dl - .14) + bok[1] * i * .16, z0 + s.h + 1.1, 0x101012, ry + Math.PI / 2, 0, q * .5); // ukośna krata
      const niebo = new T.Mesh(new T.PlaneGeometry(1.9, 2.4), new T.MeshBasicMaterial({ toneMapped: false, map: plotno(128, 160, c => { const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#dfeaf0'); g.addColorStop(.35, '#c4d6bd'); g.addColorStop(.7, '#7f9a68'); g.addColorStop(1, '#a8a396'); c.fillStyle = g; c.fillRect(0, 0, 128, 160); for (let i = 0; i < 160; i++) { c.fillStyle = ['#5f7f4a', '#86a566', '#a9c08a', '#e6eedd'][i % 4]; c.globalAlpha = .5; c.beginPath(); c.arc(h01(i, 1) * 128, 15 + h01(i, 2) * 80, 3 + h01(i, 3) * 7, 0, 7); c.fill(); } }) })); niebo.position.set(ex, z0 + s.h + 1.15, -ey); niebo.rotation.y = Math.atan2(-s.u[0], s.u[1]); scena.add(niebo);
    } else if (puste && s.nazwa === 'wyjscie') { const [x, y] = naSchodach(s, .1); bryla('nowa', pudloG(.3, 2.6, 2, [1.2, .56]), x, y, z0 + 1.2, 0xd8c0b0, ry); przeszkody.push([x, y, .9], [x - s.u[1] * .6, y + s.u[0] * .6, .5], [x + s.u[1] * .6, y - s.u[0] * .6, .5]); }
    else drzwi(ex, ey, s.u, z0 + s.h, 1.8, 2.3);
  }
  if (!dzis && !puste) { const [a, b] = [P(560, 992), P(455, 1128)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; drzwi(b[0] - u[0] * .05, b[1] - u[1] * .05, u, dno(...b), 1.5, 1.6); } // trzecie wejście
  // oprawy lamp
  const swiecace = new T.MeshBasicMaterial({ color: dzis ? 0xfff6e4 : 0xffc46a, toneMapped: false }); { const G = []; for (const [i, l] of lampy.entries()) { if (puste && i === 1) continue; const [x, y, z] = l.sciana, r = Math.atan2(l.n[0], -l.n[1]); if (dzis) { const q = d => [x + l.n[0] * d, y + l.n[1] * d]; bryla('gladkie', pudloG(.24, .17, .035), ...q(.075), z, 0xd8d8d6, r, .3); G.push(new T.BoxGeometry(.2, .13, .01).rotateX(.3).rotateY(r).translate(q(.1)[0], z - .004, -q(.1)[1])); } else { const [a, b] = [x + l.n[0] * .13, y + l.n[1] * .13]; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bryla('gladkie', pudloG(.012, .22, .012), a + sx * .055, b + sy * .055, z, 0x1a1512); for (const h of [-.11, .11]) bryla('gladkie', pudloG(.14, .015, .14), a, b, z + h, 0x1a1512); bryla('gladkie', pudloG(.02, .02, .2), x + l.n[0] * .07, y + l.n[1] * .07, z + .15, 0x1a1512, r); G.push(new T.SphereGeometry(.02, 8, 6).scale(1, 1.8, 1).translate(a, z - .01, -b)); } } for (const g of G) scena.add(new T.Mesh(g, swiecace)); }

  // ---------- mury, sklepienia, podłoga ----------
  const cienPodl = (x, y) => { let a = .5 + .5 * gladko(0, .3, -Fi(x, y)); for (const [px, py, r] of cienie) { const d = Math.hypot(x - px, y - py) - r * .8; if (d < .3) a = Math.min(a, .3 + .7 * gladko(-.05, .3, d)); } return a; }, cienSciany = (x, y, z) => .55 + .45 * gladko(0, .3, z - pm(x, y));
  const jeden = () => 1, luk = p => Math.sqrt((p.w * p.w + p.l * p.l) / 2) || p.w;
  const wzdl = (p, x, y) => [(x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1], -(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0]];
  const uvPodl = (p, x, y) => { if (p.c) return [x / 1.2, y / 1.2]; const [a, b] = wzdl(p, x, y); return [a / 1.2, b / 1.2]; };
  const SK = { c: [2.4, 1.12], n: dzis ? [1.2, .56] : [2.4, 1.12], z: [1.7, 1.7] };
  const korytarze = prym.filter(p => !p.c && p.m === 'c'), osiowy = (p, x, y) => p.c && p.m === 'c' ? korytarze.reduce((a, q) => sdf(q, x, y) < sdf(a, x, y) ? q : a) : p; // na załamaniu cegła biegnie jak w bliższym korytarzu
  const uvSklep = (p, x, y) => { if (p.c || p.m === 'z') return [x / SK[p.m][0], y / SK[p.m][1]]; const [a, b] = wzdl(p, x, y); return [a / SK[p.m][0], Math.asin(Math.max(-1, Math.min(1, b / p.w))) * luk(p) / SK[p.m][1]]; }; // cegła wzdłuż korytarza, rzędy po łuku
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const R = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ x: gx(a), y: gy(b), f: F[b * nx + a] }));
    if (R.every(q => q.f >= 0)) continue;
    const poly = [], ciecia = [];
    for (let k = 0; k < 4; k++) { const a = R[k], b = R[(k + 1) % 4]; if (a.f < 0) poly.push([a.x, a.y]); if ((a.f < 0) !== (b.f < 0)) { const t = a.f / (a.f - b.f), q = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]; poly.push(q); ciecia.push(q); } }
    if (ciecia.length >= 2) for (let k = 0; k + 1 < ciecia.length; k += 2) kontur.push([ciecia[k], ciecia[k + 1]]);
    const g = poly.map(q => gdzie(...q).h);
    for (let k = 1; k + 1 < poly.length; k++) {
      const I = [0, k, k + 1], tr = I.map(q => poly[q]), { p } = gdzie((tr[0][0] + tr[1][0] + tr[2][0]) / 3, (tr[0][1] + tr[1][1] + tr[2][1]) / 3), os = osiowy(p, tr[0][0], tr[0][1]), czyLess = p.m === 'z' && !p.ceglana;
      podloga.push({ m: czyLess ? 'less' : 'posadzka', v: tr.map(([x, y]) => [x, y, pm(x, y)]), u: tr.map(([x, y]) => czyLess ? [x / 1.7, y / 1.7] : uvPodl(os, x, y)), want: [0, 0, 1], barwa: czyLess ? lessB : p.ceglana ? () => [.9, .66, .54] : BIEL, cien: cienPodl });
      sklepienie.push({ m: MAT[p.m], v: tr.map(([x, y], q) => [x, y, sufit(x, y, g[I[q]])]), u: tr.map(([x, y]) => uvSklep(os, x, y)), want: [0, 0, -1], barwa: barwaP(p), cien: jeden });
    }
  }
  // kontur w ciągłe linie: cegły na ścianie biegną bez przerw także po łuku
  { const kl = q => `${Math.round(q[0] * 2000)},${Math.round(q[1] * 2000)}`, sas = new Map(), byl = new Set(); kontur.forEach((o, i) => o.forEach(q => (sas.get(kl(q)) || sas.set(kl(q), []).get(kl(q))).push(i)));
    for (let i = 0; i < kontur.length; i++) {
      if (byl.has(i)) continue; let akt = i, start = kontur[i][0], s = 0;
      while (akt !== undefined) {
        byl.add(akt); const o = kontur[akt], a = kl(o[0]) === kl(start) ? o[0] : o[1], b = a === o[0] ? o[1] : o[0], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L > 1e-5) {
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, want = [Fi(mx - .06, my) - Fi(mx + .06, my), Fi(mx, my - .06) - Fi(mx, my + .06), 0], p = gdzie(mx, my).p, ga = gdzie(...a).h, gb = gdzie(...b).h, pa = pm(...a), pb = pm(...b), ha = sufit(...a, ga) - pa, hb = sufit(...b, gb) - pb, n = 7, [su, sv] = SK[p.m];
          for (let r = 0; r < n; r++) { const A = [...a, pa + ha * r / n], B = [...b, pb + hb * r / n], C = [...b, pb + hb * (r + 1) / n], E2 = [...a, pa + ha * (r + 1) / n], ua = s / su, ub = (s + L) / su; for (const [t, u] of [[[A, B, C], [ua, ub, ub]], [[A, C, E2], [ua, ub, ua]]]) sciany.push({ m: MAT[p.m], v: t.map(q => q), u: t.map((q, k) => [u[k], q[2] / sv]), want, barwa: barwaP(p), cien: cienSciany }); }
        }
        s += L; start = b; akt = sas.get(kl(b)).find(q => !byl.has(q));
      }
    } }
  [podloga, sklepienie, sciany].forEach(powierzchnia); zadania.forEach(wstaw);
  for (const [n, k] of Object.entries(kubly)) { const g = new T.BufferGeometry(); for (const [a, b, i] of [['position', k.p, 3], ['normal', k.n, 3], ['uv', k.u, 2], ['color', k.c, 3], ['aSw', k.s, 4]]) g.setAttribute(a, new T.Float32BufferAttribute(b, i)); scena.add(new T.Mesh(g, M[n])); }
  if (napisy.length) { // wszystkie etykiety z jednej tekstury
    const H = 80, tx = plotno(512, H * napisy.length, c => napisy.forEach((q, i) => { const Y = i * H; c.fillStyle = q.styl ? '#e8c22a' : '#e3c3a2'; c.fillRect(0, Y, 512, H); if (!q.styl) { c.fillStyle = '#b98a6a'; c.fillRect(0, Y, 26, H); c.fillRect(486, Y, 26, H); } c.fillStyle = q.styl ? '#111' : '#2a1a10'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(256, Y + H / 2); c.scale(H * q.w / (512 * q.h) < 1 ? 512 * q.h / (H * q.w) : 1, 1); c.font = q.styl ? '700 40px sans-serif' : '700 46px "UnifrakturCook","Old English Text MT",serif'; c.fillText(q.t, 0, 2, 440 * Math.min(1, H * q.w / (512 * q.h))); c.restore(); })), p = [], u = [];
    napisy.forEach((q, i) => { const g = new T.PlaneGeometry(q.w, q.h).rotateY(q.ry).translate(q.x, q.z, -q.y).toNonIndexed(); p.push(...g.attributes.position.array); const a = g.attributes.uv; for (let k = 0; k < a.count; k++) u.push(a.getX(k), 1 - (i + 1 - a.getY(k)) / napisy.length); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); scena.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tx, color: 0xb0a698, toneMapped: false }))); }

  // ---------- lampy, które naprawdę świecą ----------
  const pula = Array.from({ length: ZAPAS }, () => { const l = new T.PointLight(new T.Color(...barwa), 0, 7, 1.7); scena.add(l); return l; });
  const czynne = lampy.filter((l, i) => !(puste && i === 1)); let czas = 0;
  function swiec(dt, migot) { // jasność spada do zera, zanim lampa odda miejsce bliższej, więc nic nie przeskakuje
    czas += dt; for (const l of czynne) l.d = Math.hypot(l.x - st.x, l.y - st.y); const L = [...czynne].sort((a, b) => a.d - b.d), gr = L[ZAPAS].d;
    const bliskie = L.slice(0, ZAPAS); for (const q of pula) if (q.lampa && !bliskie.includes(q.lampa)) q.lampa = null;
    for (const l of bliskie) { let q = pula.find(p => p.lampa === l); if (!q) { q = pula.find(p => !p.lampa); q.lampa = l; q.position.set(l.x, l.z, -l.y); } q.intensity = 1.2 * moc * gladko(0, 2, gr - l.d) * (dzis || !migot ? 1 : .93 + .07 * Math.sin(czas * 9 + l.x) * Math.sin(czas * 5.3 + l.y)); }
  }

  // ---------- chodzenie ----------
  const s0 = SCHODY[skad === 'wyjscie' && !puste ? 1 : 0], [sx, sy] = naSchodach(s0, s0.nazwa === 'wyjscie' ? 2.3 : 2.6), st = { x: sx, y: sy, yaw: s0.nazwa === 'wyjscie' ? Math.atan2(HU[0], -HU[1]) : 0, pit: -.3, krok: 0 }; st.z = pz(sx, sy) + OKO;
  const wolne = (x, y) => D(x, y) < -.22 && gdzie(x, y).h > .95 && !przeszkody.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r + .18) ** 2);
  function ruch(dt, f, b, ruchGlowy) {
    let l = Math.hypot(f, b); if (l > 1) { f /= l; b /= l; l = 1; } const v = V * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw), dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v;
    if (l > .02) { if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; }
    const z = Math.min(pz(st.x, st.y) + OKO, sufit(st.x, st.y, gdzie(st.x, st.y).h) - .16); st.z += (z - st.z) * Math.min(1, dt * 8); st.krok += l * dt * 8;
    kam.position.set(st.x, st.z + (ruchGlowy ? Math.sin(st.krok) * .016 : 0), -st.y); const cp = Math.cos(st.pit); kam.lookAt(st.x - s * cp, st.z + Math.sin(st.pit), -(st.y + c * cp)); swiec(dt, ruchGlowy);
  }
  const zdj = ZDJECIA.filter(q => dzis || q.z);
  const zdjecieTu = () => { let w = null, naj = .35; for (const q of zdj) { if (Math.hypot(st.x - q.a[0], st.y - q.a[1]) > q.r) continue; const dx = q.b[0] - st.x, dy = q.b[1] - st.y, k = (-Math.sin(st.yaw) * dx + Math.cos(st.yaw) * dy) / (Math.hypot(dx, dy) || 1); if (k > naj) { naj = k; w = q.i; } } return w; };
  // mały plan w rogu: korytarze, miejsce patrzącego, północ
  function plan(cv) {
    const w = cv.width, c = cv.getContext('2d'), k = Math.min((w - 16) / (bb[2] - bb[0]), (w - 16) / (bb[3] - bb[1])), X = x => 8 + (x - bb[0]) * k, Y = y => w - 8 - (y - bb[1]) * k;
    c.clearRect(0, 0, w, w); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; c.beginPath(); for (const [a, b] of kontur) { c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); } c.stroke();
    c.fillStyle = '#ffd27a'; for (const q of zdj) { c.beginPath(); c.arc(X(q.a[0]), Y(q.a[1]), 3, 0, 7); c.fill(); }
    c.save(); c.translate(X(st.x), Y(st.y)); c.rotate(-st.yaw); c.fillStyle = '#ff7a50'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
    const [a, b] = POLNOC, ox = w - 22, oy = 22; c.strokeStyle = c.fillStyle = '#e8d9b8'; c.beginPath(); c.moveTo(ox - a * 9, oy + b * 9); c.lineTo(ox + a * 9, oy - b * 9); c.stroke(); c.font = '700 13px sans-serif'; c.fillText('N', ox + a * 15 - 4, oy - b * 15 + 4);
  }
  const zamknij = () => { const m = new Set([...Object.values(M), swiecace]); scena.traverse(o => { if (o.isMesh) { o.geometry.dispose(); m.add(o.material); } }); for (const o of m) { for (const k of ['map', 'normalMap', 'roughnessMap']) o[k]?.dispose(); o.dispose(); } };
  // szczyt schodów: przez te drzwi wychodzi się na zewnątrz
  const koniec = () => SCHODY.find(s => { const [d, t] = naBiegu(s, st.x, st.y); return d > s.dl - .4 && t < 1.2; })?.nazwa;
  const tekst = 'Jezuickie magazyny żywności, budowane od ok. 1583 r. Plan i wysokości z badań z 1996 r. ' + (dzis ? 'Cegła, less i ekspozycja według zdjęć muzeum.' : puste ? 'Stan przed remontem: wyjście zamurowane, jeden korytarz zasypany.' : 'Zapasy i latarnie są przypuszczeniem, nie zachowały się opisy z tych lat.');
  return { scena, kam, st, ruch, plan, zamknij, wolne, koniec, zdjecieTu, tytul: 'Piwnice we Wzgórzu Abrahama', tekst };
}
