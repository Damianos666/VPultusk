// Widok z dzwonnicy: izba dzwonów nad miastem. Scena to samo miasto – dokładamy do niego tylko wnętrze wieży.
// Wygląd: zdjęcia z 2015 r. (pultusk24.pl, „Dzwonnica dla turystów”); po remoncie z 2019 r. schody są metalowe.
// Wymiary izby wynikają z bryły w modelu; układ dzwonów jest poglądowy. Żaluzje w oknach pominięto, żeby było widać miasto.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

const tekstura = (w, h, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
const cegla = () => tekstura(512, 256, c => { c.fillStyle = '#8d7f70'; c.fillRect(0, 0, 512, 256); for (let r = 0; r < 8; r++) for (let k = -1; k < 4; k++) { const i = r * 9 + ((k + 4) % 4); c.fillStyle = ['#8e4a33', '#9d5a3c', '#7d3f2e', '#a96848', '#6f3b2c'][(h01(i, 3) * 5) | 0]; c.fillRect(k * 128 + (r % 2) * 64 + 2, r * 32 + 2, 123, 27); } for (let i = 0; i < 1400; i++) { c.fillStyle = h01(i, 1) < .5 ? 'rgba(0,0,0,.2)' : 'rgba(255,230,200,.12)'; c.fillRect(h01(i, 4) * 512, h01(i, 5) * 256, 2 + h01(i, 6) * 4, 2); } });
const deski = () => tekstura(256, 256, c => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#6b4c30', '#7a5836', '#5f432b'][i % 3]; c.fillRect(i * 32, 0, 30, 256); c.fillStyle = '#2a1d12'; c.fillRect(i * 32 + 30, 0, 2, 256); } for (let i = 0; i < 500; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(h01(i, 7) * 256, h01(i, 8) * 256, 1, 6 + h01(i, 9) * 30); } }, 2, 2);

const PODL = 16.9, A = 3.6, GRUB = .85, R = 2.15; // podłoga nad gruntem, pół boku izby, grubość muru, promień okna

export function dzwonnica(scena, { x, y, z, kat }, rok) {
  const g = new T.Group(); g.position.set(x, z + PODL, -y); g.rotation.y = kat; scena.add(g); // lokalnie: ściana 0 patrzy w +x
  const geo = [], mat = [], tex = [];
  const M = o => { const m = new T.MeshStandardMaterial({ roughness: .92, ...o }); mat.push(m); if (o.map) tex.push(o.map); return m; };
  const mur = M({ map: cegla(), color: 0xd8cfc6 }), tynk = M({ color: 0xe9dfc4 }), kamien = M({ color: 0x8f8373 }), drewno = M({ map: deski() }), stal = M({ color: rok >= 1957 ? 0x4a382c : 0x5c4128, metalness: rok >= 1957 ? .55 : 0, roughness: .65, map: rok >= 1957 ? null : deski() }), braz = M({ color: 0x6b4d2a, metalness: .75, roughness: .45 }), zelazo = M({ color: 0x23262a, metalness: .6, roughness: .5 });
  mur.map.repeat.set(1 / 1.2, 1 / .56);
  const dodaj = (gm, m, p = [0, 0, 0], o = g) => { geo.push(gm); const s = new T.Mesh(gm, m); s.position.set(...p); s.castShadow = s.receiveShadow = true; o.add(s); return s; };
  const belka = (a, b, w, m = stal, o = g) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va), s = dodaj(new T.BoxGeometry(w, d.length(), w), m, va.clone().add(vb).multiplyScalar(.5).toArray(), o); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return s; };

  // cztery ściany z półkolistymi oknami; parapet 60 cm nad podłogą
  const zarys = new T.Shape(); zarys.moveTo(-A - GRUB, -.6); zarys.lineTo(A + GRUB, -.6); zarys.lineTo(A + GRUB, 4.3); zarys.lineTo(-A - GRUB, 4.3);
  const okno = new T.Path(); okno.moveTo(-R, .6); okno.lineTo(R, .6); okno.absarc(0, .62, R, 0, Math.PI, false); okno.lineTo(-R, .6); zarys.holes.push(okno);
  for (let i = 0; i < 4; i++) { const s = new T.Group(); s.rotation.y = i * Math.PI / 2; g.add(s);
    const w = dodaj(new T.ExtrudeGeometry(zarys, { depth: GRUB, bevelEnabled: false, curveSegments: 28 }), mur, [A, 0, 0], s); w.rotation.y = Math.PI / 2;
    dodaj(new T.BoxGeometry(GRUB + .12, .07, 2 * R), kamien, [A + GRUB / 2 + .04, .62, 0], s); // parapet
    for (let k = 0; k < 24; k++) { const p = k / 24 * Math.PI, q = (k + 1) / 24 * Math.PI, P = a => [A + GRUB + .03, .62 + Math.sin(a) * (R + .06), Math.cos(a) * (R + .06)]; belka(P(p), P(q), .13, tynk, s); } // obramienie
    belka([A + GRUB - .12, 1.22, -R + .1], [A + GRUB - .12, 1.22, R - .1], .04, zelazo, s); // barierka przy zewnętrznym licu
    for (let t = -R + .25; t < R; t += .5) belka([A + GRUB - .12, .62, t], [A + GRUB - .12, 1.22, t], .022, zelazo, s);
  }
  dodaj(new T.BoxGeometry(2 * A, .12, 2 * A), drewno, [0, -.06, 0]);
  dodaj(new T.BoxGeometry(2 * (A + GRUB), .25, 2 * (A + GRUB)), mur, [0, 4.42, 0]);
  for (const t of [-2.2, 0, 2.2]) belka([t, 4.15, -A], [t, 4.15, A], .28, drewno);

  // konstrukcja nośna i dzwony
  for (const sx of [-1.5, 1.5]) for (const sz of [-1.7, .35, 1.9]) belka([sx, 0, sz], [sx, 3.6, sz], .17);
  for (const sx of [-1.5, 1.5]) { belka([sx, 3.55, -1.9], [sx, 3.55, 2.1], .2); belka([sx, .2, -1.7], [sx, 3.4, .35], .09); belka([sx, 3.4, -1.7], [sx, .2, .35], .09); }
  const napis = tekstura(1024, 256, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 256); if (rok >= 1957) { c.fillStyle = '#c9a86a'; c.font = 'bold 74px serif'; c.textAlign = 'center'; for (const u of [256, 768]) c.fillText('A 1957 D', u, 150); } for (const v of [34, 50, 214]) { c.fillStyle = '#b9ab90'; c.fillRect(0, v, 1024, 6); } });
  const braz2 = M({ color: 0x7a5a34, metalness: .75, roughness: .42, map: napis, side: T.DoubleSide });
  const dzwony = [[0, -.68, 1], [0, 1.13, .62]].map(([dx, dz, s]) => { const d = new T.Group(); d.position.set(dx, 3.25, dz); d.scale.setScalar(s); g.add(d);
    dodaj(new T.LatheGeometry([[.82, -1.62], [.78, -1.5], [.66, -1.34], [.55, -1.05], [.47, -.6], [.43, -.36], [.32, -.22], [.12, -.16], [0, -.15]].map(([r, h]) => new T.Vector2(r, h)), 40), braz2, [0, 0, 0], d);
    belka([-1.5 / s, .08, 0], [1.5 / s, .08, 0], .24, stal, d); for (const k of [-.18, .18]) belka([k, -.18, 0], [k, .1, 0], .07, zelazo, d);
    belka([0, -.4, 0], [0, -1.7, 0], .07, zelazo, d); dodaj(new T.SphereGeometry(.14, 16, 10), zelazo, [0, -1.78, 0], d); return d; });

  // zejście: po 2019 r. schody metalowe, wcześniej drewniane
  const sch = rok > 2019 ? zelazo : drewno;
  dodaj(new T.BoxGeometry(1.1, .02, 1.8), M({ color: 0x050403 }), [-2.85, .012, -2.55]);
  for (let i = 0; i < 6; i++) dodaj(new T.BoxGeometry(1, .05, .24), sch, [-2.85, .06 - i * .02, -3.3 + i * .29]);
  for (const sx of [-3.42, -2.28]) { for (const sz of [-3.4, -2.55, -1.65]) belka([sx, 0, sz], [sx, 1, sz], .05, sch); belka([sx, 1, -3.4], [sx, 1, -1.65], .07, sch); }
  const lampa = new T.PointLight(0xffdcb0, 9, 14, 1.6); lampa.position.set(1.6, 3.6, -1.2); g.add(lampa);

  const kam = new T.PerspectiveCamera(72, 1, .08, 9000), c = Math.cos(kat), s = Math.sin(kat);
  // st.x, st.y – położenie w układzie izby (x jak lokalne x, y = -lokalne z); yaw w układzie świata
  const st = { x: 2.7, y: -1.2, yaw: kat - Math.PI / 2, pit: -.12, cel: null };
  const wolne = (px, py) => { const ax = Math.abs(px), ay = Math.abs(py), lz = -py;
    if (Math.max(ax, ay) > A + .35 || Math.min(ax, ay) > A - .35 || (Math.max(ax, ay) > A - .3 && Math.min(ax, ay) > R - .5)) return false;
    return !(ax < 1.75 && lz > -1.95 && lz < 2.15) && !(px < -2.1 && lz < -1.5); };
  const ustaw = () => { kam.position.set(x + st.x * c + st.y * -s, z + PODL + 1.62, -y - st.x * s + st.y * -c); kam.rotation.set(st.pit, st.yaw, 0, 'YXZ'); };
  ustaw();
  let czas = 0;
  return {
    scena, kam, st, wolne, naz: new T.Vector3(x, z, -y), tytul: 'Na dzwonnicy', koniec: () => null,
    tekst: 'Izba dzwonów, około 18 m nad placem. Przy każdym z czterech okien widać inną część miasta. Wnętrze według zdjęć z 2015 r.; układ dzwonów jest poglądowy.',
    ruch(dt, f, b) { czas += dt; const l = Math.max(1, Math.hypot(f, b)), v = 2.2 * dt / l, yaw = st.yaw - kat, sn = Math.sin(yaw), cs = Math.cos(yaw);
      // przód patrzącego w układzie izby: (-sin, cos)
      const dx = (-sn * f + cs * b) * v, dy = (cs * f + sn * b) * v;
      if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy;
      ustaw(); },
    plan(cv) { const q = cv.getContext('2d'), W = cv.width, k = W / 2 / 5.6; q.clearRect(0, 0, W, W); q.save(); q.translate(W / 2, W / 2);
      const P = (px, py) => [(px * c - py * s) * k, -(px * s + py * c) * k]; // północ u góry
      q.strokeStyle = '#cdbfa8'; q.lineWidth = 3; q.beginPath(); [[-A, -A], [A, -A], [A, A], [-A, A]].forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...P(...p))); q.closePath(); q.stroke();
      q.fillStyle = '#b08a52'; for (const d of dzwony) { q.beginPath(); q.arc(...P(d.position.x, -d.position.z), .8 * d.scale.x * k, 0, 7); q.fill(); }
      q.fillStyle = '#fff'; q.font = '11px sans-serif'; q.textAlign = 'center'; for (const [n, tx, ty] of [['Rynek', -80, 140], ['bazylika', -200, 276]]) { const a = Math.atan2(ty - y, tx - x); q.fillText(n, Math.cos(a) * W * .37, -Math.sin(a) * W * .37 + 4); }
      const [px, py] = P(st.x, st.y), a = st.yaw + Math.PI / 2; q.fillStyle = '#ffd35c'; q.beginPath(); q.moveTo(px + Math.cos(a) * 10, py - Math.sin(a) * 10); q.lineTo(px + Math.cos(a + 2.5) * 6, py - Math.sin(a + 2.5) * 6); q.lineTo(px + Math.cos(a - 2.5) * 6, py - Math.sin(a - 2.5) * 6); q.fill(); q.restore(); },
    zamknij() { scena.remove(g); geo.forEach(o => o.dispose()); mat.forEach(o => o.dispose()); tex.forEach(o => o.dispose()); },
  };
}
