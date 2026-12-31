// Alejki Wiktora Gomulickiego: popiersie pisarza (1974) i deptak nad kanałem. Wygląd ze zdjęć (fot. T. Gajewski,
// Ciechanowskie Zeszyty Literackie XXI); położenie popiersia odczytane z ujęcia z basztą w tle – do potwierdzenia.
import * as T from './vendor/three.min.js';
import { iglaki } from './iglaki.js';
import { deptak, lawka, PLAC } from './deptak.js';
import { nepomucen, NEPOMUCEN } from './nepomucen.js';
import { popiersie, blok, piaskowiecT, herby } from './pomnik.js';

export const POPIERSIE = [-259.5, 17.9]; // policzone ze zdjęcia M02 względem baszty, muru i narożnika płotu (dokładność ok. 2 m)

function tablica(wiersze, w, h, px) { // litery ryte w kamieniu, tło przezroczyste
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const x = c.getContext('2d');
  x.font = `700 ${px}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  wiersze.forEach((t, i) => { const y = c.height / 2 + (i - (wiersze.length - 1) / 2) * px * 1.15; x.fillStyle = '#4d2a20'; x.fillText(t, 129, y + 2); x.fillStyle = '#d9a58f'; x.fillText(t, 128, y); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .9, transparent: true }));
}

export function alejki(H, R, aleja) {
  const gr = new T.Group(); gr.name = 'alejki';
  const mat = (color, roughness = .9, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const plyty = mat(0xbdb9b0), zelazo = mat(0x1d2022, .6, .4), szklo = mat(0xe8ecdf, .3);
  const dodaj = (geo, m, x, y, z, do_ = gr) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; do_.add(o); return o; };
  const pudlo = (w, h, d, m, y, do_) => dodaj(new T.BoxGeometry(w, h, d), m, 0, y + h / 2, 0, do_);

  { // pomnik; przód patrzy na południe, na plac
    const [x, y] = POPIERSIE, p = new T.Group(); p.position.set(x, H(x, y), -y); gr.add(p);
    if (R >= 2019) pudlo(3.4, .18, 3.4, plyty, .02, p);
    const kamien = new T.MeshStandardMaterial({ map: piaskowiecT(), roughness: .92 }); kamien.bumpMap = kamien.map; kamien.bumpScale = 1.5;
    // stopień, cokół z datą, trzon z napisem, gzyms i fryz z herbami
    for (const [w, h, d, y] of [[1.62, .2, 1.62, .18], [1.3, .08, 1.3, .38], [1.1, .6, 1.1, .46], [.86, .08, .7, 1.06], [.8, 1.34, .64, 1.14], [.92, .06, .76, 2.48], [1, .3, .84, 2.54], [1.06, .08, .9, 2.84]]) dodaj(blok(w, h, d), kamien, 0, y, 0, p);
    const napis = tablica(['WIKTOR', 'GOMULICKI', '1848–1919', 'POETA', 'PROZAIK', 'PIEWCA', 'WARSZAWY', 'i', 'PUŁTUSKA'], .66, 1.2, 34); napis.position.set(0, 1.82, .324); p.add(napis);
    const rok = tablica(['W XXX ROCZNICĘ PRL', 'RZEMIEŚLNICY', 'POWIATU PUŁTUSKIEGO', '1974'], .92, .46, 19); rok.position.set(0, .76, .554); p.add(rok);
    const fryz = herby(), h = new T.Mesh(new T.PlaneGeometry(.92, .268), new T.MeshStandardMaterial({ map: fryz, bumpMap: fryz, bumpScale: 3, roughness: .9 })); h.position.set(0, 2.69, .424); p.add(h);
    const b = popiersie(); b.position.y = 2.92; p.add(b);
  }
  // modrzewie za pomnikiem i cis po prawej; w kwietniu 1979 modrzewie są jeszcze gołe
  const [px, py] = POPIERSIE, drzewo = (dx, dy, h, typ) => [px + dx, py + dy, H(px + dx, py + dy), h, typ];
  gr.add(iglaki([drzewo(4, 3.5, 11, 'modrzew'), drzewo(-3.5, 5, 9.5, 'modrzew'), drzewo(9, 1.5, 7.5, 'modrzew'), drzewo(3.6, 1.6, 2.6, 'cis')], R === 1979));
  if (R < 2019) return gr;
  gr.add(deptak(H, R), nepomucen(H));
  { // zieleń: wierzby nad kanałem, róże przy alei i przed Nepomucenem, cisy za figurą i przy popiersiu
    const R_ = [], r = (x, y, h, typ) => R_.push([x, y, H(x, y), h, typ]), [nx, ny] = NEPOMUCEN;
    for (const [x, y, h] of [[-269, 3, 8], [-279.5, 19, 9], [-285, 47, 10], [-289.5, 63, 8.5], [-295, 84, 9.5], [-251, -20, 7.5]]) r(x - 1.2, y, h, 'wierzba');
    for (let i = 0; i < 46; i++) { const a = (i % 23) / 22 * 2.4 - 1.2, d = 2 + (i > 22) * .8, k = Math.atan2(-.77, -.64) + a; r(nx + Math.cos(k) * d, ny + Math.sin(k) * d, .55 + (i % 3) * .12, 'roze'); }
    for (let y = 45; y < 66; y += .9) r(-278.6 - (y - 26) * .258, y, .6, 'roze');
    r(nx + 2.4, ny + 1, 2.6, 'cis'); r(nx - .4, ny + 2.7, 2.3, 'cis'); r(nx + 1.3, ny + 2.4, 3, 'cis'); r(POPIERSIE[0] - 3.4, POPIERSIE[1] + 1.8, 2.4, 'cis');
    for (let i = 0; i < 6; i++) r(-234.6 + i * 1.5, 35.2 + i * 1.12, 4.2 + (i % 3) * .5, 'tuja'); // tuje między murem kościelnym a murem alejek (M01, M03)
    gr.add(iglaki(R_));
  }
  // po modernizacji z 2019 r.: latarnie i ławki po stronie zieleni, róże przy pomniku, żelazne ogrodzenie przed basztą
  let s = 0, n = 0;
  for (let i = 0; i + 3 < aleja.length; i += 2) {
    const a = [aleja[i] / 10, aleja[i + 1] / 10], b = [aleja[i + 2] / 10, aleja[i + 3] / 10], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let v = [u[1], -u[0]]; if (v[0] < 0) v = [-v[0], -v[1]]; // na wschód, od kanału
    for (; s < l; s += 9, n++) {
      const x = a[0] + u[0] * s + v[0] * 3.6, y = a[1] + u[1] * s + v[1] * 3.6; if (y < -30 || y > 110 || Math.hypot(x - PLAC[0], y - PLAC[1]) < PLAC[2] + .3) continue;
      const z = H(x, y), e = new T.Group(); e.position.set(x, z, -y); e.rotation.y = Math.atan2(-v[0], v[1]); gr.add(e);
      if (n % 2 === 0) { dodaj(new T.CylinderGeometry(.06, .1, 3.3, 8), zelazo, 0, 1.65, 0, e); dodaj(new T.CylinderGeometry(.13, .16, .5, 8), zelazo, 0, .25, 0, e); dodaj(new T.CylinderGeometry(.24, .15, .42, 6), szklo, 0, 3.5, 0, e); dodaj(new T.ConeGeometry(.3, .22, 6), zelazo, 0, 3.82, 0, e); }
      else if (y > 21 && Math.hypot(x - NEPOMUCEN[0], y - NEPOMUCEN[1]) > 8) gr.add(lawka(H, x, y, [-v[0], -v[1]])); // przy placu stoją jego własne ławki
    }
    s -= l;
  }
  { // żelazny płot na niskiej podmurówce: od baszty na zachód i dalej wzdłuż alei, po granicy działki kościelnej 142/2
    const L = [[-247, 30.6], [-270.9, 24.5], [-272.8, 29.8], [-283.8, 78]], prety = [], pudla = [];
    for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.atan2(b[1] - a[1], b[0] - a[0]), P = s => [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l];
      for (let s = 0; s < l; s += .16) prety.push(P(s)); const n = Math.max(1, Math.round(l / 2)); for (let j = 0; j < n; j++) pudla.push([P((j + .5) * l / n), l / n, k, P(j * l / n)]); }
    const M = new T.Object3D(), inst = (geo, m, ile) => { const o = new T.InstancedMesh(geo, m, ile); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
    const pr = inst(new T.CylinderGeometry(.011, .011, 1.35, 4), zelazo, prety.length); prety.forEach(([x, y], i) => { M.position.set(x, H(x, y) + .9, -y); M.updateMatrix(); pr.setMatrixAt(i, M.matrix); });
    const li = inst(new T.BoxGeometry(1, .04, .03), zelazo, pudla.length * 2), sl = inst(new T.BoxGeometry(.07, 1.6, .07), zelazo, pudla.length), po = inst(new T.BoxGeometry(1, .5, .22), plyty, pudla.length);
    pudla.forEach(([[x, y], l, k, [sx, sy]], i) => { const z = H(x, y); M.rotation.y = k; M.scale.set(l, 1, 1); [.42, 1.45].forEach((h, j) => { M.position.set(x, z + h, -y); M.updateMatrix(); li.setMatrixAt(i * 2 + j, M.matrix); }); M.position.set(x, z, -y); M.updateMatrix(); po.setMatrixAt(i, M.matrix); M.scale.set(1, 1, 1); M.position.set(sx, H(sx, sy) + .95, -sy); M.updateMatrix(); sl.setMatrixAt(i, M.matrix); });
  }
  return gr;
}
