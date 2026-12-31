// Życie nad Narwią: trzciny przy brzegach i drewniane łodzie pod zamkiem. Rozmieszczenie jest ozdobne, liczone z terenu.
import * as T from './vendor/three.min.js';

const los = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const OSIEM = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);

function kepa() { // kilkanaście cienkich źdźbeł
  const P = [];
  for (let i = 0; i < 18; i++) { const a = los(i, 1) * 6.28, r = los(i, 2) * .9, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .7 + los(i, 3) * 1.1, w = .07, p = los(i, 4) * .35 - .17;
    P.push(x - w, -.3, z, x + w, -.3, z, x + p, h, z + p * .6); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); return q;
}

// płaskodenna łódź: burty, dno i dwie ławki
function lodz(g, x, y, kat, kol) {
  const c = Math.cos(kat), s = Math.sin(kat), P = (u, v, h) => [x + u * c - v * s, h, -(y + u * s + v * c)];
  const G = [[-2.6, 0], [-1.6, .72], [.6, .8], [1.9, .55], [2.7, 0], [1.9, -.55], [.6, -.8], [-1.6, -.72]]; // obrys burt
  const gora = G.map(([u, v]) => P(u, v, .42 + (Math.abs(u) > 2 ? .14 : 0))), dol = G.map(([u, v]) => P(u * .84, v * .66, -.06));
  for (let i = 0; i < G.length; i++) { const j = (i + 1) % G.length; g.poly('drewno', [dol[i], dol[j], gora[j], gora[i]], null, null, kol); }
  g.poly('drewno', G.map(([u, v]) => P(u * .84, v * .66, .08)), null, null, kol.map(k => k * .65));
  for (const u of [-.9, 1]) g.poly('drewno', [P(u - .14, .66, .32), P(u + .14, .66, .32), P(u + .14, -.66, .32), P(u - .14, -.66, .32)], null, null, kol);
}

export function rzeka(g, H, e, mosty) {
  const przyMoscie = (x, y) => mosty.some(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < 11; });
  const trzciny = [], lodzie = [];
  for (let x = -520; x < 640; x += 3.2) for (let y = -460; y < 420; y += 3.2) {
    const px = x + los(x, y) * 2.6, py = y + los(y, x) * 2.6, h = H(px, py);
    if (h > -.6 && h < .25 && trzciny.length < 2200 && los(Math.round(px / 17), Math.round(py / 17)) > .3 && !przyMoscie(px, py)) trzciny.push([px, py]); // kępami, nie pasem
    // łódź: płytka woda tuż przy lądzie, w pobliżu zamku
    if (!e.zima && h < -.55 && Math.hypot(px - 270, py + 170) < 330 && lodzie.length < 14 && los(py, px) > .5 && !przyMoscie(px, py) && !lodzie.some(([a, b]) => Math.hypot(a - px, b - py) < 26)) {
      const l = OSIEM.filter(([c, s]) => H(px + c * 4.5, py + s * 4.5) > 0);
      if (l.length && l.length < 4) { const n = l.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]); lodzie.push([px, py, Math.atan2(n[1], n[0]) + Math.PI / 2 + (los(px, 9) - .5) * .5]); } // wzdłuż brzegu
    }
  }
  for (const [x, y, kat] of lodzie) lodz(g, x, y, kat, los(x, y) > .5 ? [.55, .42, .3] : [.36, .3, .25]);
  const m = new T.InstancedMesh(kepa(), new T.MeshStandardMaterial({ color: e.zima ? 0x8a764c : 0x55702e, roughness: 1, side: T.DoubleSide }), trzciny.length), M = new T.Matrix4(), q = new T.Quaternion(), os = new T.Vector3(0, 1, 0);
  trzciny.forEach(([x, y], i) => { const s = 1 + los(x, 5) * .8; q.setFromAxisAngle(os, los(y, 7) * 6.28); M.compose(new T.Vector3(x, Math.max(H(x, y), -.05), -y), q, new T.Vector3(s, s, s)); m.setMatrixAt(i, M); });
  m.receiveShadow = true; m.userData.ile = [trzciny.length, lodzie.length]; m.userData.lodzie = lodzie.map(([x, y]) => [Math.round(x), Math.round(y)]); m.name = 'trzciny'; return m;
}
