// Wspólne materiały w standardzie z dom.js (barwa, wypukłości, chropowatość liczone w przeglądarce) dla budynków składanych z kształtów three.js.
// Kształty zbiera się według koloru, a `zloz` łączy je w jedną siatkę na kolor i układa faktury w metrach, więc cegła i słoje mają wszędzie tę samą skalę.
import * as T from './vendor/three.min.js';
import { faktura, mapy } from './dom.js';
import { h01 } from './bryly.js';

/** Deski ze słojami: `n` desek na szerokość kafla, `kolory` w [r, g, b]; słoje biegną pionowo (oś v), `fuga` 0 – gładkie drewno bez szpar. */
export function deski(kolory, n, ziarno = 1, sila = 2.2, fuga = 1.3) {
  const N = 256, h = new Float32Array(N * N), s = N / n, szum = (x, y, k) => { const f = x / N * k, i = f | 0, t = f - i; return h01(i % k, y) * (1 - t) + h01((i + 1) % k, y) * t; };
  for (let y = 0; y < N; y++) { const fala = Math.sin(y / N * Math.PI * 2) * 1.6 + Math.sin(y / N * Math.PI * 4 + ziarno) * .9;
    for (let x = 0; x < N; x++) { const d = x / s | 0, w = x - d * s, xx = (x + fala + N) % N, sl = szum(xx, d + ziarno, 128) * .6 + szum(xx, d + ziarno + 40, 48) * .4; h[y * N + x] = Math.min(w, s - w) < fuga ? 0 : .55 + sl * .45; } }
  return mapy(N, N, h, sila, (k, v) => { const c = kolory[((k % N) / s | 0) % kolory.length], j = v ? .62 + .5 * v : .3; return c.map(q => Math.min(255, q * j)); }, (k, v) => .5 + .4 * (1 - v));
}

let T_ = null; // tekstury liczone raz, wspólne dla wszystkich lat
const tekstury = () => T_ ||= (() => {
  const t = { tynk: [faktura(1, .1, .84, .98, 1.5), 2.4], kamien: [faktura(7, .26, .7, .95, 2.6), 1.5], metal: [faktura(13, .2, .4, .7, 1.4), 1.6], granit: [faktura(29, .2, .14, .3, .25), .7], drewno: [deski([[255, 255, 255], [232, 232, 232], [246, 246, 246]], 4, 3, 1.6, 0), 1.1] };
  for (const [f, sk] of Object.values(t)) for (const m of Object.values(f)) m.repeat.set(1 / sk, 1 / sk);
  return t;
})();
/** Materiał w danym kolorze: rodzaj 'tynk' | 'kamien' | 'metal' | 'granit' | 'drewno' | 'szklo'; `brud` – zacieki przy ziemi (0–1), `snieg` – śnieg na dachach i gzymsach. */
export function material(rodzaj, color, { brud = 0, snieg = 0, wypukle = 1, ...op } = {}) {
  if (rodzaj === 'szklo') return new T.MeshStandardMaterial({ color, roughness: .08, metalness: .85, envMapIntensity: 1.2, ...op });
  const f = tekstury()[rodzaj][0], m = new T.MeshStandardMaterial({ color, map: f.barwa, normalMap: f.wypukla, normalScale: new T.Vector2(wypukle, wypukle), roughnessMap: f.szorstka, roughness: 1, metalness: rodzaj === 'metal' ? .35 : 0, ...op });
  if (brud || snieg) { // duże, miękkie plamy i ciemniejszy pas przy ziemi
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMj;varying float vGora;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMj=position;vGora=normal.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMj;varying float vGora;').replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q=vec2(vMj.x+vMj.z,vMj.y); float p=texture2D(map,q*.11).g*.6+texture2D(map,q*.031+.37).g*.4; float d=smoothstep(.0,1.7,vMj.y+(p-.95)*9.);
          diffuseColor.rgb*=mix(1.,mix(.68,1.,d)*(1.+(p-.95)*2.2),${brud.toFixed(2)});
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),${snieg.toFixed(2)}*smoothstep(.45,.8,vGora+(p-.95)*1.5)); }`);
    };
    m.customProgramCacheKey = () => `brud${brud}|${snieg}`;
  }
  return m;
}

/** Łączy zebrane kształty: `czesci` to Map kolor → [geometrie], `mat(kolor)` daje materiał. */
export function zloz(czesci, mat) {
  const gr = new T.Group();
  for (const [kol, lista] of czesci) {
    const n = lista.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let i = 0; for (const g of lista) { pos.set(g.attributes.position.array, i); nor.set(g.attributes.normal.array, i); i += g.attributes.position.array.length; g.dispose(); }
    for (let k = 0; k < n; k++) { // rzut z tej strony, w którą zwrócona jest ściana; na dachu v biegnie po spadku
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], a = Math.abs(nor[k * 3]), b = Math.abs(nor[k * 3 + 1]), c = Math.abs(nor[k * 3 + 2]);
      if (a > c) { uv[k * 2] = z; uv[k * 2 + 1] = b > .6 ? x : y; } else { uv[k * 2] = x; uv[k * 2 + 1] = b > .6 ? z : y; }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const q = new T.Mesh(g, mat(kol)); q.castShadow = q.receiveShadow = true; gr.add(q);
  }
  return gr;
}
