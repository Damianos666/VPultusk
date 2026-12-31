// Bazylika kolegiacka – wnętrze. Układ: rzut J. Chyczewskiego (1936); malowidła i ich historia: katalog UKSW
// (sklepienie 1551–1560, zatynkowane w 1615–1617, odsłaniane 1987–2009). Faktury ze zdjęć (UKSW, fot. MW 2019).
// Wymiary w metrach są przybliżone. x – na wschód (0 = ściana zachodnia), y – na północ, z – w górę.
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

const HW = 4.2, ZEW = 5.4, BOK = 10, FIL = [0, 6, 12, 18.2, 24.8, 31.8, 39.3, 44, 48.4], PREZ = 39.3, APS = 51.6, SKL = 12.2, PI = Math.PI;
const BIEL = 0xfbf7ee, SZARY = 0x6d6a66, CEGLA = 0xb4623c, ZLOTO = 0xd8a83e, DREWNO = 0x5a3a22;

export function kolegiata(rok, zalanie = 0) { // zalanie: głębokość wody w metrach (powódź 1979)
  const scena = new T.Scene(), kam = new T.PerspectiveCamera(70, 1, .1, 160); scena.background = new T.Color(0x0b0908);
  scena.add(new T.HemisphereLight(0xfff4e0, 0x5a4a3a, 2.1)); const sl = new T.DirectionalLight(0xfff1d8, .9); sl.position.set(.3, 1, .6); scena.add(sl);
  const malowane = rok > 2000, czesc = rok >= 1987 && rok <= 2000, barok = rok >= 1721;
  let koniecLadowania; const gotowe = new Promise(r => koniecLadowania = r), kolejka = new T.LoadingManager(() => koniecLadowania());
  const ladowacz = new T.TextureLoader(kolejka), foto = n => Object.assign(ladowacz.load(new URL(`foto/kolegiata/${n}.webp`, import.meta.url).href), { colorSpace: T.SRGBColorSpace, anisotropy: 8, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  const plotno = (w, h, f, powt) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (powt) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const pamiec = {}, mat = (color, o) => pamiec[color + JSON.stringify(o || '')] ||= new T.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: color === BIEL ? .24 : .12, ...o });
  const obraz = (map, o) => new T.MeshBasicMaterial({ map, toneMapped: false, side: T.DoubleSide, ...o });
  const dodaj = (geo, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, z, -y); scena.add(q); return q; };
  const pudlo = (x, y, z, dx, dy, dz, m) => dodaj(new T.BoxGeometry(dx, dz, dy), m, x, y, z); // x, y, z to środek
  // płaszczyzna pionowa z obrazem: s – kąt obrotu (0: patrzy na południe, PI: na północ, -PI/2: na zachód)
  const plyta = (w, h, m, x, y, z, s = 0) => { const q = dodaj(new T.PlaneGeometry(w, h), m, x, y, z); q.rotation.y = s; return q; };
  const luk = (x, y, z, r, gr, s, m) => { const q = dodaj(new T.RingGeometry(r, r + gr, 28, 1, 0, PI), m, x, y, z); q.rotation.y = s; return q; };
  const bialy = mat(BIEL), szary = mat(SZARY), cegla = mat(CEGLA), zloto = mat(ZLOTO, { emissiveIntensity: .3 }), czarny = mat(0x24201d), drewno = mat(DREWNO);
  const przeszkody = [], stoj = (x, y, dx, dy) => przeszkody.push([x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2]);

  // ---------- posadzka i stopnie ----------
  const kafle = plotno(256, 256, c => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#3d3834' : '#57504a'; c.fillRect(i * 64, j * 64, 64, 64); c.fillStyle = `rgba(255,240,220,${h01(i, j + 3) * .08})`; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }, true);
  kafle.repeat.set(26, 12); plyta(52, 24, obraz(kafle), 26, 0, 0).rotation.x = -PI / 2;
  for (let i = 0; i < 3; i++) pudlo((PREZ + i * .35 + APS) / 2, 0, .075 + i * .15, APS - PREZ - i * .35, HW * 2, .15, mat(0x8a8078));

  // ---------- ściany nawy: filary i arkady ----------
  const luki = FIL.slice(0, -1).map((a, i) => { const od = a + .75, d = FIL[i + 1] - .75, r = (d - od) / 2; return { i, x: od + r, r, od, d }; });
  const sciana = new T.Shape(); sciana.moveTo(0, 0); sciana.lineTo(FIL.at(-1), 0); sciana.lineTo(FIL.at(-1), 9.2); sciana.lineTo(0, 9.2);
  for (const l of luki) { const h = new T.Path(); h.moveTo(l.od, .02); h.lineTo(l.d, .02); h.lineTo(l.d, 5.6); h.absarc(l.x, 5.6, l.r, 0, PI, false); h.lineTo(l.od, .02); sciana.holes.push(h); }
  const geoSciany = new T.ExtrudeGeometry(sciana, { depth: ZEW - HW, bevelEnabled: false, curveSegments: 24 });
  for (const s of [-1, 1]) { // s: -1 południe, 1 północ
    dodaj(geoSciany, bialy, 0, s > 0 ? ZEW : -HW, 0); // bryła wyciąga się na południe
    const y = s * (HW - .012), obr = s > 0 ? 0 : PI;
    for (const l of luki) { luk(l.x, y, 5.6, l.r, .34, obr, szary); for (const k of [-1, 1]) plyta(.34, 5.6, szary, l.x + k * (l.r + .17), y, 2.8, obr); }
    for (const x of FIL.slice(1, -1)) { pudlo(x, s * (HW - .1), 5.65, 1.75, .24, .32, szary); pudlo(x, s * (HW - .08), .2, 1.7, .2, .4, szary); }
    pudlo(24.2, s * (HW - .08), 9.35, 48.4, .2, .3, szary); pudlo(24.2, s * (HW - .12), 12.02, 48.4, .28, .42, malowane || czesc ? cegla : bialy);
  }

  // ---------- pas wnęk i sklepienie ----------
  const pas = foto('wneki'), sklep = foto('sklep');
  const OKRES = 20, SZESC = 12, WYS = 2.75, ZP = 10.66; // sklepienie: tyle metrów obejmuje zdjęcie, dalej odbicie lustrzane; pas: sześć wnęk
  sklep.wrapS = T.MirroredRepeatWrapping;
  const wstega = (x0, x1, y, obr, kolor, przes) => { const L = x1 - x0, g = new T.PlaneGeometry(L, WYS), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, ((x0 + x1) / 2 + p.getX(i) * Math.cos(obr) + przes) / SZESC * Math.cos(obr));
    const m = kolor ? obraz(pas) : mat(0xe9e3d6); dodaj(g, m, (x0 + x1) / 2, y, ZP).rotation.y = obr;
    if (!kolor) for (let x = x0 + .95; x < x1; x += 1.9) { plyta(1.05, 1.3, mat(0xcfc8ba), x, y - Math.sign(y) * .012, 10.3, obr); const q = dodaj(new T.CircleGeometry(.525, 20, 0, PI), mat(0xcfc8ba), x, y - Math.sign(y) * .012, 10.95); q.rotation.y = obr; } };
  for (const s of [-1, 1]) { const y = s * (HW - .005), obr = s > 0 ? 0 : PI; const d = s > 0 ? 0 : SZESC / 2; wstega(0, PREZ - 7.5, y, obr, malowane, d); wstega(PREZ - 7.5, 48.4, y, obr, malowane || czesc, d); }
  const kolebka = (x0, x1, m) => { const g = new T.BufferGeometry(), P = [], U = [], I = [], n = 48;
    for (const [k, x] of [[0, x0], [1, x1]]) for (let i = 0; i <= n; i++) { const a = i / n * PI; P.push(x, SKL + Math.sin(a) * HW, -Math.cos(a) * HW); U.push(x / OKRES, i / n); }
    for (let i = 0; i < n; i++) I.push(i, i + 1, n + 2 + i, i, n + 2 + i, n + 1 + i);
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    const C = []; for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const v = .8 + .2 * Math.abs(Math.cos(i / n * PI)); C.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); dodaj(g, m); };
  const malM = obraz(sklep, { vertexColors: true }), bialeM = obraz(null, { color: 0xf4f0e6, vertexColors: true });
  kolebka(0, 31.8, malowane ? malM : bialeM); kolebka(31.8, 48.4, malowane || czesc ? malM : bialeM);

  // ---------- zamknięcie wschodnie: apsyda i koncha ----------
  const gwiazdy = plotno(1024, 512, c => { const barwne = malowane || czesc; c.fillStyle = barwne ? '#2b3136' : '#e6e0d2'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = barwne ? '#c89b48' : '#bdb5a4'; c.lineWidth = 5; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 512); c.stroke(); }
    if (barwne) for (let i = 0; i < 150; i++) { const x = h01(i, 5) * 1024, y = 60 + h01(i, 6) * 440; c.fillStyle = '#d9a94c'; c.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, r = k % 2 ? 4 : 12; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } });
  dodaj(new T.SphereGeometry(1, 40, 20, PI / 2, PI, 0, PI / 2).scale(APS - 48.4, HW, HW), obraz(gwiazdy), 48.4, 0, SKL);
  const obrys = [[48.4, HW], [APS, 2.2], [APS, -2.2], [48.4, -HW]];
  for (let i = 0; i < 3; i++) { const [ax, ay] = obrys[i], [bx, by] = obrys[i + 1], L = Math.hypot(bx - ax, by - ay), obr = Math.atan2(by - ay, bx - ax), x = (ax + bx) / 2, y = (ay + by) / 2;
    plyta(L + .05, SKL, bialy, x, y, SKL / 2, obr);
    if (malowane || czesc) { const g = new T.PlaneGeometry(L, WYS), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) * L + i * 4.3) / SZESC); dodaj(g, obraz(pas), x - .02, y, ZP).rotation.y = obr; }
    for (const [z, h, m] of [[9.35, .3, szary], [12.02, .42, malowane || czesc ? cegla : bialy]]) pudlo(x, y, z, L, .24, h, m).rotation.y = obr; }
  const girl = foto('girlanda'), tarcza = obraz(girl, { transparent: true, alphaTest: .05, depthWrite: false });
  if (malowane) { for (const x of FIL.slice(1, -2)) for (const s of [-1, 1]) plyta(3.7, 1.05, tarcza, x, s * (HW - .02), 8.45, s > 0 ? 0 : PI);
    plyta(3.2, .9, tarcza, APS - .06, 0, 8.4, -PI / 2); for (const s of [-1, 1]) plyta(3.3, .95, tarcza, (48.4 + APS) / 2 - .03, s * 3.17, 8.4, -PI / 2 + s * .59);
    const ap = obraz(foto('apostol')); for (const [x, s] of [[18.2, -1], [31.8, -1], [12, 1]]) plyta(1.2, 3.25, ap, x, s * (HW - .03), 2.55, s > 0 ? 0 : PI); }

  // ---------- nawy boczne i kaplice ----------
  const okno = plotno(128, 256, c => { c.fillStyle = '#eef4f6'; c.beginPath(); c.moveTo(4, 256); c.lineTo(4, 64); c.arc(64, 64, 60, PI, 0); c.lineTo(124, 256); c.fill(); c.strokeStyle = '#5b5a56'; c.lineWidth = 3; for (let x = 4; x < 128; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } for (let y = 16; y < 256; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); } });
  const szyba = obraz(okno, { transparent: true, alphaTest: .5 });
  const gwiazda = plotno(512, 512, c => { c.fillStyle = '#efe9dc'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#a5563a'; c.lineWidth = 9; const P = (a, r) => [256 + Math.cos(a) * r, 256 + Math.sin(a) * r];
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, b = a + PI / 4; c.beginPath(); c.moveTo(...P(a, 362)); c.lineTo(...P(b, 120)); c.lineTo(...P(a + PI / 2, 362)); c.moveTo(256, 256); c.lineTo(...P(b, 120)); c.lineTo(...P(b, 256)); c.moveTo(256, 256); c.lineTo(...P(a, 362)); c.stroke(); }
    c.fillStyle = '#c9a24c'; for (let i = 0; i < 5; i++) { const [x, y] = i ? P(i * PI / 2, 120) : [256, 256]; c.beginPath(); c.arc(x, y, i ? 12 : 22, 0, 7); c.fill(); } });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { // piąte przęsło to kaplica biskupa i zakrystia
    const x0 = FIL[i], x1 = FIL[i + 1];
    plyta(x1 - x0, 9.2, bialy, (x0 + x1) / 2, s * BOK, 4.6, s > 0 ? 0 : PI);
    plyta(1.7, 3.2, szyba, (x0 + x1) / 2, s * (BOK - .03), 5.2, s > 0 ? 0 : PI);
    plyta(x1 - x0, BOK - HW - .9, obraz(gwiazda), (x0 + x1) / 2, s * (ZEW + BOK) / 2 - s * .15, 9.05).rotation.x = PI / 2;
  }
  const przegroda = new T.Shape(); przegroda.moveTo(ZEW, 0); przegroda.lineTo(BOK, 0); przegroda.lineTo(BOK, 9.05); przegroda.lineTo(ZEW, 9.05);
  { const h = new T.Path(); h.moveTo(6.3, .02); h.lineTo(9.1, .02); h.lineTo(9.1, 4.2); h.absarc(7.7, 4.2, 1.4, 0, PI, false); h.lineTo(6.3, .02); przegroda.holes.push(h); }
  const geoP = new T.ExtrudeGeometry(przegroda, { depth: .7, bevelEnabled: false }).rotateY(PI / 2);
  for (const x of FIL.slice(1, 5)) for (const s of x === FIL[4] ? [-1] : [-1, 1]) { const q = dodaj(geoP, bialy, x - .35, 0, 0); q.scale.z = s; }
  pudlo(FIL[5] + .1, (ZEW + BOK) / 2, 4.55, .4, BOK - ZEW, 9.1, bialy); // ściana zakrystii od wschodu
  plyta(6.2, 9.1, bialy, 28.3, ZEW - .04, 4.55, 0); pudlo(FIL[4], (ZEW + BOK) / 2, 4.55, .7, BOK - ZEW, 9.1, bialy); // zamknięta zakrystia
  pudlo(28.3, ZEW - .1, 1.7, 1.7, .1, 3.4, drewno); luk(28.3, ZEW - .2, 3.4, .85, .2, 0, szary); // drzwi do zakrystii
  // prezbiterium: ślepe arkady z oknami
  for (const l of luki.slice(5)) for (const s of [-1, 1]) { if (l.i === 5 && s < 0) continue;
    plyta(l.d - l.od + .1, 8.4, bialy, l.x, s * (ZEW - .02), 4.2, s > 0 ? 0 : PI); if (l.i > 5) plyta(1.4, 2.8, szyba, l.x, s * (ZEW - .05), 5, s > 0 ? 0 : PI); }
  // kaplica biskupa Noskowskiego (południe, pod kopułą)
  { const x = 28.3, yb = -11.4, ym = (-ZEW + yb) / 2, r = 3;
    plyta(6.6, 7.4, bialy, x, yb, 3.7, PI); plyta(6, 7.4, bialy, x + 3.25, ym, 3.7, -PI / 2); plyta(1.4, 9.05, bialy, FIL[4] + .15, (-BOK + yb) / 2, 4.5, PI / 2);
    plyta(1.3, 2.4, szyba, x, yb + .04, 4.6);
    const kasetony = plotno(1024, 256, c => { c.fillStyle = '#e8dfcc'; c.fillRect(0, 0, 1024, 256); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { const s = 46 - j * 8; c.fillStyle = malowane ? ['#a5563a', '#4c5a52'][(i + j) % 2] : '#cfc6b2'; c.fillRect(i * 64 + 32 - s / 2, j * 56 + 40 - s / 2, s, s); c.fillStyle = '#c9a24c'; c.beginPath(); c.arc(i * 64 + 32, j * 56 + 40, s / 8, 0, 7); c.fill(); } });
    dodaj(new T.SphereGeometry(r, 32, 14, 0, PI * 2, .22, PI / 2 - .22), obraz(kasetony), x, ym, 7.4);
    const lat = dodaj(new T.CircleGeometry(.68, 20), mat(0xfdf6dc, { emissiveIntensity: .9 }), x, ym, 7.4 + r * .975); lat.rotation.x = PI / 2;
    const pendentyw = new T.RingGeometry(r, r * 1.42, 32); const q = dodaj(pendentyw, mat(BIEL, { side: T.DoubleSide }), x, ym, 7.4); q.rotation.x = -PI / 2;
    // nagrobek biskupa (czerwony marmur)
    const marm = mat(0x7a2e26); pudlo(x - 2.9, ym, 1.3, .5, 2.6, 2.6, marm); pudlo(x - 2.65, ym, 1.5, .35, 1.9, .5, mat(0x9a5a4a)); pudlo(x - 2.7, ym, 2.95, .4, 2.9, .3, marm); pudlo(x - 2.75, ym, 3.5, .3, 1.2, .8, marm); stoj(x - 2.7, ym, 1, 2.8); }

  // ---------- ściana zachodnia, chór i organy ----------
  const tarczaW = new T.Shape(); tarczaW.moveTo(-BOK, 0); tarczaW.lineTo(BOK, 0); tarczaW.lineTo(BOK, 8.6); tarczaW.lineTo(HW, 8.6); tarczaW.lineTo(HW, SKL); tarczaW.absarc(0, SKL, HW, 0, PI, false); tarczaW.lineTo(-HW, 8.6); tarczaW.lineTo(-BOK, 8.6);
  dodaj(new T.ShapeGeometry(tarczaW, 40), mat(BIEL, { side: T.DoubleSide }), 0, 0, 0).rotation.y = PI / 2;
  plyta(2.6, 4.2, drewno, .05, 0, 2.1, PI / 2); luk(.06, 0, 4.2, 1.3, .3, PI / 2, szary);
  pudlo(1.6, 0, 5.6, 3.2, HW * 2, .45, bialy); pudlo(3.2, 0, 6.3, .15, HW * 2, 1, drewno); for (const s of [-1, 1]) { pudlo(3, s * 2.4, 2.7, .4, .4, 5.4, bialy); stoj(3, s * 2.4, .5, .5); }
  for (let i = -13; i <= 13; i++) { const h = 1.4 + Math.cos(i / 13 * PI * 1.5) * .9 + 1.1; dodaj(new T.CylinderGeometry(.09, .09, h, 8), mat(0xc9cbc8), 1, i * .24, 6.9 + h / 2); }
  for (const i of [-3.5, -1.2, 1.2, 3.5]) pudlo(1, i, 8.4, .5, .3, 3.4, drewno); pudlo(1, 0, 6.6, .8, 7.4, .7, drewno); for (const i of [-2.35, 0, 2.35]) pudlo(1, i, 10.2 - Math.abs(i) * .25, .6, 2.2, .25, zloto);

  // ---------- wyposażenie ----------
  const plotnoObrazu = k => plotno(128, 192, c => { const g = c.createRadialGradient(64, 70, 10, 64, 96, 130); g.addColorStop(0, '#8a6a42'); g.addColorStop(1, '#1d140e'); c.fillStyle = g; c.fillRect(0, 0, 128, 192); for (let i = 0; i < 3; i++) { const x = 34 + i * 30 + h01(k, i) * 8, y = 74 + h01(k, i + 4) * 26; c.fillStyle = ['#7c2f26', '#2e3c5c', '#5c4a2c'][(i + k) % 3]; c.beginPath(); c.moveTo(x - 20, 186); c.quadraticCurveTo(x, y - 10, x + 20, 186); c.fill(); c.fillStyle = '#d9b490'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } });
  const promienie = (x, y, z, r, obr) => { const g = new T.Group(); g.position.set(x, z, -y); g.rotation.y = obr; scena.add(g); for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, l = r * (i % 2 ? .65 : 1), q = new T.Mesh(new T.ConeGeometry(.04, l, 4), zloto); q.position.set(Math.cos(a) * l / 2, Math.sin(a) * l / 2, 0); q.rotation.z = a - PI / 2; g.add(q); } const k = new T.Mesh(new T.CircleGeometry(r * .24, 20), mat(0xf0d38a, { side: T.DoubleSide })); g.add(k); };
  // ołtarz boczny zwrócony na zachód
  const boczny = (x, y, k, w = 1) => { pudlo(x, y, .55, .7, 2.2 * w, 1.1, barok ? zloto : drewno); pudlo(x - .05, y, 1.13, .8, 2.3 * w, .06, bialy); plyta(1.3 * w, 2 * w, obraz(plotnoObrazu(k)), x + .2, y, 1.2 + 1.05 * w, -PI / 2);
    for (const s of [-1, 1]) dodaj(new T.CylinderGeometry(.11, .13, 2.5 * w, 12), barok ? zloto : drewno, x + .1, y + s * .85 * w, 1.15 + 1.25 * w);
    pudlo(x + .2, y, 1.25 + 2.5 * w, .45, 2.2 * w, .25, barok ? zloto : drewno); if (barok) { promienie(x + .1, y, 2.2 + 2.5 * w, 1.1 * w, -PI / 2); for (let i = 0; i < 12; i++) dodaj(new T.SphereGeometry(.14 + h01(i, k) * .1, 8, 6), mat(0xd9d4c8), x + .12, y + (h01(i, k + 1) - .5) * 1.5 * w, 1.6 + 2.5 * w + h01(i, k + 2) * .35); }
    for (const s of [-1, 1]) dodaj(new T.CylinderGeometry(.025, .04, .5, 8), zloto, x - .2, y + s * .6 * w, 1.4); stoj(x, y, 1, 2.4 * w); };
  // od ok. 1720 r.: ołtarze wycięte ze zdjęcia nawy, z mensą i obrusem przed nimi
  const wycinek = n => obraz(foto(n), { transparent: true, alphaTest: .5 });
  const ze_zdjecia = (m, x, y, w, h, lustro) => { const q = plyta(w, h, m, x + .15, y, h / 2 + .15, -PI / 2); if (lustro) q.scale.x = -1; pudlo(x - .15, y, .55, .6, w * .8, 1.1, mat(0x3c332c)); pudlo(x - .2, y, 1.12, .75, w * .86, .07, bialy); pudlo(x - .57, y, .98, .02, w * .86, .28, bialy); stoj(x, y, 1, w); };
  const OA = barok && wycinek('oltarz_a'), OB = barok && wycinek('oltarz_b');
  for (const s of [-1, 1]) {
    if (barok) { ze_zdjecia(OB, 31.2, s * 3.25, 1.5, 4.35, s > 0); for (const x of [5.3, 24.1]) ze_zdjecia(OA, x, s * 7.7, 2.15, 5.15, s > 0); }
    else { boczny(31.2, s * 3.25, s + 2, .72); boczny(5.3, s * 7.7, s + 4, .9); boczny(24.1, s * 7.7, s + 8, .9); }
  }
  // nagrobki Załuskich na filarach (od ok. 1720 r.); przy północnym filarze nr 4 stoi ambona
  if (barok) { const m = wycinek('epitafium'); for (const x of [12, 18.2, 24.8]) for (const s of [-1, 1]) if (x < 24 || s < 0) plyta(1.35, 5.3, m, x, s * (HW - .06), 3.2, s > 0 ? 0 : PI); }
  // ambona: kosz przy filarze, schody w prześwicie arkady (balustrada ze zdjęcia), baldachim
  if (barok) { const x = 24.8 - .95, y = HW - .55;
    const kosz = foto('ambona'); kosz.repeat.set(3, 1); const mk = obraz(kosz);
    dodaj(new T.CylinderGeometry(.8, .72, 1.25, 8, 1, true, PI / 8), mk, x, y, 2.75);
    for (const [r, z] of [[.88, 3.4], [.8, 2.12]]) dodaj(new T.CylinderGeometry(r, r - .05, .12, 8, 1, false, PI / 8), zloto, x, y, z);
    dodaj(new T.CylinderGeometry(.72, .12, 1, 8, 1, false, PI / 8), bialy, x, y, 1.56); dodaj(new T.SphereGeometry(.17, 12, 8), zloto, x, y, 1);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8; pudlo(x + Math.cos(a) * .4, y + Math.sin(a) * .4, 1.6, .07, .07, .5, zloto); }
    plyta(2.5, 2.95, wycinek('schody'), x + .05, y + 1.95, 1.9, -PI / 2);
    dodaj(new T.CylinderGeometry(.95, .95, .16, 8, 1, false, PI / 8), bialy, x, y, 5.15); dodaj(new T.CylinderGeometry(.99, .99, .06, 8, 1, false, PI / 8), zloto, x, y, 5.04);
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; dodaj(new T.SphereGeometry(.09, 8, 6), zloto, x + Math.cos(a) * .9, y + Math.sin(a) * .9, 4.92); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const q = dodaj(new T.TorusGeometry(.45, .04, 6, 12, PI / 2), zloto, x, y, 5.23); q.rotation.y = a; }
    pudlo(x + .8, y + .1, 4.3, .1, 1, 1.75, bialy); pudlo(x + .74, y + .1, 4.3, .04, .7, 1.4, zloto); pudlo(x + .71, y + .1, 4.3, .03, .56, 1.26, mat(0x6e2620)); // zaplecek łączy kosz z baldachimem
    promienie(x - .05, y, 6.05, .5, -PI / 2);
    stoj(x, y, 1.6, 1.6); }
  // ołtarz główny
  { const x = 49.3, z0 = .45; pudlo(x - 1.7, 0, z0 + .55, .9, 3.2, 1.1, zloto); pudlo(x - 1.75, 0, z0 + 1.13, 1.05, 3.4, .06, bialy);
    pudlo(x + .3, 0, z0 + 3.2, .5, 5.2, 6.1, mat(0xa8802e)); plyta(2.1, 3.4, obraz(barok ? foto('obraz') : plotnoObrazu(7)), x, 0, z0 + 3.5, -PI / 2);
    for (const y of [-2.3, -1.5, 1.5, 2.3]) { dodaj(new T.CylinderGeometry(.17, .2, 4.4, 14), zloto, x - .15, y, z0 + 3.5); pudlo(x - .15, y, z0 + 5.8, .5, .5, .25, zloto); }
    pudlo(x, 0, z0 + 6.05, .8, 5.6, .35, zloto);
    plyta(6, 5.85, obraz(foto('oltarz'), { transparent: true, alphaTest: .4 }), x - .12, 0, 9.4, -PI / 2);
    for (const y of [-1.3, -1, -.7, .7, 1, 1.3]) dodaj(new T.CylinderGeometry(.03, .045, .7, 8), zloto, x - 1.7, y, z0 + 1.5); stoj(49.2, 0, 4, 6); }
  // balustrada prezbiterium i żyrandole
  for (let y = -3.9; y <= 3.9; y += .3) if (Math.abs(y) > 1.2) dodaj(new T.CylinderGeometry(.06, .08, .7, 8), bialy, PREZ - .3, y, .35);
  for (const s of [-1, 1]) { pudlo(PREZ - .3, s * 2.6, .75, .25, 2.8, .1, mat(0x5a2a22)); stoj(PREZ - .3, s * 2.6, .4, 2.8); }
  for (const [x, z] of [[36, 9.2], [20, 9.8]]) { dodaj(new T.CylinderGeometry(.015, .015, SKL + HW - z, 5), czarny, x, 0, (SKL + HW + z) / 2); for (const [r, dz, n] of [[1, 0, 14], [.65, .55, 10], [.3, 1.05, 6]]) { dodaj(new T.TorusGeometry(r, .03, 6, 32), zloto, x, 0, z + dz).rotation.x = PI / 2; for (let i = 0; i < n; i++) dodaj(new T.SphereGeometry(.05, 6, 5), mat(0xfff2c8, { emissiveIntensity: 1 }), x + Math.cos(i / n * PI * 2) * r, Math.sin(i / n * PI * 2) * r, z + dz + .16); } dodaj(new T.SphereGeometry(.18, 10, 8), zloto, x, 0, z - .1); }
  // ławki
  const lawki = []; for (let x = 9; x < 29.5; x += 1) for (const s of [-1, 1]) lawki.push([x, s * 2.15]);
  const czesci = [[0, .45, .42, .07], [-.24, .75, .06, .55], [.3, .7, .12, .06]], M = new T.Matrix4();
  for (const [dx, z, w, h] of czesci) { const im = new T.InstancedMesh(new T.BoxGeometry(w, h, 2.7), drewno, lawki.length); lawki.forEach(([x, y], i) => im.setMatrixAt(i, M.makeTranslation(x + dx, z, -y))); scena.add(im); }
  for (const s of [-1, 1]) { for (const k of [-1.35, 1.35]) { const im = new T.InstancedMesh(new T.BoxGeometry(.6, .75, .07), drewno, lawki.length / 2); lawki.filter(l => l[1] * s > 0).forEach(([x, y], i) => im.setMatrixAt(i, M.makeTranslation(x, .375, -(y + k)))); scena.add(im); } stoj(19.2, s * 2.15, 20.8, 2.7); }

  // ---------- chodzenie ----------
  const pz = (x) => x < PREZ ? 0 : Math.min(.45, (Math.floor((x - PREZ) / .35) + 1) * .15);
  const wPrzejsciu = x => luki.some(l => l.i < 6 && x > l.od + .25 && x < l.d - .25);
  const teren = (x, y) => { const a = Math.abs(y);
    if (x < .5 || x > 47.5) return false;
    if (a < HW - .35) return true;
    if (a < ZEW + .35) return x < FIL[5] && wPrzejsciu(x) && !(y > 0 && x > FIL[4] && a > 4.9);
    if (x > FIL[5] - .4) return false;
    if (x > FIL[4] + .4 && y < 0) return a < 11; if (x > FIL[4] - .65 && y > 0) return false; // kaplica biskupa otwarta, zakrystia zamknięta
    if (a > BOK - .35) return false;
    return !FIL.slice(1, 5).some(f => Math.abs(x - f) < .65 && (a < 6.6 || a > 8.8)); };
  const wolne = (x, y) => teren(x, y) && !przeszkody.some(([a, b, c, d]) => x > a - .2 && x < c + .2 && y > b - .2 && y < d + .2);
  // powódź: tafla wody i łódź w nawie; kto stoi głębiej niż po pas, patrzy z wysokości łodzi
  const oczy = x => Math.max(pz(x) + 1.65, zalanie + 1); let fale = null;
  if (zalanie > 0) {
    fale = plotno(256, 256, c => { c.fillStyle = '#6b6248'; c.fillRect(0, 0, 256, 256); c.lineWidth = 1.5; for (let i = 0; i < 90; i++) { c.strokeStyle = i % 2 ? '#736a4d' : '#625a43'; c.beginPath(); c.ellipse(h01(i, 1) * 256, h01(i, 2) * 256, 8 + h01(i, 3) * 26, 2 + h01(i, 4) * 4, 0, 0, PI * 2); c.stroke(); } });
    fale.wrapS = fale.wrapT = T.RepeatWrapping; fale.repeat.set(12, 6);
    const tafla = new T.Mesh(new T.PlaneGeometry(APS, 2 * ZEW).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: fale, roughness: .1, metalness: .1, transparent: true, opacity: .9 })); tafla.position.set(APS / 2, zalanie, 0); scena.add(tafla);
    const burty = new T.Shape([[-2.3, 0], [-1.4, .65], [1.2, .65], [2.4, 0], [1.2, -.65], [-1.4, -.65]].map(([a, b]) => new T.Vector2(a, b))), otwor = new T.Path([[-1.9, 0], [-1.25, .48], [1.1, .48], [1.95, 0], [1.1, -.48], [-1.25, -.48]].map(([a, b]) => new T.Vector2(a, b))); burty.holes.push(otwor);
    const lodz = new T.Mesh(new T.ExtrudeGeometry(burty, { depth: .42, bevelEnabled: false }).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x5a4330, roughness: .8 })); lodz.position.set(10.5, zalanie - .16, -1.6); lodz.rotation.y = .25; scena.add(lodz);
    const dno = new T.Mesh(new T.ShapeGeometry(new T.Shape(otwor.getPoints())).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x3f2e20, roughness: .9 })); dno.position.set(10.5, zalanie + .06, -1.6); dno.rotation.y = .25; scena.add(dno);
  }
  const st = { x: 4.5, y: 0, yaw: -PI / 2, pit: zalanie > 0 ? 0 : .22, krok: 0 }; st.z = oczy(st.x);
  function ruch(dt, f, b, ruchGlowy) {
    let l = Math.hypot(f, b); if (l > 1) { f /= l; b /= l; l = 1; } const v = 3 * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw), dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v;
    if (l > .02) { if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; }
    st.z += (oczy(st.x) - st.z) * Math.min(1, dt * 8); st.krok += l * dt * 8; if (fale) fale.offset.x = (fale.offset.x + dt * .012) % 1;
    kam.position.set(st.x, st.z + (ruchGlowy ? Math.sin(st.krok) * .016 : 0), -st.y); const cp = Math.cos(st.pit); kam.lookAt(st.x - s * cp, st.z + Math.sin(st.pit), -(st.y + c * cp));
  }
  const RZUT = [[0, -BOK], [24.8, -BOK], [25, -11.4], [31.6, -11.4], [31.8, -ZEW], [48.4, -ZEW], [48.4, -HW], [APS, -2.2], [APS, 2.2], [48.4, HW], [48.4, ZEW], [31.8, ZEW], [31.8, BOK], [0, BOK]];
  function plan(cv) {
    const w = cv.width, c = cv.getContext('2d'), k = (w - 16) / APS, X = x => 8 + x * k, Y = y => w / 2 - y * k;
    c.clearRect(0, 0, w, w); c.strokeStyle = '#e8d9b8'; c.lineWidth = 1.5; c.beginPath(); RZUT.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.closePath(); c.stroke();
    c.fillStyle = '#e8d9b8'; for (const x of FIL.slice(1, -1)) for (const s of [-1, 1]) c.fillRect(X(x) - 2, Y(s * 4.8) - 2, 4, 4);
    c.save(); c.translate(X(st.x), Y(st.y)); c.rotate(-st.yaw); c.fillStyle = '#ff7a50'; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
    c.fillStyle = '#e8d9b8'; c.font = '700 13px sans-serif'; c.fillText('N ↑', w - 34, 18);
  }
  const zamknij = () => scena.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
  const opisWody = zalanie > 0 ? `Powódź 1979: woda w świątyni, w modelu ok. ${zalanie.toFixed(1).replace('.', ',')} m (poziom przybliżony, jak na zewnątrz). ` : '';
  const tekst = opisWody + (malowane ? 'Sklepienie pokrywa polichromia z połowy XVI wieku, odsłonięta i odnowiona w latach 1987–2009. Malowidła w modelu pochodzą ze zdjęć (katalog UKSW, fot. MW 2019); wymiary i wyposażenie są przybliżone.'
    : czesc ? 'W latach 90. polichromię dopiero odsłaniano: najpierw na sklepieniu prezbiterium. Zasięg prac w modelu jest przybliżony.'
    : 'Po pożarze z 1613 r. malowidła zatynkowano (1615–1617). Sklepienie z siecią żeber jest białe. Wyposażenie pokazane w przybliżeniu.');
  return { gotowe, scena, kam, st, ruch, plan, zamknij, wolne, koniec: () => null, tytul: 'Bazylika kolegiacka', tekst };
}
