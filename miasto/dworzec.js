// Dworzec PKS przy Nowym Rynku przed przebudową na sklepy (lata 1970–1999). Zdjęcia: `miasto/data/dworzec.json`.
// Rzut z OpenStreetMap (ryzalit od południa, występ z płytkami od zachodu); kotłownia z kominem i układ stanowisk z lotu ptaka (zdjęcia 04, 05).
// Front i płytki według kolorowego zdjęcia z lat 90. (01), strona od stanowisk według publikacji z 1974 r. (03). Wysokości policzone z proporcji zdjęć (dokładność ok. 0,5 m).
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';
import { material, zloz } from './faktury.js';
import { mur } from './dom.js';
import { iglaki } from './iglaki.js';

export const DWORZEC = [-361.8, -477]; // środek obrysu w city.json
const W = -370.4, V = -350.8, E = -344.5, KE = -337.3; // zachód, najniższe miejsce dachu, koniec skrzydła, koniec kotłowni
const N = -462.1, PAS = -362.8, S = -488.9, SM = -486.4, SK = -478.8; // lico frontu, koniec ryzalitu, południe ryzalitu, południe skrzydła, północ skrzydła
const WYST = [-372, -480, -483.7]; // występ z płytkami od zachodu
const spod = x => x < V ? 5.1 + (V - x) / (V - W) * 2.1 : 5.1 + (x - V) / (E - V) * 1.3; // spód dachu: opada od zachodu, za załamaniem znów się wznosi
export const wDworcu = (x, y, m = .3) => [[W, V, S, N], [V, E, SM, -460.7], [E, KE, SK, -461], [WYST[0], W, WYST[2], WYST[1]]].some(([a, b, c, d], i) => x > a - m && x < b + m && y > (i ? c : x > PAS + m ? SM : S) - m && y < d + m);
// plac dworca ze stanowiskami; dzisiejszych hal wtedy tu nie było
export const PLAC = [[-388, -489.2], [-290, -489.2], [-262, -505], [-262, -562], [-330, -602], [-388, -602]];
export const CHODNIKI = [[[-371, -462], [-337, -462], [-337, -448], [-371, -448]], [[-388, -494.4], [-337, -494.4], [-337, -485], [-363, -485], [-363, -488], [-388, -488]]]; // przed wejściem i peron (zdjęcia 01, 04, 06)
export const naPlacu = (x, y) => { let w = false; for (let i = 0, j = PLAC.length - 1; i < PLAC.length; j = i++) { const [ax, ay] = PLAC[i], [bx, by] = PLAC[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w; } return w; };

const plotno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

// płytki ceramiczne na ścianie frontowej: rozmieszczenie ciemnych pól odczytane ze zdjęcia 01; x od lewej, h od ziemi, w metrach
const PL = 5.9, PH = 7.4, CIEMNE = [[.5, 1.8, 5, 6.1, 1], [2.35, 3.05, 4.3, 5.6, 1], [3, 4.2, 3.7, 4.6, 0], [3.9, 5, 3.4, 4.15, 0], [4.3, 5.9, 2.8, 3.45, 0], [2, 2.7, 2.5, 4.3, 1], [0, 1.8, 1.9, 2.4, 1], [1, 2.8, .8, 2.4, 1], [3.8, 5.9, 1.85, 2.3, 0], [4.2, 5.7, .7, 1.6, 1], [1, 3.6, 0, .4, 0]];
const plytki = (szer, wys, ciemne) => { // barwa i wypukłość; co druga kolumna w środku ma płytki o połowę węższe
  const P = 100, w = Math.round(szer * P), h = Math.round(wys * P), pola = [];
  for (let x = 0, k = 0; x < szer - .01; k++) { const waska = x > szer * .3 && x < szer * .48, dx = Math.min(waska ? .21 : .42, szer - x); for (let y = 0, j = 0; y < wys; j++) { const dy = waska ? .21 : .42, cx = x + dx / 2, cy = y + dy / 2, d = ciemne.some(([a, b, c, e, szach]) => cx > a && cx < b && cy > c && cy < e && (szach ? (k + j) % 2 === 0 : h01(k, j) < .85)); pola.push([x, y, dx, dy, d, h01(k * 7 + 1, j * 3 + 2)]); y += dy; } x += dx; }
  const JAS = ['#a4553a', '#96492f', '#b0613f', '#8c4a3a', '#a8583c', '#9c5545', '#8a4231'], CIE = ['#3b2421', '#33222a', '#47291f', '#2f2126'];
  const rys = f => plotno(w, h, c => { c.fillStyle = f ? '#4a3a32' : '#000'; c.fillRect(0, 0, w, h); for (const [x, y, dx, dy, d, l] of pola) { const X = x * P + 1, Y = h - (y + dy) * P + 1, a = dx * P - 2.5, b = dy * P - 2.5; c.fillStyle = f ? (d ? CIE[l * 4 | 0] : l > .965 ? '#c08a5c' : JAS[l * 7 | 0]) : '#fff'; c.fillRect(X, Y, a, b);
    if (f) for (let i = 0; i < 5; i++) { c.fillStyle = h01(i, l * 999) < .5 ? 'rgba(20,8,6,.1)' : 'rgba(255,200,160,.08)'; c.fillRect(X, Y + h01(i, l * 777) * b, a, 1 + h01(i, l * 555) * b * .25); } } });
  return new T.MeshStandardMaterial({ map: rys(true), bumpMap: rys(false), bumpScale: 1.6, roughness: .48 });
};

let kamienM = null;
const TYNK = 0xe3e1d9, BETON = 0xc9c6bd, PAPA = 0x5b5b4c, SZYBA = 0x2c3d40, ZIELONA = 0x34473f, RAMA = 0x24282a, PAS_B = 0xd9d7cf, BRAZ = 0x4b3026, KAMIEN = 'kamien', CZERWONY = 0xb0361f, ZOLTY = 0xe0ad12, NIEB = 0x2f4d78, WIATA = 0xc3c6c4, KRAWEZNIK = 0xc4c0b6, PLYTA = 0xa39f96, ZASLONA = 0x9fb0a6, RDZA = 0x5a352a;
const MATY = { [TYNK]: ['tynk', { brud: .45 }], [BETON]: ['tynk', { brud: .35 }], [PAPA]: ['kamien', { wypukle: .6 }], [SZYBA]: ['szklo'], [ZIELONA]: ['szklo'], [RAMA]: ['metal'], [PAS_B]: ['metal', { metalness: .1 }], [BRAZ]: ['drewno'], [CZERWONY]: ['drewno'], [KRAWEZNIK]: ['kamien'], [PLYTA]: ['kamien'], [ZASLONA]: ['tynk'] };
const mat = k => {
  if (k !== KAMIEN) { const [r, o] = MATY[k] || ['metal']; return material(r, k, o); }
  if (!kamienM) { kamienM = mur(256, 256, 4, 7, [[206, 196, 172], [190, 178, 152], [214, 206, 186], [176, 165, 142]], [150, 142, 126], 61, .45, 4, 2.4); for (const t of Object.values(kamienM)) t.repeat.set(1 / 1.7, 1 / 1.7); }
  return new T.MeshStandardMaterial({ map: kamienM.barwa, normalMap: kamienM.wypukla, roughnessMap: kamienM.szorstka, roughness: 1 });
};

export function dworzec(H, R) {
  const gr = new T.Group(), czesci = new Map(), z0 = Math.min(H(W, N), H(E, N), H(W, S), H(E, SM)) + .1, lata90 = R >= 1990; gr.name = 'dworzec';
  const dodaj = (geo, kol, m) => { geo = geo.index ? geo.toNonIndexed() : geo; if (m) geo.applyMatrix4(m); (czesci.get(kol) || czesci.set(kol, []).get(kol)).push(geo); };
  const M = () => new T.Matrix4();
  // pudło w punktach mapy, wysokości od poziomu posadzki
  const box = (x0, x1, y0, y1, h0, h1, kol) => dodaj(new T.BoxGeometry(x1 - x0, h1 - h0, y1 - y0).translate((x0 + x1) / 2, z0 + (h0 + h1) / 2, -(y0 + y1) / 2), kol);
  // ściana od punktu w kierunku u; zewnętrzna strona po prawej ręce. Miejscowo: a wzdłuż, h w górę, d na zewnątrz
  const sciana = (x, y, u) => { const m = M().makeBasis(new T.Vector3(u[0], 0, -u[1]), new T.Vector3(0, 1, 0), new T.Vector3(u[1], 0, u[0])).setPosition(x, z0, -y);
    return { m, sp: a => spod(x + u[0] * a), p: (a0, a1, h0, h1, d0, d1, kol) => dodaj(new T.BoxGeometry(a1 - a0, h1 - h0, d1 - d0).translate((a0 + a1) / 2, (h0 + h1) / 2, (d0 + d1) / 2), kol, m),
      k: (pkt, d0, d1, kol, dziury = []) => { const s = new T.Shape(pkt.map(q => new T.Vector2(...q))); for (const [a, b, c, e, f = e] of dziury) s.holes.push(new T.Path([[a, c], [b, c], [b, f], [a, e]].map(q => new T.Vector2(...q)))); dodaj(new T.ExtrudeGeometry(s, { depth: d1 - d0, bevelEnabled: false }).translate(0, 0, d0), kol, m); } }; };
  // przeszklenie: szyba w głębi, słupki co `krok`, rama dookoła; górna krawędź może być skośna
  const okna = (s, a0, a1, h0, g0, g1, krok, d = -.2, kol = SZYBA) => { const g = a => g0 + (g1 - g0) * (a - a0) / (a1 - a0), n = Math.max(1, Math.round((a1 - a0) / krok)), k = (a1 - a0) / n;
    s.k([[a0, h0], [a1, h0], [a1, g1], [a0, g0]], d - .04, d, kol);
    for (let i = 0; i <= n; i++) { const a = a0 + k * i; s.p(Math.max(a0, a - .04), Math.min(a1, a + .04), h0, g(a), d, d + .1, RAMA); }
    s.p(a0, a1, h0, h0 + .07, d, d + .1, RAMA); s.k([[a0, g0 - .08], [a1, g1 - .08], [a1, g1], [a0, g0]], d, d + .1, RAMA); };

  // ---------- dach: gruba betonowa krawędź, papa na wierzchu ----------
  // f: czy krawędź jest wolna (zachód, wschód, południe, północ); na styku części nie ma ścianki, bo prześwitywała jako jasna kreska
  const bezStyku = (g, x0, x1, f) => { const p = g.attributes.position.array, L = []; for (let i = 0; i < p.length; i += 9) { const t = [p[i], p[i + 3], p[i + 6]]; if ((!f[0] && t.every(x => Math.abs(x - x0) < .001)) || (!f[1] && t.every(x => Math.abs(x - x1) < .001))) continue; L.push(i / 3, i / 3 + 1, i / 3 + 2); } g.setIndex(L); return g; };
  const plyta = (x0, x1, y0, y1, f = [1, 1, 1, 1]) => { const pr = (a, b, h0, h1, y2, y3, kol) => dodaj(bezStyku(new T.ExtrudeGeometry(new T.Shape([[a, spod(a) + h0], [b, spod(b) + h0], [b, spod(b) + h1], [a, spod(a) + h1]].map(q => new T.Vector2(...q))), { depth: y3 - y2, bevelEnabled: false }).translate(0, z0, -y3), x0, x1, f), kol);
    pr(x0, x1, 0, 1.12, y0, y1, BETON); pr(x0 + .12 * f[0], x1 - .12 * f[1], 1.1, 1.14, y0 + .12 * f[2], y1 - .12 * f[3], PAPA); };
  const DN = N + 1.5, X1 = PAS + .5, X2 = V; plyta(W - .9, X1, S - .9, DN, [1, 0, 1, 1]); plyta(X1, X2, SM - .9, DN, [0, 0, 1, 1]); plyta(X2, E + .9, SM - .9, SK + .4, [0, 1, 1, 1]);
  box(X1 - .04, X1, S - .9, SM - .9, spod(X1), spod(X1) + 1.12, BETON); box(V - .04, V, SK + .4, DN, spod(V), spod(V) + 1.12, BETON);
  for (const [x, y] of [[-368.6, -468], [-368.3, -471], [-368, -476.2], [-367.8, -478], [-367.7, -480.4], [-363, -470], [-361, -470.5], [-361.5, -477.5], [-359, -478.5], [-358, -483.5], [-355, -484], [-348, -483]]) { const g = z0 + spod(x) + 1.1; dodaj(new T.CylinderGeometry(.2, .2, .45, 10).translate(x, g + .22, -y), RDZA); dodaj(new T.CylinderGeometry(.32, .27, .16, 10).translate(x, g + .5, -y), RDZA); } // wywietrzniki
  for (const [x, y] of [[-367.4, -466.4], [-367.4, -481.6], [-367.3, -484.3]]) { const g = spod(x) + 1; box(x - .35, x + .35, y - .5, y + .5, g, g + .85, BETON); }
  dodaj(new T.CylinderGeometry(.03, .05, 8, 6).translate(-366.6, z0 + spod(-366.6) + 5, 481), RAMA); // maszt

  // ---------- front od Nowego Rynku: szkło, biały pas z neonem, ściana z płytek ----------
  const L = V - W, GL = 13.7, f = sciana(V, N, [-1, 0]);
  f.p(0, .45, 0, f.sp(.2), -.3, .05, TYNK); okna(f, .45, GL, .3, 2.95, 2.95, 1.47, -.15); okna(f, .45, GL, 3.6, f.sp(.45), f.sp(GL), 1.47, -.15, ZIELONA); f.p(.45, GL, 0, .3, -.3, .02, TYNK); f.p(.35, GL, 2.9, 3.62, -.2, .14, PAS_B);
  f.k([[GL, 0], [L, 0], [L, f.sp(L)], [GL, f.sp(GL)]], -.35, .05, TYNK);
  { const pkt = [[GL, 0], [L, 0], [L, f.sp(L)], [GL, f.sp(GL)]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pkt.flatMap(([a, h]) => [a, h, .09]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(pkt.flatMap(([a, h]) => [(a - GL) / PL, h / PH]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const q = new T.Mesh(g.applyMatrix4(f.m), plytki(PL, PH, CIEMNE)); q.receiveShadow = true; gr.add(q); }
  // napisy z ciemnej, glazurowanej ceramiki
  const relief = (s, tekst, a, h, sz, wy, d) => { s.p(a - sz / 2, a + sz / 2, h - wy / 2, h + wy / 2, d, d + .07, 0x2a1c1c); const rys = (t, l) => plotno(Math.round(sz * 160), Math.round(wy * 160), c => { const w = c.canvas.width, q = c.canvas.height; c.fillStyle = t; c.fillRect(0, 0, w, q); if (t !== '#000') for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(150,110,100,${.1 + h01(i, 5) * .2})`; c.beginPath(); c.arc(h01(i, 6) * w, h01(i, 7) * q, 4 + h01(i, 8) * q * .5, h01(i, 9) * 6, h01(i, 9) * 6 + 1.4); c.stroke(); } c.fillStyle = l; c.font = `900 ${q * .92}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tekst, w / 2, q * .54, w * .94); });
    const m = new T.Mesh(new T.PlaneGeometry(sz, wy).translate(a, h, d + .075).applyMatrix4(s.m), new T.MeshStandardMaterial({ map: rys('#221617', '#46302c'), bumpMap: rys('#000', '#fff'), bumpScale: 1.5, roughness: .65 })); gr.add(m); };
  relief(f, 'PUŁTUSK', GL + 3.75, 5.6, 1.9, .42, .09); relief(f, 'PKS', GL + 1.45, 3.05, 1, .6, .09);
  // neon: litery w blaszanych korytkach (kilka warstw napisu daje grubość) i zegar z segmentów
  const naLicu = (map, sz, wy, a, h, d, o) => { const q = new T.Mesh(new T.PlaneGeometry(sz, wy).translate(a, h, d).applyMatrix4(f.m), o ? new T.MeshBasicMaterial({ map, toneMapped: false }) : new T.MeshStandardMaterial({ map, alphaTest: .45, roughness: .6 })); gr.add(q); return q; };
  { const rys = (k, neon) => plotno(1024, 200, c => { c.font = '900 200px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '26px'; c.lineJoin = 'round'; c.fillStyle = k; c.fillText('PUŁTUSK', 512, 110, 990); if (neon) { c.strokeStyle = neon; c.lineWidth = 7; c.strokeText('PUŁTUSK', 512, 110, 990); } }), b = rys('#1d1a1a'), l = rys('#8c4a3e', '#c4452f'); for (let i = 0; i < 5; i++) naLicu(i === 4 ? l : b, 3, .6, 7.85, 3.28, .2 + i * .05); }
  if (lata90) { const [a, h] = [8.55, 4.12]; f.p(a - .95, a + .95, h - .36, h + .36, -.05, .4, 0x17191a); f.p(a - .8, a - .74, 3.55, 3.8, .05, .35, RAMA); f.p(a + .74, a + .8, 3.55, 3.8, .05, .35, RAMA);
    naLicu(plotno(380, 144, c => { c.fillStyle = '#121314'; c.fillRect(0, 0, 380, 144); const SEG = { 0: 'abcdef', 1: 'bc', 5: 'afgcd' }, D = { a: [8, 0, 44, 9], b: [51, 8, 9, 44], c: [51, 60, 9, 44], d: [8, 103, 44, 9], e: [0, 60, 9, 44], f: [0, 8, 9, 44], g: [8, 52, 44, 9] }; c.fillStyle = '#ff8a2a'; [1, 1, 0, 5].forEach((n, i) => { for (const s of SEG[n]) { const [x, y, w, q] = D[s]; c.fillRect(28 + i * 78 + (i > 1 ? 26 : 0) + x, 16 + y, w, q); } }); c.fillRect(188, 48, 9, 9); c.fillRect(188, 84, 9, 9); }), 1.86, .68, a, h, .405, 1); }
  // brązowy przedsionek z dwojgiem drzwi
  { const [a, b] = [5.6, 9.4], D = .85; f.p(a, b, 2.2, 2.55, -.2, D, BRAZ); for (const x of [a, a + .95, 7.42, b - 1.07, b - .12]) f.p(x, x + .12, 0, 2.2, D - .14, D, BRAZ); for (const x of [a, b - .12]) { f.p(x, x + .12, 0, .7, 0, D, BRAZ); f.p(x + .04, x + .08, .7, 2.2, 0, D - .14, SZYBA); }
    f.p(a, b, .1, 2.2, D - .1, D - .06, SZYBA); f.p(a, a + 1, .05, .7, D - .12, D - .02, BRAZ); f.p(b - 1, b, .05, .7, D - .12, D - .02, BRAZ); for (const x of [6.95, 7.2, 7.7, 7.95]) f.p(x, x + .04, .75, 1.75, D, D + .06, PAS_B); f.p(a - .2, b + .2, -.3, .05, 0, D + .7, PLYTA); f.p(7.2, 7.8, 2.27, 2.47, D, D + .03, PAS_B); }
  dodaj(new T.CylinderGeometry(.24, .24, .05, 4).rotateX(Math.PI / 2).translate(13.1, 1.75, -.05), ZOLTY, f.m); f.p(10.2, 10.45, 1.2, 1.65, -.06, -.03, PAS_B);

  // ---------- zachód: dwa rzędy okien z małymi okienkami przy narożniku, występ z płytkami, narożne okna ----------
  const z = sciana(W, N, [0, -1]), HW = spod(W), DL = N - S;
  z.k([[0, 0], [DL, 0], [DL, HW], [0, HW]], -.35, 0, TYNK, [[2.6, 17, 3.75, 6.75], [2.6, 17, .85, 2.75], [21.9, 22.7, 3.95, 6.75], [21.9, 22.7, .9, 2.85], [23.7, 26.4, 3.95, 6.75], [23.7, 26.4, .9, 2.85]]);
  for (const [a, b, c, d, k] of [[2.6, 17, 3.75, 6.75, 1.1], [2.6, 17, .85, 2.75, 1.1], [21.9, 22.7, 3.95, 6.75, 1], [21.9, 22.7, .9, 2.85, 1], [23.7, 26.4, 3.95, 6.75, 1.35], [23.7, 26.4, .9, 2.85, 1.35]]) okna(z, a, b, c, d, d, k, -.22, c > 3 ? ZIELONA : SZYBA);
  z.p(2.6, 17, 4.55, 4.62, -.22, -.1, RAMA); for (const [a, b] of [[3.75, 5.3], [8.2, 9.3], [13.7, 14.8]]) z.p(a, b, .92, 2.68, -.215, -.2, ZASLONA);
  for (const [a, h] of [[1.95, 4.95], [1.95, .9], [22.75, 5.1], [22.75, 1]]) { z.p(a, a + .55, h, h + .62, -.05, .06, RAMA); z.p(a + .06, a + .55, h + .07, h + .55, .05, .08, ZIELONA); }
  { const [x, y1, y0] = WYST, a0 = N - y1, a1 = N - y0, d = W - x, p = plytki(a1 - a0, HW, [[.2, 3.5, 4.4, 5.5, 1], [.3, 2.2, .5, 2, 1], [2.4, 3.6, 2.4, 3.6, 0]]); box(x, W, y0, y1, 0, HW, TYNK); const q = new T.Mesh(new T.PlaneGeometry(a1 - a0, HW).translate((a0 + a1) / 2, HW / 2, d + .02).applyMatrix4(z.m), p); q.receiveShadow = true; gr.add(q); relief(z, 'PUŁTUSK', (a0 + a1) / 2 - .3, 5.05, 2.2, .5, d + .02); relief(z, 'PKS', (a0 + a1) / 2 - .5, 2.8, 1.9, 1.1, d + .02); }

  // ---------- południe, od stanowisk: ryzalit z oknami, kamienny filar, wysokie przeszklenie skrzydła ----------
  const s = sciana(W, S, [1, 0]), LR = PAS - W, g = a => s.sp(a) - .3;
  s.k([[0, 0], [LR, 0], [LR, s.sp(LR)], [0, s.sp(0)]], -.35, 0, TYNK, [[.8, LR - .65, 3.95, g(.8), g(LR - .65)], [.8, LR - .65, .9, 2.85]]); okna(s, .8, LR - .65, 3.95, g(.8), g(LR - .65), 1.55, -.22, ZIELONA); s.p(.8, LR - .65, 4.65, 4.73, -.22, -.1, RAMA); okna(s, .8, LR - .65, .9, 2.85, 2.85, 1.55, -.22); s.p(1, 2.3, .97, 2.78, -.215, -.2, ZASLONA); s.p(4, 6, .97, 2.78, -.215, -.2, ZASLONA);
  s.p(LR - .6, LR, 0, s.sp(LR), -.3, .06, KAMIEN); sciana(PAS, S, [0, 1]).p(0, S - SM < 0 ? SM - S : 0, 0, spod(PAS), -.4, 0, KAMIEN);
  const k = sciana(PAS, SM, [1, 0]), LZ = V - PAS, LS = E - PAS; k.p(0, LS, 0, .25, -.3, .05, BETON); k.p(0, LS, 2.95, 3.2, -.2, .06, RAMA);
  okna(k, 0, LZ, .25, 2.95, 2.95, 1.5, -.12); okna(k, 0, LZ, 3.2, k.sp(0), k.sp(LZ), 1.5, -.12); okna(k, LZ, LS, .25, 2.95, 2.95, 1.05, -.12); okna(k, LZ, LS, 3.2, k.sp(LZ), k.sp(LS), 1.05, -.12);
  for (const a of [LZ + 2.1, LZ + 4.2, LZ + 5.25]) k.p(a + .06, a + .98, 3.3, 5, -.115, -.1, ZASLONA); // jasne pola w górnym rzędzie (zdjęcie z 1974 r.)
  k.p(4.4, 7.6, .02, 2.45, -.1, -.04, SZYBA); for (const a of [4.4, 5.95, 7.5]) k.p(a, a + .1, 0, 2.5, -.1, .04, BRAZ); k.p(4.4, 7.6, 2.4, 2.55, -.1, .06, BRAZ); k.p(4.4, 7.6, .05, .45, -.1, 0, BRAZ); k.p(4.2, 7.8, -.3, .06, 0, 1.1, PLYTA); // wyjście na perony: miejsce umowne
  const w = sciana(E, SM, [0, 1]), LW = SK - SM; w.p(0, LW, 0, .4, -.3, 0, BETON); w.p(0, LW, 2.9, 3.4, -.3, .02, TYNK); okna(w, 0, LW, .4, 2.9, 2.9, 1.5, -.12); okna(w, 0, LW, 3.4, spod(E), spod(E), 1.5, -.12);
  // górne okna hali nad niskim łącznikiem, tylna ściana skrzydła
  const wh = sciana(V, SK, [0, 1]), LH = N - SK; wh.p(0, LH, 3, 3.6, -.3, 0, TYNK); okna(wh, 0, LH, 3.6, 5.1, 5.1, 1.7, -.1); sciana(E, SK, [-1, 0]).k([[0, 2.9], [E - V, 2.9], [E - V, spod(V)], [0, spod(E)]], -.3, 0, TYNK);

  // ---------- niski łącznik i kotłownia z kominem ----------
  box(V, E, SK, -461, 0, 3.05, TYNK); box(V + .1, E, SK, -461.2, 3.05, 3.12, PAPA); box(V, E, -461, -460.7, 0, 3.5, KAMIEN); box(V, V + .3, N, -460.7, 0, 3.5, KAMIEN);
  box(E, KE, SK, -461, 0, 3.75, TYNK); box(E - .08, KE + .08, SK - .08, -460.92, 3.75, 3.9, BETON); box(E + .1, KE - .1, SK + .1, -461.1, 3.88, 3.93, PAPA); box(E, KE, SK - .06, SK, 0, 3.75, KAMIEN);
  const q = sciana(KE, SK, [0, 1]), LK = -461 - SK; q.p(0, LK, 0, .45, 0, .05, BETON); for (const [a, b] of [[.05, .12], [.35, .42], [.47, .54]]) { q.p(a * LK, b * LK, 1.5, 2.75, 0, .03, SZYBA); q.p(a * LK - .05, b * LK + .05, 1.42, 1.5, 0, .12, BETON); q.p((a + b) / 2 * LK - .03, (a + b) / 2 * LK + .03, 1.5, 2.75, .02, .06, PAS_B); } for (const [a, b] of [[.16, .22], [.76, .84]]) q.p(a * LK, b * LK, .1, 2.4, 0, .07, BRAZ);
  box(-343.7, -342, -467.9, -466.2, 0, 13, TYNK); box(-343.85, -341.85, -468.05, -466.05, 13, 13.25, BETON); box(-343.3, -342.4, -467.5, -466.6, 13.25, 13.5, RDZA);

  // ---------- przed wejściem ----------
  const przy = (a, d) => [V - a, N + d], naZiemi = (x, y) => M().makeTranslation(x, H(x, y), -y), doUlicy = (x, y) => M().makeRotationY(Math.PI).setPosition(x, H(x, y), -y);
  for (const a of [.7, 3, 11, 14.2]) { const [x, y] = przy(a, 1.15), m = doUlicy(x, y), p = (x0, x1, h0, h1, d0, d1, kol) => dodaj(new T.BoxGeometry(x1 - x0, h1 - h0, d1 - d0).translate((x0 + x1) / 2, (h0 + h1) / 2, (d0 + d1) / 2), kol, m); for (let i = 0; i < 4; i++) { p(-1.05, 1.05, .42, .46, -.2 + i * .12, -.1 + i * .12, CZERWONY); if (i < 3) p(-1.05, 1.05, .55 + i * .13, .66 + i * .13, -.27, -.23, CZERWONY); } for (const e of [-.8, .8]) { p(e - .03, e + .03, -.1, .42, -.2, .26, RAMA); p(e - .03, e + .03, .4, .92, -.3, -.27, RAMA); } }
  for (const a of [1.9, 9.8, 17.6]) { const [x, y] = przy(a, a > 15 ? 2.6 : 1.5); dodaj(new T.CylinderGeometry(.2, .16, .6, 10).translate(0, .55, 0), ZOLTY, naZiemi(x, y)); dodaj(new T.CylinderGeometry(.03, .03, .6, 6).translate(0, .2, 0), RAMA, naZiemi(x, y)); }
  { const [x, y] = przy(16.4, 2.3), m = doUlicy(x, y), p = (x0, x1, h0, h1, d0, d1, kol) => dodaj(new T.BoxGeometry(x1 - x0, h1 - h0, d1 - d0).translate((x0 + x1) / 2, (h0 + h1) / 2, (d0 + d1) / 2), kol, m); // żółta budka telefoniczna
    for (const a of [-.46, .46]) for (const b of [-.46, .46]) p(a - .04, a + .04, 0, 2.2, b - .04, b + .04, ZOLTY); p(-.52, .52, 2.05, 2.28, -.52, .52, ZOLTY); for (const h of [.25, 1.1]) { p(-.46, .46, h, h + .06, -.48, -.42, ZOLTY); for (const e of [-.48, .42]) p(e, e + .06, h, h + .06, -.46, .46, ZOLTY); } p(-.25, .25, 1.05, 1.75, -.42, -.24, 0x4d5558); p(-.17, -.08, 1.25, 1.6, -.24, -.17, 0x1b1c1d); }
  // tablica z planem miasta: ścięty trapez na zachód od narożnika
  { const x = -376.2, y = -460.6, m = doUlicy(x, y), t = new T.Shape([[-1.25, .15], [1.05, .15], [1.45, 3.75], [-1.25, 2.6]].map(v => new T.Vector2(...v))), geo = new T.ExtrudeGeometry(t, { depth: .1, bevelEnabled: false }); dodaj(geo, PAS_B, m); const wz = new T.ShapeGeometry(t), u = wz.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) + 1.25) / 2.7, u.getY(i) / 3.8);
    const plan = plotno(512, 720, c => { c.fillStyle = '#e9e7df'; c.fillRect(0, 0, 512, 720); c.save(); c.translate(230, 215); c.transform(1, -.42, 0, 1, 0, 0); c.fillStyle = '#5f3226'; c.font = '700 82px Arial Narrow, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('PUŁTUSK', 25, 60, 340); c.restore(); c.strokeStyle = '#5d86a0'; c.lineWidth = 11; c.beginPath(); c.moveTo(330, 330); c.bezierCurveTo(210, 300, 330, 440, 230, 480); c.bezierCurveTo(130, 540, 300, 580, 360, 660); c.stroke(); c.strokeStyle = '#a7a39a'; c.lineWidth = 3; for (const l of [[70, 420, 300, 520], [90, 600, 420, 470], [180, 380, 200, 680], [300, 400, 330, 690]]) { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); } }); const tab = new T.Mesh(wz.translate(0, 0, .105).applyMatrix4(m), new T.MeshStandardMaterial({ map: plan, roughness: .5 })); gr.add(tab); dodaj(new T.BoxGeometry(.7, 2.5, .1).translate(-1.65, 1.4, .05), PAS_B, m); dodaj(new T.BoxGeometry(.06, 2.7, .14).translate(-1.27, 1.35, .05), RAMA, m); }
  // siatka na zachód od narożnika; jak daleko sięgała, nie wiadomo
  { const m = plotno(128, 128, c => { c.strokeStyle = '#8f8a78'; c.lineWidth = 5; for (let i = -1; i < 3; i++) for (const e of [1, -1]) { c.beginPath(); c.moveTo(i * 64, e > 0 ? 0 : 128); c.lineTo(i * 64 + 128, e > 0 ? 128 : 0); c.stroke(); } }); m.wrapS = m.wrapT = T.RepeatWrapping; const P = [], U = [], I = []; for (let i = 0; i <= 7; i++) { const x = W - i * 1.9, y = N + .1, h = H(x, y); P.push(x, h, -y, x, h + 1.25, -y); U.push(i * 3.5, 0, i * 3.5, 2.3); if (i) { const b = i * 2; I.push(b - 2, b - 1, b, b, b - 1, b + 1); } dodaj(new T.CylinderGeometry(.03, .03, 1.4, 6).translate(x, h + .65, -y), RAMA); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); o.setIndex(I); o.computeVertexNormals(); gr.add(new T.Mesh(o, new T.MeshStandardMaterial({ map: m, alphaTest: .4, side: T.DoubleSide, roughness: .8 }))); }
  // jałowce, świerk i tuje przy zachodniej ścianie (zdjęcie 01)
  { const L = [[-373.6, -470.3, lata90 ? 6.6 : 2.6, 'tuja'], [-374.2, -474, lata90 ? 6 : 2.4, 'tuja'], [-374, -475.2, lata90 ? 6.3 : 2.2, 'tuja']]; for (const [x, y, h] of [[-368.3, N + 1, 2.3], [-369.4, N + 1.7, 2.7], [-370.7, N + 1.3, 2.9], [-371.9, N + 2, 2.7], [-372.9, N + 1.2, 2.9], [-374, N + 1.9, 2.5]]) L.push([x, y, h, 'cis']); gr.add(iglaki(L.map(([x, y, h, t]) => [x, y, H(x, y) - (t === 'cis' ? h * .45 : 0), h, t]))); }

  // ---------- peron i stanowiska ----------
  for (let i = 0; i < 11; i++) { const x = -379 + i * 3.9, y = -494, m = naZiemi(x, y); for (const a of [-1.65, 0, 1.65]) dodaj(new T.BoxGeometry(.06, 1.05, .06).translate(a, .52, 0), NIEB, m); dodaj(new T.BoxGeometry(3.36, .06, .06).translate(0, 1.05, 0), NIEB, m); if (!lata90) dodaj(new T.BoxGeometry(3.3, .04, .04).translate(0, .55, 0), NIEB, m); } // barierki
  const nrP = [], nrU = [], nrI = [], tarcza = (m, nr, w) => { for (const o of [0, Math.PI]) { const b = nrP.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = new T.Vector3(a * w, c * w, .075).applyAxisAngle(new T.Vector3(0, 1, 0), o).applyMatrix4(m); nrP.push(v.x, v.y, v.z); nrU.push((nr - 1 + (a + 1) / 2) / 8, (c + 1) / 2); } nrI.push(b, b + 1, b + 2, b, b + 2, b + 3); } };
  for (let i = 0; i < 8; i++) { const nr = 8 - i, x = -376.8 + i * 6.5, y = -504, c = [x - 2.3, y - 9], h = H(...c), m = M().makeRotationY(-.24).setPosition(x, Math.max(h, H(x, y)), -y); // wysepki lekko skośne, numer 8 od zachodu; miejscowo z biegnie na południe
    const p = (a0, a1, h0, h1, s0, s1, kol) => dodaj(new T.BoxGeometry(a1 - a0, h1 - h0, s1 - s0).translate((a0 + a1) / 2, (h0 + h1) / 2, (s0 + s1) / 2), kol, m);
    const O = [[.3, 0], [1.35, 2.3], [1.35, 14.5], [.2, 19.5], [-1.35, 13], [-1.35, 1.6]], wys = (r, h0, h1, kol) => dodaj(new T.ExtrudeGeometry(new T.Shape(O.map(([a, b]) => new T.Vector2(a * r, -(9 + (b - 9) * (r < 1 ? .975 : 1))))), { depth: h1 - h0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, h0, 0), kol, m); wys(1, -.5, .16, KRAWEZNIK); wys(.86, .1, .175, PLYTA);
    const lawka = (s0, s1, d) => { for (const e of d) { for (let j = 0; j < 3; j++) p(Math.min(e * (.1 + j * .13), e * (.2 + j * .13)), Math.max(e * (.1 + j * .13), e * (.2 + j * .13)), .6, .64, s0, s1, CZERWONY); for (const g0 of [.74, .9]) p(e * .05 - .02, e * .05 + .02, g0, g0 + .11, s0, s1, CZERWONY); } for (let q0 = s0 + .3; q0 < s1; q0 += 1.35) { p(-.42, .42, .54, .6, q0 - .02, q0 + .02, NIEB); p(-.03, .03, .17, 1.02, q0 - .02, q0 + .02, NIEB); for (const e of [-.34, .34]) p(e - .02, e + .02, .17, .56, q0 - .02, q0 + .02, NIEB); } };
    if (lata90) { // ażurowe wiaty z pionowych listew (zdjęcia 04–06)
      for (const e of [-.8, .8]) for (let j = 0; j <= 11; j++) { const g0 = 3 + j * .4; if (e > 0 && j > 3 && j < 8) continue; const sz = j % 11 ? .035 : .07; p(e - .07, e + .07, .17, 2.3, g0 - sz, g0 + sz, WIATA); } for (let j = 1; j < 4; j++) p(-.8 + j * .4 - .035, -.8 + j * .4 + .035, .17, 2.3, 2.94, 3.06, WIATA); p(-1.15, 1.15, 2.3, 2.42, 2.6, 7.8, WIATA); p(-1.02, 1.02, 2.42, 2.47, 2.75, 7.65, KRAWEZNIK); lawka(8.3, 12.9, [-1, 1]);
      p(-.04, .04, .1, 2.75, 1.36, 1.44, ZOLTY); dodaj(new T.CylinderGeometry(.21, .21, .06, 20).rotateX(Math.PI / 2).translate(0, 2.45, 1.4), ZOLTY, m); dodaj(new T.SphereGeometry(.17, 14, 10).translate(0, 2.93, 1.4), 0xf3f1ea, m); tarcza(m.clone().multiply(M().makeTranslation(0, 2.45, 1.33 + .07)), nr, .19);
    } else { // podwieszone zadaszenia na trzech masztach (zdjęcie z 1974 r.)
      for (const e of [-1, 1]) dodaj(new T.BoxGeometry(2.1, .14, 10.6).translate(e * 1.03, 0, 0).rotateZ(-e * .13).translate(0, 3.05, 7.4), 0x8b877c, m);
      for (const [j, g0] of [3.6, 7.4, 11.2].entries()) { p(-.13, .13, .1, 5.6, g0 - .13, g0 + .13, RAMA); for (const e of [-1, 1]) { const A = new T.Vector3(0, 5.4, g0), B = new T.Vector3(e * 1.9, 2.85, g0 + (j - 1) * 1.2), l = A.distanceTo(B); dodaj(new T.CylinderGeometry(.012, .012, l, 4), RAMA, m.clone().multiply(M().compose(A.clone().add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()), new T.Vector3(1, 1, 1)))); } }
      p(-.03, .03, .5, 1.7, 3.6, 11.2, 0x7d8a88); for (const e of [-1, 1]) for (let j = 0; j < 4; j++) p(Math.min(e * (.2 + j * .1), e * (.28 + j * .1)), Math.max(e * (.2 + j * .1), e * (.28 + j * .1)), .56, .6, 3.8, 11, BRAZ); for (const g0 of [4, 6, 8.5, 10.8]) p(-.55, .55, .17, .56, g0 - .02, g0 + .02, RAMA); tarcza(m.clone().multiply(M().makeTranslation(0, 1.95, 11.27)), nr, .2);
    } }
  { const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(nrP, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(nrU, 2)); o.setIndex(nrI); o.computeVertexNormals(); gr.add(new T.Mesh(o, new T.MeshStandardMaterial({ transparent: true, alphaTest: .3, roughness: .6, map: plotno(512, 64, c => { c.font = '700 46px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { if (lata90) { c.fillStyle = '#e0ad12'; c.beginPath(); c.arc(i * 64 + 32, 32, 30, 0, 7); c.fill(); } c.fillStyle = lata90 ? '#141414' : '#f2f0ea'; c.fillText(i + 1, i * 64 + 32, 35); } }) }))); }

  gr.add(zloz(czesci, mat)); return gr;
}
