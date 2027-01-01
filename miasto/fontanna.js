// Fontanny na Rynku i ławeczka Krzysztofa Klenczona (obie fontanny w tym samym miejscu).
// Miejsce: środek okrągłej alejki, wskazany przez właściciela; ławeczka i ławy ustawione wokół umownie. Lata: stara 1970–2006, nowa od 2007, ławeczka od 2017.
// Stara (lata 70.): foto/fontanna.jpg i foto/fontanna-dzieci.jpg. Nowa (posadzkowa): zdjęcie z pultuszczak.pl, 2023.
// Wymiary są szacunkiem ze zdjęć. Ławeczka: tylko ogólny układ (siedząca postać z gitarą), bez zdjęcia wzorcowego.
import * as T from './vendor/three.min.js';

const mat = (color, roughness = .9, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
const siatka = (gr, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
const los = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const woda = () => new T.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: .55, roughness: .15, depthWrite: false });

// Okrągły basen z łamanego kamienia (średnica ok. 11 m) ze stożkiem z otoczaków pośrodku.
export function fontannaStara() {
  const gr = new T.Group(), R = 5.5, H = .75, kamien = [0x8d8880, 0x77726b, 0x9c958a].map(c => mat(c)), ciemny = [0x3f3d39, 0x55524c].map(c => mat(c, .45));
  const bryla = new T.DodecahedronGeometry(1, 0);
  const glaz = (x, y, z, sx, sy, sz, m, i) => { const o = siatka(gr, bryla, m, x, y, z); o.scale.set(sx, sy, sz); o.rotation.y = -Math.atan2(z, x) + Math.PI / 2 + (los(i) - .5) * .3; };
  for (let w = 0; w < 3; w++) for (let i = 0; i < 78; i++) { const a = (i + (w % 2) * .5 + los(i + w * 99) * .25) / 78 * Math.PI * 2; glaz(Math.cos(a) * R, .13 + w * .24, Math.sin(a) * R, .25 + los(i + w) * .05, .14, .2, kamien[(i * 7 + w) % 3], i + w * 80); }
  const beton = mat(0x9a968e);
  siatka(gr, new T.LatheGeometry([[R - .3, .1], [R - .3, H], [R + .24, H], [R + .24, H - .08]].map(p => new T.Vector2(...p)), 64), new T.MeshStandardMaterial({ color: 0x9a968e, roughness: .9, side: T.DoubleSide }));
  siatka(gr, new T.CircleGeometry(R - .3, 64), beton, 0, .08).rotation.x = -Math.PI / 2;
  siatka(gr, new T.CircleGeometry(R - .3, 64), woda(), 0, H - .18).rotation.x = -Math.PI / 2;
  for (let w = 0, i = 0; w < 7; w++) { const r = 1.3 * (1 - w / 8), n = Math.max(5, Math.round(r * 20)); for (let k = 0; k < n; k++, i++) { const a = (k + w * .4) / n * Math.PI * 2; glaz(Math.cos(a) * r, H - .15 + w * .22, Math.sin(a) * r, .2, .15, .17, ciemny[i % 2], i); } }
  return gr;
}

// Fontanna posadzkowa: róża wiatrów z szarego i czerwonego granitu, 25 dysz (środek, 8, 16).
export function fontannaNowa() {
  const gr = new T.Group(), R = 5.5, c = document.createElement('canvas'); c.width = c.height = 1024;
  const x = c.getContext('2d'), P = (r, a) => [512 + Math.cos(a) * r * 512, 512 + Math.sin(a) * r * 512], kolo = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(512, 512, r * 512, 0, 7); x.fill(); };
  const wielokat = (pkt, f) => { x.fillStyle = f; x.beginPath(); pkt.forEach(p => x.lineTo(...p)); x.closePath(); x.fill(); x.stroke(); };
  x.strokeStyle = '#2d2b2b'; x.lineWidth = 3;
  kolo(1, '#a9a6a3'); kolo(.93, '#a4705c'); kolo(.82, '#63616a'); kolo(.62, '#77747a');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; x.beginPath(); x.moveTo(...P(.2, a)); x.lineTo(...P(.82, a)); x.stroke(); }
  for (const [n, przes, dl] of [[8, Math.PI / 8, .5], [8, 0, .68]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + przes; wielokat([P(0, 0), P(.2, a - .36), P(dl, a)], '#b9785c'); wielokat([P(0, 0), P(dl, a), P(.2, a + .36)], '#8a5546'); }
  kolo(.17, '#6a676d'); kolo(.08, '#b9785c');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  siatka(gr, new T.CircleGeometry(R, 64), new T.MeshStandardMaterial({ map: t, roughness: .3 }), 0, .02).rotation.x = -Math.PI / 2;
  const dysza = mat(0xb8bcc0, .4, .8), w = woda(), strumienie = [];
  const punkt = (r, a, h) => { const px = Math.cos(a) * r, pz = Math.sin(a) * r; siatka(gr, new T.CylinderGeometry(.11, .11, .02, 10), dysza, px, .03, pz); const s = siatka(gr, new T.CylinderGeometry(.045, .03, 1, 6).translate(0, .5, 0), w, px, .03, pz); s.castShadow = false; strumienie.push({ s, h, a }); };
  punkt(0, 0, 2.4); for (let i = 0; i < 8; i++) punkt(R * .36, i / 8 * Math.PI * 2, 1.1); for (let i = 0; i < 16; i++) punkt(R * .77, (i + .5) / 16 * Math.PI * 2, .6);
  gr.userData.ruch = czas => { for (const { s, h, a } of strumienie) s.scale.y = h * (.7 + .3 * Math.sin(czas * 2 + a * 2)); };
  gr.userData.ruch(0);
  return gr;
}

// Grająca ławeczka (2017). Wzór: dwa zdjęcia z przodu (2019, 2020) i jedno z daleka z Dysku właściciela; wymiary z proporcji
// na zdjęciach, rzeźba uproszczona. Przód ławki to +z. Nagrań Klenczona nie dodajemy: są chronione prawem autorskim.
export function laweczka() {
  const gr = new T.Group();
  const plamy = (tlo, kolory, n, r) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = tlo; x.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { x.fillStyle = kolory[i % kolory.length]; x.globalAlpha = .35; x.beginPath(); x.arc(los(i) * 256, los(i + n) * 256, r * (.3 + los(i + 2 * n)), 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const patyna = plamy('#63655e', ['#494b44', '#7d8077', '#575950', '#6f726a'], 350, 22);
  const braz = new T.MeshStandardMaterial({ map: patyna, bumpMap: patyna, bumpScale: .8, roughness: .48, metalness: .55, side: T.DoubleSide }), ciemny = mat(0x34352f, .5, .6), drewno = mat(0x4a2c1c, .55), beton = new T.MeshStandardMaterial({ map: plamy('#d8d2c2', ['#c4bdab', '#e6e1d3'], 500, 6), roughness: .95 });
  const V = p => new T.Vector3(...p);

  // ławka: biały cokół ze skośnymi końcami i wnęką, deski po obu stronach postaci, tabliczki z imieniem i nazwiskiem
  const prof = new T.Shape([[-.93, 0], [-1.08, .47], [1.08, .47], [.96, 0], [.8, 0], [.8, .29], [-.68, .29], [-.72, 0]].map(p => new T.Vector2(...p)));
  siatka(gr, new T.ExtrudeGeometry(prof, { depth: .46, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), beton, 0, 0, -.23);
  siatka(gr, new T.BoxGeometry(1.5, .29, .2), beton, .06, .145, -.1);
  for (const [od, dol] of [[-1.1, -.09], [.5, 1.11]]) for (let i = 0; i < 5; i++) siatka(gr, new T.BoxGeometry(dol - od, .055, .094), drewno, (od + dol) / 2, .505, -.205 + i * .103);
  const tabliczka = (tekst, x, w) => { const c = document.createElement('canvas'); c.width = 512; c.height = 80; const k = c.getContext('2d'); k.fillStyle = '#77796f'; k.fillRect(0, 0, 512, 80); k.strokeStyle = '#3c3d37'; k.lineWidth = 8; k.strokeRect(4, 4, 504, 72); k.font = '700 52px sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#2c2d28'; k.fillText(tekst, 258, 44, 480); k.fillStyle = '#d5d6cc'; k.fillText(tekst, 255, 41, 480); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; siatka(gr, new T.PlaneGeometry(w, w * 80 / 512), new T.MeshStandardMaterial({ map: t, roughness: .5, metalness: .4 }), x, .375, .246); };
  tabliczka('KRZYSZTOF', -.56, .66); tabliczka('KLENCZON', .78, .46);
  siatka(gr, new T.BoxGeometry(.09, .13, .06), beton, .84, .22, .25);

  // miękka bryła wzdłuż łamanej: w każdym punkcie [x, y, z, promień]; `fale` to fałdy ubrania
  const rura = (pkt, m = braz, fale = .025, splaszcz = 1) => {
    const krzywa = new T.CatmullRomCurve3(pkt.map(p => V(p.slice(0, 3)))), N = 40, K = 18, ramki = krzywa.computeFrenetFrames(N), poz = [], uv = [], ind = [];
    for (let i = 0; i <= N; i++) { const t = i / N, s = t * (pkt.length - 1), j = Math.min(pkt.length - 2, s | 0), r0 = pkt[j][3] + (pkt[j + 1][3] - pkt[j][3]) * (s - j); const srodek = krzywa.getPoint(t), kon = Math.min(1, Math.min(t, 1 - t) * 12), r = r0 * (.55 + .45 * Math.sqrt(kon));
      for (let k = 0; k <= K; k++) { const a = k / K * Math.PI * 2, f = 1 + fale * Math.sin(a * 3 + t * 23) * Math.sin(t * 17 + a), v = ramki.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(ramki.binormals[i], Math.sin(a)).multiplyScalar(r * f); v.z *= splaszcz; v.add(srodek); poz.push(v.x, v.y, v.z); uv.push(k / K, t * .7); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
    for (const [i, odwr] of [[0, false], [N, true]]) { const c = krzywa.getPoint(i / N), s = poz.length / 3; poz.push(c.x, c.y, c.z); uv.push(0, 0); for (let k = 0; k < K; k++) { const a = i * (K + 1) + k; odwr ? ind.push(s, a + 1, a) : ind.push(s, a, a + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); return siatka(gr, g, m);
  };
  const kula = (p, sx, sy = sx, sz = sx, m = braz) => { const o = siatka(gr, new T.SphereGeometry(1, 20, 14), m, ...p); o.scale.set(sx, sy, sz); return o; };

  // nogi: lewa stoi na ziemi, prawa założona na nią (kostka na kolanie)
  rura([[.13, .66, -.04, .13], [.3, .66, .17, .11], [.48, .63, .36, .095]]);
  rura([[.48, .63, .36, .095], [.39, .45, .43, .082], [.3, .28, .47, .07], [.27, .18, .48, .072]]);
  rura([[.27, .25, .48, .08], [.26, .11, .49, .074], [.35, .065, .55, .07], [.47, .045, .6, .052]], braz, .02);
  kula([.36, .022, .54], .13, .022, .08, ciemny);
  rura([[-.04, .68, -.05, .135], [-.09, .8, .18, .115], [-.03, .87, .38, .098]]);
  rura([[-.03, .87, .38, .098], [.22, .82, .45, .084], [.48, .74, .47, .066], [.62, .72, .47, .068]]);
  rura([[.57, .72, .47, .078], [.72, .7, .47, .075], [.83, .72, .48, .064], [.91, .73, .48, .045]], braz, .02);
  // tułów i marynarka
  rura([[.04, .62, -.06, .17], [.05, .82, -.08, .165], [.09, 1.04, -.07, .22], [.12, 1.22, -.06, .25], [.14, 1.37, -.05, .15]], braz, .025, .68);
  rura([[-.25, 1.27, -.05, .085], [-.05, 1.34, -.06, .11], [.15, 1.36, -.05, .11], [.36, 1.28, -.05, .085]], braz, .03, .8);
  for (const s of [-1, 1]) { rura([[.15 + s * .06, 1.4, .07, .02], [.13 + s * .085, 1.28, .115, .032], [.1 + s * .015, 1.06, .095, .008]], braz, 0, .8); rura([[.04 + s * .13, .8, -.02, .07], [.05 + s * .16, .66, .03, .05]]); }
  // ręce: prawa uderza w struny, lewa trzyma gryf
  rura([[-.25, 1.29, -.05, .092], [-.35, 1.17, -.01, .078], [-.4, 1.06, .07, .07]]);
  rura([[-.4, 1.07, .07, .07], [-.32, 1.04, .17, .056], [-.23, 1.015, .25, .04]]);
  rura([[.35, 1.28, -.05, .09], [.41, 1.1, -.01, .072], [.4, .91, .07, .064]]);
  rura([[.4, .91, .07, .064], [.43, .99, .16, .05], [.44, 1.06, .2, .036]]);
  const dlon = (p, ku, ile) => { kula(p, .05, .04, .035); for (let i = 0; i < ile; i++) { const o = (i - (ile - 1) / 2) * .024; rura([[p[0] + o, p[1] + .005, p[2] + .015, .013], [p[0] + o + ku[0] * .6, p[1] + ku[1] * .6, p[2] + ku[2] + .012, .012], [p[0] + o + ku[0], p[1] + ku[1], p[2] + ku[2] * .5, .01]], braz, 0); } };
  dlon([-.2, 1.015, .265], [.035, -.075, .015], 4); dlon([.44, 1.08, .21], [-.025, .07, .03], 4);
  // gitara: pudło z wcięciem, mostek, gałki, gryf z progami i główką z kluczami
  const pudlo = new T.Shape(); pudlo.moveTo(-.25, .02); pudlo.bezierCurveTo(-.27, .2, -.08, .22, -.02, .12); pudlo.bezierCurveTo(.02, .08, .05, .09, .07, .14); pudlo.bezierCurveTo(.15, .17, .2, .12, .17, .06); pudlo.bezierCurveTo(.12, .04, .11, -.01, .16, -.05); pudlo.bezierCurveTo(.19, -.14, .03, -.16, -.03, -.11); pudlo.bezierCurveTo(-.08, -.19, -.25, -.17, -.25, .02);
  const gitara = new T.Group(); gitara.position.set(-.23, .95, .17); gitara.rotation.z = .25; gr.add(gitara);
  const czesc = (g, m, x, y, z, rz = 0) => { const o = siatka(gitara, g, m, x, y, z); o.rotation.z = rz; return o; };
  czesc(new T.ExtrudeGeometry(pudlo, { depth: .055, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 20 }), braz, 0, 0, 0);
  czesc(new T.BoxGeometry(.72, .058, .03), ciemny, .5, .03, .066);
  for (let i = 0; i < 15; i++) czesc(new T.BoxGeometry(.006, .058, .006), braz, .2 + i * .042 - i * i * .0004, .03, .083);
  czesc(new T.BoxGeometry(.15, .085, .028), braz, .92, .035, .064, .06);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) czesc(new T.SphereGeometry(.014, 8, 6), braz, .875 + i * .045, .035 + s * .057 + i * .002, .064);
  for (const x of [-.13, -.04, .06]) czesc(new T.BoxGeometry(.025, .085, .012), ciemny, x, .025, .07);
  for (const [x, y] of [[-.17, -.08], [-.11, -.1], [-.12, -.045], [-.06, -.065]]) czesc(new T.CylinderGeometry(.016, .016, .018, 10), ciemny, x, y, .074).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) czesc(new T.BoxGeometry(1.06, .0022, .0022), mat(0xc9cabf, .3, .8), .36, .01 + i * .008, .088);
  rura([[-.46, .89, .19, .012], [-.3, 1.22, .13, .012], [.0, 1.37, .03, .012]], ciemny, 0); // pasek
  // szyja i głowa zwrócona w lewo od siebie; włosy do karku z grzywką
  rura([[.15, 1.35, -.03, .065], [.17, 1.48, -.01, .056]], braz, 0);
  const glowa = new T.Group(); glowa.position.set(.19, 1.57, .005); glowa.rotation.y = .65; glowa.rotation.x = .06; gr.add(glowa);
  const g = (p, sx, sy, sz, m = braz) => { const o = siatka(glowa, new T.SphereGeometry(1, 20, 14), m, ...p); o.scale.set(sx, sy, sz); return o; };
  g([0, 0, 0], .093, .122, .1); g([0, -.055, .025], .065, .06, .07); g([0, -.09, .07], .028, .022, .022);
  siatka(glowa, new T.ConeGeometry(.018, .07, 8), braz, 0, -.005, .11).rotation.x = -.25;
  for (const s of [-1, 1]) { g([s * .035, .02, .09], .018, .008, .008, ciemny); g([s * .036, .037, .09], .032, .009, .016); g([s * .095, -.005, 0], .012, .028, .018); }
  g([0, -.052, .095], .03, .007, .008, ciemny);
  const wlosy = siatka(glowa, new T.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0, Math.PI * .75), new T.MeshStandardMaterial({ map: patyna, roughness: .6, metalness: .5, side: T.DoubleSide }), 0, .012, -.018);
  { const p = wlosy.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(x, z), pasma = 1 + .06 * Math.sin(a * 22 + y * 6); if (z > .35 && y < .5) { z = .35 - (z - .35) * .4; } p.setXYZ(i, x * .118 * pasma, y * .143, z * .122 * pasma); } wlosy.geometry.computeVertexNormals(); }
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; rura([[u * .03 + .02, .128, .04, .016], [u * .07, .085, .105 - u * u * .025, .017], [u * .095 - .012, .05 - Math.abs(u) * .025, .098 - u * u * .03, .006]], braz, 0); glowa.add(gr.children.at(-1)); }
  return gr;
}

export const FONTANNA = [109, -50.9]; // środek okrągłej alejki (wskazanie właściciela)
const LAWECZKA = [116, -53], LAWY = [[115, -45.8], [113.6, -56.8]];
// czego nie da się przejść: basen starej fontanny albo ławeczka i długie ławy
export const wFontannie = (R, x, y) => R >= 1970 && (R < 2007 ? Math.hypot(x - FONTANNA[0], y - FONTANNA[1]) < 6 : LAWY.some(([a, b]) => Math.hypot(x - a, y - b) < 1.4) || R >= 2017 && Math.hypot(x - LAWECZKA[0], y - LAWECZKA[1]) < 1.2);

export function fontannaRynek(H, R) {
  const gr = new T.Group(), [X, Y] = FONTANNA, h = (x, y) => H(x, y);
  const wstaw = (o, x, y, z) => { o.position.set(x, z ?? h(x, y), -y); o.rotation.y = Math.atan2(X - x, y - Y); gr.add(o); return o; };
  const gora = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => h(X + Math.cos(i * .785) * 5.5, Y + Math.sin(i * .785) * 5.5)));
  if (R < 2007) {
    const f = wstaw(fontannaStara(), X, Y, gora - .05), w = woda(), kropla = new T.SphereGeometry(.035, 5, 4), N = 420, k = new T.InstancedMesh(kropla, w, N), M = new T.Matrix4();
    // woda ze zdjęć: pióropusz na szczycie kopca i łuki z obrzeża do środka
    for (let i = 0; i < N; i++) { const t = los(i + 7), a = i < 180 ? los(i) * 6.283 : (i % 10) / 10 * 6.283; let r, y; if (i < 180) { r = t * 1.6 * (.4 + los(i + 3)); y = 2.05 + 3.2 * t - 3.6 * t * t; } else { r = 5.1 - 2.2 * t; y = .75 + 3.6 * t * (1 - t) + .1 * t; } M.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r); k.setMatrixAt(i, M); }
    f.add(k);
  } else {
    const f = wstaw(fontannaNowa(), X, Y, gora); f.name = 'fontanna';
    for (const [x, y] of LAWY) { const l = new T.Group(); siatka(l, new T.BoxGeometry(4.2, .45, .8), mat(0x8c8c8e), 0, .225); siatka(l, new T.BoxGeometry(4.25, .07, .85), mat(0x4a2c1c, .6), 0, .49); wstaw(l, x, y); }
    if (R >= 2017) wstaw(laweczka(), ...LAWECZKA);
  }
  return gr;
}
