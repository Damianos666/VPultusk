// Poczekalnia dworca PKS od środka. Osobna scena: w środku miasto się nie rysuje. Piwnice są w piwnice.js.
// dworzec – poczekalnia ze zdjęć sprzed zamknięcia; wymiary hali są przybliżone.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { kor, sdf, sklep } from './rzut.js';

const plotno = (w, h, f, powt = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (powt) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
const szum = (c, w, h, n, s) => { for (let i = 0; i < n; i++) { c.fillStyle = h01(i, s) < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,240,220,.14)'; c.fillRect(h01(i, s + 1) * w, h01(i, s + 2) * h, 1 + h01(i, s + 3) * 3, 1 + h01(i, s + 4) * 3); } };
const lastryko = () => plotno(256, 256, c => { c.fillStyle = '#8d8a86'; c.fillRect(0, 0, 256, 256); szum(c, 256, 256, 3000, 21); c.strokeStyle = 'rgba(40,38,36,.5)'; c.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });
const listwy = () => plotno(256, 256, c => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#b9762a', '#a86a24', '#c4842f'][i % 3]; c.fillRect(i * 16, 0, 13, 256); c.fillStyle = '#6e4415'; c.fillRect(i * 16 + 13, 0, 3, 256); } });
const gladka = (kol, s) => plotno(128, 128, c => { c.fillStyle = kol; c.fillRect(0, 0, 128, 128); szum(c, 128, 128, 500, s); });

const SCENY = {
  dworzec: {
    tytul: 'Poczekalnia dworca PKS', tlo: 0xbfd0dc, oko: 1.65, v: 2.6, start: { x: 0, y: 1.6, yaw: 0, pit: .04 }, amb: [.72, .72, .7],
    tekst: 'Układ i wyposażenie ze zdjęć zrobionych przed zamknięciem dworca (2017 r.). W latach 90. mogło wyglądać trochę inaczej. Wymiary hali przybliżone.',
    prym: () => [kor([-10, 6.5], [10, 6.5], 6.5, 4.2, { plaski: 1, m: 's' })],
    lampy: [[-6, 4, 4], [0, 4, 4], [6, 4, 4], [-6, 9, 4], [0, 9, 4], [6, 9, 4]],
  },
};

export function wnetrze(nazwa) {
  const S = SCENY[nazwa], prym = S.prym(), scena = new T.Scene(), kam = new T.PerspectiveCamera(70, 1, .05, 80);
  scena.background = new T.Color(S.tlo);
  const pz = () => 0, lampy = S.lampy;
  const swiatlo = (x, y, z) => { const c = [...S.amb]; for (const [lx, ly, lz] of lampy) { const d2 = (x - lx) ** 2 + (y - ly) ** 2 + (z - lz) ** 2, k = .3 / (1 + d2 * .12); c[0] += k; c[1] += k * .98; c[2] += k * .94; } return c.map(v => Math.min(1.15, v)); };
  const mat = map => new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide, toneMapped: false });
  const M = {
    sciana_s: mat(gladka('#dccf93', 41)), sufit_s: mat(gladka('#e6e2d6', 43)), podloga_s: mat(lastryko()),
  };
  const kubly = {}; const dodaj = (klucz, pts, uvs) => { const k = kubly[klucz] ||= { p: [], u: [], c: [] }; for (let i = 0; i < pts.length; i++) { const [x, y, z] = pts[i]; k.p.push(x, z, -y); k.u.push(...uvs[i]); k.c.push(...swiatlo(x, y, z)); } };

  // ---------- siatka: kontur sumy prymitywów (maszerujące kwadraty) ----------
  const bb = [1e9, 1e9, -1e9, -1e9]; for (const p of prym) for (const [x, y, r] of [[...p.a, p.w], [p.a[0] + p.u[0] * p.L, p.a[1] + p.u[1] * p.L, p.w]]) { bb[0] = Math.min(bb[0], x - r); bb[1] = Math.min(bb[1], y - r); bb[2] = Math.max(bb[2], x + r); bb[3] = Math.max(bb[3], y + r); }
  const K = .5, nx = Math.ceil((bb[2] - bb[0]) / K) + 3, ny = Math.ceil((bb[3] - bb[1]) / K) + 3, gx = i => bb[0] + (i - 1) * K, gy = j => bb[1] + (j - 1) * K;
  const D = (x, y) => { let m = 9; for (const p of prym) m = Math.min(m, sdf(p, x, y)); return m; };
  const gdzie = (x, y) => { let w = null, h = 0; for (const p of prym) if (sdf(p, x, y) <= .045) { const z = sklep(p, x, y); if (z > h) { h = z; w = p; } } return { p: w || prym[0], h: h || .5 }; };
  const F = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = D(gx(i), gy(j));
  const uvPlan = (p, x, y) => [((x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1]) / 1.2, (-(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0]) / .56];
  const kontur = [];
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const R = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ x: gx(a), y: gy(b), f: F[b * nx + a] }));
    if (R.every(q => q.f >= 0)) continue;
    const poly = [], ciecia = [];
    for (let k = 0; k < 4; k++) { const a = R[k], b = R[(k + 1) % 4]; if (a.f < 0) poly.push([a.x, a.y]); if ((a.f < 0) !== (b.f < 0)) { const t = a.f / (a.f - b.f), q = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]; poly.push(q); ciecia.push(q); } }
    if (ciecia.length >= 2) for (let k = 0; k + 1 < ciecia.length; k += 2) kontur.push([ciecia[k], ciecia[k + 1]]);
    for (let k = 1; k + 1 < poly.length; k++) {
      const tr = [poly[0], poly[k], poly[k + 1]], { p } = gdzie((tr[0][0] + tr[1][0] + tr[2][0]) / 3, (tr[0][1] + tr[1][1] + tr[2][1]) / 3);
      dodaj('podloga_' + p.m, tr.map(([x, y]) => [x, y, pz(x, y)]), tr.map(([x, y]) => uvPlan(p, x, y)));
      dodaj('sufit_' + p.m, tr.map(([x, y]) => [x, y, pz(x, y) + gdzie(x, y).h]), tr.map(([x, y]) => uvPlan(p, x, y)));
    }
  }
  for (const [a, b] of kontur) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ua = (a[0] * dx + a[1] * dy) / L / 1.2, ub = (b[0] * dx + b[1] * dy) / L / 1.2, ga = gdzie(...a), gb = gdzie(...b), n = 8, m = ga.p.m;
    for (let r = 0; r < n; r++) { const pa = pz(...a), pb = pz(...b), za = pa + ga.h * r / n, zb = pb + gb.h * r / n, zc = pb + gb.h * (r + 1) / n, zd = pa + ga.h * (r + 1) / n; const q = [[...a, za], [...b, zb], [...b, zc], [...a, za], [...b, zc], [...a, zd]]; dodaj('sciana_' + m, q, q.map((v, i) => [[0, 3, 5].includes(i) ? ua : ub, v[2] / .56])); }
  }
  for (const [n, k] of Object.entries(kubly)) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(k.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(k.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(k.c, 3)); scena.add(new T.Mesh(g, M[n])); }

  // ---------- wyposażenie ----------
  const przeszkody = [], baza = {};
  const jedno = (kol, map) => baza[kol + (map?.uuid || '')] ||= new T.MeshBasicMaterial({ color: kol, map: map || null, toneMapped: false });
  const stoi = (g, kol, x, y, z, map) => { const s = swiatlo(x, y, z + .3), c = new T.Color(kol).multiply(new T.Color().setRGB(...s.map(v => Math.min(1, v)))); const m = new T.Mesh(g, map ? jedno(c.getHex(), map) : jedno(c.getHex())); m.position.set(x, z, -y); scena.add(m); return m; };
  const pudlo = (x, y, z, dx, dz, dy, kol, map) => stoi(new T.BoxGeometry(dx, dz, dy), kol, x, y, z, map);
  const kartka = (t, w, h, x, y, z, ry, tlo = '#e6c9a8', kol = '#2a1a10', font = 'serif') => { const tx = plotno(256, Math.round(256 * h / w), c => { c.fillStyle = tlo; c.fillRect(0, 0, 256, 256); c.fillStyle = kol; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.min(150 * h / w, 360 / t.length + 8)}px ${font}`; c.fillText(t, 128, 128 * h / w, 240); }, false); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide, toneMapped: false, transparent: true })); m.position.set(x, z, -y); m.rotation.y = ry; scena.add(m); return m; };
  {
    // okienka i kiosk przy ścianie w głębi (y = 13), przeszklony front (y = 0)
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2.6; pudlo(x, 12.82, .5, 2.4, 1, .3, 0xefeee8); pudlo(x, 12.64, 1.03, 2.45, .05, .1, 0x9aa0a4); pudlo(x, 12.93, 1.95, 2.4, 1.8, .06, 0x6f8a86); for (const d of [-1.2, 0, 1.2]) pudlo(x + d, 12.86, 1.95, .06, 1.8, .06, 0xd9dcda); pudlo(x, 12.86, 2.2, 2.4, .05, .06, 0xd9dcda); }
    kartka('KASY', 1.2, .32, -2.4, 12.78, 3.05, 0, '#e6e2d6', '#8a2b1f', 'sans-serif'); kartka('ZEGARMISTRZ', 1.9, .26, -5, 12.8, 2.0, 0, 'rgba(0,0,0,0)', '#e0702a', 'sans-serif');
    pudlo(-9.93, 9, 1.2, .1, 2.4, 7.8, 0xffffff, (t => (t.repeat.set(4, 1), t))(listwy())); pudlo(-9.84, 8, 1.75, .08, 1.1, 1.7, 0xc29a66); for (let i = 0; i < 8; i++) kartka('', .24, .32, -9.79, 7.4 + (i % 4) * .38, 1.95 - (i / 4 | 0) * .42, Math.PI / 2, '#f4f2ea');
    pudlo(-9.85, 11.4, 1.05, .08, 2.1, .95, 0xf2f1ec);
    for (let x = -9.9; x < 10; x += .22) { pudlo(x, 12.9, 3.8, .07, .75, .14, 0xcfc9b8); } // żaluzje nad okienkami
    for (const x of [-4, 4]) { pudlo(x, 8.6, 2.1, .55, 4.2, .55, 0x8f8a82, gladka('#b4aea4', 77)); pudlo(x, 8.3, 2.9, .22, .28, .05, 0xc98a44); przeszkody.push([x, 8.6, .45]); }
    const lawka = (x, y) => { for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) pudlo(x, y + s * (.1 + i * .075), .45, 2.3, .05, .062, 0xe09a22); pudlo(x, y + s * .09, .8, 2.3, .17, .045, 0xe09a22); } for (const d of [-.8, .8]) { pudlo(x + d, y, .42, .07, .84, .07, 0x2b2b2e); pudlo(x + d, y, .42, .07, .05, 1.0, 0x2b2b2e); } for (const d of [-.8, 0, .8]) przeszkody.push([x + d, y, .55]); };
    lawka(-5.2, 5.2); lawka(5.2, 5.2); lawka(-1.2, 6.2);
    for (const [x, y] of [[-3.3, 8.2], [8.8, 2]]) { stoi(new T.CylinderGeometry(.24, .22, .9, 12), 0xc9cdd0, x, y, .45); stoi(new T.SphereGeometry(.24, 12, 6, 0, 7, 0, 1.6), 0xb4b9bd, x, y, .9); przeszkody.push([x, y, .3]); }
    // front: plac i ulica widziane przez szyby
    const widok = plotno(1024, 256, c => { const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#8fb6dc'); g.addColorStop(1, '#dbe6ee'); c.fillStyle = g; c.fillRect(0, 0, 1024, 150); for (let i = 0; i < 60; i++) { c.fillStyle = ['#47693a', '#587a42', '#3b5a34'][i % 3]; c.beginPath(); c.ellipse(h01(i, 81) * 1024, 135 - h01(i, 82) * 20, 18 + h01(i, 83) * 22, 24 + h01(i, 84) * 30, 0, 0, 7); c.fill(); } c.fillStyle = '#77736f'; c.fillRect(0, 160, 1024, 45); c.fillStyle = '#9a6a5c'; c.fillRect(0, 205, 1024, 51); }, false);
    pudlo(0, -.02, 2.1, 20, 4.2, .02, 0xffffff).material = new T.MeshBasicMaterial({ map: widok, toneMapped: false });
    for (let x = -10; x <= 10; x += 2) pudlo(x, .05, 2.1, .09, 4.2, .09, 0x3c3f42); for (const z of [.5, 2.7]) pudlo(0, .05, z, 20, .08, .07, 0x3c3f42); pudlo(0, .06, .24, 20, .48, .06, 0x3a2c28);
    for (const x of [-1.1, 0, 1.1]) pudlo(x, 1.1, 1.25, .08, 2.5, .08, 0xe4e6e4); pudlo(0, .6, 2.55, 2.4, .12, 1.1, 0xe4e6e4); kartka('WYJŚCIE EWAKUACYJNE', 1.1, .24, 0, 1.17, 2.75, 0, '#1d7a43', '#fff', 'sans-serif'); przeszkody.push([-1.1, 1.1, .2], [1.1, 1.1, .2]);
    for (const [x, y] of S.lampy) pudlo(x, y, 4.17, 1.4, .05, .3, 0xffffff).material = new T.MeshBasicMaterial({ color: 0xfffdf2, toneMapped: false });
  }

  // ---------- chodzenie ----------
  const st = { ...S.start, krok: 0 }; st.z = pz(st.x, st.y) + S.oko;
  const wolne = (x, y) => D(x, y) < -.22 && gdzie(x, y).h > .95 && !przeszkody.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r + .18) ** 2);
  function ruch(dt, f, b, ruchGlowy) {
    let l = Math.hypot(f, b); if (l > 1) { f /= l; b /= l; l = 1; } const v = S.v * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw), dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v;
    if (l > .02) { if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; }
    const z = pz(st.x, st.y) + Math.min(S.oko, gdzie(st.x, st.y).h - .14); st.z += (z - st.z) * Math.min(1, dt * 8); st.krok += l * dt * 8;
    kam.position.set(st.x, st.z + (ruchGlowy ? Math.sin(st.krok) * .016 : 0), -st.y); const cp = Math.cos(st.pit); kam.lookAt(st.x - s * cp, st.z + Math.sin(st.pit), -(st.y + c * cp));
  }
  // mały plan w rogu: korytarze, miejsce patrzącego, północ
  function plan(cv) {
    const w = cv.width, c = cv.getContext('2d'), k = Math.min((w - 16) / (bb[2] - bb[0]), (w - 16) / (bb[3] - bb[1])), X = x => 8 + (x - bb[0]) * k, Y = y => w - 8 - (y - bb[1]) * k;
    c.clearRect(0, 0, w, w); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; c.beginPath(); for (const [a, b] of kontur) { c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); } c.stroke();
    c.save(); c.translate(X(st.x), Y(st.y)); c.rotate(-st.yaw); c.fillStyle = '#ff7a50'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
  }
  const zamknij = () => scena.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
  const koniec = () => null;
  return { scena, kam, st, ruch, plan, zamknij, wolne, koniec, tytul: S.tytul, tekst: S.tekst };
}
