// Deszcz meteorytów, 30 stycznia 1868. Przelot bolidu to inscenizacja: źródła mówią o kierunku z południowego zachodu,
// ognistej kuli ze smugą i iskrami oraz huku po czasie; dokładny tor, barwa, czasy i dźwięk są umowne.
import * as T from './vendor/three.min.js';

export function niebieNocne() { // ciemne niebo z gwiazdami, rysowane zamiast panoramy
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#04060f'); g.addColorStop(.7, '#0d1530'); g.addColorStop(1, '#24304a'); x.fillStyle = g; x.fillRect(0, 0, 2048, 512); x.fillStyle = '#10141c'; x.fillRect(0, 512, 2048, 512);
  let s = 7; const los = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) { const y = los() ** 1.4 * 480, a = .25 + los() * .75; x.fillStyle = `rgba(235,238,255,${a})`; const r = los() < .04 ? 2 : 1; x.fillRect(los() * 2048, y, r, r); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
}

const poswiata = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,238,200,.8)'); g.addColorStop(.4, 'rgba(255,160,70,.22)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
// kierunek na niebie: azymut od północy przez wschód i wysokość nad horyzontem
const kier = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
const A = kier(228, 24), B = kier(140, 66), C = kier(50, 22), R = 1400;
const tor = (k, v = new T.Vector3()) => v.copy(A).multiplyScalar((1 - k) ** 2).addScaledVector(B, 2 * k * (1 - k)).addScaledVector(C, k * k).normalize();
const gladko = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

// scenariusz w sekundach: cisza, przelot, rozbłysk, huk, wzlot nad miasto
export const CZAS = { wlot: 3.4, rozblysk: 11, huk: 14.2, wzlot: 16.5, koniec: 22 };
export const NAPISY = [[.4, 'Pułtusk, 30 stycznia 1868. Około siódmej wieczorem.'], [4.4, 'Od południowego zachodu nadlatuje ognista kula.'], [8.2, 'Jaśniejsza od Księżyca. Za nią smuga i iskry.'], [11.4, 'Rozpada się nad okolicą.'], [13, ''], [14.2, 'Po chwili przetacza się huk, jak grzmoty i wystrzały.'], [17.6, 'Kamienie spadają na północny wschód od miasta.']];

/** kierunek patrzenia i wysokość kamery nad ziemią w chwili t */
export function kadrFilmu(t) {
  const lot = k => tor(Math.min(1, Math.max(0, (k - CZAS.wlot) / (CZAS.rozblysk - CZAS.wlot))));
  const d = kier(228, 17).lerp(lot(t - .12), gladko(CZAS.wlot, CZAS.wlot + 1.2, t)).normalize();
  let az = Math.atan2(d.x, -d.z), el = Math.min(Math.asin(d.y), .76); // nie zadzieramy głowy tak, żeby zgubić dachy
  const w = gladko(CZAS.wzlot, CZAS.koniec - .5, t);
  el = el * (1 - w) - .2 * w; az += (48 * Math.PI / 180 - az) * w;
  const drg = t > CZAS.huk ? Math.exp(-(t - CZAS.huk) * 2.2) * .012 : 0;
  return { az, el: el + Math.sin(t * 57) * drg, wys: 1.72 + w * 75, fov: 66 - gladko(CZAS.rozblysk, CZAS.huk, t) * 8 * (1 - w) };
}

export function bolid(scena, tekstura) {
  const mapa = poswiata(), gr = new T.Group(); gr.visible = false; scena.add(gr);
  const duszek = (map, kol) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: kol, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true })); gr.add(s); return s; };
  // kula z warkoczem: klatki wyrenderowane w Blenderze (narzedzia/bolid_blender.py)
  tekstura.repeat.set(.5, .25); const kula = duszek(tekstura, 0xffffff); kula.center.set(.84, .5); kula.renderOrder = 3;
  const halo = duszek(mapa, 0xffe2b0), smuga = Array.from({ length: 80 }, () => duszek(mapa, 0xc8743a));
  const kierC = C.clone().sub(B).normalize();
  const okruchy = Array.from({ length: 140 }, (_, i) => { const s = duszek(mapa, i % 3 ? 0xffa850 : 0xfff0d0); s.userData.v = new T.Vector3(Math.sin(i * 12.9), Math.sin(i * 7.3) * .7 - .15, Math.cos(i * 4.1)).multiplyScalar(20 + (i * 37 % 61)).addScaledVector(kierC, 30 + (i % 9) * 14); return s; });
  const p = new T.Vector3(), q = new T.Vector3(), r = new T.Vector3();
  return {
    stop() { gr.visible = false; },
    /** ustawia scenę w chwili t; zwraca kierunek na kulę i siłę błysku */
    ustaw(t, kam) {
      gr.visible = true; gr.position.copy(kam.position);
      const lot = CZAS.rozblysk - CZAS.wlot, k = Math.min(1, Math.max(0, (t - CZAS.wlot) / lot)), po = Math.max(0, t - CZAS.rozblysk), jest = t > CZAS.wlot, jasn = gladko(CZAS.wlot, CZAS.wlot + 1, t), gasnie = Math.max(0, 1 - po * 4);
      tor(k, p); kula.position.copy(p).multiplyScalar(R); halo.position.copy(kula.position);
      // obrót warkocza zgodnie z ruchem widzianym na ekranie
      kam.updateMatrixWorld(); q.copy(kula.position).add(gr.position).project(kam); tor(Math.min(1, k + .02), r).multiplyScalar(R); if (k > .98) r.copy(kula.position).addScaledVector(kierC, 20); r.add(gr.position).project(kam);
      kula.material.rotation = Math.atan2(r.y - q.y, (r.x - q.x) * kam.aspect);
      const kl = Math.floor(t * 14) % 8; tekstura.offset.set((kl % 2) * .5, .75 - Math.floor(kl / 2) * .25);
      const wlk = 260 + k * 520; kula.scale.set(wlk, wlk / 2, 1); kula.material.opacity = jasn * gasnie; kula.visible = jest && gasnie > 0;
      halo.scale.setScalar((160 + k * 300) * (1 + Math.sin(t * 29) * .08) + (po ? Math.max(0, 1 - po) * 2200 : 0)); halo.material.opacity = jest ? jasn * Math.max(0, 1 - po * 1.2) * .8 : 0;
      smuga.forEach((s, i) => { const u = k - .035 - i * .0085; s.visible = jest && u > 0; if (!s.visible) return; tor(u, s.position).multiplyScalar(R); s.position.y += Math.sin(i * 9.7 + t) * 4; s.scale.setScalar(16 + i * .5 + po * 6); s.material.opacity = (1 - i / 80) * .28 * Math.max(0, 1 - po / 6); });
      okruchy.forEach((s, i) => { const zyje = po > 0 && po < 4; s.visible = zyje; if (!zyje) return; tor(1, s.position).multiplyScalar(R).addScaledVector(s.userData.v, (1 - Math.exp(-po * 1.5)) * 2.2); s.position.y -= po * po * 7; s.scale.setScalar((8 + (i % 7) * 4) * (1 - po / 5)); s.material.opacity = Math.max(0, 1 - po / (1.6 + (i % 5) * .55)) * (.65 + .35 * Math.sin(t * 23 + i)); });
      const blysk = !jest ? 0 : po ? Math.max(0, 1 - po * .9) * 1.3 + (po > .5 && po < .7 ? .5 : 0) : jasn * (.2 + k * .5) * (.9 + .1 * Math.sin(t * 29));
      return { kierunek: p, blysk };
    },
  };
}

/** dźwięk inscenizacji, liczony w przeglądarce: wiatr, narastający szum z trzaskami, po chwili huk */
export function dzwiek() {
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  const c = new A(), t0 = c.currentTime, glos = c.createGain(); glos.connect(c.destination); c.resume?.();
  const bufor = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); { const d = bufor.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const szum = (od, ile, typ, f0, f1, obwiednia) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = bufor; s.loop = true; fl.type = typ; fl.frequency.setValueAtTime(f0, t0 + od); fl.frequency.exponentialRampToValueAtTime(f1, t0 + od + ile);
    g.gain.setValueAtTime(.0001, t0); g.gain.setValueAtTime(.0001, t0 + od); for (const [dt, v] of obwiednia) g.gain.exponentialRampToValueAtTime(Math.max(.0001, v), t0 + od + dt); s.connect(fl).connect(g).connect(glos); s.start(t0 + od); s.stop(t0 + od + ile); };
  szum(0, CZAS.koniec, 'lowpass', 260, 220, [[2, .12], [CZAS.koniec - 3, .1], [CZAS.koniec, .001]]);
  const L = CZAS.rozblysk - CZAS.wlot;
  szum(CZAS.wlot, L + 1, 'bandpass', 300, 1500, [[1.5, .03], [L * .7, .22], [L, .35], [L + 1, .001]]);
  for (let i = 0; i < 70; i++) { const od = CZAS.wlot + 2 + Math.random() * (L + 1); szum(od, .06, 'highpass', 2500, 2500, [[.005, .03 + Math.random() * .09], [.06, .001]]); }
  for (const [od, v, ile] of [[0, 1, 3.2], [.45, .7, 2.4], [1.3, .85, 3]]) szum(CZAS.huk + od, ile, 'lowpass', 420, 60, [[.02, v], [.4, v * .45], [ile, .001]]);
  for (let i = 0; i < 26; i++) { const od = CZAS.huk + .7 + i * .09 + Math.random() * .05; szum(od, .12, 'lowpass', 1400, 300, [[.004, .35 * (1 - i / 30)], [.12, .001]]); }
  return { wycisz(v) { glos.gain.value = v ? 0 : 1; }, stop() { c.close(); } };
}

// schemat obszaru spadku; współrzędne wsi i osie elipsy (ok. 8,7 × 17,5 km, według mapy Samsonowicza) z opracowań w sieci
const WSIE = [['Pułtusk', 52.703, 21.083, ''], ['Wielgolas', 52.689, 21.231, 'drobiny jak groch'], ['Obryte', 52.717, 21.250, 'okazy ok. 100 g'], ['Gostkowo', 52.772, 21.261, ''], ['Stary Sielc', 52.794, 21.280, 'okazy 1,2–1,6 kg'], ['Rzewnie', 52.835, 21.337, 'największe okazy']];
export function mapaSpadku() {
  const xy = (la, lo) => [(lo - 21.05) * 67.4 * 20 + 20, (52.86 - la) * 111.2 * 20 + 20];
  const [ax, ay] = xy(52.689, 21.231), [bx, by] = xy(52.835, 21.337), kat = Math.atan2(by - ay, bx - ax) * 180 / Math.PI, [sx, sy] = [(ax + bx) / 2, (ay + by) / 2];
  return `<svg viewBox="0 0 520 440" role="img" aria-label="Schemat obszaru spadku meteorytu na północny wschód od Pułtuska">
    <ellipse cx="${sx}" cy="${sy}" rx="${17.5 * 10}" ry="${8.7 * 10}" transform="rotate(${kat} ${sx} ${sy})" fill="#e0653f33" stroke="#e0653f" stroke-width="2"/>
    ${WSIE.map(([n, la, lo, o]) => { const [x, y] = xy(la, lo), l = n === 'Pułtusk' || n === 'Wielgolas'; return `<circle cx="${x}" cy="${y}" r="${n === 'Pułtusk' ? 7 : 4}" fill="#f1f4f2"/><text x="${x + (l ? -9 : 10)}" y="${y + (n === 'Obryte' ? 0 : 4)}" text-anchor="${l ? 'end' : 'start'}">${n}<tspan x="${x + (l ? -9 : 10)}" dy="17">${o}</tspan></text>`; }).join('')}
    <path d="M40 410h100M40 404v12M140 404v12" stroke="#f1f4f2" stroke-width="2"/><text x="90" y="398" text-anchor="middle">5 km</text>
    <path d="M40 80V30M40 30l-6 12M40 30l6 12" stroke="#f1f4f2" stroke-width="2" fill="none"/><text x="40" y="98" text-anchor="middle">N</text></svg>`;
}
