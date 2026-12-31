// Osada z XIII w. nałożona na dzisiejsze miasto: prześwituje przez zamek, więc widać, co gdzie stało.
// Kolory jak w „Co jest pewne?”: ciepłe drewno to chaty i ulice z wykopalisk, niebieskawe to rzeczy domyślne.
import * as T from './vendor/three.min.js';
import { Zbior } from './bryly.js';
import { osada, OSADA } from './osada.js';

const PEWNE = [1.25, .72, .3], DOMYSLNE = [.55, .72, .95];

function napis(t, x, y, z) {
  const c = document.createElement('canvas'), k = c.getContext('2d'), F = '600 40px sans-serif'; k.font = F; c.width = Math.ceil(k.measureText(t).width) + 44; c.height = 64;
  k.font = F; k.fillStyle = 'rgba(16,32,30,.86)'; k.beginPath(); k.roundRect(0, 0, c.width, 64, 18); k.fill(); k.fillStyle = '#f1e4c4'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, c.width / 2, 34);
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: m, depthTest: false, sizeAttenuation: false, fog: false, toneMapped: false })), h = .034; s.scale.set(h * c.width / 64, h, 1); s.position.set(x, z, -y); s.renderOrder = 62; return s;
}

export function nakladka(H) {
  const z = new Zbior(); osada(z, H);
  const P = [], N = [], C = [], I = [];
  for (const b of Object.values(z.m)) { const o = P.length / 3;
    for (const v of b.p) P.push(v); for (const v of b.n) N.push(v); for (const i of b.i) I.push(i + o);
    for (let i = 0; i < b.k.length; i++) { const s = .35 + .65 * (b.c[i * 3] + b.c[i * 3 + 1] + b.c[i * 3 + 2]) / 3; for (const k of b.k[i] > .9 ? PEWNE : DOMYSLNE) C.push(k * s); } }
  const g = new T.Group(), q = new T.BufferGeometry(); g.name = 'nakladka';
  for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) q.setAttribute(n, new T.Float32BufferAttribute(a, 3)); q.setIndex(I);
  const M = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide }), m = new T.Mesh(q, M); m.renderOrder = 61;
  // głębia czyszczona tuż przed osadą: jest nad zamkiem, ale jej chaty zasłaniają się nawzajem normalnie
  m.onBeforeRender = gl => { gl.state.buffers.depth.setMask(true); gl.clearDepth(); };
  g.add(m);
  const [bx, by] = OSADA.brama, szczyt = (x, y, h) => [x, y, H(x, y) + h];
  for (const [t, x, y, h] of [['Brama i most', bx, by, 9], ['Wał z palisadą', ...OSADA.wal[16], 8], ['Moszczona ulica', ...OSADA.straze[4], 5]]) g.add(napis(t, ...szczyt(x, y, h)));
  return { g, sila(v) { M.opacity = v; g.visible = v > .02; for (const s of g.children.slice(1)) s.material.opacity = Math.min(1, v * 1.6); },
    usun() { g.removeFromParent(); q.dispose(); M.dispose(); for (const s of g.children.slice(1)) { s.material.map.dispose(); s.material.dispose(); } } };
}
