// Kościół św. Józefa jak dziś (2026): żółty tynk, białe gzymsy, czerwona blacha, schodkowy szczyt z wolutami i pinaklami,
// kruchta pod dachem pulpitowym, boczna kaplica ze skarpami i wieżyczka z sygnaturką.
// Ze zdjęć (Dysk „Kościoły”: jozef-1…4-2026). Rzut dopasowany do obrysu z mapy; wysokości i rozstaw okien oszacowane ze zdjęć;
// bok od strony klasztoru (południowy) przez analogię – na zdjęciach go nie widać. Figur przy krzyżu nie ma.
import * as T from './vendor/three.min.js';
import { mapy } from './dom.js';
import { material, zloz } from './faktury.js';

// układ kościoła: s – wzdłuż osi od frontu (na wschód), t – w bok od ściany klasztornej (na północ)
const O = [-322.2, -211.8], U = [.9524, -.3048], V = [.3048, .9524];
const XY = (s, t) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];

// blacha w kwadratowe arkusze z rąbkami, jak na zdjęciach
let blachaM = null;
function blacha() {
  if (blachaM) return blachaM;
  const N = 128, h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = x % 64 < 3 || y % 64 < 2 ? 1 : .35;
  const f = mapy(N, N, h, 2.5, (k, v) => { const c = v > .5 ? 1.12 : 1; return [140 * c, 74 * c, 76 * c]; }, () => .55);
  for (const t of Object.values(f)) t.repeat.set(1 / 1.3, 1 / 1.3);
  return (blachaM = new T.MeshStandardMaterial({ map: f.barwa, normalMap: f.wypukla, roughnessMap: f.szorstka, roughness: 1, metalness: .25, side: T.DoubleSide }));
}

export function jozef(H) {
  const czesci = new Map(), dach = [], duv = [];
  const z = Math.min(...[[0, 0], [0, 12.6], [25, 12.6], [15, 20.5], [37, 6]].map(([s, t]) => H(...XY(s, t))));
  const dol = -.5;
  const P = (s, t, h) => { const [x, y] = XY(s, t); return new T.Vector3(x, z + h, -y); };
  const dodaj = (k, pkt) => { // wielokąt wypukły
    const p = []; for (let i = 1; i + 1 < pkt.length; i++) p.push(pkt[0], pkt[i], pkt[i + 1]);
    const g = new T.BufferGeometry().setFromPoints(p); g.computeVertexNormals();
    czesci.has(k) || czesci.set(k, []); czesci.get(k).push(g);
  };
  const polac = (...pkt) => { // połać: u wzdłuż pierwszej krawędzi (okapu), v po spadku
    const a = pkt[0], u = pkt[1].clone().sub(a).normalize();
    for (let i = 1; i + 1 < pkt.length; i++) for (const p of [a, pkt[i], pkt[i + 1]]) { const w = p.clone().sub(a), s = w.dot(u); dach.push(p); duv.push(s, w.addScaledVector(u, -s).length()); }
  };
  const pret = (a, b, r, k, n = 6) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r, r, d.length(), n).toNonIndexed(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); czesci.has(k) || czesci.set(k, []); czesci.get(k).push(g); };

  const TYNK = 'tynk|#f6e8b4', BIEL = 'tynk|#f2efe2', COKOL = 'tynk|#d6c795', SZKLO = 'szklo|#2a2c34', RAMA = 'metal|#5a3526', DREWNO = 'drewno|#6e3b28', RYNNA = 'metal|#6a2e2a', CIEMNE = 'drewno|#4a4038', ZELAZO = 'metal|#2a2725';

  /** Ściana od a do b (punkty [s, t]); na zewnątrz jest po prawej, idąc od a do b. x liczone od środka, w prawo dla patrzącego. */
  const sciana = (a, b) => {
    const dx = b[0] - a[0], dt = b[1] - a[1], L = Math.hypot(dx, dt), u = [dx / L, dt / L], n = [u[1], -u[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const S = (x, h, e = 0) => P(m[0] + u[0] * x + n[0] * e, m[1] + u[1] * x + n[1] * e, h);
    const plyta = (k, pkt, e0, e1) => {
      if (pkt.reduce((s, p, i) => { const q = pkt[(i + 1) % pkt.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pkt = [...pkt].reverse();
      dodaj(k, pkt.map(p => S(p[0], p[1], e1)));
      pkt.forEach((p, i) => { const q = pkt[(i + 1) % pkt.length]; dodaj(k, [S(p[0], p[1], e0), S(q[0], q[1], e0), S(q[0], q[1], e1), S(p[0], p[1], e1)]); });
    };
    const pas = (k, x0, x1, h0, h1, e0, e1) => plyta(k, [[x0, h0], [x1, h0], [x1, h1], [x0, h1]], e0, e1);
    return { S, plyta, pas, L };
  };

  const gora = (x, h, r, o = 0, wys = r) => [[x - r - o, h], [x + r + o, h], ...Array.from({ length: 9 }, (_, i) => { const q = (i + 1) / 10 * Math.PI; return [x + Math.cos(q) * (r + o), h + Math.sin(q) * (wys + o)]; })];
  /** Kształt z łukiem: dół h0, nasada łuku hs. */
  const zLukiem = (x, h0, hs, r, o = 0) => { const p = gora(x, hs, r, o); p.splice(0, 2, [x - r - o, h0 - o], [x + r + o, h0 - o], [x + r + o, hs]); p.push([x - r - o, hs]); return p; };
  /** Opaska łukowa (bez dołu): pierścień wypukły przed ścianą. */
  const opaska = (F, k, x, h0, hs, r, gr, e) => {
    for (const s of [-1, 1]) F.pas(k, x + s * r - (s < 0 ? gr : 0), x + s * r + (s > 0 ? gr : 0), h0, hs, 0, e);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI, q = (k2, rr) => [x + Math.cos(k2) * rr, hs + Math.sin(k2) * rr]; F.plyta(k, [q(a, r), q(a, r + gr), q(b, r + gr), q(b, r)], 0, e); }
  };
  /** Okno we wnęce: opaska wnęki, biała rama, szyby w brązowych szprosach, parapet. */
  const okno = (F, x, h0, hs, w = 1.4) => {
    const r = w / 2;
    opaska(F, TYNK, x, h0 - .15, hs, r + .35, .28, .14);
    F.plyta(BIEL, zLukiem(x, h0, hs, r, .11), 0, .03); F.plyta(SZKLO, zLukiem(x, h0, hs, r), 0, .05);
    for (const q of [-r + .04, -r / 3, r / 3, r - .04]) F.pas(RAMA, x + q - .025, x + q + .025, h0, hs + Math.sqrt(Math.max(0, r * r - q * q)), .05, .08);
    for (let h = h0; h < hs + .01; h += (hs - h0) / Math.max(2, Math.round((hs - h0) / .55))) F.pas(RAMA, x - r, x + r, h - .025, h + .025, .05, .085);
    F.pas('metal|#4c4744', x - r - .35, x + r + .35, h0 - .3, h0 - .16, 0, .34);
  };
  const owal = (x, h, rx, ry) => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i / 20 * 6.2832) * rx, h + Math.sin(i / 20 * 6.2832) * ry]);
  const okulus = (F, x, h, rx, ry, szklo) => { F.plyta(BIEL, owal(x, h, rx + .14, ry + .14), 0, .06); F.plyta(szklo ? SZKLO : BIEL, owal(x, h, rx, ry), 0, .08); if (szklo) for (const q of [-.5, 0, .5]) { F.pas(RAMA, x + q * rx - .02, x + q * rx + .02, h - ry * .8, h + ry * .8, .08, .1); F.pas(RAMA, x - rx * .8, x + rx * .8, h + q * ry - .02, h + q * ry + .02, .08, .1); } };
  /** Mur z cokołem, gzymsem i lizenami (`piony` – ich x). */
  const mur = (F, hg, piony = [], o = {}) => {
    const h = F.L / 2;
    F.pas(TYNK, -h, h, dol, hg, -.35, 0);
    F.pas(COKOL, -h - .06, h + .06, dol, .7, 0, .07);
    if (!o.bezGzymsu) { F.pas(BIEL, -h - .05, h + .05, hg - 1, hg - .86, 0, .1); F.pas(BIEL, -h - .12, h + .12, hg - .45, hg - .2, 0, .2); F.pas(BIEL, -h - .22, h + .22, hg - .2, hg, 0, .34); }
    for (const x of piony) { const x0 = Math.max(-h, x - .35), x1 = Math.min(h, x + .35); F.pas(TYNK, x0, x1, .7, hg - 1, 0, .13); F.pas(COKOL, x0 - .06, x1 + .06, dol, .95, 0, .18); }
  };
  const rynna = (F, x, hg) => pret(F.S(x, .1, .22), F.S(x, hg - .1, .22), .06, RYNNA);
  const krzyz = (p, w = 1) => { const u = new T.Vector3(U[0] * .3 + V[0], 0, -(U[1] * .3 + V[1])).normalize().multiplyScalar(.28 * w); pret(p, p.clone().add(new T.Vector3(0, w, 0)), .035, ZELAZO); const q = p.clone().add(new T.Vector3(0, .65 * w, 0)); pret(q.clone().sub(u), q.clone().add(u), .03, ZELAZO); };

  // ---------- nawa ----------
  const W = 12.6, Hn = 10.6, Rn = 19, S0 = 4.5, S1 = 24.7;
  { // ściana północna
    const F = sciana([S1, W], [S0, W]), X = s => (S1 + S0) / 2 - s; // x na ścianie dla danego s
    mur(F, Hn, [X(S0 + .35), X(10.2), X(20.2), X(S1 - .35)]);
    okno(F, X(7.4), 4.4, 7.7, 1.6); okno(F, X(22.3), 4.4, 7.7, 1.6);
    rynna(F, X(20.6), Hn); rynna(F, X(5), Hn);
    F.pas(CIEMNE, X(21) - .4, X(21) + .4, 0, 1.8, 0, .06);
  }
  { // ściana południowa (od klasztoru)
    const F = sciana([S0, 0], [S1, 0]); mur(F, Hn, [-F.L / 2 + .35, 0, F.L / 2 - .35]);
  }
  { // front i tył nawy
    const F = sciana([S0, W], [S0, 0]); mur(F, Hn);
    okulus(F, -.2, 8.9, 1.05, .6, true);
    const E = sciana([S1, 0], [S1, W]); E.pas(TYNK, -W / 2, W / 2, dol, Hn, -.35, 0);
    E.plyta(TYNK, [[-W / 2, Hn], [W / 2, Hn], [0, Rn - .05]], -.35, 0);
    E.pas(BIEL, -W / 2, W / 2, Hn - .25, Hn, 0, .2);
    E.pas(SZKLO, W / 2 - 2.6, W / 2 - 2.1, 10, 10.6, 0, .02);
  }
  for (const [t0, t1] of [[-.35, W / 2], [W + .35, W / 2]]) { const he = Hn - .1; t0 < t1 ? polac(P(S0 - .1, t0, he), P(S1, t0, he), P(S1, t1, Rn), P(S0 - .1, t1, Rn)) : polac(P(S1, t0, he), P(S0 - .1, t0, he), P(S0 - .1, t1, Rn), P(S1, t1, Rn)); }
  pret(P(S0, W / 2, Rn + .05), P(S1, W / 2, Rn + .05), .12, RYNNA);

  // ---------- szczyt frontowy ----------
  {
    const F = sciana([S0, W], [S0, 0]), C = 0, h0 = Hn;
    const pilaster = (x, a, b, e = .16) => { F.pas(TYNK, x - .2, x + .2, a, b, 0, e); F.pas(BIEL, x - .28, x + .28, b - .22, b - .05, 0, e + .06); F.pas(TYNK, x - .26, x + .26, a, a + .2, 0, e + .05); };
    const wneka = (x, a, hs, r) => { F.plyta(TYNK, zLukiem(x, a, hs, r), 0, .02); opaska(F, BIEL, x, hs - .05, hs, r, .1, .09); opaska(F, TYNK, x, a, hs - .05, r, .1, .09); };
    const pinakiel = (x, a) => {
      F.pas(TYNK, x - .32, x + .32, a, a + 1.25, -.4, .18); F.pas(BIEL, x - .4, x + .4, a + 1.25, a + 1.42, -.45, .25);
      const q = [[-.3, .22], [.3, .22], [.3, -.38], [-.3, -.38]], wierzch = F.S(x, a + 2.9, -.08);
      for (let i = 0; i < 4; i++) dodaj(BIEL, [F.S(x + q[i][0], a + 1.42, q[i][1]), F.S(x + q[(i + 1) % 4][0], a + 1.42, q[(i + 1) % 4][1]), wierzch]);
    };
    const woluta = (x, h, r, s) => { for (const [rr, e, k] of [[r, .12, BIEL], [r * .66, .16, TYNK], [r * .4, .2, BIEL], [r * .16, .24, TYNK]]) F.plyta(k, owal(x + s * (r - rr) * .15, h, rr, rr), -.1, e); };
    const splyw = (s, xz, xw, a, b) => { // wklęsły spływ między kondygnacjami
      const p = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [C + s * (xw + (xz - xw) * (1 - q) ** 2), a + (b - a) * q]; });
      for (let i = 0; i < 8; i++) F.plyta(TYNK, [[C + s * (xw - .05), p[i][1]], p[i], p[i + 1], [C + s * (xw - .05), p[i + 1][1]]], -.35, 0);
      for (let i = 0; i < 8; i++) F.plyta(BIEL, [p[i], [p[i][0] + s * .14, p[i][1] + .06], [p[i + 1][0] + s * .14, p[i + 1][1] + .06], p[i + 1]], -.35, .1);
    };
    const gzyms = (x, h) => { F.pas(BIEL, -x, x, h, h + .16, -.4, .22); F.pas(BIEL, -x - .1, x + .1, h + .16, h + .3, -.45, .32); };
    // kondygnacja 1: fryz z cokolikami
    F.pas(TYNK, -4.9, 4.9, h0, h0 + 1.5, -.35, 0);
    for (const x of [-4.3, -2.45, -.75, .75, 2.45, 4.3]) pilaster(x, h0 + .05, h0 + 1.45, .14);
    for (const s of [-1, 1]) { splyw(s, 6.35, 4.9, h0, h0 + 1.5); woluta(C + s * 5.9, h0 + .42, .42, s); }
    gzyms(5, h0 + 1.5);
    // kondygnacja 2: okno i blendy
    F.pas(TYNK, -3.75, 3.75, h0 + 1.8, h0 + 4.1, -.35, 0);
    for (const x of [-3.5, -2.1, -.75, .75, 2.1, 3.5]) pilaster(x, h0 + 1.85, h0 + 4.05);
    for (const x of [-1.42, 1.42]) wneka(x, h0 + 2, h0 + 3.35, .4);
    for (const x of [-2.8, 2.8]) wneka(x, h0 + 2, h0 + 2.8, .35);
    F.plyta(BIEL, zLukiem(0, h0 + 2.2, h0 + 3.25, .45, .08), 0, .03); F.plyta(SZKLO, zLukiem(0, h0 + 2.2, h0 + 3.25, .42), 0, .05);
    for (const x of [-.14, .14]) F.pas(RAMA, x - .02, x + .02, h0 + 2.2, h0 + 3.6, .05, .08);
    for (const h of [2.55, 2.9, 3.25]) F.pas(RAMA, -.42, .42, h0 + h, h0 + h + .04, .05, .08);
    opaska(F, BIEL, 0, h0 + 3.2, h0 + 3.3, .6, .1, .12);
    for (const s of [-1, 1]) { splyw(s, 4.5, 3.75, h0 + 1.8, h0 + 4.1); woluta(C + s * 4.1, h0 + 3.5, .36, s); pinakiel(C + s * 4.65, h0 + 1.8); }
    gzyms(3.9, h0 + 4.1);
    // kondygnacja 3: trójkąt
    F.plyta(TYNK, [[-2.95, h0 + 4.4], [2.95, h0 + 4.4], [.75, h0 + 7.2], [-.75, h0 + 7.2]], -.35, 0);
    for (const s of [-1, 1]) { F.plyta(BIEL, [[s * 2.95, h0 + 4.4], [s * 3.15, h0 + 4.45], [s * .85, h0 + 7.35], [s * .75, h0 + 7.2]], -.35, .16); pinakiel(s * 3.05, h0 + 4.4); pinakiel(s * 1.05, h0 + 6.5); }
    for (const x of [-.72, .72]) pilaster(x, h0 + 4.45, h0 + 7.1);
    wneka(0, h0 + 4.6, h0 + 6.2, .42); for (const x of [-1.5, 1.5]) wneka(x, h0 + 4.6, h0 + 5, .33);
    gzyms(.95, h0 + 7.2);
    F.plyta(TYNK, [[-.85, h0 + 7.5], [.85, h0 + 7.5], [0, h0 + 8.4]], -.35, .05);
    for (const s of [-1, 1]) F.plyta(BIEL, [[s * .95, h0 + 7.5], [s * 1.05, h0 + 7.6], [0, h0 + 8.6], [0, h0 + 8.4]], -.35, .18);
    krzyz(F.S(0, h0 + 8.5, -.1), 1.4);
  }

  // ---------- kruchta z dachem pulpitowym ----------
  {
    const Hk = 4.1, F = sciana([0, W], [0, 0]), X = t => W / 2 - t;
    mur(F, Hk, [X(12.2), X(7.9), X(3)], { bezGzymsu: true });
    F.pas(BIEL, -W / 2 - .05, W / 2 + .05, Hk - .75, Hk - .62, 0, .1); F.pas(BIEL, -W / 2 - .1, W / 2 + .1, Hk - .22, Hk, 0, .26);
    // małe drzwi (otwarte) i duże wrota z jednym skrzydłem w jodełkę
    for (const [t, w, hs, wrota] of [[10.2, 1.5, 2.25, false], [5.4, 2.6, 2.4, true]]) {
      const x = X(t), r = w / 2, p = gora(x, hs, r, 0, wrota ? r * .8 : .3); p.splice(0, 2, [x - r, 0], [x + r, 0], [x + r, hs]); p.push([x - r, hs]);
      F.plyta('drewno|#221813', p, 0, .02);
      if (wrota) {
        F.plyta(DREWNO, [[x, 0], [x + r - .05, 0], [x + r - .05, hs], [x + r * .7, hs + r * .55], [x, hs + r * .78]], 0, .07);
        for (let h = .1; h < 2.5; h += .28) for (const s of [-1, 1]) pret(F.S(x + r / 2, h + .35, .08), F.S(x + r / 2 + s * (r / 2 - .08), h, .08), .018, CIEMNE, 4);
      } else F.pas(DREWNO, x - r + .05, x - r + .5, 0, hs, 0, .08);
      F.pas('kamien|#9a948a', x - r - .2, x + r + .2, dol, .06, 0, .5);
    }
    okulus(F, X(10.2), 2.95, .4, .24, true); okulus(F, X(.9), 2.9, .4, .24, true);
    rynna(F, X(12.5), Hk);
    for (const [a, b] of [[[S0, W], [0, W]], [[0, 0], [S0, 0]]]) { const B = sciana(a, b), h = B.L / 2, n = a[1] > 1; mur(B, Hk, [], { bezGzymsu: true }); B.plyta(TYNK, n ? [[-h, Hk], [h, Hk], [-h, 7.5]] : [[-h, Hk], [h, Hk], [h, 7.5]], -.35, 0); B.pas(BIEL, -h, h, Hk - .22, Hk, 0, .2); }
    polac(P(-.4, W + .3, Hk), P(-.4, -.3, Hk), P(S0 + .05, -.3, 7.65), P(S0 + .05, W + .3, 7.65));
    pret(P(-.42, W + .3, Hk), P(-.42, -.3, Hk), .08, RYNNA);
  }

  // ---------- prezbiterium i apsyda ----------
  {
    const Hp = 8.8, Rp = 14.4, Sr = 32.4;
    const obrys = [[S1, W - 1.1], [32.3, 11.6], [37.1, 8.9], [37.2, 3.8], [31.4, 1], [S1, 1]];
    // od ostatniego punktu do pierwszego: ściany na zewnątrz po prawej, idąc od północy od zachodu byłoby do środka
    for (let i = obrys.length - 2; i >= 0; i--) {
      const F = sciana(obrys[i + 1], obrys[i]); mur(F, Hp, [-F.L / 2 + .36, F.L / 2 - .36]);
      if (i === 0) { okno(F, -1.9, 3.2, 5.9, 1.4); okno(F, 2, 3.2, 5.9, 1.4); rynna(F, F.L / 2 - .5, Hp); }
      if (i === 1) { opaska(F, TYNK, 0, 3, 6, .8, .25, .1); rynna(F, -F.L / 2 + .25, Hp); }
    }
    const o = [[S1, W - .7], [32.5, 12], [37.5, 9.1], [37.6, 3.6], [31.5, .6], [S1, .6]].map(([s, t]) => P(s, t, Hp - .1)), a = P(S1, 6.3, Rp), b = P(Sr, 6.3, Rp);
    polac(o[1], o[0], a, b); polac(o[2], o[1], b); polac(o[3], o[2], b); polac(o[4], o[3], b); polac(o[5], o[4], b, a);
    pret(a, b, .1, RYNNA); for (let i = 1; i <= 4; i++) pret(o[i], b, .08, RYNNA);
  }

  // ---------- boczna kaplica (północ) ze skarpami ----------
  {
    const a = 11, b = 19.7, sr = (a + b) / 2, Tn = 20.4, Hk = 7.6, Rk = 11.2;
    const N = sciana([b, Tn], [a, Tn]); mur(N, Hk, [-N.L / 2 + .35, N.L / 2 - .35]);
    N.plyta(TYNK, [[-N.L / 2, Hk], [N.L / 2, Hk], [0, Rk - .1]], -.35, 0);
    for (const s of [-1, 1]) N.plyta(BIEL, [[s * (N.L / 2 + .3), Hk], [0, Rk + .1], [0, Rk - .18], [s * (N.L / 2 - .1), Hk]], -.35, .2);
    okulus(N, 0, 5.4, .62, .68, false);
    N.pas(BIEL, -.34, .34, 8, 9.15, 0, .03); N.pas(SZKLO, -.27, .27, 8.07, 9.08, 0, .05); N.pas(RAMA, -.02, .02, 8.07, 9.08, .05, .07);
    for (const x of [-2.2, 1.9]) { // skarpy: pochylona górna powierzchnia
      const Q = (dx, h, e) => N.S(x + dx, h, e), g = [Q(-.75, 4.6, 0), Q(.75, 4.6, 0)], d = [Q(-1, dol, 1.7), Q(1, dol, 1.7)], w = [Q(-1, dol, 0), Q(1, dol, 0)];
      dodaj(COKOL, [d[0], d[1], g[1], g[0]]); dodaj(TYNK, [w[0], d[0], g[0]]); dodaj(TYNK, [d[1], w[1], g[1]]);
    }
    krzyz(P(sr, Tn - .15, Rk + .3), .9); pret(P(sr, Tn - .15, Rk - .1), P(sr, Tn - .15, Rk + .35), .22, RYNNA);
    const E = sciana([b, W], [b, Tn]); mur(E, Hk, [-E.L / 2 + .35, E.L / 2 - .35]);
    okno(E, -1.8, 3.4, 5.5, 1.15); okno(E, 1.8, 3.4, 5.5, 1.15); opaska(E, TYNK, .2, 0, 2.2, 1, .25, .12); rynna(E, -E.L / 2 + .4, Hk);
    const Wz = sciana([a, Tn], [a, W]); mur(Wz, Hk, [-Wz.L / 2 + .35, Wz.L / 2 - .35]);
    for (const x of [-1.7, 1.7]) opaska(Wz, TYNK, x, 3.4, 5.5, .6, .22, .1);
    rynna(Wz, Wz.L / 2 - .5, Hk);
    const t0 = W / 2 + 3, e = .35;
    polac(P(b + e, t0, Hk), P(b + e, Tn + .3, Hk), P(sr, Tn + .3, Rk), P(sr, t0, Rk));
    polac(P(a - e, Tn + .3, Hk), P(a - e, t0, Hk), P(sr, t0, Rk), P(sr, Tn + .3, Rk));
    pret(P(sr, t0, Rk + .05), P(sr, Tn + .3, Rk + .05), .1, RYNNA);
  }

  // ---------- wieżyczka z sygnaturką nad wschodnim szczytem ----------
  {
    const s = S1 - .45, t = W / 2, k = (r, h0, h1, kol) => { const F = sciana([s - r, t + r], [s - r, t - r]); F.pas(kol, -r, r, h0, h1, -2 * r, 0); };
    k(.6, Rn - 1.6, Rn + .9, TYNK); k(.72, Rn + .9, Rn + 1.05, BIEL); k(.52, Rn + 1.05, Rn + 2.5, CIEMNE);
    for (const [a, b] of [[[s - .52, t + .52], [s - .52, t - .52]], [[s + .52, t - .52], [s + .52, t + .52]], [[s - .52, t - .52], [s + .52, t - .52]], [[s + .52, t + .52], [s - .52, t + .52]]]) sciana(a, b).plyta('drewno|#17130f', zLukiem(0, Rn + 1.3, Rn + 1.95, .2), 0, .02);
    k(.74, Rn + 2.5, Rn + 2.66, CIEMNE);
    const q = [[-.66, -.66], [.66, -.66], [.66, .66], [-.66, .66]], w = P(s, t, Rn + 3.4);
    for (let i = 0; i < 4; i++) dodaj(ZELAZO, [P(s + q[i][0], t + q[i][1], Rn + 2.66), P(s + q[(i + 1) % 4][0], t + q[(i + 1) % 4][1], Rn + 2.66), w]);
    krzyz(P(s, t, Rn + 3.35), 1);
  }

  // ---------- figura św. Józefa na postumencie przy nawie ----------
  {
    const s = 8.2, t = 14.2, k = (r, a, b, kol) => sciana([s - r, t + r], [s - r, t - r]).pas(kol, -r, r, a, b, -2 * r, 0);
    k(.55, dol, .35, 'kamien|#b9b4a8'); k(.4, .35, 1.4, BIEL); k(.5, 1.4, 1.55, BIEL);
    const bryla = (r0, r1, a, b) => { const g = new T.CylinderGeometry(r1, r0, b - a, 10).toNonIndexed(), p = P(s, t, (a + b) / 2); g.translate(p.x, p.y, p.z); czesci.has(BIEL) || czesci.set(BIEL, []); czesci.get(BIEL).push(g); };
    bryla(.34, .22, 1.55, 2.6); bryla(.22, .26, 2.6, 2.9); bryla(.1, .1, 2.9, 2.98); bryla(.15, .11, 2.98, 3.28);
  }

  const gr = zloz(czesci, k => { const [rodzaj, kol] = k.split('|'); return material(rodzaj, new T.Color(kol), { brud: rodzaj === 'tynk' ? .22 : 0, side: T.DoubleSide }); });
  const g = new T.BufferGeometry().setFromPoints(dach); g.setAttribute('uv', new T.Float32BufferAttribute(duv, 2)); g.computeVertexNormals();
  const d = new T.Mesh(g, blacha()); d.castShadow = d.receiveShadow = true; gr.add(d);
  gr.name = 'jozef';
  return gr;
}
