// Samochody na parkingach: trzy nadwozia (sedan, hatchback, SUV), koła w nadkolach, szyby ze słupkami, lusterka, lampy.
// Kolor lakieru idzie z instancji tylko na blachę (atrybut `lak`), więc szyby, opony i lampy zostają swoje.
import * as T from './vendor/three.min.js';

const LAK = [1, 1, 1], SZKLO = [.02, .028, .036], CZARNY = [.022, .022, .024], OPONA = [.012, .012, .013], ALU = [.48, .49, .52], BIALY = [.85, .85, .82], SWIATLO = [1.5, 1.45, 1.25], STOP = [.45, .015, .012];
const R = .33, OSIE = [-1.34, 1.38]; // promień koła i położenie osi (x – przód)

/** Punkty [x, wartość] łączone odcinkami: obrys nadwozia z boku. */
const krzywa = pts => x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, u] = pts[i - 1], [b, v] = pts[i]; return u + (v - u) * (x - a) / (b - a); } return pts.at(-1)[1]; };

const TYPY = [
  { // sedan
    maska: [[-2.2, .9], [-2.05, .99], [-1.3, 1.0], [.8, .94], [1.7, .82], [2.12, .72], [2.22, .56]],
    dach: [[-1.5, .98], [-.86, 1.38], [-.35, 1.45], [.28, 1.42], [1.02, .93]], slupki: [-.34], koniec: 2.2 },
  { // hatchback
    maska: [[-1.95, .92], [-1.82, 1.0], [.8, .95], [1.65, .83], [2.02, .72], [2.1, .56]],
    dach: [[-1.9, .99], [-1.62, 1.44], [-.6, 1.5], [.25, 1.47], [1.06, .93]], slupki: [-.34, -1.2], koniec: 2.08, przod: -1.95 },
  { // SUV
    maska: [[-2.15, 1.02], [-2.0, 1.12], [.8, 1.06], [1.7, .95], [2.12, .84], [2.22, .62]],
    dach: [[-2.08, 1.1], [-1.9, 1.64], [-.6, 1.72], [.3, 1.67], [1.05, 1.04]], slupki: [-.34, -1.36], koniec: 2.2 },
];

function bryla(typ, gesto) {
  const P = [], N = [], C = [], L = [];
  // kolejność wierzchołków musi się zgadzać z normalną, inaczej cieniowanie ją odwraca
  const trojkat = (p, n, kol) => { const [a, b, c] = p.map(v => new T.Vector3(...v)), w = b.sub(a).cross(c.sub(a)), sr = [0, 1, 2].map(i => n[0][i] + n[1][i] + n[2][i]);
    for (const i of w.x * sr[0] + w.y * sr[1] + w.z * sr[2] < 0 ? [0, 2, 1] : [0, 1, 2]) { P.push(...p[i]); N.push(...n[i]); C.push(...kol); L.push(kol === LAK ? 1 : 0); } };
  // punkty w układzie auta [x, wysokość, bok]
  const czworo = (v, kol, n) => {
    if (!n) { const a = new T.Vector3(...v[1]).sub(new T.Vector3(...v[0])), b = new T.Vector3(...v[3]).sub(new T.Vector3(...v[0])), m = a.cross(b).normalize().toArray(); n = [m, m, m, m]; }
    trojkat([v[0], v[1], v[2]], [n[0], n[1], n[2]], kol); trojkat([v[0], v[2], v[3]], [n[0], n[2], n[3]], kol);
  };
  /** Powłoka rozpięta na przekrojach: gładka wzdłuż auta, z ostrą krawędzią między pasami przekroju. */
  const powloka = (xs, przekroj, barwa) => {
    const S = xs.map(przekroj);
    for (let j = 0; j + 1 < S[0].length; j++) for (const s of [1, -1]) {
      const pkt = (i, k) => [xs[i], S[i][k][1], S[i][k][0] * s];
      const nor = (i, k) => { const i0 = Math.max(0, i - 1), i1 = Math.min(xs.length - 1, i + 1), dx = new T.Vector3(...pkt(i1, k)).sub(new T.Vector3(...pkt(i0, k))), dp = new T.Vector3(...pkt(i, j + 1)).sub(new T.Vector3(...pkt(i, j))); const n = dp.cross(dx).multiplyScalar(s); if (n.lengthSq() < 1e-9) n.set(0, 1, 0); return n.normalize().toArray(); };
      for (let i = 0; i + 1 < xs.length; i++) czworo([pkt(i, j), pkt(i + 1, j), pkt(i + 1, j + 1), pkt(i, j + 1)], barwa(j, (xs[i] + xs[i + 1]) / 2), [nor(i, j), nor(i + 1, j), nor(i + 1, j + 1), nor(i, j + 1)]);
    }
  };
  const x0 = typ.przod ?? -typ.koniec, x1 = typ.koniec, gora = krzywa(typ.maska), dach = krzywa(typ.dach);
  const szer = x => .9 - .2 * Math.max(0, (x - 1.4) / (x1 - 1.4)) ** 2 - .12 * Math.max(0, (-1.4 - x) / (-1.4 - x0)) ** 2;
  const spod = x => { let z = x > x1 - .25 || x < x0 + .25 ? .36 : .22; for (const o of OSIE) { const d = Math.abs(x - o); if (d < .41) z = Math.max(z, R + Math.sqrt(.41 * .41 - d * d)); } return z; };
  const rowno = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const xs = [...new Set([...rowno(x0, x1, gesto ? 30 : 10), ...typ.maska.map(p => p[0]), ...OSIE.flatMap(o => rowno(o - .41, o + .41, gesto ? 10 : 4))])].filter(x => x >= x0 && x <= x1).sort((a, b) => a - b);
  const przekroj = x => { const w = szer(x), t = gora(x), d = Math.min(spod(x), t - .08), m = Math.max(d + .03, t - .2); return [[0, d], [w * .9, d], [w * .99, d + Math.min(.1, (m - d) / 2)], [w, m], [w * .95, t - .05], [w * .8, t], [0, t + .025]]; };
  powloka(xs, przekroj, j => j < 2 ? CZARNY : LAK);
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const p = przekroj(x); for (let j = 0; j + 1 < p.length; j++) czworo([[x, p[j][1], p[j][0]], [x, p[j + 1][1], p[j + 1][0]], [x, p[j + 1][1], -p[j + 1][0]], [x, p[j][1], -p[j][0]]], j < 2 ? CZARNY : LAK, [0, 1, 2, 3].map(() => [s, 0, 0])); }
  // kabina: boki to szyby ze słupkami, na pochyłościach szyba przednia i tylna
  const [ka, kb] = [typ.dach[0][0], typ.dach.at(-1)[0]], pA = typ.dach[1][0], pB = typ.dach.at(-2)[0];
  const xk = [...new Set([...typ.dach.map(p => p[0]), ...typ.slupki.flatMap(s => [s - .05, s + .05]), ...rowno(ka, kb, gesto ? 10 : 4), pB - .06, pA + .06])].sort((a, b) => a - b);
  const kabina = x => { const t = dach(x), p = gora(x) - .02, h = Math.max(0, t - p), w = szer(x) * .93, wg = w - .2 * Math.min(1, h / .45); return [[w, p], [w - (w - wg) * .12, p + h * .12], [wg, p + h * .9], [wg * .9, t], [0, t + .03]]; };
  powloka(xk, kabina, (j, x) => { const skos = x > pB || x < pA;
    if (j === 1) return typ.slupki.some(s => Math.abs(x - s) < .05) ? CZARNY : x > pB - .06 || x < pA + .06 ? LAK : SZKLO;
    if (j === 3) return skos ? SZKLO : LAK;
    return LAK; });
  // koła: obrót profilu; co trzeci wycinek felgi ciemny daje pięć ramion
  const n = gesto ? 15 : 8;
  for (const ox of OSIE) for (const s of [1, -1]) {
    const pr = [[0, .9, ALU], [.06, .895, CZARNY], [.19, .875, ALU], [.225, .9, OPONA], [.3, .915, OPONA], [R, .88, OPONA], [R, .68, CZARNY], [0, .68]];
    for (let i = 0; i + 1 < pr.length; i++) { const [ra, ya, kol] = pr[i], [rb, yb] = pr[i + 1];
      for (let q = 0; q < n; q++) { const a = q / n * 6.2832, b = (q + 1) / n * 6.2832, p = (r, f, y) => [ox + Math.cos(f) * r, R + Math.sin(f) * r, y * s];
        czworo([p(ra, a, ya), p(ra, b, ya), p(rb, b, yb), p(rb, a, yb)], i === 1 && q % 3 === 0 ? CZARNY : i === 1 ? ALU : kol, i === 5 ? [a, b, b, a].map(f => [Math.cos(f), Math.sin(f), 0]) : [0, 0, 0, 0].map(() => [0, 0, s])); } }
  }
  const pudlo = (ax, bx, ay, by, az, bz, kol) => { const v = (x, y, z) => [x, y, z];
    for (const x of [ax, bx]) czworo([v(x, ay, az), v(x, by, az), v(x, by, bz), v(x, ay, bz)], kol, [0, 0, 0, 0].map(() => [x === bx ? 1 : -1, 0, 0]));
    for (const y of [ay, by]) czworo([v(ax, y, az), v(bx, y, az), v(bx, y, bz), v(ax, y, bz)], kol, [0, 0, 0, 0].map(() => [0, y === by ? 1 : -1, 0]));
    for (const z of [az, bz]) czworo([v(ax, ay, z), v(bx, ay, z), v(bx, by, z), v(ax, by, z)], kol, [0, 0, 0, 0].map(() => [0, 0, z === bz ? 1 : -1])); };
  const hp = gora(x1 - .06), ht = gora(x0 + .06), wp = szer(x1), wt = szer(x0);
  for (const s of [1, -1]) {
    pudlo(x1 - .03, x1 + .012, hp - .02, hp + .09, s * wp * .5, s * wp * .92, SWIATLO);
    pudlo(x0 - .012, x0 + .03, ht - .24, ht - .06, s * wt * .62, s * wt * .94, STOP);
    if (gesto) pudlo(kb - .2, kb - .05, gora(kb) + .02, gora(kb) + .15, s * .88, s * 1.03, LAK); // lusterka
  }
  pudlo(x1 - .03, x1 + .012, .42, .6, -wp * .45, wp * .45, CZARNY); // wlot powietrza
  for (const x of [x1 + .02, x0 - .02]) { const h = x > 0 ? .42 : ht - .27; pudlo(x - .008, x + .008, h, h + .11, -.26, .26, BIALY); } // tablice
  const g = new T.BufferGeometry();
  for (const [k, d, ile] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['lak', L, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(d, ile));
  g.userData.wspolna = true;
  return g;
}

const M = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, metalness: .2, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide });
M.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lak;').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb = color.rgb * mix(vec3(1.), instanceColor.rgb, lak);\n#endif'); };
const LAKIER = [0xb9bcc0, 0x16181b, 0xd9d9d6, 0x5b6066, 0x7e1512, 0x1d3557, 0x33383d, 0x6b6f5e];
let bryly = null;

/** L: [x, y, kąt, numer koloru, skala]; z bliska dokładne, z daleka uproszczone. H: wysokość terenu. */
export function auta3d(L, H) {
  bryly ||= TYPY.map(t => [bryla(t, true), bryla(t, false)]);
  const g = new T.Group(), q = new T.Quaternion(), c = new T.Color(), os = new T.Vector3(0, 1, 0);
  const dane = L.map(([x, y, a, k, s]) => { q.setFromAxisAngle(os, a); return { x, y, k, t: (Math.abs(x * 7.3 + y * 3.1) | 0) % TYPY.length, m: new T.Matrix4().compose(new T.Vector3(x, H(x, y) + .02, -y), q, new T.Vector3(s, s, s)) }; });
  const siatki = TYPY.map((_, t) => bryly[t].map(geo => { const ile = dane.filter(d => d.t === t).length, m = new T.InstancedMesh(geo, M, ile); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; dane.filter(d => d.t === t).forEach((d, i) => { m.setMatrixAt(i, d.m); m.setColorAt(i, c.set(LAKIER[d.k])); }); g.add(m); return m; }));
  for (const [blisko] of siatki) blisko.count = 0;
  let px = 1e9, py = 1e9;
  g.userData.lod = p => { if (Math.hypot(p.x - px, -p.z - py) < 4) return; px = p.x; py = -p.z; for (const para of siatki) para.forEach(m => m.count = 0);
    for (const d of dane) { const m = siatki[d.t][Math.hypot(d.x - px, d.y - py, p.y - d.m.elements[13]) < 45 ? 0 : 1], i = m.count++; m.setMatrixAt(i, d.m); m.setColorAt(i, c.set(LAKIER[d.k])); }
    for (const m of g.children) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  return g;
}
