// Alejki Wiktora Gomulickiego: popiersie pisarza (1974) i deptak nad kanałem. Wygląd ze zdjęć (fot. T. Gajewski,
// Ciechanowskie Zeszyty Literackie XXI); położenie popiersia odczytane z ujęcia z basztą w tle – do potwierdzenia.
import * as T from './vendor/three.min.js';

export const POPIERSIE = [-267.1, 34.8];

function tablica(wiersze, w, h, px) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const x = c.getContext('2d');
  x.fillStyle = '#9c5c49'; x.fillRect(0, 0, c.width, c.height); x.font = `700 ${px}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  wiersze.forEach((t, i) => { const y = c.height / 2 + (i - (wiersze.length - 1) / 2) * px * 1.15; x.fillStyle = '#4d2a20'; x.fillText(t, 129, y + 2); x.fillStyle = '#d9a58f'; x.fillText(t, 128, y); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .9 }));
}

export function alejki(H, R, aleja) {
  const gr = new T.Group(); gr.name = 'alejki';
  const mat = (color, roughness = .9, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const piaskowiec = mat(0x9c5c49), braz = mat(0x2f332f, .55, .6), plyty = mat(0xbdb9b0), zelazo = mat(0x1d2022, .6, .4), szklo = mat(0xe8ecdf, .3), drewno = mat(0x7a5433), lisc = mat(0x2f4a2c, 1), pien = mat(0x5a4332, 1), roza = mat(0x9c2f3a);
  const dodaj = (geo, m, x, y, z, do_ = gr) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; do_.add(o); return o; };
  const pudlo = (w, h, d, m, y, do_) => dodaj(new T.BoxGeometry(w, h, d), m, 0, y + h / 2, 0, do_);

  { // pomnik; przód patrzy na zachód, ku alei
    const [x, y] = POPIERSIE, p = new T.Group(); p.position.set(x, H(x, y), -y); p.rotation.y = -Math.PI / 2; gr.add(p);
    if (R >= 2019) pudlo(3.4, .18, 3.4, plyty, .02, p);
    pudlo(1.6, .2, 1.6, piaskowiec, .18, p); pudlo(1.1, .68, 1.1, piaskowiec, .38, p); pudlo(.82, 1.45, .66, piaskowiec, 1.06, p); pudlo(.98, .32, .8, piaskowiec, 2.51, p);
    const napis = tablica(['WIKTOR', 'GOMULICKI', '1848–1919', 'POETA', 'PROZAIK', 'PIEWCA', 'WARSZAWY', 'i', 'PUŁTUSKA'], .7, 1.25, 34); napis.position.set(0, 1.8, .335); p.add(napis);
    const rok = tablica(['W XXX ROCZNICĘ PRL', 'RZEMIEŚLNICY', 'POWIATU PUŁTUSKIEGO', '1974'], .92, .46, 19); rok.position.set(0, .72, .555); p.add(rok);
    for (const k of [-.28, 0, .28]) { const h = dodaj(new T.CylinderGeometry(.11, .07, .2, 5), mat(0x86503f), k, 2.67, .4, p); h.scale.z = .25; } // trzy tarcze herbowe
    // popiersie z brązu: ramiona, szyja, głowa, włosy, wąsy
    const tors = dodaj(new T.CylinderGeometry(.24, .4, .5, 10), braz, 0, 3.08, 0, p); tors.scale.z = .68;
    dodaj(new T.CylinderGeometry(.09, .11, .14, 8), braz, 0, 3.38, .02, p);
    const glowa = dodaj(new T.SphereGeometry(.2, 14, 12), braz, 0, 3.6, .02, p); glowa.scale.set(.95, 1.15, 1);
    const wlosy = dodaj(new T.SphereGeometry(.215, 14, 8, 0, Math.PI * 2, 0, 1.45), braz, 0, 3.63, -.02, p); wlosy.rotation.x = -.25;
    dodaj(new T.BoxGeometry(.04, .09, .07), braz, 0, 3.59, .22, p);
    for (const s of [-1, 1]) { const w = dodaj(new T.ConeGeometry(.035, .14, 6), braz, s * .07, 3.52, .2, p); w.rotation.z = s * 1.9; }
  }
  // świerki za pomnikiem
  for (const [dx, dy, s] of [[3.5, -4, 1], [5, 3.5, .85], [1.5, -7.5, .75]]) { const x = POPIERSIE[0] + dx, y = POPIERSIE[1] + dy, z = H(x, y);
    dodaj(new T.CylinderGeometry(.14, .2, 2.2 * s, 7), pien, x, z + 1.1 * s, -y);
    for (let i = 0; i < 6; i++) dodaj(new T.ConeGeometry((2.1 - i * .3) * s, 1.7 * s, 9), lisc, x, z + (2.2 + i * .9) * s, -y).rotation.y = i; }
  if (R < 2019) return gr;
  // po modernizacji z 2019 r.: latarnie i ławki po stronie zieleni, róże przy pomniku, żelazne ogrodzenie przed basztą
  let s = 0, n = 0;
  for (let i = 0; i + 3 < aleja.length; i += 2) {
    const a = [aleja[i] / 10, aleja[i + 1] / 10], b = [aleja[i + 2] / 10, aleja[i + 3] / 10], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let v = [u[1], -u[0]]; if (v[0] < 0) v = [-v[0], -v[1]]; // na wschód, od kanału
    for (; s < l; s += 9, n++) {
      const x = a[0] + u[0] * s + v[0] * 3.6, y = a[1] + u[1] * s + v[1] * 3.6; if (y < -30 || y > 110) continue;
      const z = H(x, y), e = new T.Group(); e.position.set(x, z, -y); e.rotation.y = Math.atan2(-v[0], v[1]); gr.add(e);
      if (n % 2 === 0) { dodaj(new T.CylinderGeometry(.06, .1, 3.3, 8), zelazo, 0, 1.65, 0, e); dodaj(new T.CylinderGeometry(.13, .16, .5, 8), zelazo, 0, .25, 0, e); dodaj(new T.CylinderGeometry(.24, .15, .42, 6), szklo, 0, 3.5, 0, e); dodaj(new T.ConeGeometry(.3, .22, 6), zelazo, 0, 3.82, 0, e); }
      else { pudlo(1.7, .07, .46, drewno, .42, e); const op = dodaj(new T.BoxGeometry(1.7, .4, .06), drewno, 0, .76, -.24, e); op.rotation.x = -.15; for (const k of [-.72, .72]) dodaj(new T.BoxGeometry(.07, .44, .44), zelazo, k, .22, 0, e); }
    }
    s -= l;
  }
  for (let i = 0; i < 40; i++) { const k = i / 40 * Math.PI * 2, x = POPIERSIE[0] + Math.cos(k) * (2.5 + (i % 2) * .2), y = POPIERSIE[1] + Math.sin(k) * (2.5 + (i % 2) * .2); if (Math.cos(k) < -.7) continue; const z = H(x, y);
    dodaj(new T.SphereGeometry(.2, 6, 5), lisc, x, z + .18, -y); dodaj(new T.SphereGeometry(.08, 6, 5), roza, x + .05, z + .38, -y); }
  for (let y = 33; y <= 50; y += .3) { const x = -253.5 + Math.abs(y - 41) * .12, z = H(x, y); dodaj(new T.CylinderGeometry(.022, .022, 1.35, 5), zelazo, x, z + .68, -y);
    if (Math.round((y - 33) / .3) % 6 === 0) for (const h of [.3, 1.2]) dodaj(new T.BoxGeometry(.05, .05, 1.8), zelazo, x, z + h, -y - .9); }
  return gr;
}
