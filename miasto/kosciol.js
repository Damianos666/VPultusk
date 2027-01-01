// Wspólne narzędzia do brył kościołów (jozef.js, piotr.js): układ wzdłuż osi kościoła, ściany od punktu do punktu,
// okna i wnęki jako warstwy przed licem, połacie dachu z własnym układem faktury.
import * as T from './vendor/three.min.js';
import { mapy } from './dom.js';
import { material, zloz } from './faktury.js';

const BIEL = 'tynk|#f2efe2';

/** Blacha w arkusze z rąbkami: kolor [r, g, b], arkusz `a` × `b` metrów. */
export function blacha([r, g, b], a = .65, w = .65) {
  const N = 128, h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = x % 64 < 3 || y % 64 < 2 ? 1 : .35;
  const f = mapy(N, N, h, 2.5, (k, v) => { const c = v > .5 ? 1.12 : 1; return [r * c, g * c, b * c]; }, () => .55);
  for (const t of Object.values(f)) t.repeat.set(1 / (2 * a), 1 / (2 * w));
  return new T.MeshStandardMaterial({ map: f.barwa, normalMap: f.wypukla, roughnessMap: f.szorstka, roughness: 1, metalness: .25, side: T.DoubleSide });
}

/** Warsztat jednego kościoła: początek O i osie U (wzdłuż), V (w bok) na mapie, z – poziom ziemi. */
export function warsztat(O, U, V, z, { TYNK, COKOL, SZKLO = 'szklo|#2a2c34', RAMA = 'metal|#5a3526', RYNNA = 'metal|#6a2e2a', ZELAZO = 'metal|#2a2725' }) {
  const XY = (s, t) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
  const czesci = new Map(), dach = [], duv = [], lica = []; // lica murów: triangulowane na końcu, z wyciętymi otworami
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
    const moje = [];
    /** Lico muru (prostokąt w płaszczyźnie ściany), w którym `wneka` może wyciąć otwory. */
    const lico = (k, x0, x1, h0, h1) => { const l = { k, S, x0, x1, h0, h1, otwory: [] }; moje.push(l); lica.push(l); };
    /** Prawdziwa wnęka w licu: wycięty otwór i ościeża o głębokości `g`, w kolorze muru. */
    const wneka = (pkt, g, dno) => {
      const mx = pkt.reduce((s, p) => s + p[0], 0) / pkt.length, mh = pkt.reduce((s, p) => s + p[1], 0) / pkt.length;
      const l = moje.find(l => mx > l.x0 && mx < l.x1 && mh > l.h0 && mh < l.h1);
      if (!l) return false;
      const w = pkt.map(([x, h]) => [Math.max(l.x0 + .01, Math.min(l.x1 - .01, x)), Math.max(l.h0 + .01, Math.min(l.h1 - .01, h))]);
      l.otwory.push(w);
      w.forEach((p, i) => { const q = w[(i + 1) % w.length]; dodaj(l.k, [S(p[0], p[1], -g), S(q[0], q[1], -g), S(q[0], q[1], 0), S(p[0], p[1], 0)]); });
      dodaj(dno || l.k, w.map(p => S(p[0], p[1], -g)));
      return true;
    };
    return { S, plyta, pas, lico, wneka, L };
  };

  const gora = (x, h, r, o = 0, wys = r) => [[x - r - o, h], [x + r + o, h], ...Array.from({ length: 9 }, (_, i) => { const q = (i + 1) / 10 * Math.PI; return [x + Math.cos(q) * (r + o), h + Math.sin(q) * (wys + o)]; })];
  /** Kształt z łukiem: dół h0, nasada łuku hs. */
  const zLukiem = (x, h0, hs, r, o = 0) => { const p = gora(x, hs, r, o); p.splice(0, 2, [x - r - o, h0 - o], [x + r + o, h0 - o], [x + r + o, hs]); p.push([x - r - o, hs]); return p; };
  /** Opaska łukowa (bez dołu): pierścień wypukły przed ścianą. */
  const opaska = (F, k, x, h0, hs, r, gr, e) => {
    for (const s of [-1, 1]) F.pas(k, x + s * r - (s < 0 ? gr : 0), x + s * r + (s > 0 ? gr : 0), h0, hs, 0, e);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI, q = (k2, rr) => [x + Math.cos(k2) * rr, hs + Math.sin(k2) * rr]; F.plyta(k, [q(a, r), q(a, r + gr), q(b, r + gr), q(b, r)], 0, e); }
  };
  /** Okno osadzone w murze: otwór z ościeżami, w głębi biała rama, szyby i szprosy, opaska i parapet na licu. */
  const okno = (F, x, h0, hs, w = 1.4) => {
    const r = w / 2, g = F.wneka(zLukiem(x, h0, hs, r, .16), .32) ? .32 : 0;
    opaska(F, TYNK, x, h0 - .16, hs, r + .16, .2, .07);
    F.plyta(BIEL, zLukiem(x, h0, hs, r, .14), -g, .02 - g); F.plyta(SZKLO, zLukiem(x, h0, hs, r), -g, .04 - g);
    for (const q of [-r + .04, -r / 3, r / 3, r - .04]) F.pas(RAMA, x + q - .025, x + q + .025, h0, hs + Math.sqrt(Math.max(0, r * r - q * q)), .04 - g, .08 - g);
    for (let h = h0; h < hs + .01; h += (hs - h0) / Math.max(2, Math.round((hs - h0) / .55))) F.pas(RAMA, x - r, x + r, h - .025, h + .025, .04 - g, .09 - g);
    F.pas('metal|#4c4744', x - r - .3, x + r + .3, h0 - .3, h0 - .16, -g, .24);
  };
  const owal = (x, h, rx, ry) => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i / 20 * 6.2832) * rx, h + Math.sin(i / 20 * 6.2832) * ry]);
  const okulus = (F, x, h, rx, ry, szklo) => { F.plyta(BIEL, owal(x, h, rx + .14, ry + .14), 0, .06); F.plyta(szklo ? SZKLO : BIEL, owal(x, h, rx, ry), 0, .08); if (szklo) for (const q of [-.5, 0, .5]) { F.pas(RAMA, x + q * rx - .02, x + q * rx + .02, h - ry * .8, h + ry * .8, .08, .1); F.pas(RAMA, x - rx * .8, x + rx * .8, h + q * ry - .02, h + q * ry + .02, .08, .1); } };
  /** Mur z cokołem, gzymsem i lizenami (`piony` – ich x). */
  const mur = (F, hg, piony = [], o = {}) => {
    const h = F.L / 2;
    F.lico(TYNK, -h, h, dol, hg);
    F.pas(COKOL, -h - .06, h + .06, dol, .7, 0, .07);
    if (!o.bezGzymsu) { F.pas(BIEL, -h - .05, h + .05, hg - 1, hg - .86, 0, .1); F.pas(BIEL, -h - .12, h + .12, hg - .45, hg - .2, 0, .2); F.pas(BIEL, -h - .22, h + .22, hg - .2, hg, 0, .34); }
    for (const x of piony) { const x0 = Math.max(-h, x - .35), x1 = Math.min(h, x + .35); F.pas(TYNK, x0, x1, .7, hg - 1, 0, .13); F.pas(COKOL, x0 - .06, x1 + .06, dol, .95, 0, .18); }
  };
  const rynna = (F, x, hg) => pret(F.S(x, .1, .22), F.S(x, hg - .1, .22), .06, RYNNA);
  const krzyz = (p, w = 1) => { const u = new T.Vector3(U[0] * .3 + V[0], 0, -(U[1] * .3 + V[1])).normalize().multiplyScalar(.28 * w); pret(p, p.clone().add(new T.Vector3(0, w, 0)), .035, ZELAZO); const q = p.clone().add(new T.Vector3(0, .65 * w, 0)); pret(q.clone().sub(u), q.clone().add(u), .03, ZELAZO); };

  /** Składa wszystko w grupę; `pokrycie` – materiał dachu. */
  const zbuduj = (nazwa, pokrycie, brud = .22, wlasne = {}) => {
    for (const l of lica) {
      const V2 = p => new T.Vector2(p[0], p[1]), kontur = [[l.x0, l.h0], [l.x1, l.h0], [l.x1, l.h1], [l.x0, l.h1]].map(V2), otwory = l.otwory.map(o => { const w = o.map(V2); if (!T.ShapeUtils.isClockWise(w)) w.reverse(); return w; });
      const pkt = [kontur, ...otwory].flat();
      for (const f of T.ShapeUtils.triangulateShape(kontur, otwory)) dodaj(l.k, f.map(i => l.S(pkt[i].x, pkt[i].y, 0)));
    }
    const gr = zloz(czesci, k => { const [rodzaj, kol] = k.split('|'); return wlasne[rodzaj] || material(rodzaj, new T.Color(kol), { brud: rodzaj === 'tynk' ? brud : 0, wypukle: rodzaj === 'tynk' ? .3 : 1, side: T.DoubleSide, shadowSide: T.BackSide }); });
    const g = new T.BufferGeometry().setFromPoints(dach); g.setAttribute('uv', new T.Float32BufferAttribute(duv, 2)); g.computeVertexNormals();
    const d = new T.Mesh(g, pokrycie); d.castShadow = d.receiveShadow = true; gr.add(d);
    gr.name = nazwa;
    return gr;
  };
  const geo = (k, g) => { czesci.has(k) || czesci.set(k, []); czesci.get(k).push(g); };
  return { XY, P, dol, dodaj, geo, polac, pret, sciana, gora, zLukiem, opaska, okno, owal, okulus, mur, rynna, krzyz, zbuduj };
}
