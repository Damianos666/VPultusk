// Alejki po modernizacji z 2019 r.: plac z szachownicą przed popiersiem, ławki, schodki do kanału, lilie i mural (2022).
// Wzór: zdjęcia T. Gajewskiego (plac, kanał); układ muralu nie jest znany – malowidło jest ilustracją na motyw „Mojej rzeki”.
import * as T from './vendor/three.min.js';

const PLAC = [-275.5, 34.8, 7.5];
const los = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const plotno = (w, h, rysuj) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rysuj(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

export function lawka(H, x, y, ku) { // ku: kierunek, w który patrzy siedzący (na mapie)
  const g = new T.Group(), drewno = new T.MeshStandardMaterial({ color: 0xa4521f, roughness: .6 }), rama = new T.MeshStandardMaterial({ color: 0x1d2022, roughness: .6, metalness: .4 });
  const p = (w, h, d, m, px, py, pz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); };
  for (let i = 0; i < 3; i++) p(1.7, .05, .13, drewno, 0, .45, -.15 + i * .15);
  for (let i = 0; i < 3; i++) p(1.7, .1, .04, drewno, 0, .58 + i * .13, -.24 - i * .025);
  for (const k of [-.8, .8]) { p(.05, .45, .05, rama, k, .22, .18); p(.05, .92, .05, rama, k, .46, -.27); p(.05, .05, .5, rama, k, .43, -.04); }
  g.position.set(x, H(x, y) + .05, -y); g.rotation.y = Math.atan2(ku[0], -ku[1]); return g;
}

function plac(H) {
  const [X, Y, R] = PLAC, K = 40, N = 14, P = [], U = [], I = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= K; i++) { const a = i / K * Math.PI * 2, r = R * j / N, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r; P.push(x, H(x, y) + .1, -y); U.push(.5 + (x - X) / (2 * R), .5 + (y - Y) / (2 * R)); }
  for (let j = 0; j < N; j++) for (let i = 0; i < K; i++) { const k = j * (K + 1) + i; I.push(k, k + K + 1, k + 1, k + 1, k + K + 1, k + K + 2); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals();
  const mapa = plotno(1024, 1024, x => {
    const m = 1024 / (2 * R);
    for (let j = 0; j < 75; j++) for (let i = -1; i < 40; i++) { x.fillStyle = ['#aaa79e', '#9f9d97', '#b2aea3', '#9b9b99'][(los(i, j) * 4) | 0]; x.fillRect(i * .42 * m + (j % 2) * .21 * m, j * .21 * m, .42 * m - 1.5, .21 * m - 1.5); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#5f6061' : '#bdbab1'; x.fillRect(512 + (i - 4) * .45 * m, 512 + (j - 4) * .45 * m, .45 * m, .45 * m); }
    x.strokeStyle = '#8f8d87'; x.lineWidth = .25 * m; x.beginPath(); x.arc(512, 512, 512 - .14 * m, 0, 7); x.stroke();
  });
  const o = new T.Mesh(q, new T.MeshStandardMaterial({ map: mapa, roughness: .92, polygonOffset: true, polygonOffsetFactor: -2 })); o.receiveShadow = true; return o;
}

function mural(H) {
  const p = [-244.4, 37.1], q = [-241.2, 29], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-.928, -.371]; // lico parkanu przy baszcie, od strony alei
  const t = plotno(1024, 304, x => {
    const niebo = x.createLinearGradient(0, 0, 0, 170); niebo.addColorStop(0, '#5f9fd0'); niebo.addColorStop(1, '#f3d9a4'); x.fillStyle = niebo; x.fillRect(0, 0, 1024, 304);
    x.fillStyle = '#fbe7a0'; x.beginPath(); x.arc(790, 70, 34, 0, 7); x.fill();
    x.fillStyle = '#4f7a46'; x.beginPath(); x.moveTo(0, 170); for (let i = 0; i <= 1024; i += 64) x.quadraticCurveTo(i + 32, 130 - los(i, 1) * 26, i + 64, 170); x.lineTo(1024, 200); x.lineTo(0, 200); x.fill();
    x.fillStyle = '#f4ede0'; x.fillRect(300, 96, 120, 74); x.fillRect(430, 58, 30, 112); x.fillStyle = '#b4503a'; x.beginPath(); x.moveTo(294, 98); x.lineTo(360, 62); x.lineTo(426, 98); x.fill(); x.beginPath(); x.moveTo(426, 60); x.lineTo(445, 26); x.lineTo(464, 60); x.fill();
    const woda = x.createLinearGradient(0, 170, 0, 304); woda.addColorStop(0, '#4d94b8'); woda.addColorStop(1, '#1d4f74'); x.fillStyle = woda; x.fillRect(0, 170, 1024, 134);
    x.strokeStyle = '#d8eef2'; x.lineWidth = 3; for (let i = 0; i < 120; i++) { const px = los(i, 2) * 1024, py = 178 + los(i, 3) * 118; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 14, py - 5, px + 30, py); x.stroke(); }
    for (const [bx, by, s] of [[600, 222, 1], [190, 250, .8]]) { x.fillStyle = '#5a3a24'; x.beginPath(); x.moveTo(bx - 70 * s, by); x.lineTo(bx + 70 * s, by); x.lineTo(bx + 45 * s, by + 20 * s); x.lineTo(bx - 45 * s, by + 20 * s); x.fill(); x.fillStyle = '#fbf6ea'; x.beginPath(); x.moveTo(bx, by - 90 * s); x.lineTo(bx + 46 * s, by - 8); x.lineTo(bx, by - 8); x.fill(); }
    for (const wx of [60, 930]) { x.strokeStyle = '#4b3526'; x.lineWidth = 16; x.beginPath(); x.moveTo(wx, 250); x.quadraticCurveTo(wx - 8, 150, wx + 6, 70); x.stroke(); x.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = wx + (los(i, wx) - .5) * 170; x.strokeStyle = i % 2 ? '#7fa04c' : '#5f8540'; x.beginPath(); x.moveTo(wx + (a - wx) * .3, 50 + los(i, 5) * 40); x.quadraticCurveTo(a, 70, a + 6, 130 + los(i, 6) * 90); x.stroke(); } }
    x.fillStyle = '#fff'; x.font = 'italic 700 46px Georgia, serif'; x.textAlign = 'center'; x.fillText('Moja rzeka', 512, 292);
  });
  const o = new T.Mesh(new T.PlaneGeometry(l - .2, 2.4), new T.MeshStandardMaterial({ map: t, roughness: .95 })), x = (p[0] + q[0]) / 2 + n[0] * .36, y = (p[1] + q[1]) / 2 + n[1] * .36;
  o.position.set(x, Math.min(H(...p), H(...q)) - .2 + 1.45, -y); o.rotation.y = Math.atan2(n[0], -n[1]); o.receiveShadow = true; return o;
}

// schodki od deptaku do wody przy moście i liście lilii przy brzegu
function brzeg(H) {
  const gr = new T.Group(), stopien = new T.MeshStandardMaterial({ color: 0xb7b2a6, roughness: .95 }), lisc = new T.MeshStandardMaterial({ color: 0x4f7d32, roughness: .7, side: T.DoubleSide });
  const u = [-.795, -.606], start = [-265.4, 5]; // od alei w stronę kanału
  let ost = 1;
  for (let d = 1.6; d < 16; d += .42) { const x = start[0] + u[0] * d, y = start[1] + u[1] * d, z = H(x, y); if (z < -.05) { ost = d; break; } ost = d; const o = new T.Mesh(new T.BoxGeometry(1.5, .3, .46), stopien); o.position.set(x, z - .04, -y); o.rotation.y = Math.atan2(u[0], -u[1]); o.receiveShadow = true; gr.add(o); }
  const kolo = new T.CircleGeometry(.22, 10, .4, Math.PI * 2 - .5); kolo.rotateX(-Math.PI / 2);
  const bx = start[0] + u[0] * (ost + 1), by = start[1] + u[1] * (ost + 1), wzdluz = [-u[1], u[0]], lilie = new T.InstancedMesh(kolo, lisc, 140), M = new T.Object3D();
  for (let i = 0; i < 140; i++) { const a = (los(i, 1) - .5) * 26, b = los(i, 2) * 2.4 - .4; M.position.set(bx + wzdluz[0] * a + u[0] * b, .04 + i * 1e-4, -(by + wzdluz[1] * a + u[1] * b)); M.rotation.y = los(i, 3) * 6.28; M.scale.setScalar(.6 + los(i, 4) * .7); M.updateMatrix(); lilie.setMatrixAt(i, M.matrix); }
  gr.add(lilie); return gr;
}

/** Ławki wokół placu; od strony kanału (zachód) plac łączy się z aleją. */
export function deptak(H, R) {
  const gr = new T.Group(), [X, Y, r] = PLAC;
  gr.add(plac(H), brzeg(H));
  for (const st of [22, 50, 80, 110]) for (const s of [-1, 1]) { const a = st * s * Math.PI / 180; gr.add(lawka(H, X + Math.cos(a) * (r - .5), Y + Math.sin(a) * (r - .5), [-Math.cos(a), -Math.sin(a)])); }
  if (R >= 2022) gr.add(mural(H));
  return gr;
}
