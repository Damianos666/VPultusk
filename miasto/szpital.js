// Dawny szpital szarytek przy 3 Maja 1 z narożną basztą, jak dziś (po 2000 r.).
// Wzór: zdjęcia z Wikimedia Commons (2012, 2024), fotopolska (2015) i widoki z ulicy (2025). Obrys z OpenStreetMap;
// wysokości i rozstaw okien oszacowane ze zdjęć. Boki i tył przez analogię.
import * as T from './vendor/three.min.js';
import { warsztat, blacha } from './kosciol.js';
import { dachowka } from './kaplica.js';
import { cegla } from './archiwum.js';

const ROZ = 'tynk|#dc9a8e', BIEL = 'tynk|#eeebe2', SZARY = 'tynk|#d8d5cc', COKOL = 'kamien|#8a8378', CEGLA = 'cegla|#ffffff';
const SZKLO = 'szklo|#2c3038', RAMA = 'metal|#e9e6dc', DRZWI = 'metal|#4a2a1c', RYNNA = 'metal|#8c9196', CIEMNE = 'metal|#2b2d31', DYKTA = 'tynk|#f4f2ea';
const HG = 10.6; // okap
const BASZTA = { x: -311.3, y: -114, r: 4.3 };
/** Baszta wystaje przed obrys z mapy: tędy nie przejść. */
export const OBRYSY = [Array.from({ length: 8 }, (_, i) => [BASZTA.x + Math.cos(i / 8 * 6.2832) * BASZTA.r, BASZTA.y + Math.sin(i / 8 * 6.2832) * BASZTA.r])];

/** Obrys szpitala w danych mapy (poznajemy go po pierwszym punkcie). */
export const toSzpital = b => b.p[0] === -3615 && b.p[1] === -1062;

export function szpital(H, dane) {
  const b = dane.buildings.find(toSzpital), r = [];
  for (let i = 0; i < b.p.length; i += 2) r.push([b.p[i] / 10, b.p[i + 1] / 10]);
  const wys = r.map(p => H(p[0], p[1])), zg = wys.reduce((s, h) => s + h, 0) / r.length, dol = Math.min(...wys) - zg - .6;
  const w = warsztat([0, 0], [1, 0], [0, 1], zg, { TYNK: ROZ, COKOL });
  const { P, sciana, polac, pret, dodaj, zbuduj } = w;

  const prost = (x, h0, h1, s) => [[x - s / 2, h0], [x + s / 2, h0], [x + s / 2, h1], [x - s / 2, h1]];
  const luk = (x, h0, hs, s) => [[x - s / 2, h0], [x + s / 2, h0], ...Array.from({ length: 11 }, (_, i) => [x + Math.cos(i / 10 * Math.PI) * s / 2, hs + Math.sin(i / 10 * Math.PI) * s / 2])];
  /** Okno we wnęce z białą ramą i szprosami; `hs` – nasada łuku (gdy podana, okno łukowe). */
  const okno = (F, x, h0, h1, s, hs) => {
    const o = (ds = 0) => hs ? luk(x, h0 + ds, hs, s - 2 * ds) : prost(x, h0 + ds, h1 - ds, s - 2 * ds), g = F.wneka(o(), .25) ? .25 : 0, g1 = hs ? hs + s / 2 : h1;
    F.plyta(RAMA, o(), -g, .02 - g); F.plyta(SZKLO, o(.08), -g, .035 - g);
    F.pas(RAMA, x - .04, x + .04, h0, g1 - .04, .03 - g, .07 - g);
    for (const q of [.34, .67]) F.pas(RAMA, x - s / 2, x + s / 2, h0 + ((hs || h1) - h0) * q - .03, h0 + ((hs || h1) - h0) * q + .03, .03 - g, .065 - g);
    F.pas(BIEL, x - s / 2 - .22, x + s / 2 + .22, h0 - .17, h0 - .03, -g, .16);
  };
  const opaska = (F, x, h0, h1, s) => { for (const k of [-1, 1]) F.pas(BIEL, x + k * (s / 2 + .1) - .1, x + k * (s / 2 + .1) + .1, h0 - .05, h1 + .1, 0, .07); F.pas(BIEL, x - s / 2 - .2, x + s / 2 + .2, h1, h1 + .18, 0, .09); };
  /** Piętro: biała opaska z gzymsikiem i sterczynką; parter: opaska z prostym nadprożem, w oknie plansza. */
  const para = (F, x, plansza = true) => {
    okno(F, x, 6.3, 9, 1.3); opaska(F, x, 6.3, 9, 1.3); F.pas(BIEL, x - .95, x + .95, 9.34, 9.46, 0, .18); F.plyta(BIEL, [[x - .45, 9.46], [x + .45, 9.46], [x, 9.86]], 0, .09);
    okno(F, x, 1.15, 4, 1.3); opaska(F, x, 1.15, 4, 1.3); F.pas(BIEL, x - 1, x + 1, 4.4, 4.58, 0, .2);
    if (plansza) F.pas(DYKTA, x - .58, x + .58, 1.25, 3.15, -.25, -.16);
  };
  const gzymsy = (F, e = 0) => { const p = F.L / 2; F.pas(COKOL, -p - .05, p + .05, dol, .55, 0, .08 + e); F.pas(BIEL, -p - .06, p + .06, 5.15, 5.42, 0, .14 + e); F.pas(BIEL, -p - .1, p + .1, HG - .5, HG - .2, 0, .2 + e); F.pas(BIEL, -p - .18, p + .18, HG - .2, HG + .05, 0, .38 + e); };
  const mur = (a, c) => { const F = sciana(a, c); F.lico(ROZ, -F.L / 2, F.L / 2, dol, HG); return F; };

  const ost = r.length - 1;
  for (let i = 0; i <= ost; i++) {
    const a = r[i], c = r[i === ost ? 0 : i + 1];
    if (i === 17 || i === 19) continue; // front od 3 Maja
    const F = mur(a, c); gzymsy(F);
    if (F.L < 2.6 || (i >= 10 && i <= 16)) continue; // przy baszcie
    const n = Math.max(1, Math.floor(F.L / 3.4));
    for (let j = 0; j < n; j++) { const x = -F.L / 2 + (j + .5) * F.L / n; for (const [h0, h1] of [[1.15, 3.9], [6.3, 9]]) { okno(F, x, h0, h1, 1.15); opaska(F, x, h0, h1, 1.15); } }
  }

  // front: 4 okna, ryzalit z datą i drzwiami, dalej 10 okien
  {
    const F = mur(r[17], r[18]), p = F.L / 2, X = s => -p + s; // s – odległość od baszty
    gzymsy(F);
    for (let j = 0; j < 4; j++) para(F, X(3 + j * 3.15));
    for (let j = 0; j < 3; j++) para(F, X(24.3 + j * 2.95), j < 2);
    const rx = X(18.5), R2 = 4.1;
    for (const k of [-1, 0, 1]) {
      const x = rx + k * 2.65;
      okno(F, x, 6.2, null, 1.25, 8.55);
      for (let i = 0; i < 10; i++) { const q = (t, rr) => [x + Math.cos(t / 10 * Math.PI) * rr, 8.55 + Math.sin(t / 10 * Math.PI) * rr]; F.plyta(BIEL, [q(i, .68), q(i, .86), q(i + 1, .86), q(i + 1, .68)], 0, .09); }
      for (const s of [-1, 1]) F.pas(BIEL, x + s * .77 - .09, x + s * .77 + .09, 6.2, 8.55, 0, .09);
      if (k) { okno(F, x, 1.15, 4, 1.15); opaska(F, x, 1.15, 4, 1.15); F.pas(BIEL, x - .9, x + .9, 4.4, 4.58, 0, .2); }
    }
    if (F.wneka(prost(rx, 0, 3.9, 1.6), .4)) { F.pas(DRZWI, rx - .8, rx + .8, 0, 3.9, -.4, -.34); F.pas(CIEMNE, rx - .015, rx + .015, .1, 3.8, -.34, -.33); }
    opaska(F, rx, 0, 3.9, 1.6); F.pas(BIEL, rx - 1.25, rx + 1.25, 4.4, 4.62, 0, .3);
    for (const x of [-R2, -1.33, 1.33, R2]) for (const [h0, h1] of [[.55, 5.15], [5.42, HG + (Math.abs(x) > 2 ? .6 : 0)]]) { F.pas(BIEL, rx + x - .24, rx + x + .24, h0, h1, 0, .16); F.pas(BIEL, rx + x - .33, rx + x + .33, h1 - .3, h1, 0, .22); }
    // attyka ryzalitu i przerwany dołem tympanon nad osią środkową
    for (const s of [-1, 1]) { F.pas(ROZ, rx + s * 2.9 - 1.45, rx + s * 2.9 + 1.45, HG, HG + .9, -.4, .02); F.pas(BIEL, rx + s * 2.9 - 1.55, rx + s * 2.9 + 1.55, HG + .9, HG + 1.1, -.45, .2); }
    F.pas(ROZ, rx - 1.45, rx + 1.45, HG, HG + 1.35, -.4, .03);
    for (const s of [-1, 1]) F.plyta(BIEL, [[rx + s * 1.65, HG + 1.1], [rx + s * 1.65, HG + 1.4], [rx, HG + 2.35], [rx, HG + 2.05]], -.3, .22);
    F.plyta(ROZ, [[rx - 1.45, HG + 1.3], [rx + 1.45, HG + 1.3], [rx, HG + 2.15]], -.3, .02);
    pret(F.S(rx, HG + 2.35, 0), F.S(rx, HG + 3.5, 0), .035, CIEMNE); pret(F.S(rx - .28, HG + 3.1, 0), F.S(rx + .28, HG + 3.1, 0), .03, CIEMNE);
    var data = { F, x: rx };
    pret(F.S(-p + 1.4, .3, .18), F.S(-p + 1.4, HG - .3, .18), .07, RYNNA); pret(F.S(X(29.5), .3, .18), F.S(X(29.5), HG - .3, .18), .07, RYNNA);
    const G = mur(r[19], r[20]); gzymsy(G);
    for (let j = 0; j < 7; j++) para(G, -G.L / 2 + 1.6 + j * 3.03, j % 3 !== 2);
    // północny koniec: płaska attyka
    G.pas(ROZ, G.L / 2 - 7, G.L / 2, HG, HG + 1.2, -.4, .02); G.pas(BIEL, G.L / 2 - 7.1, G.L / 2 + .1, HG + 1.2, HG + 1.4, -.45, .22);
  }

  // dachy z blachy: strop z obrysu i trzy czterospadowe połacie
  const V2 = r.map(p => new T.Vector2(p[0], p[1]));
  for (const f of T.ShapeUtils.triangulateShape(V2, [])) { const t = f.map(i => P(r[i][0], r[i][1], HG)); polac(...(T.ShapeUtils.isClockWise(f.map(i => V2[i])) ? t.reverse() : t)); }
  const czterospad = (q, wys) => { // q: czworokąt przeciwnie do zegara, q0–q1 to dłuższy bok
    const m = (a, c) => [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], A = m(q[0], q[3]), B = m(q[1], q[2]), L = Math.hypot(B[0] - A[0], B[1] - A[1]), s = Math.min(.45, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) / 2 / L);
    const l = t => P(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, HG + wys), p = i => P(q[i][0], q[i][1], HG + .05), a = l(s), c = l(1 - s);
    polac(p(0), p(1), c, a); polac(p(2), p(3), a, c); polac(p(1), p(2), c); polac(p(3), p(0), a);
  };
  const n = [-.872, -.49], w2 = (p, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
  czterospad([r[17], r[20], w2(r[20], 13.4), w2(r[17], 13.4)], 3.4);
  czterospad([r[20], r[21], r[22], r[9]], 3); czterospad([r[9], r[6], r[5], r[2]], 2.2);
  // białe kominy przy kalenicy frontu
  for (const t of [5, 9.5, 12.5, 24, 31, 36.5, 42, 48]) {
    const u = [-.49, .872], c = [r[17][0] + u[0] * t + n[0] * 7.4, r[17][1] + u[1] * t + n[1] * 7.4], K = sciana([c[0] - u[0] * .55, c[1] - u[1] * .55], [c[0] + u[0] * .55, c[1] + u[1] * .55]);
    K.pas(BIEL, -.55, .55, HG + 1.5, HG + 5, -.4, .4); K.pas(SZARY, -.68, .68, HG + 5, HG + 5.18, -.52, .52);
  }

  // narożna baszta: ceglany spód, daszek, biały ośmiobok, dachówka i iglica
  {
    const { x, y, r: R } = BASZTA, kolo = (rr, i, n, o = 0) => [x + Math.cos((i + o) / n * 6.2832) * rr, y + Math.sin((i + o) / n * 6.2832) * rr];
    const N = 16, dachowki = [];
    for (let i = 0; i < N; i++) {
      const F = sciana(kolo(R, i, N), kolo(R, i + 1, N)); F.lico(CEGLA, -F.L / 2, F.L / 2, dol, 8.2);
      if (i === 0 || i === 14) { F.wneka(luk(0, 1.6, 2.9, .9), .35, SZKLO); for (let k = 0; k < 8; k++) { const q = (t, rr) => [Math.cos(t / 8 * Math.PI) * rr, 2.9 + Math.sin(t / 8 * Math.PI) * rr]; F.plyta(CEGLA, [q(k, .45), q(k, .68), q(k + 1, .68), q(k + 1, .45)], 0, .08); } }
      const q = (rr, i2, h) => P(...kolo(rr, i2, N), h);
      dachowki.push([q(R + .45, i, 8.2), q(R + .45, i + 1, 8.2), q(R - .3, i + 1, 9), q(R - .3, i, 9)]);
    }
    const M = 8;
    for (let i = 0; i < M; i++) {
      const F = sciana(kolo(R - .45, i, M, .5), kolo(R - .45, i + 1, M, .5)); F.lico(BIEL, -F.L / 2, F.L / 2, 8.2, 14.6);
      if (i === 7 || i === 6 || i === 1) okno(F, 0, 10.6, null, .75, 12.1);
      F.pas(BIEL, -F.L / 2 - .05, F.L / 2 + .05, 14.25, 14.6, 0, .14);
      const q = (rr, i2, h) => P(...kolo(rr, i2, M, .5), h);
      dachowki.push([q(R + .05, i, 14.55), q(R + .05, i + 1, 14.55), q(.25, i + 1, 21), q(.25, i, 21)]);
    }
    const s = h => P(x, y, h);
    pret(s(20.9), s(25.8), .06, CIEMNE); pret(s(21), s(21.8), .34, CIEMNE, 8); pret(s(22.1), s(22.7), .22, CIEMNE, 8); pret(s(23.3), s(23.6), .16, CIEMNE, 8);
    var helm = dachowki;
  }

  const dachBlaszany = blacha([158, 164, 170], .55, 6);
  const gr = zbuduj('szpital', dachBlaszany, .22, { cegla: cegla() });
  // dachówka baszty: osobna siatka, bo reszta dachu jest z blachy
  {
    const pkt = [], uv = [];
    for (const [a, c, d, e] of helm) { const L = a.distanceTo(c), S = a.clone().add(c).multiplyScalar(.5).distanceTo(d.clone().add(e).multiplyScalar(.5)), t = c.distanceTo(d) ? d.distanceTo(e) : 0; for (const [p, u, v] of [[a, 0, 0], [c, L, 0], [d, (L + t) / 2, S], [a, 0, 0], [d, (L + t) / 2, S], [e, (L - t) / 2, S]]) { pkt.push(p); uv.push(u, v); } }
    const g = new T.BufferGeometry().setFromPoints(pkt); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new T.Mesh(g, dachowka()); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true; gr.add(m);
  }
  // data odbudowy po pożarze
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const k = c.getContext('2d'); k.fillStyle = '#35302d'; k.font = 'bold 64px Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('1876.', 128, 42);
    const t = new T.CanvasTexture(c), m = new T.Mesh(new T.PlaneGeometry(1.5, .47), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .9 }));
    m.position.copy(data.F.S(data.x, 9.95, .06)); m.lookAt(data.F.S(data.x, 9.95, 5)); gr.add(m);
  }
  return gr;
}
