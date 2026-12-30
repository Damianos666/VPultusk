// Wejścia do piwnic we Wzgórzu Abrahama (stan po remoncie, zdjęcia z 2025 r.).
// Położenie: plan korytarzy nałożony na mapę z badań (D. Stabrowska, ryc. 3), dokładność kilku metrów.
// Portal od strony parku według zdjęć; wyjście przy amfiteatrze zbudowane tak samo (brak zdjęć).
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

// x, y – lico portalu; kat – w którą stronę patrzy (stopnie od wschodu, przeciwnie do zegara)
export const WEJSCIA = [{ nazwa: 'wejscie', x: -396.9, y: 219.9, kat: 19.5 }, { nazwa: 'wyjscie', x: -415.1, y: 231.3, kat: 93 }];
const lokalne = (w, x, y) => { const a = w.kat * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - w.x, dy = y - w.y; return [dx * c + dy * s, -dx * s + dy * c]; }; // [przed portalem, w bok]
export const wPortalu = (x, y) => WEJSCIA.some(w => { const [p, b] = lokalne(w, x, y); return p < .3 && p > -4.5 && Math.abs(b) < 2.1; });
export const przyPortalu = (x, y) => WEJSCIA.some(w => Math.hypot(x - w.x, y - w.y) < 6);
export function uWejscia(x, y) { return WEJSCIA.find(w => { const [p, b] = lokalne(w, x, y); return p >= .2 && p < 1.1 && Math.abs(b) < 1.2; }); }

const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const KOL = ['#c98662', '#b9714f', '#d49a72', '#a9684c', '#c27a55'];

export function portale(H) {
  const gr = new T.Group();
  const mur = plotno(256, 256, c => { c.fillStyle = '#4a4038'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 12; r++) for (let k = -1; k < 4; k++) { c.fillStyle = KOL[h01(r, k + 5) * KOL.length | 0]; c.fillRect(k * 72 + (r % 2) * 36 + 3, r * 21.33 + 3, 66, 16); } });
  mur.wrapS = mur.wrapT = T.RepeatWrapping; mur.repeat.set(.55, .7);
  // to, co widać przez otwarte drzwi: schody w dół pod ceglanym sklepieniem
  const wnetrze = plotno(256, 384, c => { c.fillStyle = '#2a170d'; c.fillRect(0, 0, 256, 384);
    for (let i = 0; i < 7; i++) { const k = 1 - i * .11, w = 256 * k, x = 128 - w / 2, top = 10 + i * 26, bok = 140 + i * 8; const j = 190 - i * 22; c.fillStyle = `rgb(${j},${j * .62 | 0},${j * .4 | 0})`; c.beginPath(); c.moveTo(x, 384 - i * 24); c.lineTo(x, bok); c.arc(128, bok, w / 2, Math.PI, 0); c.lineTo(x + w, 384 - i * 24); c.fill(); c.strokeStyle = 'rgba(60,35,20,.6)'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#140b06'; c.fillRect(100, 188, 56, 96); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#8b8378' : '#6f685f'; c.fillRect(100 - i * 11, 284 + i * 12.5, 56 + i * 22, 12.5); } c.fillStyle = '#ffe2a8'; c.fillRect(112, 70, 32, 14); });
  const krata = plotno(128, 256, c => { c.strokeStyle = '#17181a'; c.lineWidth = 5; for (let i = -16; i < 16; i++) { c.beginPath(); c.moveTo(i * 22, 0); c.lineTo(i * 22 + 128, 256); c.moveTo(i * 22 + 128, 0); c.lineTo(i * 22, 256); c.stroke(); } c.lineWidth = 10; c.strokeRect(2, 2, 124, 252); });
  const m = (color, o) => new T.MeshStandardMaterial({ color, roughness: .9, ...o });
  const cegla = m(0xffffff, { map: mur }), czarne = m(0x232427), papa = m(0x3b3b38), bruk = m(0x8e8a83);
  for (const w of WEJSCIA) {
    const g = new T.Group(), a = w.kat * Math.PI / 180;
    g.position.set(w.x, H(w.x + Math.cos(a) * .6, w.y + Math.sin(a) * .6), -w.y); g.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a)); gr.add(g); // lokalne +z: przed portalem
    const dodaj = (geo, mat, x, y, z) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const lico = new T.Shape(); lico.moveTo(-1.75, -.8); lico.lineTo(-1.75, 1.6); lico.absarc(0, 1.6, 1.75, Math.PI, 0, true); lico.lineTo(1.75, -.8); lico.lineTo(1.25, -.8); lico.lineTo(1.25, 1.6); lico.absarc(0, 1.6, 1.25, 0, Math.PI, false); lico.lineTo(-1.25, -.8);
    dodaj(new T.ExtrudeGeometry(lico, { depth: .5, bevelEnabled: false, curveSegments: 20 }), cegla, 0, 0, -.5);
    // łęk z cegieł na sztorc i czarna obwódka
    for (let i = 0; i <= 26; i++) { const b = i / 26 * Math.PI; dodaj(new T.BoxGeometry(.44, .13, .06), m(new T.Color(KOL[i % KOL.length]).getHex()), Math.cos(b) * 1.5, 1.6 + Math.sin(b) * 1.5, .03).rotation.z = b; }
    dodaj(new T.TorusGeometry(1.77, .06, 6, 28, Math.PI), czarne, 0, 1.6, .02); dodaj(new T.TorusGeometry(1.25, .035, 6, 24, Math.PI), czarne, 0, 1.6, .04);
    for (const s of [-1, 1]) { dodaj(new T.BoxGeometry(.75, 2.4, .5), cegla, s * 2.1, .4, -.25); dodaj(new T.BoxGeometry(.85, .1, .6), czarne, s * 2.12, 1.65, -.25); dodaj(new T.BoxGeometry(.3, 2.4, 3.9), cegla, s * 1.6, .4, -2.45); }
    const dach = new T.CylinderGeometry(1.75, 1.75, 3.9, 24, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2); dodaj(dach, m(0x3b3b38, { side: T.DoubleSide }), 0, 1.6, -2.45);
    dodaj(new T.CircleGeometry(1.75, 24, 0, Math.PI), papa, 0, 1.6, -4.4).rotation.y = Math.PI;
    dodaj(new T.PlaneGeometry(2.5, 3.65), new T.MeshBasicMaterial({ map: wnetrze }), 0, 1.025, -.45);
    dodaj(new T.BoxGeometry(2.8, .12, 3), bruk, 0, -.02, 1.4);
    dodaj(new T.PlaneGeometry(1.2, 2.6), m(0xffffff, { map: krata, alphaTest: .3, side: T.DoubleSide }), 1.5, 1.32, .55).rotation.y = -1.35; // otwarta krata
  }
  return gr;
}
