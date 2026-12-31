// Wieża ratuszowa od środka: siedem poziomów, wąskie drewniane schody i lunety na górze. Scena to samo miasto, jak na dzwonnicy.
// Skąd: 4 kwadratowe i 4 ośmioboczne kondygnacje, stropy z XVIII w. (romanmirowski.org), ekspozycja na siedmiu kondygnacjach, makiety grodu
// i chaty, wąskie drewniane schody (Muzeum Regionalne, museumsatlas.com), lunety na siódmej (fotopolska.eu) – według streszczeń z wyszukiwarki.
// Umowne: rozstawienie eksponatów, bieg schodów, wysokości pięter i okna (większe niż na elewacji, żeby było widać miasto).
import * as T from './vendor/three.min.js';
import { h01 } from './bryly.js';

const tekstura = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
const cegla = () => tekstura(512, 256, c => { c.fillStyle = '#9a8d7d'; c.fillRect(0, 0, 512, 256); for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { c.fillStyle = ['#8e4a33', '#9d5a3c', '#84452f', '#a96848', '#7b4130'][(h01(r * 9 + k % 4, 3) * 5) | 0]; c.fillRect(k * 128 - (r % 2) * 64 + 3, r * 32 + 3, 122, 26); } for (let i = 0; i < 1200; i++) { c.fillStyle = h01(i, 1) < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,230,200,.1)'; c.fillRect(h01(i, 4) * 512, h01(i, 5) * 256, 3, 2); } });
const deski = () => tekstura(256, 256, c => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#7a5836', '#87633f', '#6c4d30'][i % 3]; c.fillRect(i * 32, 0, 30, 256); c.fillStyle = '#2f2115'; c.fillRect(i * 32 + 30, 0, 2, 256); } for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(h01(i, 7) * 256, h01(i, 8) * 256, 1, 8 + h01(i, 9) * 30); } });

export const POZIOMY = [.6, 4, 7.4, 10.8, 14.2, 17.4, 20.6], STROP = 23.8;
const G = POZIOMY.length - 1, OKO = 1.62, HX = 2.65, HY = 1.98, AP = 2.55, BIEG = 1.5; // pół pokoju, promień wpisany ośmioboku, pół długości schodów
const kier = i => i % 2 ? -1 : 1; // schody z poziomu i: strona (y) i zwrot (x) na zmianę

export function wieza(scena, { x, y, z, kat }, rok, foto) {
  const muzeum = rok >= 1964, g = new T.Group(); g.position.set(x, z, -y); g.rotation.y = kat; scena.add(g);
  const sprzatnij = [], S = o => (sprzatnij.push(o), o), M = o => { if (o.map) S(o.map); return S(new T.MeshStandardMaterial({ roughness: .9, ...o })); };
  const mur = M({ map: cegla(), color: 0xe4d9d0 }), drewno = M({ map: deski() }), belki = M({ color: 0x5a3f28 }), ciemne = M({ color: 0x1c1f22, metalness: .5, roughness: .5 }), glina = M({ color: 0x8c5a3c }), glina2 = M({ color: 0x4d4138 }), trawa = M({ color: 0x64713f }), woda = M({ color: 0x3f6472, roughness: .25 }), strzecha = M({ color: 0x9a8049 }), bialy = M({ color: 0xe9e3d6 }), szklo = S(new T.MeshStandardMaterial({ color: 0xcfe4e8, transparent: true, opacity: .13, roughness: .05, depthWrite: false }));
  mur.map.repeat.set(1 / 1.2, 1 / .56);
  const kw = S(new T.BoxGeometry(1, 1, 1));
  const daj = (gm, m, p, o = g) => { const s = new T.Mesh(gm, m); s.position.set(...p); s.castShadow = s.receiveShadow = m !== szklo; o.add(s); return s; };
  const kl = (w, h, d, m, p, o) => { const s = daj(kw, m, p, o); s.scale.set(w, h, d); return s; }; // p: x, wysokość, z (z = -y pokoju)
  const belka = (a, b, w, m, o) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va), s = kl(w, d.length(), w, m, va.clone().add(vb).multiplyScalar(.5).toArray(), o); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return s; };

  // ściana z łukowym oknem; f – azymut lokalny, odl – odległość lica, sz – szerokość, gr – grubość, d/gora – poziomy
  const sciana = (f, odl, sz, gr, d, gora, okno) => {
    const s = new T.Shape(); s.moveTo(-sz / 2, d); s.lineTo(sz / 2, d); s.lineTo(sz / 2, gora); s.lineTo(-sz / 2, gora);
    if (okno) { const [h, wys, w] = okno, r = w / 2, p = new T.Path(); p.moveTo(-r, h); p.lineTo(r, h); p.lineTo(r, h + wys - r); p.absarc(0, h + wys - r, r, 0, Math.PI, false); p.lineTo(-r, h); s.holes.push(p); }
    const o = new T.Group(); o.rotation.y = f; g.add(o); daj(S(new T.ExtrudeGeometry(s, { depth: gr, bevelEnabled: false, curveSegments: 10 })), mur, [odl, 0, 0], o).rotation.y = Math.PI / 2;
    if (okno) { const [h, wys, w] = okno; kl(gr, .05, w, bialy, [odl + gr / 2, h + .025, 0], o); if (h > POZIOMY[G]) return; for (const k of [-w / 4, 0, w / 4]) kl(.025, wys, .025, ciemne, [odl + gr - .2, h + wys / 2, k], o); }
  };
  for (let i = 0; i <= G; i++) {
    const d = POZIOMY[i], gora = POZIOMY[i + 1] ?? STROP, dol = i ? d : 0;
    if (i < 4) for (const k of [0, 1, 2, 3]) { const os = k % 2; sciana(k * Math.PI / 2, os ? HY : HX, os ? 7.9 : 6.6, 1.32 - os * .02, dol, gora, i && !os && !(i < 3 && (rok === 1914 || rok === 1939)) ? [d + 1.05, 1.2, .8] : null); }
    else for (let k = 0; k < 8; k++) sciana(k * Math.PI / 4, AP, 2.85, .88, d, gora, i === G ? [d + .95, 1.35, 1.15] : muzeum && i === 5 && k > 2 && k < 6 ? null : k % 2 || !(k % 4) ? [d + 1.05, 1.15, .62] : null);
  }
  // w 1914 i 1939 r. poziomy 2 i 3 zasłania dach sąsiedniego budynku, więc nie mają okien
  // stropy z otworem na schody i belkami
  for (let i = 0; i <= G + 1; i++) {
    const h = POZIOMY[i] ?? STROP, s = new T.Shape(); if (i < 5) { s.moveTo(-2.9, -2.2); s.lineTo(2.9, -2.2); s.lineTo(2.9, 2.2); s.lineTo(-2.9, 2.2); } else for (let k = 0; k < 8; k++) { const a = (k + .5) * Math.PI / 4; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 3, Math.sin(a) * 3); }
    if (i && i <= G) { const q = kier(i - 1), p = new T.Path(), a = q > 0 ? 1.06 : -1.94; p.moveTo(-BIEG, a); p.lineTo(BIEG, a); p.lineTo(BIEG, a + .88); p.lineTo(-BIEG, a + .88); s.holes.push(p); }
    const gm = S(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false })), uv = gm.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 1.6, uv.getY(k) / 1.6);
    daj(gm, i ? drewno : M({ color: 0x8d8272 }), [0, h - .1, 0]).rotation.x = -Math.PI / 2;
    if (i) for (const t of [-.8, 0, .8]) kl(5.1, .2, .2, belki, [0, h - .2, t]);
  }
  // schody drabiniaste z poręczą, na każdym piętrze przy innej ścianie
  for (let i = 0; i < G; i++) { const q = kier(i), a = POZIOMY[i], b = POZIOMY[i + 1], n = 13, zz = -q * 1.5;
    for (let k = 0; k < n; k++) { const t = (k + .5) / n; kl(.25, .045, .8, drewno, [q * (-BIEG + t * 2 * BIEG), a + (k + 1) / n * (b - a) - .02, zz]); }
    for (const w of [-.42, .42]) belka([-q * BIEG, a, zz + w], [q * BIEG, b, zz + w], .07, belki); const br = zz + q * .42;
    belka([-q * BIEG, a + .9, br], [q * BIEG, b + .9, br], .05, belki); for (const t of [0, .33, .66, 1]) belka([q * (-BIEG + t * 2 * BIEG), a + t * (b - a), br], [q * (-BIEG + t * 2 * BIEG), a + t * (b - a) + .9, br], .04, belki);
    // barierka wokół otworu piętro wyżej: wzdłuż i od końca, z którego się nie schodzi
    belka([-q * BIEG, b + .9, br], [q * BIEG, b + .9, br], .05, belki); belka([-q * BIEG, b + .9, br], [-q * BIEG, b + .9, zz - q * .42], .05, belki); belka([-q * BIEG, b, br], [-q * BIEG, b + .9, br], .05, belki); }

  // drzwi od strony Rynku (na elewacji też są po tej stronie)
  kl(1.3, 2.2, .1, belki, [0, POZIOMY[0] + 1.1, HY - .02]); for (const h of [.5, 1.7]) kl(1.2, .07, .03, ciemne, [0, POZIOMY[0] + h, HY - .09]);

  const garnek = (o, p, s, m) => { const q = daj(S(new T.LatheGeometry([[0, 0], [.09, 0], [.15, .1], [.165, .18], [.12, .27], [.1, .29], [.135, .33], [.12, .33], [.085, .29]].map(v => new T.Vector2(...v)), 20)), m, p, o); q.scale.setScalar(s); };
  const stol = i => { const o = new T.Group(); o.position.set(kier(i) * (i < 4 ? 2.12 : 1.95), POZIOMY[i], 0); g.add(o); return o; }; // eksponaty stoją przy końcu pokoju, z dala od schodów
  const gablota = o => { kl(.75, .8, 1.5, belki, [0, .4, 0], o); kl(.75, .55, 1.5, szklo, [0, 1.08, 0], o); };
  const chatka = (o, p, s) => { const c = new T.Group(); c.position.set(...p); c.scale.setScalar(s); o.add(c); for (let k = 0; k < 6; k++) kl(1, .07, .72, belki, [0, .04 + k * .075, 0], c); for (const q of [-1, 1]) { const d = kl(1.15, .05, .62, strzecha, [0, .66, q * .23], c); d.rotation.x = q * .82; } kl(.02, .3, .18, ciemne, [.505, .17, 0], c); };
  const OPISY = [];
  if (muzeum) {
    let o = stol(0); kl(.6, .95, 1.2, belki, [0, .475, 0], o); kl(.25, .02, .3, bialy, [0, .96, 0], o); OPISY[0] = 'parter';
    o = stol(1); gablota(o); chatka(o, [0, .82, 0], .55); OPISY[1] = 'makieta chaty';
    o = stol(2); gablota(o); kl(.72, .04, 1.46, woda, [0, .82, 0], o); const wz = daj(S(new T.CylinderGeometry(.27, .32, .1, 28)), trawa, [0, .88, 0], o); wz.scale.z = 1.9; // gród na wyspie: wał i rzędy chat
    for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2; kl(.035, .07, .05, belki, [Math.cos(a) * .25, .95, Math.sin(a) * .48], o); } for (const cx of [-.1, .08]) for (let k = -2; k <= 2; k++) chatka(o, [cx, .93, k * .15], .1); OPISY[2] = 'makieta grodu na wzgórzu';
    o = stol(3); gablota(o); [[0, -.5, 1.05, glina], [.1, -.15, .7, glina2], [-.12, .1, .85, glina], [.05, .45, 1.15, glina2]].forEach(([a, b, s, m]) => garnek(o, [a, .81, b], s, m)); OPISY[3] = 'naczynia z wykopalisk';
    o = stol(4); gablota(o); for (let k = 0; k < 5; k++) { const q = kl(.4 - k * .04, .05, .1, k % 2 ? belki : glina2, [0, .84, -.5 + k * .25], o); q.rotation.y = h01(k, 2) - .5; } OPISY[4] = 'drewno i drobne znaleziska';
    OPISY[5] = 'miasto na starych zdjęciach';
    const tl = new T.TextureLoader(), wis = (f, plik) => { const s = new T.Group(); s.rotation.y = f; g.add(s); const t = tl.load(foto(plik), t => { const w = t.image.width / t.image.height, W = Math.min(1.3, .85 * w); obraz.scale.set(W, W / w, 1); ram.scale.set(.03, W / w + .1, W + .1); }); t.colorSpace = T.SRGBColorSpace; const ram = kl(.03, .95, 1.4, belki, [AP - .02, POZIOMY[5] + 1.6, 0], s), obraz = daj(S(new T.PlaneGeometry(1, 1)), M({ map: t, roughness: .6 }), [AP - .045, POZIOMY[5] + 1.6, 0], s); obraz.rotation.y = -Math.PI / 2; };
    for (const [f, p] of [[Math.PI, 'stare/f883248.jpg'], [Math.PI * .75, 'stare/f2882606.jpg'], [Math.PI * 1.25, 'stare/a20.jpg']]) wis(f, p);
    for (let k = 0; k < 4; k++) { const l = new T.Group(); l.rotation.y = k * Math.PI / 2 + Math.PI / 4; g.add(l); const h = POZIOMY[G]; for (const a of [0, 2.1, 4.2]) belka([2.05 + Math.cos(a) * .24, h, Math.sin(a) * .24], [2.05, h + 1.15, 0], .03, ciemne, l); belka([1.72, h + 1.3, 0], [2.42, h + 1.22, 0], .09, ciemne, l); belka([2.05, h + 1.1, 0], [2.05, h + 1.28, 0], .05, ciemne, l); }
    OPISY[G] = 'lunety';
  } else { // co stało na piętrach przed 1964 r., nie wiadomo: tylko skrzynie i beczki
    for (let i = 0; i < G; i++) { const o = stol(i); if (i % 2) { kl(.7, .55, 1.2, belki, [0, .28, 0], o); kl(.76, .08, 1.26, drewno, [0, .58, 0], o); } else for (const q of [-.4, .4]) { const b = daj(S(new T.LatheGeometry([[0, 0], [.24, 0], [.31, .4], [.24, .8], [0, .8]].map(v => new T.Vector2(...v)), 18)), drewno, [0, 0, q], o); b.rotation.y = q; } }
    OPISY[0] = 'parter'; OPISY[G] = 'widok na miasto';
  }
  const lampa = new T.PointLight(0xffdcb0, 11, 11, 1.5); g.add(lampa);

  const kam = new T.PerspectiveCamera(72, 1, .08, 9000), c = Math.cos(kat), s = Math.sin(kat);
  // st.p – poziom; st.sch – numer biegu, na którym stoimy (albo null). x, y w układzie pokoju, yaw w układzie świata.
  const st = { x: -1.9, y: 0, p: 0, sch: null, h: POZIOMY[0], yaw: kat - Math.PI / 2 - .5, pit: .05, cel: null };
  const pokoj = (px, py) => { const p = st.p, m = p < 4 ? [2.3, 1.62] : [2.2, 2.2]; if (Math.abs(px) > m[0] || Math.abs(py) > m[1] || (p >= 4 && Math.abs(px) + Math.abs(py) > 3.05)) return false;
    if (p < G && (muzeum ? p !== 5 : true) && px * kier(p) > 1.45 && Math.abs(py) < 1) return false; // eksponat
    if (muzeum && p === G && Math.abs(Math.abs(px) - 1.45) < .3 && Math.abs(Math.abs(py) - 1.45) < .3) return false;
    return !(Math.abs(px) < BIEG && ((p < G && py * kier(p) > .85) || (p && py * kier(p - 1) > .85))); };
  const krok = (px, py) => {
    if (st.sch !== null) { const q = kier(st.sch); st.x = px; st.y += (q * 1.5 - st.y) * .3; const t = (px * q + BIEG) / (2 * BIEG); if (t <= 0) { st.p = st.sch; st.sch = null; st.x = -q * (BIEG + .02); } else if (t >= 1) { st.p = st.sch + 1; st.sch = null; st.x = q * (BIEG + .02); } return true; }
    if (pokoj(px, py)) { st.x = px; st.y = py; return true; }
    for (const i of [st.p, st.p - 1]) { if (i < 0 || i >= G) continue; const q = kier(i), kon = i === st.p ? -q : q; // wejście na bieg tylko od jego końca
      if (py * q > .85 && Math.abs(px) < BIEG && st.x * kon >= BIEG - .01) { st.sch = i; st.x = px; return true; } }
    return false; };
  const ustaw = dt => { const i = st.sch, cel = i === null ? POZIOMY[st.p] : POZIOMY[i] + (st.x * kier(i) + BIEG) / (2 * BIEG) * (POZIOMY[i + 1] - POZIOMY[i]); st.h += (cel - st.h) * Math.min(1, dt * 14); lampa.position.set(0, st.h + 2.5, 0);
    kam.position.set(x + st.x * c - st.y * s, z + st.h + OKO, -y - st.x * s - st.y * c); kam.rotation.set(st.pit, st.yaw, 0, 'YXZ'); };
  ustaw(1);
  return {
    scena, kam, st, naz: new T.Vector3(x, z, -y), koniec: () => null, zblizenie: 11, wolne: () => true,
    tytul: 'Wieża ratuszowa', get gdzie() { const p = st.sch !== null ? st.sch : st.p; return st.sch !== null ? 'Wieża ratuszowa: schody' : `Wieża ratuszowa: poziom ${p + 1} z ${G + 1}${OPISY[p] ? ', ' + OPISY[p] : ''}`; }, get luneta() { return st.p === G && st.sch === null; },
    tekst: muzeum ? 'Muzeum Regionalne działa w wieży od 1964 roku. Wejdź schodami na siódmy poziom i popatrz na miasto przez lunety. Rozstawienie eksponatów i wielkość okien są umowne.' : 'Wejdź schodami na siódmy poziom i popatrz na miasto. Nie wiemy, co stało wtedy na piętrach, dlatego wnętrze jest umowne.',
    ruch(dt, f, b) { const l = Math.max(1, Math.hypot(f, b)), v = 1.9 * dt / l, yaw = st.yaw - kat, sn = Math.sin(yaw), cs = Math.cos(yaw), dx = (-sn * f + cs * b) * v, dy = (cs * f + sn * b) * v;
      if (dx || dy) krok(st.x + dx, st.y + dy) || krok(st.x + dx, st.y) || krok(st.x, st.y + dy); ustaw(dt); },
    plan(cv) { const q = cv.getContext('2d'), W = cv.width, k = W / 2 / 4.2, p = st.sch ?? st.p; q.clearRect(0, 0, W, W); q.save(); q.translate(W / 2, W / 2);
      const P = (px, py) => [(px * c - py * s) * k, -(px * s + py * c) * k], wiel = t => { q.beginPath(); t.forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](...P(...v))); q.closePath(); };
      q.strokeStyle = '#cdbfa8'; q.lineWidth = 3; wiel(p < 4 ? [[-HX, -HY], [HX, -HY], [HX, HY], [-HX, HY]] : [...Array(8)].map((_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.cos(a) * 2.76, Math.sin(a) * 2.76]; })); q.stroke();
      q.font = '11px sans-serif'; q.textAlign = 'center'; for (const [i, n, kol] of [[p, '▲', '#b08a52'], [p - 1, '▼', '#6f6252']]) if (i >= 0 && i < G) { const u = kier(i); q.fillStyle = kol; wiel([[-BIEG, u * 1.06], [BIEG, u * 1.06], [BIEG, u * 1.94], [-BIEG, u * 1.94]]); q.fill(); const [a, b] = P(kier(i) * (i === p ? -1.1 : 1.1), u * 1.5); q.fillStyle = '#fff'; q.fillText(n, a, b + 4); }
      const [px, py] = P(st.x, st.y), a = st.yaw + Math.PI / 2; q.fillStyle = '#ffd35c'; q.beginPath(); q.moveTo(px + Math.cos(a) * 10, py - Math.sin(a) * 10); q.lineTo(px + Math.cos(a + 2.5) * 6, py - Math.sin(a + 2.5) * 6); q.lineTo(px + Math.cos(a - 2.5) * 6, py - Math.sin(a - 2.5) * 6); q.fill(); q.restore(); },
    zamknij() { scena.remove(g); sprzatnij.forEach(o => o.dispose()); },
  };
}
