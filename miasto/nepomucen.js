// Św. Jan Nepomucen przy moście Świętojańskim: figura przywrócona 24 września 2000 r., przed Domem Rzemiosła.
// Wzór: zdjęcia z Wikimedia Commons (Panek; geo573) – rzeźba w kodzie, podobieństwo przybliżone.
import * as T from './vendor/three.min.js';

export const NEPOMUCEN = [-235.5, -26.4];

export function nepomucen(H) {
  const gr = new T.Group(), [X, Y] = NEPOMUCEN; gr.position.set(X, H(X, Y), -Y); gr.rotation.y = Math.atan2(-.64, .77); // przodem ku mostowi
  const granit = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c9c8c2'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { x.fillStyle = ['#aaa9a3', '#dedcd5', '#94928c'][i % 3]; x.fillRect((i * 97.3) % 256, (i * 57.9 + i * i * .013) % 256, 2, 2); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
  const kamien = new T.MeshStandardMaterial({ map: granit, bumpMap: granit, bumpScale: 1.5, roughness: .9 }), braz = new T.MeshStandardMaterial({ color: 0x46463f, roughness: .45, metalness: .6 }), ciemny = new T.MeshStandardMaterial({ color: 0x2b2624, roughness: .5, metalness: .5 });
  const dodaj = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
  dodaj(new T.CylinderGeometry(1.25, 1.3, .26, 6), kamien, 0, .13).rotation.y = Math.PI / 6;
  dodaj(new T.BoxGeometry(1.35, .28, 1.1), kamien, 0, .4);
  // cokół: rozszerzony u dołu, zwężający się ku górze, z falującymi żebrami po bokach
  const cokol = (szer, gleb) => { const q = new T.BoxGeometry(1, 2.1, 1, 8, 24, 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1.05) / 2.1, w = szer * (1 - .3 * t + .55 * Math.max(0, .24 - t) * 4 * Math.max(0, .24 - t) * 4), d = gleb * (1 - .25 * t + .5 * Math.max(0, .24 - t) * 3), bok = Math.abs(p.getX(i)) > .49; p.setXYZ(i, p.getX(i) * w * (bok ? 1 + .06 * Math.sin(t * 9) : 1), p.getY(i), p.getZ(i) * d); } q.computeVertexNormals(); return q; };
  dodaj(cokol(.92, .66), kamien, 0, 1.59);
  for (const s of [-1, 1]) dodaj(new T.TubeGeometry(new T.CatmullRomCurve3([0, .2, .4, .6, .8, 1].map(t => new T.Vector3(s * (.29 - .08 * t + .04 * Math.sin(t * 7)) + s * Math.max(0, .2 - t) * .9, .6 + t * 2.02, .345 - .085 * t + Math.max(0, .2 - t) * .7))), 30, .045, 6), kamien);
  const nap = document.createElement('canvas'); nap.width = 256; nap.height = 160; { const x = nap.getContext('2d'); x.fillStyle = '#4a3a1c'; x.textAlign = 'center'; x.font = '700 40px Georgia, serif'; ['ŚWIĘTY', 'JAN', 'NEPOMUCEN'].forEach((t, i) => x.fillText(t, 128, 45 + i * 46)); }
  const nt = new T.CanvasTexture(nap); nt.colorSpace = T.SRGBColorSpace;
  dodaj(new T.PlaneGeometry(.52, .33), new T.MeshStandardMaterial({ map: nt, transparent: true }), 0, 2.15, .325).rotation.x = -.04;
  dodaj(new T.BoxGeometry(.4, .25, .04), ciemny, 0, 1.45, .35);
  // figura: sutanna i komża w fałdy, pelerynka, głowa w birecie, krucyfiks w rękach
  const faldy = (prof, ile, gleb, m) => { const q = new T.LatheGeometry(prof.map(([r, y]) => new T.Vector2(r, y)), 48), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + gleb * Math.sin(a * ile + p.getY(i) * 2.5); p.setXYZ(i, x * k, p.getY(i), z * k * .75); } q.computeVertexNormals(); return dodaj(q, m); };
  const B = 2.62;
  faldy([[.34, B], [.3, B + .25], [.25, B + .65], [.2, B + .95]], 13, .09, braz);
  faldy([[.33, B + .55], [.28, B + .75], [.23, B + 1.05], [.2, B + 1.25]], 17, .07, braz);
  faldy([[.33, B + 1.08], [.28, B + 1.27], [.17, B + 1.42], [.07, B + 1.47]], 9, .03, braz);
  const walek = (a, b, r0, r1, m = braz) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), o = dodaj(new T.CylinderGeometry(r1, r0, va.distanceTo(vb), 8), m); o.position.copy(va).add(vb).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.sub(va).normalize()); };
  for (const s of [-1, 1]) { walek([s * .25, B + 1.25, 0], [s * .29, B + .92, .08], .085, .075); walek([s * .29, B + .92, .08], [s * .04, B + 1.04, .25], .08, .05); }
  walek([-.2, B + .86, .27], [.16, B + 1.3, .25], .018, .018, ciemny); walek([-.02, B + 1.27, .26], [.16, B + 1.12, .26], .016, .016, ciemny);
  dodaj(new T.SphereGeometry(.115, 16, 12), braz, 0, B + 1.59, .02).scale.set(.95, 1.18, 1);
  dodaj(new T.ConeGeometry(.075, .2, 8), braz, 0, B + 1.49, .08).rotation.x = Math.PI; // broda
  dodaj(new T.CylinderGeometry(.125, .11, .1, 4), ciemny, 0, B + 1.75, 0).rotation.y = Math.PI / 4;
  dodaj(new T.SphereGeometry(.035, 8, 6), ciemny, 0, B + 1.84, 0);
  return gr;
}
