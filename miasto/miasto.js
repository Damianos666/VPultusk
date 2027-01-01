import * as T from './vendor/three.min.js';
import { domWzorcowy, materialyDomu, DOM_WZORCOWY } from './dom.js';
import { EPOKI, MIEJSCA, ZRODLA } from './epoki.js';
import { kino, KINO } from './kino.js';
import { synagoga, wSynagodze, OBRYS as SYN_OBRYS } from './synagoga.js';
import { kaplica } from './kaplica.js';
import { jozef, OBRYSY as OBRYS_J } from './jozef.js';
import { piotr, OBRYSY as OBRYS_P } from './piotr.js';
import { archiwum, OBRYSY as OBRYS_A } from './archiwum.js';
import { krzyzKosciol, dzwonnicaKrzyza, cmentarz, OBRYSY as OBRYS_K } from './krzyz.js';
import { mury, materialyMurow, wMurze, mozaika, BRAMA } from './mury.js';
import { pomnikZydowski } from './kotlarska.js';
import { ogrodek, wOgrodku, OBWOD, DRZEWA as DRZ_OGR } from './ogrodek.js';
import { amfiteatr, naAmfiteatrze } from './amfiteatr.js';
import { portale, wPortalu, przyPortalu, uWejscia, WEJSCIA } from './portale.js';
import { KARTY, SKALA } from './karty.js';
import { dworzec, DWORZEC, naPlacu, PLAC, CHODNIKI, wDworcu } from './dworzec.js';
import { podPergola, wPergoli } from './pergola.js';
import { rzeka } from './rzeka.js';
import { obcy } from './obcy.js';
import { progiWylewu } from './wylew.js';
import { naKortach } from './przystan.js';
import { pilnujDolu, instalacja } from './ekran.js';
import { auta3d } from './auta.js';
import { alejki, POPIERSIE } from './alejki.js';
import { fontannaRynek, wFontannie } from './fontanna.js';
import { zamekNowy } from './zamek-dzis.js';
import { szpital, toSzpital, OBRYSY as OBRYS_S } from './szpital.js';
import { mostSwietojanski, kladkaPoplawy, naKladce } from './mosty.js';
import { naMoscieZamku, murMostu, naScenie, naPlocie } from './zamek.js';
import { kroki, przelaczKroki, wyciszone } from './kroki.js';
import { niebieNocne, bolid, mapaSpadku, kadrFilmu, dzwiek, CZAS, NAPISY } from './meteoryt.js';
import { osada, wOsadzie, OSADA } from './osada.js';
import { wykop, DOL, DOL_GLSL, uniformDolu } from './wykop.js';
import { Zbior, OKNO, h01, zabytki, domRzemiosla, prost, nkat, CERKIEW } from './bryly.js';

const $ = i => document.getElementById(i), U = f => new URL(f, import.meta.url).href;
const DOTYK = matchMedia('(pointer:coarse)').matches, PAR = new URLSearchParams(location.search);
const RUCH = !matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- renderer ----------
let gl;
try { gl = new T.WebGLRenderer({ canvas: $('scena'), antialias: true, powerPreference: 'high-performance' }); }
catch { $('postep').textContent = 'Ta przeglądarka nie obsługuje grafiki 3D (WebGL 2).'; throw new Error('brak WebGL'); }
let dpr = Math.min(devicePixelRatio, 2); gl.setPixelRatio(dpr);
gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
const scena = new T.Scene(), kam = new T.PerspectiveCamera(50, 1, .3, 9000);
const slonce = new T.DirectionalLight(0xffffff, 3); slonce.castShadow = true; const odbite = new T.HemisphereLight(0xf3efe6, 0xcdbb9f, 0);
slonce.shadow.mapSize.setScalar(DOTYK ? 2048 : 4096); slonce.shadow.bias = -.0004; slonce.shadow.normalBias = .35; scena.add(slonce, slonce.target);

// ---------- wczytywanie ----------
// opowieść na ekranie ładowania
const OPOWIESC = ['Cofamy się w czasie…', 'Nad Narwią powstaje pierwsza osada…', 'Na wzgórzu stają drewniane chaty…', 'Pod wzgórzem rośnie rynek, a na nim wieża…', 'Przez miasto idą wojny, pożary i powodzie…', 'Za chwilę Pułtusk otworzy się przed Tobą.'];
let ktora = 0; const mowa = setInterval(() => { const p = $('mono'); if (p && ktora < OPOWIESC.length - 1) p.textContent = OPOWIESC[++ktora]; else clearInterval(mowa); }, 1400);
const tl = new T.TextureLoader(); let gotowe = 0, razem = 0;
const krok = p => { razem++; return p.then(v => { gotowe++; $('postep').textContent = `Wczytuję miasto… ${Math.round(gotowe / razem * 100)}%`; return v; }); };
const tex = (n, srgb = true, rep = true) => krok(tl.loadAsync(U(n)).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = DOTYK ? 4 : 8; return t; }));
const d = n => tex(`tex/${n}_d.webp`), nn = n => tex(`tex/${n}_n.webp`, false);
let dane, teren, X, elew, zdjecia, jezdnia, niecka;
try {
  [dane, teren, X, elew, zdjecia, jezdnia, niecka] = await Promise.all([
    krok(fetch(U('data/city.json')).then(r => r.json())), krok(fetch(U('data/terrain.bin')).then(r => r.arrayBuffer()).then(b => new Int16Array(b))),
    (async () => { const k = { plaster: 2, brick: 2, wood: 2, roof: 2, shingle: 1, cobble: 2, grass: 2, grass2: 1, asphalt: 2, dirt: 2, snow: 2, rubble: 1 }, o = {};
      await Promise.all(Object.entries(k).flatMap(([n, c]) => [d(n).then(t => o[n] = t), ...(c > 1 ? [nn(n).then(t => o[n + 'N'] = t)] : [])])); return o; })(),
    krok(fetch(U('data/elewacje.json')).then(r => r.json())), krok(fetch(U('data/zdjecia.json')).then(r => r.json())), krok(fetch(U('data/jezdnia.json')).then(r => r.json())),
    krok(fetch(U('data/amfiteatr.bin')).then(r => r.arrayBuffer()).then(b => new Int16Array(b))),
  ]);
} catch (e) { $('postep').textContent = 'Nie udało się wczytać modelu. Sprawdź połączenie i odśwież stronę.'; throw e; }
const { x0, y0, step, nx, ny } = dane;
/** wysokość terenu nad lustrem Narwi */
// przy amfiteatrze teren co 1 m (tools/amfiteatr_teren.py)
const NK = { x: -448, y: 212, n: 57 };
const H = (x, y) => { const p = x - NK.x, r = y - NK.y; if (p >= 0 && p < NK.n - 1 && r >= 0 && r < NK.n - 1) { const i = p | 0, j = r | 0, a = p - i, b = r - j, k = j * NK.n + i; return ((niecka[k] * (1 - a) + niecka[k + 1] * a) * (1 - b) + (niecka[k + NK.n] * (1 - a) + niecka[k + NK.n + 1] * a) * b) / 100; } const u = Math.min(nx - 1.001, Math.max(0, (x - x0) / step)), v = Math.min(ny - 1.001, Math.max(0, (y - y0) / step)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i; return ((teren[k] * (1 - a) + teren[k + 1] * a) * (1 - b) + (teren[k + nx] * (1 - a) + teren[k + nx + 1] * a) * b) / 100; };
const X1 = x0 + (nx - 1) * step, Y1 = y0 + (ny - 1) * step;

// którędy rozlewa się Narew (progi w decymetrach, na tekstury starcza do 25 m)
const PROGI = progiWylewu(Float32Array.from({ length: nx * ny }, (_, i) => H(x0 + (i % nx) * step, y0 + (i / nx | 0) * step)), nx, ny);
const progiT = new T.DataTexture(Uint8Array.from(PROGI, v => Math.min(255, Math.ceil(v * 10))), nx, ny, T.RedFormat);
progiT.magFilter = progiT.minFilter = T.LinearFilter; progiT.unpackAlignment = 1; progiT.needsUpdate = true;
/** czy przy takim stanie woda dochodzi do punktu (zapas na zgrubną siatkę) */
const zalane = (x, y, stan) => PROGI[Math.max(0, Math.min(ny - 1, Math.round((y - y0) / step))) * nx + Math.max(0, Math.min(nx - 1, Math.round((x - x0) / step)))] <= stan + .6;

// ---------- niebo ----------
const pm = new T.PMREMGenerator(gl), NIEBA = {
  lato: { u: .594, el: 30, az: .185, sl: 5.2, kol: 0xffd49a, mgla: 0xd8c9ae, g: .00055, exp: .98, env: .72, jas: 1.35 },
  zima: { u: .582, el: 24, az: .2, sl: 1.1, kol: 0xf2f0ff, mgla: 0xa9aeb5, g: .0012, exp: .8, env: .95, jas: 1.12 },
  noc: { u: .5, el: 34, az: .12, sl: .7, kol: 0x9db2ff, mgla: 0x1a2338, g: .0009, exp: 1.05, env: .5 },
  pozar: { u: .641, el: 11, az: .36, sl: 2.6, kol: 0xffb070, mgla: 0x8f7f78, g: .0014, exp: .85, env: .7 } }, nieba = {};
const kopula = new T.Mesh(new T.SphereGeometry(8000, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { t: { value: null }, du: { value: 0 }, jas: { value: 1 }, mg: { value: new T.Color() } },
  vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 v;uniform sampler2D t;uniform float du,jas;uniform vec3 mg;void main(){vec3 d=normalize(v);vec2 q=vec2(fract(atan(d.z,d.x)/6.2831853+.5+du),.5+asin(clamp(max(d.y,.012),-1.,1.))/3.14159265);
    vec3 c=texture2D(t,q).rgb*jas;c=mix(c,c*vec3(.72,1.1,1.1),clamp((c.b-c.r)/max(c.b,.01)*1.5,0.,1.));gl_FragColor=vec4(mix(mg,c,smoothstep(-.005,.13,d.y)),1.);gl_FragColor=linearToOutputTexel(gl_FragColor);}` }));
kopula.frustumCulled = false; kopula.renderOrder = -10; scena.add(kopula);
async function dograjHDR(n) {
  const o = NIEBA[n]; let h; try { h = await new T.HDRLoader().loadAsync(U(`sky/${n}.hdr`)); } catch { return; }
  h.mapping = T.EquirectangularReflectionMapping;
  // obrót panoramy tak, żeby jej słońce wypadło w kierunku o.az
  const { data: D, width: w, height: hh } = h.image, k = D.length / w / hh, sh = Math.round(((o.az + .5 - o.u) % 1 + 1) % 1 * w) * k; for (let y = 0; y < hh; y++) { const wi = D.slice(y * w * k, (y + 1) * w * k); D.set(wi.subarray(0, w * k - sh), y * w * k + sh); D.set(wi.subarray(w * k - sh), y * w * k); } h.needsUpdate = true;
  const stare = nieba[n].e; nieba[n].e = pm.fromEquirectangular(h).texture; h.dispose(); if (scena.environment === stare) scena.environment = nieba[n].e; stare.dispose();
}
let wystartowal = false; // pełne HDR (ponad 1 MB) dochodzi dopiero po pokazaniu miasta
async function niebo(n) {
  const o = NIEBA[n];
  if (!nieba[n] && n === 'noc') { const b = niebieNocne(), t = b.clone(); t.mapping = T.EquirectangularReflectionMapping; t.needsUpdate = true; nieba[n] = { b, e: pm.fromEquirectangular(t).texture }; t.dispose(); }
  if (!nieba[n]) { // najpierw mała panorama JPG (tło i tymczasowe oświetlenie), pełne HDR dochodzi w tle
    const b = await tl.loadAsync(U(`sky/${n}.webp`)); b.colorSpace = T.SRGBColorSpace; b.wrapS = T.RepeatWrapping; b.generateMipmaps = false; b.minFilter = T.LinearFilter;
    // odbicia w tym samym rozmiarze co pełne HDR: mniej liczenia i po podmianie nic się nie kompiluje od nowa
    const m = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 }); m.getContext('2d').drawImage(b.image, 0, 0, 1024, 512);
    const t = new T.CanvasTexture(m); t.colorSpace = T.SRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping;
    if (!nieba[n]) { nieba[n] = { b, e: pm.fromEquirectangular(t).texture }; if (wystartowal) dograjHDR(n); } t.dispose(); }
  const s = nieba[n]; odbite.intensity = n === 'lato' ? .9 : n === 'noc' ? .55 : 0; odbite.color.set(n === 'noc' ? 0x8ea3d8 : 0xf3efe6); odbite.groundColor.set(n === 'noc' ? 0x40445a : 0xcdbb9f); scena.add(odbite); scena.environment = s.e; scena.environmentIntensity = o.env; kopula.material.uniforms.t.value = s.b; kopula.material.uniforms.du.value = o.u - .5 - o.az; kopula.material.uniforms.mg.value.set(o.mgla); kopula.material.uniforms.jas.value = o.jas || 1;
  const az = o.az * Math.PI * 2, el = o.el * Math.PI / 180; slonce.userData.k = new T.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
  slonce.intensity = o.sl; slonce.color.set(o.kol); scena.fog = new T.FogExp2(o.mgla, o.g); gl.toneMappingExposure = o.exp;
}

// ---------- atlas okien ----------
const S = 256, atl = document.createElement('canvas'); atl.width = S * 4; atl.height = S * 2;
{ const c = atl.getContext('2d'), R = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); }, at = (i, f) => { c.save(); c.translate(i % 4 * S, (i >> 2) * S); f(); c.restore(); };
  const szyba = (x, y, w, h) => { const g = c.createLinearGradient(x, y, x + w * .4, y + h); g.addColorStop(0, '#0e1418'); g.addColorStop(.5, '#1b242a'); g.addColorStop(1, '#0a0e11'); c.fillStyle = g; c.fillRect(x, y, w, h); };
  const rama = (x, y, w, h, kx, ky, k, gr = 5) => { szyba(x, y, w, h); c.fillStyle = k; for (let i = 0; i <= kx; i++) c.fillRect(x + i * (w - gr) / kx, y, gr, h); for (let i = 0; i <= ky; i++) c.fillRect(x, y + i * (h - gr) / ky, w, gr); R(x, y, w, 5, 'rgba(0,0,0,.45)'); R(x, y, 4, h, 'rgba(0,0,0,.3)'); };
  at(0, () => { R(66, 54, 124, 162, '#ddd8cc'); R(60, 46, 136, 11, '#e9e4d8'); R(60, 57, 136, 4, 'rgba(0,0,0,.35)'); rama(80, 68, 96, 134, 2, 3, '#e6e2d8'); R(58, 208, 140, 10, '#d3cdbf'); R(58, 218, 140, 5, 'rgba(0,0,0,.4)'); });
  at(1, () => { R(66, 46, 124, 210, '#d8d2c4'); R(78, 60, 100, 196, '#4a3222'); for (const x of [84, 131]) for (const [y, h] of [[96, 60], [166, 80]]) { R(x, y, 41, h, '#3a2618'); R(x + 5, y + 5, 31, h - 10, '#553a27'); } R(126, 90, 4, 166, '#24170e'); szyba(82, 64, 92, 24); R(122, 160, 4, 14, '#b69a55'); });
  at(2, () => { rama(56, 72, 144, 118, 2, 1, '#eceeec', 8); R(52, 190, 152, 8, '#c9ccc9'); R(52, 198, 152, 4, 'rgba(0,0,0,.35)'); });
  at(3, () => { R(22, 40, 212, 216, '#5b4a3a'); R(30, 72, 130, 150, '#0f1518'); rama(30, 72, 130, 150, 2, 1, '#6d5a47', 6); R(172, 66, 54, 190, '#3b2a1e'); szyba(180, 76, 38, 110); R(26, 44, 204, 20, '#6f5b46'); });
  at(4, () => { const luk = (x, y, w, h, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.fill(); }; luk(82, 40, 92, 184, 'rgba(225,218,204,.95)'); luk(92, 50, 72, 170, '#10171b'); c.fillStyle = '#39444a'; for (const x of [108, 126, 144]) c.fillRect(x, 58, 3, 162); for (let y = 80; y < 220; y += 20) c.fillRect(92, y, 72, 2); R(76, 220, 104, 8, '#cfc8b8'); });
  at(5, () => { rama(88, 84, 80, 84, 2, 2, '#cbbfa8', 6); for (const x of [46, 172]) { R(x, 80, 40, 92, '#4f5f4c'); for (let y = 86; y < 168; y += 9) R(x + 4, y, 32, 3, '#3b4938'); } R(82, 168, 92, 7, '#8c7a5e'); });
  at(6, () => { R(108, 92, 40, 78, '#7d6a58'); R(114, 98, 28, 72, '#0a0c0d'); });
  at(7, () => { c.fillStyle = '#efe9dc'; c.beginPath(); c.moveTo(56, 46); c.lineTo(128, 18); c.lineTo(200, 46); c.fill(); R(56, 44, 144, 7, '#d8d1c2'); R(56, 51, 144, 3, 'rgba(0,0,0,.35)'); R(70, 58, 116, 160, '#efe9dc'); rama(82, 66, 92, 142, 2, 3, '#f1eee6'); R(64, 214, 128, 9, '#e0d9ca'); R(64, 223, 128, 4, 'rgba(0,0,0,.4)'); });
}
const oknaT = new T.CanvasTexture(atl); oknaT.colorSpace = T.SRGBColorSpace; oknaT.anisotropy = 8;

// ---------- materiały budynków ----------
const wsp = { uOk: { value: oknaT }, uPewne: { value: 0 }, uWzrost: { value: 1 }, uSnieg: { value: 0 }, uSzary: { value: 0 }, uWoda: { value: -99 }, uT: { value: 0 }, uOdb: { value: 0 }, uNoc: { value: 0 } };
function material(map, nmap, skala, jasn, op = {}) {
  const m = new T.MeshStandardMaterial({ map, normalMap: nmap || null, roughness: op.r ?? .92, metalness: op.me ?? 0, vertexColors: true, side: op.ds ? T.DoubleSide : T.FrontSide, normalScale: new T.Vector2(op.ns ?? 1, op.ns ?? 1) });
  if (op.zar) { m.emissive = new T.Color(0xff5a14); m.emissiveMap = map; m.emissiveIntensity = 0; }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, wsp);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aw;attribute float ak;varying vec4 vW;varying float vK;varying vec2 vM;varying float vY;varying float vUp;uniform float uWzrost;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvW=aw;vK=ak;vM=uv;vY=position.y;vUp=normal.y;\n#ifdef USE_MAP\nvMapUv=uv/${skala.toFixed(2)};\n#endif\n#ifdef USE_NORMALMAP\nvNormalMapUv=uv/${skala.toFixed(2)};\n#endif\n#ifdef USE_EMISSIVEMAP\nvEmissiveMapUv=uv/${(skala * 2.7).toFixed(2)};\n#endif`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y-=(1.-uWzrost)*(14.+abs(sin(position.x*.013+position.z*.017))*14.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW;varying float vK;varying vec2 vM;varying float vY;varying float vUp;uniform sampler2D uOk;uniform float uPewne,uSnieg,uSzary,uWoda,uOdb,uNoc;float gSz=0.;')
      .replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv);${op.foto ? 'diffuseColor.rgb*=tx.rgb*' + jasn.toFixed(2) + ';vec3 pl=vec3(.5);' : `vec3 pl=texture2D(map,vMapUv*.17).rgb;
        diffuseColor.rgb*=tx.rgb*${jasn.toFixed(2)}*mix(.82,1.18,dot(pl,vec3(.33))*${jasn.toFixed(2)});`}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${op.sciana ? `{ float br=smoothstep(0.,1.5,vM.y+tx.r*.5);diffuseColor.rgb*=mix(.66,1.,br); }` : ''}
        if(vW.z>-.5){ bool ru=vW.z>9.5; float ty=floor((ru?vW.z-10.:vW.z)+.5); vec2 ce=floor(vW.xy),f=fract(vW.xy);
          if(vW.w>-.5&&abs(ce.x-vW.w)<.5&&ce.y<.5&&vW.y>=0.)ty=1.;
          if(vW.y>=0.){ vec2 q=vec2((mod(ty,4.)+f.x)/4.,(1.-floor(ty/4.)+f.y)/2.); vec2 dx=dFdx(vW.xy)*vec2(.25,.5),dy=dFdy(vW.xy)*vec2(.25,.5);
          vec4 o=textureGrad(uOk,q,dx,dy); float lum=dot(o.rgb/max(o.a,.01),vec3(.33)); gSz=o.a*smoothstep(.09,.03,lum);
          if(ru){ vec2 fo=abs(f-vec2(.5,.47)); if(fo.x<.17&&fo.y<.26)discard; float sad=smoothstep(.55,1.,f.y)*(1.-abs(f.x-.5)*1.6); diffuseColor.rgb*=1.-.72*max(0.,sad); gSz=0.; }
          else diffuseColor.rgb=mix(diffuseColor.rgb,o.rgb/max(o.a,.01),o.a); } }
        { float g=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g)*vec3(1.,.98,.94),uSzary*(1.-gSz)); }
        { float s=uSnieg*smoothstep(.25,.7,vUp+(tx.g-.4)*.5)*smoothstep(.0,.5,uSnieg*1.6-tx.r*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),s*.93); }
        if(vY<uWoda+.5)diffuseColor.rgb*=.55;
        if(uPewne>0.){ vec3 k=vK>.75?vec3(.05,.42,.2):vK>.25?vec3(.7,.38,.06):vec3(.5,.52,.51); diffuseColor.rgb=mix(diffuseColor.rgb,k,uPewne*.82); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(vW.z>-.5) totalEmissiveRadiance+=vec3(1.,.52,.18)*gSz*uNoc*step(.62,fract(sin(dot(floor(vW.xy)+floor(vM*.07),vec2(12.9,78.2)))*437.5))*1.3;${op.foto ? '\ntotalEmissiveRadiance+=diffuseColor.rgb*.3*(1.-uPewne);' : op.sciana ? '\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.95,.85)*uOdb*(1.-gSz);' : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.07,gSz);')
      .replace('#include <normal_fragment_maps>', 'vec3 nGl=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nGl,gSz));'); };
  m.customProgramCacheKey = () => `b${skala}|${jasn}|${op.sciana}|${op.zar}|${op.foto}`;
  return m;
}
const MAT = {
  ...materialyDomu(material), ...materialyMurow(material),
  wz_bruk: material(X.cobble, X.cobbleN, 2.6, 1.5, { ds: 1 }),
  tynk: material(X.plaster, X.plasterN, 3.2, 1.75, { sciana: 1, ds: 1, ns: .7 }), cegla: material(X.brick, X.brickN, 1.9, 1.85, { sciana: 1, ds: 1 }), drewno: material(X.wood, X.woodN, 2.2, 1.7, { sciana: 1, ds: 1 }),
  dach: material(X.roof, X.roofN, 2.9, 1.25, { r: .85 }), gont: material(X.shingle, null, 2.6, 1.0), blacha: material(X.plaster, null, 2, 1.7, { r: .55, me: .25, ds: 1 }), papa: material(X.asphalt, X.asphaltN, 4, 1.7), plotno: material(X.plaster, X.plasterN, 1.4, 1.6, { ds: 1 }), gruz: material(X.rubble, null, 2.4, 1.0, { zar: 1, r: 1 }),
};
// elewacje 2026 wycięte ze zdjęć Mapillary; atlas wczytuje się dopiero przy wejściu do dzisiejszego miasta
let fasady = null, ulica = { lat: [], slup: [], law: [], kosz: [], drz: [], auta: [], slupki: [], kw: [], kn: [] };
let ulicaP = null, fasadyP = null;
// Świętojańska po przebudowie z 2020 r.: jezdnia jest szersza (ok. 9,2 m), a chodniki węższe niż w danych. Pomiar ze zdjęcia M06.
function poszerz(u) {
  const O = [-218, -29], s = [.644, .764], n = [.764, -.644], D = 1.6;
  const pkt = (x, y) => { const t = (x - O[0]) * s[0] + (y - O[1]) * s[1], v = (x - O[0]) * n[0] + (y - O[1]) * n[1] - .15, w = Math.abs(v);
    if (t < -16 || t > 145 || w <= 1.5 || w >= 8) return [x, y];
    const d = Math.sign(v) * D * Math.min(1, (w - 1.5) / 1.3, (8 - w) / 4.4); return [x + n[0] * d, y + n[1] * d]; };
  const ciag = (l, od) => { for (let i = od; i + 1 < l.length; i += 2) [l[i], l[i + 1]] = pkt(l[i], l[i + 1]); };
  for (const k of ['lat', 'slup', 'law', 'kosz', 'drz', 'auta', 'slupki', 'zeb']) for (const q of u[k] || []) [q[0], q[1]] = pkt(q[0], q[1]);
  for (const k of ['jez', 'plac']) for (const q of u[k] || []) for (const r of q) ciag(r, 0);
  for (const k of ['kw', 'kn']) for (const q of u[k] || []) ciag(q, 1);
  for (let i = 0; i + 4 < (u.pas || []).length; i += 5) { [u.pas[i], u.pas[i + 1]] = pkt(u.pas[i], u.pas[i + 1]); [u.pas[i + 2], u.pas[i + 3]] = pkt(u.pas[i + 2], u.pas[i + 3]); }
  return u;
}
const wczytajUlice = () => ulicaP ||= fetch(U('data/ulica.json')).then(r => r.json()).then(u => { ulica = poszerz(u); }).catch(() => { ulicaP = null; });
const wczytajFasady = () => fasadyP ||= (async () => {
  const f = await fetch(U('data/fasady.json')).then(r => r.json());
  await Promise.all(f.s.map((_, i) => tl.loadAsync(U(`tex/fasady${i}${DOTYK ? 'm' : ''}.jpg`)).then(t => {t.colorSpace = T.SRGBColorSpace; t.anisotropy = DOTYK ? 4 : 8; MAT['fot' + i] = material(t, null, 1, .95, { foto: 1, r: .85 }); })));
  for (const [i, o] of Object.entries(f.b)) BRYLY[i].ft = o; fasady = f;
})().catch(() => { fasadyP = null; }); // bez zdjęć zostają elewacje rysowane
// dzisiejsze miasto staje od razu z elewacjami rysowanymi; po pobraniu zdjęć jest budowane jeszcze raz i podmieniane
function dograjFasady() {
  return wczytajFasady().then(() => { const p = pamiec[2026]; if (!fasady || !p || p.zdjecia) return; delete pamiec[2026];
    if (epoka?.rok === 2026) { const e = epoka; bieg = pamiec[2026] = buduj(e); scena.remove(p.gr); scena.add(bieg.gr); siatkaKol = null; gl.shadowMap.needsUpdate = true; cienOk = 0; if (foto) odslon(); if (wn?.zWiezy) bieg.gr.getObjectByName(wn.zWiezy).visible = false; }
    p.gr.traverse(o => o.geometry && !o.geometry.userData.wspolna && o.geometry.dispose() /* nadwozia aut są wspólne dla epok */); });
}
const cienM = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });

// ---------- grunt ----------
const SK = Math.min(DOTYK ? 1.25 : 2, gl.capabilities.maxTextureSize / Math.max(X1 - x0, Y1 - y0)), mask = document.createElement('canvas'), cien = document.createElement('canvas');
mask.width = (X1 - x0) * SK; mask.height = (Y1 - y0) * SK; cien.width = (X1 - x0) / 1.5; cien.height = (Y1 - y0) / 1.5;
const maskT = new T.CanvasTexture(mask), cienT = new T.CanvasTexture(cien); maskT.anisotropy = 8;
const linia = (c, p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i] / 10 - x0, Y1 - p[i + 1] / 10); };
// podjazdy dzisiejszego parku handlowego (od 2019 r.): bez nazwy, w większości na dawnym placu dworca
const handlowa = r => { if (r.n || r.w < 4) return false; let n = 0; for (let i = 0; i < r.p.length; i += 2) n += naPlacu(r.p[i] / 10, r.p[i + 1] / 10); return n * 2 >= r.p.length / 2; };
function maluj(e, bud) {
  const c = mask.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, mask.width, mask.height); c.setTransform(SK, 0, 0, SK, 0, 0); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = c.fillStyle = '#00f'; for (const b of bud) if (!(b.m === 'kaplica' && e.rok >= 1979) && (b.z === 'i' || b.z === 's' && e.rok < 1950)) { /* wokół kaplicy za murem jest trawa */ linia(c, b.p); c.closePath(); c.lineWidth = b.z === 'i' ? (e.rok > 2000 ? 13 : 9) : 5; c.stroke(); c.fill(); }
  if (e.rok < 1400) { const q = OSADA.wal.flatMap(([x, y]) => [x * 10, y * 10]); linia(c, q); c.closePath(); c.fillStyle = '#00f'; c.fill(); maskT.needsUpdate = true; malujCien(bud); return; }
  const drogi = e.rok < 2000 ? dane.roads.filter(r => !handlowa(r)) : dane.roads, nowe = e.rok > 2000 || e.rok === 1995, dzis = nowe && ulica.jez; // lata 90.: układ chodników jak dziś (wskazanie właściciela)
  if (nowe) for (const r of drogi) if (r.s === 'c' && r.w >= 4) { c.lineWidth = r.w + 8; linia(c, r.p); c.stroke(); }
  for (const pas of [0, 1]) for (const r of drogi) { if (e.rok < 1950 && (!r.o || !r.n && !r.b && r.w < 3.5)) continue; if (e.rok < 1990 && r.n === 'Aleksandra Gajkowicza') continue; if (dzis && r.s === 'c' && r.w >= 5) continue; const w = pas ? r.w : dzis ? r.w + 5 : r.w + 2.4;
    if (!pas && (r.w < 4 || e.rok < 1950 || nowe && r.s === 'c')) continue; let s = r.s; if (nowe && s === 'a' && r.w < 3.5) s = 'p'; if (e.rok < 1950) s = s === 'c' && e.rok > 1700 ? 'c' : 'p'; c.strokeStyle = !pas ? (dzis ? '#00f' : '#f00') : s === 'c' ? '#f00' : s === 'a' ? '#0f0' : '#00f'; c.lineWidth = w; linia(c, r.p); c.stroke(); }
  linia(c, dane.square); c.closePath(); c.fillStyle = c.strokeStyle = dzis ? '#00f' : '#f00'; c.lineWidth = dzis ? 5 : 16; c.stroke(); c.fill();
  if (dzis) for (const [k, L] of [['#ff0', ulica.plac], ['#f00', ulica.jez]]) { c.fillStyle = k; c.beginPath(); for (const q of L) for (const r of q) { for (let i = 0; i < r.length; i += 2) c[i ? 'lineTo' : 'moveTo'](r[i] - x0, Y1 - r[i + 1]); c.closePath(); } c.fill('evenodd'); } // chodnik pod pierzejami, kocie łby na środku, jezdnie z kostki
  if (e.chodnik && ulica.plac) { // chodnik pod pierzejami rynku: to, co zostaje z placu poza dzisiejszym brukiem i jezdniami
    linia(c, dane.square); c.closePath(); c.fillStyle = c.strokeStyle = '#f0f'; c.lineWidth = 5; c.stroke(); c.fill(); c.fillStyle = '#f00';
    for (const L of [ulica.plac, ulica.jez]) { c.beginPath(); for (const q of L) for (const r of q) { for (let i = 0; i < r.length; i += 2) c[i ? 'lineTo' : 'moveTo'](r[i] - x0, Y1 - r[i + 1]); c.closePath(); } c.fill('evenodd'); } }
  if (e.rok >= 1970) { const q = []; for (let a = 0; a < 360; a += 15) q.push((-419 + 16 * Math.cos(a * Math.PI / 180)) * 10, (236 + 16 * Math.sin(a * Math.PI / 180)) * 10); linia(c, q); c.closePath(); c.fillStyle = '#000'; c.fill(); if (e.rok < 2000) { c.beginPath(); linia(c, PLAC.flatMap(([x, y]) => [x * 10, y * 10])); c.closePath(); c.fillStyle = '#f00'; c.fill(); c.fillStyle = '#00f'; for (const q of CHODNIKI) { linia(c, q.flatMap(([x, y]) => [x * 10, y * 10])); c.closePath(); c.fill(); } } } // na widowni trawa zamiast ścieżek, na placu dworca bruk
  if (wOgrodku(e.rok)) { c.strokeStyle = '#00f'; c.lineWidth = 2.6; linia(c, OBWOD.flatMap(([x, y]) => [x * 10, y * 10])); c.closePath(); c.stroke(); } // alejka dookoła ogródka
  maskT.needsUpdate = true; malujCien(bud);
}
function drzewaOgrodka(zima) { // zimą bez liści
  const g = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
  for (const [geo, mat] of [[drzewa.l.children[0].geometry, koraM], [drzewa.l.children[1].geometry, lisM]]) { if (zima && mat === lisM) continue; const m = new T.InstancedMesh(geo, mat, DRZ_OGR.length); DRZ_OGR.forEach(([x, y], i) => { q.setFromAxisAngle(new T.Vector3(0, 1, 0), i * 2.1); const s = .62 + h01(i, 8) * .22; M.compose(new T.Vector3(x, H(x, y), -y), q, new T.Vector3(s, s * 1.1, s)); m.setMatrixAt(i, M); if (mat === lisM) m.setColorAt(i, c.setHSL(.18 + h01(i, 9) * .06, .22, .36 + h01(i, 10) * .14)); }); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
function malujCien(bud) {
  const a = cien.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.fillStyle = '#fff'; a.fillRect(0, 0, cien.width, cien.height); a.setTransform(1 / 1.5, 0, 0, 1 / 1.5, 0, 0); a.shadowColor = 'rgba(0,0,0,.75)'; a.shadowBlur = 5; a.fillStyle = '#333'; for (const b of bud) { linia(a, b.p); a.closePath(); a.fill(); } cienT.needsUpdate = true;
}
const DOLU = uniformDolu();
{ // siatka terenu z rozciągniętym brzegiem
  const P = [], I = [], N = nx + 2, M = ny + 2, far = 5200;
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const a = Math.min(nx - 1, Math.max(0, i)), b = Math.min(ny - 1, Math.max(0, j)); let x = x0 + a * step, y = y0 + b * step; const h = teren[b * nx + a] / 100; if (i < 0) x -= far; if (i >= nx) x += far; if (j < 0) y -= far; if (j >= ny) y += far; P.push(x, h, -y); }
  const ni = (NK.x - x0) / step, nj = (NK.y - y0) / step, ile = (NK.n - 1) / step; // te oczka zastępuje gęstsza siatka
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < N - 1; i++) { if (i - 1 >= ni && i - 1 < ni + ile && j - 1 >= nj && j - 1 < nj + ile) continue; const k = j * N + i; I.push(k, k + 1, k + N + 1, k, k + N + 1, k + N); }
  const k0 = P.length / 3; for (let j = 0; j < NK.n; j++) for (let i = 0; i < NK.n; i++) P.push(NK.x + i, niecka[j * NK.n + i] / 100, -(NK.y + j));
  for (let j = 0; j < NK.n - 1; j++) for (let i = 0; i < NK.n - 1; i++) { const k = k0 + j * NK.n + i; I.push(k, k + 1, k + NK.n + 1, k, k + NK.n + 1, k + NK.n); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ roughness: .97 }); const gu = { tG: { value: X.grass }, tG2: { value: X.grass2 }, tGn: { value: X.grassN }, tC: { value: X.cobble }, tCn: { value: X.cobbleN }, tA: { value: X.asphalt }, tD: { value: X.dirt }, tDn: { value: X.dirtN }, tS: { value: X.snow }, tM: { value: maskT }, tO: { value: cienT }, uDzis: { value: 0 }, uPlyty: { value: 0 }, uB: { value: new T.Vector4(x0, Y1, X1 - x0, Y1 - y0) }, uZima: { value: 0 } }; m.userData = gu;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, gu, wsp, DOLU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;varying vec3 vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vNw=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${DOL_GLSL}
      varying vec3 vP;varying vec3 vNw;uniform sampler2D tG,tG2,tGn,tC,tCn,tA,tD,tDn,tS,tM,tO;uniform vec4 uB;uniform float uSnieg,uPewne,uWoda,uZima,uDzis,uPlyty;vec3 gN=vec3(0.);float gR=.97;vec2 los(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}`)
      .replace('#include <map_fragment>', `if(wDole(vP))discard;
      { vec2 p=vP.xz; vec2 mu=vec2((p.x-uB.x)/uB.z,1.-(p.y+uB.y)/uB.w); vec3 M=vec3(0.);float ao=1.; if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.){M=texture2D(tM,mu).rgb;ao=texture2D(tO,mu).r;}
        float mac=clamp(((texture2D(tG2,p/310.,1.5).g*.6+texture2D(tG2,p/83.,1.5).g*.4)-.122)*7.+.5,0.,1.);
        vec3 g=mix(texture2D(tG,p/3.1).rgb,texture2D(tG,p.yx/13.7).rgb,.45); float gl=dot(g,vec3(.33)); vec3 lato=mix(vec3(gl)*vec3(.52,.66,.24),g*vec3(.55,.8,.3),.35)*mix(.5,1.05,mac); vec3 zim=g*vec3(1.05,.93,.72)*mix(.65,1.1,mac); g=mix(lato,zim,uZima);
        vec3 dr=texture2D(tD,p/4.3).rgb; g=mix(g,dr*1.1,smoothstep(.62,1.,mac+gl*.6)*.3);
        vec2 pc=p/mix(2.6,1.55,uDzis); vec3 co=texture2D(tC,pc).rgb; co=mix(vec3(dot(co,vec3(.33))),co,.5)*vec3(.74,.72,.70)*mix(.74,1.12,clamp((texture2D(tG2,p/41.,1.5).r-.172)*6.+.5,0.,1.)); vec3 as=texture2D(tA,p/5.).rgb*1.15; if(uDzis>.5){ co=mix(vec3(.27,.275,.275),co,.6)*vec3(.8,.83,.87); vec2 pp=mat2(.77,.64,-.64,.77)*p/vec2(.23,.15); pp.x+=.5*mod(floor(pp.y),2.); vec2 fp=abs(fract(pp)-.5),fw=fwidth(pp); float sp=max(smoothstep(.47-fw.x,.5,fp.x),smoothstep(.46-fw.y,.5,fp.y))*clamp(1.-max(fw.x,fw.y)*1.6,0.,1.); float od=fract(sin(dot(floor(pp),vec2(12.9,78.2)))*43758.5); vec3 a2=texture2D(tA,p/2.1).rgb; as=vec3(.118,.122,.128)*(1.+(dot(a2,vec3(.33))/.16-1.)*.28+(dot(as,vec3(.33))/.184-1.)*.22)*(.9+.2*clamp((texture2D(tG2,p/33.,1.5).r-.172)*6.+.5,0.,1.)); dr=(vec3(.235,.243,.25)*mix(.93,1.06,od*clamp(1.-max(fw.x,fw.y),0.,1.))+(as-.12)*.45)*(1.-.4*sp); }
        float n1=gl-.3; float wd=uDzis>.5?smoothstep(.42,.58,M.b+M.r+M.g)*1.17:smoothstep(.3,.75,M.b+n1*.9),wa=smoothstep(.4,.6,M.g+n1*.15)*(1.-uDzis*M.r),wc=smoothstep(.38,.62,M.r+(co.g-.4)*.5);
        vec3 k=mix(g,dr*1.05,wd*.85);k=mix(k,as,wa);k=mix(k,co*.92,wc);
        float wk=uDzis*wc*smoothstep(.4,.6,M.g); vec2 kn=vec2(0.); if(wk>.01){ vec2 q=mat2(.92,.39,-.39,.92)*p/.19,c0=floor(q),fq=q-c0,nr=vec2(0.),id=vec2(0.); float f1=9.,f2=9.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)),r=o+.5+(los(c0+o)-.5)*.62-fq; float d=dot(r,r); if(d<f1){f2=f1;f1=d;nr=r;id=c0+o;}else if(d<f2)f2=d; }
          float fw=max(length(dFdx(q)),length(dFdy(q))),osb=clamp(1.7-fw*1.3,0.,1.); vec2 h=los(id+7.); vec3 ks=mix(mix(vec3(.235,.225,.22),vec3(.27,.185,.16),smoothstep(.45,.75,h.x)),vec3(.3,.255,.2),smoothstep(.72,.9,h.y))*(.72+.5*los(id+3.).x); ks*=.72+(as.g-.16)*1.2; float sp=smoothstep(.05,.2,sqrt(f2)-sqrt(f1)); ks=mix(vec3(.105,.093,.075),ks,sp); vec3 sr=vec3(.15,.136,.124)*mix(.85,1.15,mac)*mix(.72,1.3,clamp((texture2D(tG2,p/3.3,.5).g-.122)*4.+.5,0.,1.));
          k=mix(k,mix(sr,ks,osb),wk); kn=vec2(-nr.x,nr.y)*osb*1.1*mat2(.92,.39,-.39,.92); }
        float wet=smoothstep(1.5,.2,vP.y);k=mix(k,dr*.55,wet);
        gN=mix(texture2D(tGn,p/3.1).xyz,texture2D(tDn,p/4.3).xyz,wd)*2.-1.;gN=mix(gN,vec3(0.,0.,1.),wa);gN=mix(gN,vec3(0.,0.,1.),uDzis*wd*.85);gN=mix(gN,texture2D(tCn,pc).xyz*2.-1.,wc);gN=mix(gN,vec3(kn,1.),wk);
        if(uPlyty>.5){ float sl=smoothstep(.55,.8,min(M.r,M.b)); vec2 q=p/.5,f=abs(fract(q)-.5),w=fwidth(q); float fuga=max(smoothstep(.47-w.x,.5,f.x),smoothstep(.47-w.y,.5,f.y))*clamp(1.-max(w.x,w.y)*1.6,0.,1.); vec3 pl=vec3(.25,.245,.232)*mix(.9,1.08,los(floor(q)).x)*(1.-.4*fuga); k=mix(k,pl,sl); gN=mix(gN,vec3(0.,0.,1.),sl); }
        if(uSnieg>0.){ float nz=clamp(((texture2D(tG2,p/57.,2.).g*.55+texture2D(tG2,p.yx/19.,2.).g*.45)-.122)*8.+.5,0.,1.); float tw=max(wc,wa); float s=smoothstep(mix(-.1,.25,tw),mix(.45,.8,tw),nz+uSnieg-.5+(.28-co.g)*tw*1.1-(gl-.12)*(1.-tw)*1.2)*(1.-wet)*mix(1.,.9,tw); vec3 sc=texture2D(tS,p/6.).rgb*1.75; k=mix(k,sc,s); gN=mix(gN,vec3(0.,0.,1.),s*.7); }
        k*=mix(.42,1.,ao); if(uPewne>0.)k=mix(k,vec3(dot(k,vec3(.33))),uPewne*.7);
        gR=mix(.98,.8,wc); diffuseColor.rgb*=k; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', '{ vec3 nw=normalize(vNw+vec3(gN.x,0.,-gN.y)*.75); normal=normalize((viewMatrix*vec4(nw,0.)).xyz); }'); };
  const t = new T.Mesh(q, m); t.receiveShadow = true; scena.add(t); scena.userData.grunt = gu;
}

// ---------- woda ----------
const fala = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), f = []; for (let i = 0; i < 26; i++) { const k = 1 + (h01(i, 1) * 13 | 0), l = 1 + (h01(i, 2) * 13 | 0) * (h01(i, 3) > .5 ? 1 : -1); f.push([k, l, h01(i, 4) * 7, 1 / Math.hypot(k, l) ** .8]); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0, b = 0; for (const [k, l, p, w] of f) { const s = Math.cos((k * i + l * j) / n * 6.28318 + p) * w; a += s * k; b += s * l; } const o = (j * n + i) * 4; im.data[o] = 128 + a * 5; im.data[o + 1] = 128 + b * 5; im.data[o + 2] = 255; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; })();
const wodaM = new T.MeshStandardMaterial({ color: 0x24332f, roughness: .09, metalness: 0, normalMap: fala, normalScale: new T.Vector2(.22, .22), envMapIntensity: 1.5, transparent: true, opacity: .93 });
wodaM.onBeforeCompile = s => { s.uniforms.uT = wsp.uT; s.uniforms.tProgi = { value: progiT }; Object.assign(s.uniforms, DOLU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;uniform float uT;uniform sampler2D tProgi;\n${DOL_GLSL}`).replace('#include <map_fragment>', `if(wDole(vP)||texture2D(tProgi,(vec2(vP.x,-vP.z)-vec2(${x0}.,${y0}.))/${step}./vec2(${nx}.,${ny}.)+.5/vec2(${nx}.,${ny}.)).r*25.5>vP.y+.6)discard;`).replace('#include <normal_fragment_maps>', `{ vec2 p=vP.xz; float dd=length(cameraPosition-vP); vec3 a=texture2D(normalMap,p/19.+vec2(uT*.012,uT*.008)).xyz*2.-1.,b=texture2D(normalMap,p.yx/53.+vec2(-uT*.006,uT*.007)).xyz*2.-1.; vec2 n=(a.xy+b.xy)*normalScale.x/(1.+dd*.0016); normal=normalize((viewMatrix*vec4(normalize(vec3(n.x,1.,n.y)),0.)).xyz); }`); };
const woda = new T.Mesh(new T.PlaneGeometry(13000, 13000).rotateX(-Math.PI / 2), wodaM); woda.receiveShadow = true; scena.add(woda);

// ---------- drzewa ----------
const lisc = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 520; i++) { const a = h01(i, 1) * 6.283, r = Math.sqrt(h01(i, 2)) * 112, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r, l = 26 + h01(i, 3) * 24; x.save(); x.translate(px, py); x.rotate(h01(i, 4) * 6.283); x.fillStyle = `hsl(${78 + h01(i, 5) * 26},${34 + h01(i, 6) * 18}%,${l}%)`; x.beginPath(); x.ellipse(0, 0, 11, 5.5, 0, 0, 6.283); x.fill(); x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(-10, -.5, 20, 1.2); x.restore(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const lisM = new T.MeshStandardMaterial({ map: lisc, alphaTest: .42, side: T.DoubleSide, roughness: .8 }), koraM = new T.MeshStandardMaterial({ map: X.wood, color: 0x9a8c7c, roughness: 1 });
lisM.onBeforeCompile = s => { s.uniforms.uT = wsp.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.3+position.y;transformed.x+=sin(uT*1.1+ph)*.045*position.y*.25;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
const drzewa = { l: new T.Group(), z: new T.Group() };
{ const K = 3, pol = Array.from({ length: K }, () => []); dane.trees.map(t => Math.hypot(t[0] + 78.3, t[1] + 63.8) < .2 ? [-73.6, -60.4, t[2]] : t /* duże drzewo rośnie za pomnikiem przy Kotlarskiej, nie przed nim (panorama z 2014 r.) */).filter(([x, y]) => Math.hypot(x - POPIERSIE[0], y - POPIERSIE[1] + 9) > 12 && !naScenie(x, y) && !naKortach(x, y)).forEach((t, i) => pol[i % K].push(t)); // bez drzew przed popiersiem
  const galaz = (P, I, a, b, r0, r1) => { const D = new T.Vector3().subVectors(b, a).normalize(), s = new T.Vector3(D.y, -D.x + .1, D.z * .3).cross(D).normalize(), q = new T.Vector3().crossVectors(D, s), o = P.length / 3; for (const [c, r] of [[a, r0], [b, r1]]) for (let k = 0; k < 4; k++) { const w = k * Math.PI / 2; P.push(c.x + (s.x * Math.cos(w) + q.x * Math.sin(w)) * r, c.y + (s.y * Math.cos(w) + q.y * Math.sin(w)) * r, c.z + (s.z * Math.cos(w) + q.z * Math.sin(w)) * r); } for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; I.push(o + k, o + n, o + 4 + n, o + k, o + 4 + n, o + 4 + k); } };
  pol.forEach((lista, w) => { const P = [], I = [], I2 = [], kon = []; let z = w * 100;
    const ros = (a, dir, len, r, g) => { const b = a.clone().addScaledVector(dir, len); const od = I.length; galaz(P, I, a, b, r, r * .66); if (g >= 2) I2.push(...I.slice(od)); if (g === 0) { kon.push(b); return; } const n = g > 3 ? 4 : 3 - (g < 2 ? 1 : 0); for (let i = 0; i < n; i++) { z++; const an = i / n * 6.283 + h01(z, 1) * 1.6, roz = .42 + h01(z, 2) * .4; const D = new T.Vector3(Math.cos(an) * roz, .85, Math.sin(an) * roz).multiplyScalar(.6).add(dir.clone().multiplyScalar(.62)).normalize(); ros(b, D, len * (.62 + h01(z, 3) * .22), r * .62, g - 1); } };
    ros(new T.Vector3(0, -.4, 0), new T.Vector3(.03, 1, .02).normalize(), 3.4, .24, 4);
    const kora = new T.BufferGeometry(); kora.setAttribute('position', new T.Float32BufferAttribute(P, 3)); kora.setAttribute('uv', new T.Float32BufferAttribute(P.flatMap((_, i) => i % 3 ? [] : [P[i] + P[i + 2], P[i + 1] * .4]), 2)); kora.setIndex(I); kora.computeVertexNormals(); const koraL = kora.clone(); koraL.setIndex(I2); // latem gałązki i tak zasłaniają liście
    const Q = [], N = [], V = [], J = [], sr = new T.Vector3(); kon.forEach(k => sr.add(k)); sr.divideScalar(kon.length);
    kon.forEach((k, i) => { for (let c = 0; c < 2; c++) { const s = 1.5 + h01(i, c + w) * .8, e = new T.Euler(h01(i, c + 5) * 3, h01(i, c + 7) * 6, h01(i, c + 9) * 3), o = Q.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = new T.Vector3(a * s, b * s, 0).applyEuler(e).add(k); v.y -= .1; Q.push(v.x, v.y, v.z); const n = v.clone().sub(sr); n.y += .9; n.normalize(); N.push(n.x, n.y, n.z); V.push((a + 1) / 2, (b + 1) / 2); } J.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
    const li = new T.BufferGeometry(); li.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); li.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); li.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); li.setIndex(J);
    // kafle, żeby działało odrzucanie poza kadrem
    const kaf = {}; lista.forEach(t => (kaf[`${Math.floor(t[0] / 260)},${Math.floor(t[1] / 260)}`] ||= []).push(t));
    const mlode = ([x, y]) => h01(x, y + 3) > .5 || Math.hypot(x - 175, y + 105) < 95; // przed wojną drzew było mniej, a zamek widać z dzwonnicy
    for (const L of Object.values(kaf)) { L.sort((a, b) => mlode(a) - mlode(b)); const ile = L.filter(t => !mlode(t)).length; const mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, L.length), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); L.forEach(([x, y, s], i) => { q.setFromAxisAngle(new T.Vector3(0, 1, 0), h01(x, y) * 6.283); M.compose(new T.Vector3(x, H(x, y), -y), q, new T.Vector3(s, s * (1 + h01(y, x) * .3), s)); m.setMatrixAt(i, M); if (mat === lisM) m.setColorAt(i, c.setHSL(.17 + h01(x, 3) * .07, .2, .42 + h01(y, 4) * .2)); }); m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); m.userData.ile = [ile, L.length]; return m; }; drzewa.z.add(mk(kora, koraM)); drzewa.l.add(mk(koraL, koraM), mk(li, lisM)); } });
  scena.add(drzewa.l, drzewa.z); }

// punkty, w których na pewno jest jezdnia (x, y, kierunek): bez drzew i latarni
const naJezdni = (x, y) => jezdnia.some(([a, b, u, v]) => { const dx = x - a, dy = y - b, p = dx * u + dy * v; return p > -4 && p < 16 && Math.abs(dx * v - dy * u) < 2.6; });
// drzewa wzdłuż pierzei rynku: dziś kuliste klony, przed wojną gęste szpalery (pocztówki z lat 1915-1936)
function szpaler(stare) {
  const [kora, li] = [drzewa.l.children[0].geometry, drzewa.l.children[1].geometry], L = [], Q = dane.square; let pole = 0; for (let i = 0; i < Q.length; i += 2) { const j = (i + 2) % Q.length; pole += Q[i] * Q[j + 1] - Q[j] * Q[i + 1]; } const zn = pole > 0 ? 1 : -1;
  for (let i = 0; i < Q.length; i += 2) { const j = (i + 2) % Q.length, a = [Q[i] / 10, Q[i + 1] / 10], b = [Q[j] / 10, Q[j + 1] / 10], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 100 || !stare && ulica.jez) continue; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = 7; t < l - 5; t += stare ? 7.5 : 12) if (h01(t, i) > (stare ? .12 : .22)) for (const o of [4.2, 2.6, 1.4]) { const x = a[0] + u[0] * t - u[1] * o * zn, y = a[1] + u[1] * t + u[0] * o * zn; if (stare || !naJezdni(x, y)) { L.push([x, y]); break; } } }
  if (stare) L.push([-24, 90], [-20, 97], [-15, 101], [-9, 103], [-29, 84], [-3, 98], [-151, 247], [-159, 250], [-165, 254], [-171, 250], [-178, 246], [-185, 243], [-140, 268], [-137, 274]); // zieleniec przy remizie i cmentarz kolegiacki
  const g = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); li.computeBoundingBox(); const B = li.boundingBox, hh = B.max.y - B.min.y;
  const [sr, wy, od] = stare ? [3.9, 3.9, 1.5] : [4.1, 2.5, 2.3], li2 = li.clone().translate(0, -B.min.y, 0).scale(sr / (B.max.x - B.min.x), wy / hh, sr / (B.max.z - B.min.z)).translate(0, od, 0), pien = new T.CylinderGeometry(.07, .1, 3, 7).translate(0, 1.5, 0);
  if (L.length) for (const [geo, mat] of [[pien, koraM], [li2, lisM]]) { const m = new T.InstancedMesh(geo, mat, L.length); L.forEach(([x, y], i) => { q.setFromAxisAngle(new T.Vector3(0, 1, 0), i * 1.7); const s = stare ? .8 + h01(i, 2) * .5 : .88 + h01(i, 2) * .25; M.compose(new T.Vector3(x, H(x, y), -y), q, new T.Vector3(s, stare ? s * 1.2 : s, s)); m.setMatrixAt(i, M); m.setColorAt(i, mat === lisM ? c.setHSL(.2, .22, (stare ? .34 : .22) + h01(i, 3) * .1) : c.set(0xffffff)); }); m.castShadow = m.receiveShadow = true; g.add(m); }
  if (!stare && ulica.drz.length) { // drzewa przyuliczne: miejsca i wysokości z chmury punktów Mapillary
    const [ko, ls] = [drzewa.l.children[0].geometry, li], W = ulica.drz.filter(d => d[2] >= 6.8 && !naScenie(d[0], d[1])), N = ulica.drz.filter(d => d[2] < 6.8 && !naScenie(d[0], d[1]) && !L.some(l => Math.hypot(l[0] - d[0], l[1] - d[1]) < 4));
    const sad = (geo, mat, Z, sk, dy = 0) => { const m = new T.InstancedMesh(geo, mat, Z.length); Z.forEach(([x, y, h], i) => { const [a, b] = sk(h, i); q.setFromAxisAngle(new T.Vector3(0, 1, 0), i * 2.3); M.compose(new T.Vector3(x, H(x, y) - dy * h, -y), q, new T.Vector3(a, b, a)); m.setMatrixAt(i, M); m.setColorAt(i, mat === lisM ? c.setHSL(.2 + h01(i, 3) * .05, .2, .2 + h01(i, 4) * .12) : c.set(0xffffff)); }); m.castShadow = m.receiveShadow = true; g.add(m); };
    const du = h => [h / B.max.y * .92, h / B.max.y], ma = h => [Math.min(1.1, h / 5.2), h / 4.9]; if (W.length) { sad(ko, koraM, W, du); sad(ls, lisM, W, h => [h / B.max.y * 1.12, h / B.max.y]); if (!DOTYK) sad(ls, lisM, W, h => [h / B.max.y * 1.2, h / B.max.y * .92], .13); } if (N.length) { sad(pien, koraM, N, ma); sad(li2, lisM, N, ma); } }
  return g; }

// ---------- dym ----------
const dymT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const a = h01(i, 1) * 6.28, r = h01(i, 2) * 34, g = x.createRadialGradient(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 0, 64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 26); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new T.CanvasTexture(c); })();
const dym = new T.Group(); for (let i = 0; i < 84; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: dymT, transparent: true, depthWrite: false, color: 0x4a4542, opacity: 0 })); s.userData = { k: i % 14, f: (i / 14 | 0) / 6 }; dym.add(s); } scena.add(dym);
const KOMINY = [[40, 95], [-60, 130], [110, 55], [-150, 40], [75, -40], [-120, 175], [150, 20], [-30, -70], [-190, -20], [20, 160], [90, 120], [-230, 90], [-90, 60], [200, -140]];

// ---------- miasto w danej epoce ----------
const BRYLY = dane.buildings, LM = {}; BRYLY.forEach(b => { b.x = 0; b.yy = 0; const n = b.p.length / 2; for (let i = 0; i < n; i++) { b.x += b.p[2 * i] / 10 / n; b.yy += b.p[2 * i + 1] / 10 / n; } if (b.m) LM[b.m] = b; });
// elewacje odczytane ze zdjęć: piętra, kolory, lukarny
const lin = h => { const c = new T.Color('#' + h); const sz = (c.r + c.g + c.b) / 3; return [c.r, c.g, c.b].map(v => Math.min(1.35, (v * .8 + sz * .2) * 1.55)); }, DACH_FOTO = { r: [.72, .7, .7], b: [.4, .5, .56], s: [.34, .5, .68] };
for (const e of elew) { let m = null, d = 2.5; for (const b of BRYLY) { const q = Math.hypot(b.x - e.x, b.yy - e.y); if (q < d && b.k !== 'lm') { d = q; m = b; } } if (m) m.fo = e; }
const wiata = b => !b.m && b.p.length === 8 && b.l === 1 && b.x > -115 && b.x < -35 && b.yy > 110 && b.yy < 215 && b.yy > 60 - b.x * 1.05 && Math.abs(b.x * .77 + b.yy * .64 - 48) < 22;
// Alejki Gomulickiego to deptak nad kanałem, nie ulica (w danych mapy mają szerokość jezdni)
const ALEJA = dane.roads.find(r => r.n === 'Alejki Wiktora Gomulickiego'); if (ALEJA) Object.assign(ALEJA, { s: 'p', w: 3.5 });
const przyAlei = (x, y) => { const p = ALEJA?.p; if (!p) return false; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, ay = p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dy = p[i + 3] / 10 - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < 9) return true; } return false; };
const doDrogi = (() => { const s = dane.roads.filter(r => r.o).map(r => r.p); return (x, y) => { let m = 99; for (const p of s) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i] / 10, ay = p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dy = p[i + 3] / 10 - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; }; })();
const wys2 = L => L.map(c => c.map(v => v ** 1.9)); const PAL = { stare: [[.93, .86, .7], [.96, .94, .88], [.86, .76, .6], [.9, .78, .66], [.82, .82, .76], [.95, .88, .62], [.84, .72, .62]], dzis: [[.98, .88, .6], [.97, .95, .9], [.95, .8, .62], [.86, .9, .8], [.98, .93, .78], [.92, .74, .62], [.84, .88, .92], [.98, .86, .74]], blok: [[.93, .92, .88], [.95, .88, .72], [.86, .9, .9], [.95, .84, .76]] };
PAL.stare = wys2(PAL.stare); PAL.dzis = wys2(PAL.dzis); PAL.blok = wys2(PAL.blok);
const DACHY = [[.62, .7, .74], [.48, .56, .62], [.7, .74, .74], [.42, .44, .48], [.56, .6, .62]];
// ---------- to, co stoi na rynku ----------
// krawężniki 2026: wysokie między jezdnią a chodnikiem (z ciemnym pasem kostki), zatopione wokół kocich łbów
// linie osiowe i przejścia dla pieszych: pozycje z obiektów rozpoznanych przez Mapillary, rysunek umowny
const naRynku = (x, y) => { const Q = dane.square; let w = false; for (let i = 0, j = Q.length - 2; i < Q.length; j = i, i += 2) { const ax = Q[i] / 10, ay = Q[i + 1] / 10, bx = Q[j] / 10, by = Q[j + 1] / 10; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w; } return w; };
function oznakowanie() {
  const P = [], N = [], C = [], I = [], pas = (x, y, a, d, s) => { // pasek o długości d wzdłuż kąta a
    if (DOTYK && Math.hypot(x + 30, y - 90) > 450) return; const c = Math.cos(a), t = Math.sin(a), o = P.length / 3, n = Math.max(1, Math.ceil(d / 1.4)), k = .32 + h01(x * 3.1, y) * .14;
    for (let i = 0; i <= n; i++) for (const f of [-1, 1]) { const u = (i / n - .5) * d, w = f * s / 2, X = x + c * u - t * w, Y = y + t * u + c * w; P.push(X, H(X, Y) + .03, -Y); N.push(0, 1, 0); C.push(k, k, k * .97); }
    for (let i = 0; i < n; i++) { const q = o + i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } };
  const L = ulica.pas || []; for (let i = 0; i < L.length; i += 5) { const [a, b, c, d, p] = L.slice(i, i + 5), k = Math.atan2(d - b, c - a), l = Math.hypot(c - a, d - b), x = (a + c) / 2, y = (b + d) / 2; if (p) for (const s of [-.13, .13]) pas(x - Math.sin(k) * s, y + Math.cos(k) * s, k, l + .05, .12); else pas(x, y, k, l, .13); }
  for (const [x, y, a, w] of ulica.zeb || []) for (let s = -w / 2 + .5; s < w / 2 - .2; s += 1) pas(x - Math.sin(a) * s, y + Math.cos(a) * s, a, 4, .5);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; return m;
}
// tylko: które krawężniki (lata 90. biorą same te przy rynku)
function krawezniki(tylko = () => true) {
  const P = [], N = [], C = [], I = [], GR = [.24, .24, .235], OP = [.12, .124, .128], PR = { w: [[0, -.3, GR], [0, .1, GR], [.025, .125, GR], [.2, .125, GR], [.2, .125, OP], [.62, .03, OP], [.62, -.1, OP]], n: [[-.15, -.1, GR], [-.15, .03, GR], [.15, .03, GR], [.15, -.1, GR]] };
  for (const [L, pr] of [[ulica.kw, PR.w], [ulica.kn, PR.n]]) for (const [zn, ...q] of L) {
    if (!tylko(q, zn)) continue;
    if (DOTYK && Math.hypot(q[0] + 30, q[1] - 90) > 330) continue;
    const pk = []; for (let i = 0; i + 3 < q.length; i += 2) { const d = Math.hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]), n = Math.max(1, Math.ceil(d / (DOTYK ? 3 : 1.6))); for (let k = 0; k < n; k++) pk.push([q[i] + (q[i + 2] - q[i]) * k / n, q[i + 1] + (q[i + 3] - q[i + 1]) * k / n]); } pk.push(q.slice(-2));
    const nn = pk.map((p, i) => { const a = pk[Math.max(0, i - 1)], b = pk[Math.min(pk.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * (zn || 1), (b[0] - a[0]) / l * (zn || 1)]; });
    for (let j = 0; j + 1 < pr.length; j++) { const [o0, h0, k0] = pr[j], [o1, h1, k1] = pr[j + 1]; if (k0 !== k1) continue; const w = o1 - o0, v = h1 - h0, l = Math.hypot(w, v), o = P.length / 3;
      pk.forEach(([x, y], i) => { const [a, b] = nn[i], z = H(x, y), s = .9 + h01(i, q[0]) * .2; for (const [oo, hh] of [[o0, h0], [o1, h1]]) { P.push(x + a * oo, z + hh, -(y + b * oo)); N.push(-v / l * a, w / l, v / l * b); C.push(k0[0] * s, k0[1] * s, k0[2] * s); } });
      for (let i = 0; i + 1 < pk.length; i++) { const k = o + i * 2; I.push(k, k + 1, k + 3, k, k + 3, k + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide })); m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; m.receiveShadow = true; return m;
}
function rekwizyty(g, e, wid) {
  const R = e.rok; g.cert = 0; if (e.ruiny || e.powodz) return;
  const Q = []; for (let i = 0; i < dane.square.length; i += 2) Q.push([dane.square[i] / 10, dane.square[i + 1] / 10]); const pole = Q.reduce((c, p, i) => { const q = Q[(i + 1) % Q.length]; return c + p[0] * q[1] - q[0] * p[1]; }, 0), zn = pole > 0 ? 1 : -1;
  const kraw = Q.map((a, i) => { const b = Q[(i + 1) % Q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { L, o: Math.atan2(u[1], u[0]), na: (t, d) => [a[0] + u[0] * t - u[1] * d * zn, a[1] + u[1] * t + u[0] * d * zn] }; }).filter(k => k.L > 100);
  const zajete = (x, y, m) => wid.some(b => Math.abs(b.x - x) < 40 && Math.abs(b.yy - y) < 40 && (() => { let w = false; const p = b.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[i] / 10, ay = p[i + 1] / 10, bx = p[j] / 10, by = p[j + 1] / 10; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) w = !w; const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < m) return true; } return w; })());
  const latarnia = (x, y) => { if (R > 2000 && naJezdni(x, y)) return; const z = H(x, y) - .1, K = [.12, .13, .13]; g.profil('blacha', nkat(x, y, .16, 6), [[1.3, z], [1.1, z + .7], [.45, z + .9], [.35, z + 3.6]], K); g.profil('blacha', nkat(x, y, .2, 6), [[.6, z + 3.6], [1.3, z + 4.1]], [.9, .86, .72]); g.profil('blacha', nkat(x, y, .28, 6), [[1.1, z + 4.1], [0, z + 4.5]], K); };
  const kram = (x, y, a, i) => { const z = H(x, y), r = prost(x, y, 3, 2, a), k = [[.72, .3, .22], [.8, .74, .6], [.45, .5, .38], [.78, .62, .36]][i % 4]; for (const q of r) g.mur('drewno', prost(q[0], q[1], .1, .1, a), z - .1, z + 2.1, { kol: [.8, .7, .6] }); g.mur('drewno', prost(x, y, 2.7, 1.1, a), z, z + .85, { kol: [.8, .7, .6] }); g.plaski('drewno', prost(x, y, 2.9, 1.3, a), z + .87, [.9, .8, .7]); g.dwuspad('plotno', null, r, z + 2.05, .65, k, k, .3); for (let q = 0; q < 5; q++) { const t = prost(x, y, 2.4, .7, a)[q % 4], c = nkat(t[0] * .8 + x * .2, t[1] * .8 + y * .2, .22, 7); g.profil('plotno', c, [[1, z + .87], [1.1, z + 1.05], [0, z + 1.2]], [[.7, .35, .15], [.45, .55, .2], [.75, .62, .3]][q % 3]); } };
  const namiot = (x, y, a, i) => { const z = H(x, y), r = prost(x, y, 2.6, 2.6, a), k = [[.78, .75, .66], [.68, .63, .52], [.84, .82, .76]][i % 3]; for (const q of r) g.mur('drewno', prost(q[0], q[1], .08, .08, a), z - .1, z + 1.9, { kol: [.8, .7, .6] }); g.profil('plotno', r, [[1.15, z + 1.85], [.04, z + 3.1]], k); g.mur('drewno', prost(x, y, 1.9, 1.2, a), z, z + .7, { kol: [.75, .65, .55] }); g.plaski('drewno', prost(x, y, 1.9, 1.2, a), z + .7, [.85, .75, .62]); };
  const czlowiek = (x, y, i) => { const z = H(x, y), s = (.86 + h01(i, 21) * .2) * (h01(i, 22) < .12 ? .7 : 1), baba = h01(i, 23) < .45, o = h01(i, 24) * 6.28,
    UB = [[.09, .08, .08], [.16, .12, .09], [.1, .11, .15], [.3, .22, .15], [.45, .12, .1], [.5, .46, .38], [.2, .24, .16]], k = UB[(h01(i, 25) * (baba ? 7 : 4)) | 0], h = v => z + v * s;
    const c = nkat(x, y, .19 * s, 6, o), u = [-Math.sin(o) * s, Math.cos(o) * s], bok = (d, r) => nkat(x + u[0] * d, y + u[1] * d, r * s, 4, o);
    if (!baba) for (const d of [-.1, .1]) g.profil('plotno', bok(d, .09), [[.8, h(0)], [1, h(.62)]], [.07, .06, .055]); // nogi
    g.profil('plotno', c, baba ? [[1.6, h(.04)], [.85, h(.95)], [1.15, h(1.32)], [.45, h(1.45)]] : [[1.15, h(.55)], [.95, h(.95)], [1.3, h(1.36)], [.45, h(1.48)]], k);
    for (const d of [-.27, .27]) g.profil('plotno', bok(d, .06), [[.8, h(.75)], [1.15, h(1.34)], [.2, h(1.4)]], k.map(v => v * .85));
    if (baba && h01(i, 26) < .4) g.profil('drewno', bok(.4, .15), [[.7, h(.62)], [1, h(.85)], [0, h(.9)]], [.8, .62, .4]); // koszyk
    g.profil('plotno', c, [[.4, h(1.44)], [.62, h(1.56)], [.56, h(1.66)]], [.72, .52, .4]); g.profil('plotno', c, [[baba ? .75 : .85, h(1.62)], [.6, h(1.72)], [0, h(1.77)]], baba ? [[.75, .72, .65], [.55, .15, .12], [.22, .2, .3]][i % 3] : [.07, .065, .06]); };
  // dzisiejsze wyposażenie ulic w miejscach odczytanych z Mapillary
  const podwojna = (x, y, a) => { const z = H(x, y) - .1, K = [.07, .075, .075], u = [Math.cos(a), Math.sin(a)]; g.profil('blacha', nkat(x, y, .2, 8), [[1.25, z], [1.2, z + .35], [.8, z + .45], [.95, z + .75], [.55, z + 1.15], [.38, z + 1.3], [.3, z + 3.9], [.5, z + 3.95], [.2, z + 4.1], [.14, z + 4.35], [0, z + 4.5]], K);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const p = i / 4, q = (i + 1) / 4, h = v => z + 3.7 + Math.sin(v * 3.14) * -.12 + v * .28, m = (p + q) / 2 * .62 * s; g.mur('blacha', prost(x + u[0] * m, y + u[1] * m, .17, .045, a), h((p + q) / 2) - .025, h((p + q) / 2) + .03, { kol: K }); } const lx = x + u[0] * .62 * s, ly = y + u[1] * .62 * s; g.profil('blacha', nkat(lx, ly, .2, 6), [[.35, z + 3.92], [.55, z + 4]], K); g.profil('blacha', nkat(lx, ly, .2, 6), [[.55, z + 4], [1, z + 4.45]], [.95, .92, .8]); g.profil('blacha', nkat(lx, ly, .2, 6), [[1.18, z + 4.45], [.5, z + 4.62], [.2, z + 4.68], [0, z + 4.8]], K); } };
  if (R > 2000) {
    const c0 = g.cert; g.cert = 1; const SZ = [.5, .52, .53], CZ = [.07, .075, .075];
    for (const [x, y, a, s] of ulica.lat) { if (s) { podwojna(x, y, a); continue; } const z = H(x, y) - .1, u = [Math.cos(a), Math.sin(a)]; g.profil('blacha', nkat(x, y, .1, 6), [[1, z], [.55, z + 8]], SZ); g.mur('blacha', prost(x + u[0] * .7, y + u[1] * .7, 1.5, .07, a), z + 7.95, z + 8.02, { kol: SZ }); g.mur('blacha', prost(x + u[0] * 1.6, y + u[1] * 1.6, .7, .28, a), z + 7.93, z + 8.05, { kol: [.3, .31, .32] }); }
    for (const [x, y] of ulica.slup) { const z = H(x, y) - .1; g.profil('tynk', nkat(x, y, .17, 5), [[1, z], [.65, z + 8.6]], [.6, .59, .56]); g.mur('blacha', prost(x, y, 1.3, .08, h01(x, y) * 3), z + 8.1, z + 8.2, { kol: SZ }); }
    for (const [x, y, a] of ulica.law) { const z = H(x, y), D = [.62, .36, .2]; for (const s of [-.7, .7]) g.mur('blacha', prost(x + Math.cos(a) * s, y + Math.sin(a) * s, .06, .45, a), z - .1, z + .42, { kol: CZ }); g.mur('drewno', prost(x, y, 1.8, .45, a), z + .42, z + .48, { kol: D }); g.plaski('drewno', prost(x, y, 1.8, .45, a), z + .48, D); g.mur('drewno', prost(x - Math.sin(a) * .24, y + Math.cos(a) * .24, 1.8, .05, a), z + .55, z + .88, { kol: D }); }
    for (const [x, y] of ulica.kosz) { const z = H(x, y); g.profil('blacha', nkat(x, y, .22, 8), [[.9, z - .1], [1, z + .8], [.6, z + .9], [0, z + .92]], CZ); }
    for (const [x, y] of ulica.slupki) { const z = H(x, y); g.profil('blacha', nkat(x, y, .055, 6), [[1.5, z - .1], [1, z + .15], [1, z + .84], [1.35, z + .86], [1.35, z + .92], [.5, z + .95], [0, z + .96]], CZ); }
    g.cert = c0;
  }
  const auta = [];
  if (R > 2000) for (const [x, y, a] of ulica.auta) if (h01(y * 3.7, x) < .55) auta.push([x, y, a, (h01(x, y) * 8) | 0, .94 + h01(y, x) * .12]);
  if (!(R > 2000 && ulica.jez)) kraw.forEach((k, n) => {
    if (R > 1880) for (let t = 12; t < k.L - 5; t += 24) { const [x, y] = k.na(t, 5); if (zajete(x, y, 1.2) || ulica.lat.some(l => R > 2000 && Math.hypot(l[0] - x, l[1] - y) < 17)) continue; if (R > 2000) { if (!naJezdni(x, y)) podwojna(x, y, k.o + Math.PI / 2); } else latarnia(x, y); }
    if (R > 2000) for (let t = 8, i = 0; t < k.L - 8; t += 2.75, i++) { if (h01(i, n + 3) < .72 || i % 9 === 0) continue; const [x, y] = k.na(t, 9.5); if (!zajete(x, y, 2.6)) auta.push([x, y, k.o + Math.PI / 2 + (h01(i, n) < .6 ? Math.PI : 0) + (h01(i, n + 2) - .5) * .07, (h01(i, n + 5) * 8) | 0, .94 + h01(i, n + 6) * .12]); }
  });
  if (R < 1950 && !e.zima) { const k = kraw.reduce((a, b) => a.L > b.L ? a : b); for (let t = 60, i = 0; t < 330; t += 5.4, i++) for (const d of [17, 23, 29]) { if (h01(i, d) < .55) continue; const [x, y] = k.na(t, d); if (!zajete(x, y, 4)) (R > 1850 && h01(i, d + 7) < .3 ? namiot : kram)(x, y, k.o + (h01(i, d + 1) - .5) * .2, i + d); }
    // tłum w dzień targowy (zdjęcie z 1907 r.), w skupiskach wokół straganów
    for (let i = 0; i < (DOTYK ? 260 : 460); i++) { const t = 58 + h01(i, 11) * 274, d = 13 + h01(i, 12) * 21, [x, y] = k.na(t + (h01(i, 13) - .5) * 2, d); if (h01((t / 16) | 0, 5) < .25 && h01(i, 14) < .8 || zajete(x, y, 1.5)) continue; czlowiek(x, y, i); } }
  return auta.filter(a => !przyAlei(a[0], a[1]) && (R < 2020 || Math.hypot(a[0] - BRAMA[0], a[1] - BRAMA[1]) > 10)); // mozaika w jezdni jest widoczna
}
const pamiec = {}; let bieg = null;
// ściana ze zdjęcia: q = [bok, strona atlasu, x, y, szer, wys]; poniżej gruntu ciągnie się ostatni rząd pikseli
function scianaFoto(g, a, b, z0, z1, q) {
  const [W, V] = fasady.s[q[1]], u0 = q[2] / W, u1 = (q[2] + q[4]) / W, v1 = 1 - q[3] / V, v0 = 1 - (q[3] + q[5]) / V, zg = H((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), c = g.cert; g.cert = q[6] ? .5 : 1;
  const P = (h0, h1, a0, a1) => g.poly('fot' + q[1], [[a[0], h0, -a[1]], [b[0], h0, -b[1]], [b[0], h1, -b[1]], [a[0], h1, -a[1]]], [[u0, a0], [u1, a0], [u1, a1], [u0, a1]], null, [1, 1, 1]);
  if (zg > z0 + .05) P(z0, zg, v0, v0 + .5 / V); P(zg, z1, v0, v1); g.cert = c;
}
function stragany(g, H, woda) {
  g.cert = .5; const A = [-70, 134], B = [-130, 229], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = Math.round(L / 3.2), P = (t, s, h) => [A[0] + u[0] * t - u[1] * s, h, -(A[1] + u[1] * t + u[0] * s)];
  for (let i = 0; i < N; i++) {
    const a = i * L / N, b = a + L / N - .12, k = .9 + .12 * h01(i, 4), kol = [k * .86, k * .86, k * .84];
    g.poly('blacha', [P(a, -1.9, woda + 1.1), P(b, -1.9, woda + 1.1), P(b, 0, woda + 1.8), P(a, 0, woda + 1.8)], null, null, kol);
    g.poly('blacha', [P(a, 0, woda + 1.8), P(b, 0, woda + 1.8), P(b, 1.9, woda + 1.1), P(a, 1.9, woda + 1.1)], null, null, kol);
    for (const s of [-1.7, 1.7]) for (const t of [a + .1, (a + b) / 2]) { const p = P(t, s, 0); g.mur('blacha', prost(p[0], -p[2], .09, .09), H(p[0], -p[2]), woda + 1.18, { kol: [.16, .16, .17] }); }
  }
  g.cert = 1;
}
function napisNaScianie(a, b, h, tekst) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#3b3a34'; x.font = '600 72px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tekst, 512, 50, 1000);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(8.5, .8), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 1 }));
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; m.position.set((a[0] + b[0]) / 2 + n[0] * .14, h, -((a[1] + b[1]) / 2 + n[1] * .14)); m.rotation.y = Math.atan2(n[0], -n[1]); return m;
}
function buduj(e) {
  const g = new Zbior(), R = e.rok, wid = [];
  const grod = R < 1400, syn = R >= 1875 && R <= 1945; // synagoga stała w tych latach; dzisiejsze domy w jej miejscu wtedy znikają
  const podSyn = b => { if (wSynagodze(b.x, b.yy, .5)) return true; for (let i = 0; i < b.p.length; i += 2) if (wSynagodze(b.p[i] / 10, b.p[i + 1] / 10, -.5)) return true; return false; };
  for (const b of grod ? [] : BRYLY) {
    if (b.m) { if (!(b.m === 'jozef' && R < 1700)) wid.push(b); continue; }
    if (toSzpital(b) && R > 2000) continue; // szpital przy 3 Maja ma własną bryłę (szpital.js)
    if (b.dzw && R > 2000) continue; // tu stoi dzwonnica św. Krzyża (krzyz.js)
    if (b.y > R || syn && podSyn(b) || !grod && R > 1508 && R < 1850 && !b.m && wMurze(b)) continue; const s = b.s;
    if (R < 1950 && b.z === 'i' && s > (R < 1700 ? .8 : R < 1850 ? .9 : .97)) continue; if (R < 1700 && b.z !== 'i') continue;
    if (b.y < 1900 && b.x > -36 && b.x < 6 && b.yy > 60 && b.yy < 100) continue; // plac przy ratuszu
    if (R >= 1970 && R < 2000 && (Math.hypot(b.x - DWORZEC[0], b.yy - DWORZEC[1]) < 4 || naPlacu(b.x, b.yy))) continue; // dworzec PKS ma własną bryłę, a na jego placu nie było dzisiejszych hal
    if (R < 2000 && b.l === 1 && naRynku(b.x, b.yy)) continue; // dzisiejsze kioski i wiaty; stare zdjęcia pokazują pusty rynek
    if (b.n === 'Informacja Turytstyczna w Pułtusku' && R < 1950) continue;
    if (R >= 1905 && R < 1925 && b.x > CERKIEW[0] - 55 && b.x < CERKIEW[0] + 35 && b.yy > CERKIEW[1] - 115 && b.yy < CERKIEW[1] + 17) continue; // na zdjęciach cerkwi przed nią i wokół niej jest pusto
    wid.push(b); if (b.n === 'Kino Narew' && R >= 1970) continue; // własna bryła, obrys zostaje dla spaceru
    const r = []; for (let i = 0; i < b.p.length; i += 2) r.push([b.p[i] / 10, b.p[i + 1] / 10]);
    let mn = 1e9, sr = 0; for (const p of r) { const h = H(p[0], p[1]); mn = Math.min(mn, h); sr += h / r.length; } const z = mn - .4;
    const stary = b.k === 'old', w2 = h01(s * 97, 5), dr = stary && s * 1.0 < 2 && w2 < (e.drewno || 0) * (b.z === 's' ? 1.25 : 1), nowoczesny = R >= 1950;
    const fo = b.fo; let lv = fo ? fo.l : b.l; if (stary && R < 1700) lv = Math.min(lv, w2 < .85 ? 1 : 2); if (dr) lv = Math.min(lv, 1 + (w2 < .06)); if (stary && b.z === 's' && R < 1950) lv = 1;
    if (R > 1880 && R < 1950 && Math.hypot(b.x + 210, b.yy + 48) < 5) lv = 3; // narożna kamienica przy moście Świętojańskim, pocztówka sprzed I wojny
    const ft_ = R > 2000 ? b.ft : null, ph = ft_ ? (ft_.h - .5) / Math.max(1, Math.round(ft_.h / 3.6)) : b.k === 'block' ? 2.8 : b.k === 'hall' ? 4.6 : stary ? 3.25 : 2.9; let hh = ft_ ? sr + ft_.h : sr + .35 + lv * ph + (stary && lv > 1 ? .5 : 0);
    const zF = fo && R > 2000; const pal = b.k === 'block' ? PAL.blok : R > 2000 ? PAL.dzis : PAL.stare, kol = ft_ ? lin(ft_.k).map(v => Math.min(1.4, v * 1.2 + .06)) : zF ? lin(fo.g) : dr ? (w2 < .15 ? [.7, .62, .55] : [.95, .85, .75]) : pal[(h01(s * 53, 9) * pal.length) | 0];
    const mat = dr ? 'drewno' : (stary && !zF && !ft_ && h01(s * 31, 2) < (R < 1700 ? .3 : .1)) ? 'cegla' : 'tynk', L = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]);
    const typ = b.k === 'block' || b.k === 'hall' || b.k === 'mod' || b.k === 'house' ? OKNO.nowe : dr ? (w2 < .3 ? OKNO.male : OKNO.stare) : s > .8 && lv > 1 && R > 1780 && !zF ? OKNO.palac : OKNO.stare;
    if (R >= 2000 && Math.hypot(b.x - 214.8, b.yy - (-75.4)) < 2) continue; // w tym obrysie mapy stoi scena pod zamkiem
    const rz = R >= 1948 && R < 2000 && Math.hypot(b.x - (-225.83), b.yy - (-12.85)) < 2; // Dom Rzemiosła, róg Świętojańskiej przy moście
    g.cert = zF ? 1 : R >= 2000 ? .5 : 0; const od = sr + .15, sciany = { typ, kom: typ === OKNO.nowe ? 3.4 : 2.5, pietro: ph, kol: mat === 'cegla' ? [1.02, .98, .95] : kol, od, kolP: zF && fo.p && !ft_ ? lin(fo.p) : null };
    if (rz) { hh = sr + 8.4; Object.assign(sciany, { typ: -1, kol: [1.12, 1.12, 1.04] }); }
    if (wiata(b)) { if (R > 2000) { const D = [.5, .36, .25]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) for (const t of [.06, .5, .94]) { const x = r[i][0] + (r[j][0] - r[i][0]) * t, y = r[i][1] + (r[j][1] - r[i][1]) * t; if (t !== .5 || Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]) > 5) g.mur('drewno', prost(x, y, .2, .2, 0), z, sr + 2.7, { kol: D }); } g.mur('drewno', r, sr + 2.55, sr + 2.8, { kol: D }); const dl = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]) > Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]) ? r : [r[1], r[2], r[3], r[0]]; g.dwuspad('gont', 'drewno', dl, sr + 2.75, 1.1, [.34, .3, .28], D, .6); } continue; }
    // ruiny: udział procentowy według źródeł, wybór konkretnych domów jest umowny
    if (e.ruiny && stary && h01(s * 211, R) < e.ruiny * (b.z === 'i' ? 1 : .8)) { const sad = e.ogien ? .5 : .72;
      if (dr && e.ogien) g.ruina('drewno', r, z, od + 1.6, { ziarno: s * 90, min: .05, typ: -1, kol: [.16, .14, .13], gruz: [.35, .3, .28], kopiec: .9 });
      else g.ruina(mat, r, z, hh, { ziarno: s * 90, min: .12, typ, pietro: ph, kom: sciany.kom, kol: kol.map(k => k * sad), gruz: e.ogien ? [.42, .36, .33] : [.8, .72, .66], od }); continue; }
    if (b.k === 'hall' && R > 1990 && !ft_) { g.mur(mat, r, z, hh, { ...sciany, typ: -1, kol: h01(s, 8) < .5 ? [.82, .85, .87] : kol }); g.sciana(mat, r[0], r[1], z, z + .01, {}); }
    else r.forEach((a, i) => { const ff = ft_ && ft_.s.find(q => q[0] === i); if (ff && ft_ === fasady.b[DOM_WZORCOWY]) { if (i === 0) domWzorcowy(g, r, H((a[0] + r[1][0]) / 2, (a[1] + r[1][1]) / 2), z, hh, { s: ft_.s, atlas: fasady.s[ff[1]] }); return; } if (ff) { scianaFoto(g, a, r[(i + 1) % r.length], z, hh, ff); return; } g.sciana(mat, a, r[(i + 1) % r.length], z, hh, { ...sciany, drzwi: i === 0 || i === 2 ? Math.floor(h01(s * 77, i) * Math.max(1, Math.round(L / sciany.kom))) : -1, parter: b.z === 'i' && stary && lv > 1 && !dr && R > 1850 && h01(s * 19, i) < (zF ? .22 : .45) ? OKNO.sklep : typ }); });
    if (stary && !dr && !ft_ && b.v && r.length === 4) { const q = k => { const cx = (r[0][0] + r[2][0]) / 2, cy = (r[0][1] + r[2][1]) / 2; return r.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy); return [cx + (x - cx) * (1 + k / l), cy + (y - cy) * (1 + k / l)]; }); }, B = kol.map(v => Math.min(1, v * .5 + .5)), A = q(.12), C = q(.26); g.mur('tynk', A, hh - .55, hh - .28, { kol: B, od: hh - 9 }); g.mur('tynk', C, hh - .28, hh - .02, { kol: B, od: hh - 9 }); r.forEach((_, i) => { const j = (i + 1) % 4, P = (z, k, h) => [z[k][0], h, -z[k][1]]; g.poly('tynk', [P(C, j, hh - .28), P(C, i, hh - .28), P(A, i, hh - .28), P(A, j, hh - .28)], null, null, B); g.poly('tynk', [P(A, j, hh - .55), P(A, i, hh - .55), P(r, i, hh - .55), P(r, j, hh - .55)], null, null, B); }); if (lv > 1) { const D = q(.07); g.mur('tynk', D, od + ph - .08, od + ph + .12, { kol: B, od: hh - 9 }); } }
    const pw = R > 1880 && R < 1950 && !dr, bl = pw && h01(s * 41, 6) < .45, dm = dr ? 'gont' : bl ? 'blacha' : 'dach', dk = pw ? (bl ? [[.25, .25, .245], [.18, .185, .19], [.24, .2, .17]][(s * 7 | 0) % 3] : [[.27, .32, .36], [.21, .26, .3], [.33, .37, .39]][(s * 5 | 0) % 3]) : zF ? DACH_FOTO[fo.d] : dr ? [.52, .5, .48] : R < 2000 && b.k === 'house' && s > .5 ? [.6, .58, .56] : DACHY[((s * 5) | 0) % 5];
    if (rz) { domRzemiosla(g, [r[1], r[2]], [r[2], r[3]], sr, hh); wid.napisy = [[r[1], r[2], sr + 7.5]]; }
    // kamienice przy rynku mają kalenicę równoległą do ulicy
    if (zF && b.g && r.length === 4) { const [ax, ay, bx, by] = fo.e, mx = (ax + bx) / 2, my = (ay + by) / 2; let k = 0, m = 1e9; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, q = Math.hypot((r[i][0] + r[j][0]) / 2 - mx, (r[i][1] + r[j][1]) / 2 - my); if (q < m) { m = q; k = i; } }
      const o = [0, 1, 2, 3].map(i => r[(i + k) % 4]), gl = Math.hypot(o[2][0] - o[1][0], o[2][1] - o[1][1]), wy = Math.min(5.2, gl * .42), sp = wy / (gl / 2); g.dwuspad(dm, mat, o, hh, wy, dk, sciany.kol, .35); for (let i = 0; i < fo.u; i++) g.lukarna(o[0], o[1], (i + 1) / (fo.u + 1), hh, sp, kol, dk);
      for (const t of [.12, .86]) { if (t > .5 && L < 12) continue; const M = (i, j, q) => [o[i][0] + (o[j][0] - o[i][0]) * q, o[i][1] + (o[j][1] - o[i][1]) * q], A = M(0, 3, .58), B2 = M(1, 2, .58), x = A[0] + (B2[0] - A[0]) * t, y = A[1] + (B2[1] - A[1]) * t, q = prost(x, y, 1.5, .6, Math.atan2(o[1][1] - o[0][1], o[1][0] - o[0][0])); g.mur('tynk', q, hh + wy * .5, hh + wy + .8, { od: hh, kol: [.9, .88, .84] }); g.plaski('papa', q, hh + wy + .8, [.3, .3, .3]); }
      continue; }
    if (zF && fo.u && b.v) { const [ax, ay, bx, by] = fo.e, W2 = b.g ? Math.min(Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1])) / 2 : 0, sp = Math.max(.6, Math.min(1.1, b.g ? b.g / 10 / W2 : .85)); for (let i = 0; i < fo.u; i++) g.lukarna([ax, ay], [bx, by], (i + 1) / (fo.u + 1), hh, sp, kol, dk); }
    if (b.v) { g.dachF(dm, b.v, b.f, hh, dk, R < 1700 ? 1.25 : b.k === 'house' ? .85 : 1); if (b.g) { const G = b.g / 10 * (R < 1700 ? 1.25 : b.k === 'house' ? .85 : 1); for (const [i, j] of [[1, 2], [3, 0]]) { const a = r[i], c = r[j], w = Math.hypot(a[0] - c[0], a[1] - c[1]), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; g.poly(mat, [[a[0], hh, -a[1]], [c[0], hh, -c[1]], [m[0], hh + G, -m[1]]], [[0, 9], [w, 9], [w / 2, 9 + G]], null, sciany.kol); }
        // kominy
        if (b.k !== 'mod' && L > 5) { const t = .3 + s * .4, x = (r[0][0] + r[3][0]) / 2 * (1 - t) + (r[1][0] + r[2][0]) / 2 * t, y = (r[0][1] + r[3][1]) / 2 * (1 - t) + (r[1][1] + r[2][1]) / 2 * t, q = prost(x + .35, y + .3, .95, .7, Math.atan2(r[1][1] - r[0][1], r[1][0] - r[0][0])); g.mur('cegla', q, hh + G * .5, hh + G + .9, { od: hh }); g.plaski('papa', q, hh + G + .9, [.25, .25, .25]); }
      } if (stary && !dr && !b.g) g.cert = g.cert; if (b.c) g.plaski(dm, b.c.map(i => [b.v[i * 3] / 10, b.v[i * 3 + 1] / 10]), hh + b.v[b.c[0] * 3 + 2] / 10 * (b.k === 'house' ? .85 : 1), dk); }
    else { g.mur(mat, r, hh, hh + .55, { kol, od: hh - 9 }); g.plaski('papa', r, hh + .1, [.75, .76, .78]); }
  }
  g.H = H; g.atlas = i => fasady.s[i]; g.foto = (a, b, z0, z1, q) => scianaFoto(g, a, b, z0, z1, q); const auta = grod ? (g.cert = .5, osada(g, H), null) : rekwizyty(g, e, wid); zabytki(g, e, LM, H); if (R === 1979) stragany(g, H, dane.rynek + 1.4); mury(g, H, R);
  // mosty
  const przeprawy = [];
  for (const r of grod ? [] : dane.roads) if (r.b && !(R >= 1989 && Math.hypot(r.p[0] / 10 - 220.7, r.p[1] / 10 + 60.5) < 1) && /* most zamkowy ma własną bryłę */ (r.o || R >= 1950) && !(r.n === 'Aleksandra Gajkowicza' && R < 2015) && !(R < 1950 && r.n !== 'Most Świętojański' && Math.hypot(r.p[0] / 10 + 240, r.p[1] / 10 + 53) < 26)) { // kładki po bokach mostu są dzisiejsze
    const p = r.p, n = p.length, dl = Math.hypot(p[n - 2] - p[0], p[n - 1] - p[1]) / 10, A = [p[0] / 10, p[1] / 10], B = [p[n - 2] / 10, p[n - 1] / 10], ha = Math.max(H(...A), 1.6) + .12, hb = Math.max(H(...B), 1.6) + .12, u = [(B[0] - A[0]) / dl, (B[1] - A[1]) / dl], N = Math.max(3, dl / 8 | 0), w = r.w / 2 + .5, dw = R < 1850; g.cert = R > 2000 ? .5 : 0; przeprawy.push([A, B]);
    const P = (t, s, dh) => { const h = ha + (hb - ha) * t + Math.sin(t * Math.PI) * Math.min(1.6, dl * .03) + dh; return [A[0] + (B[0] - A[0]) * t - u[1] * s, h, -(A[1] + (B[1] - A[1]) * t + u[0] * s)]; }, k = dw ? [.8, .7, .6] : [.9, .9, .88], mt = dw ? 'drewno' : 'papa', ms = dw ? 'drewno' : 'tynk';
    if (r.n === 'Most Świętojański' && !dw && R < 1950) { // jeden murowany łuk między przyczółkami, jak na pocztówce
      const M = 24, luk = t => t < .27 || t > .73 ? -2 : .3 + Math.sqrt(1 - ((t - .5) / .23) ** 2) * (Math.min(ha, hb) - .3 - .75 + .6), kam2 = [.86, .82, .74];
      for (let i = 0; i < M; i++) { const a = i / M, b = (i + 1) / M, la = luk(a), lb = luk(b), Z = (t, s, h) => { const p = P(t, s, 0); return [p[0], h, p[2]]; }; g.poly('papa', [P(a, -w, 0), P(b, -w, 0), P(b, w, 0), P(a, w, 0)], null, null, [.9, .9, .88]); g.poly('tynk', [Z(a, -w, la), Z(b, -w, lb), P(b, -w, .15), P(a, -w, .15)], null, null, kam2); g.poly('tynk', [Z(b, w, lb), Z(a, w, la), P(a, w, .15), P(b, w, .15)], null, null, kam2); g.poly('tynk', [Z(a, w, la), Z(b, w, lb), Z(b, -w, lb), Z(a, -w, la)], null, null, [.6, .57, .52]);
        for (const s of [-w + .1, w - .1]) { const c = P(a, s, 0), e = P(b, s, 0); if (i % 2 === 0) g.mur('blacha', prost(c[0], -c[2], .07, .07), c[1], c[1] + 1.05, { kol: [.2, .21, .21] }); for (const q of [.55, 1]) for (const f of [1, -1]) { const v = [[c[0], c[1] + q, c[2]], [e[0], e[1] + q, e[2]], [e[0], e[1] + q + .06, e[2]], [c[0], c[1] + q + .06, c[2]]]; g.poly('blacha', f > 0 ? v : v.reverse(), null, null, [.2, .21, .21]); } } }
      continue; }
    if (r.n === 'Aleksandra Gajkowicza' && dl > 100) { kladkaPoplawy(g, H); continue; }
    if (r.n === 'Most Benedyktyński' && R > 2000) { mostSwietojanski(g, P, w, Math.atan2(u[1], u[0]), dl, false); continue; }
    if (r.n === 'Most Świętojański' && R > 2000) { mostSwietojanski(g, P, w, Math.atan2(u[1], u[0]), dl); continue; }
    const kat = Math.atan2(u[1], u[0]), stal = dw ? k : [.34, .36, .37], mb = dw ? 'drewno' : 'blacha', listwa = (a, b, s, h0, h1, m, kl) => { const v = [P(a, s, h0), P(b, s, h0), P(b, s, h1), P(a, s, h1)]; g.poly(m, v, [[0, 9], [8, 9], [8, 9 + h1 - h0], [0, 9 + h1 - h0]], null, kl); if (m === 'blacha') g.poly(m, [...v].reverse(), null, null, kl); };
    for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; g.poly(mt, [P(a, -w, 0), P(b, -w, 0), P(b, w, 0), P(a, w, 0)], null, null, k);
      for (const s of [-w, w]) { listwa(a, b, s, -.6, .12, ms, k); for (const h of [.55, 1]) listwa(a, b, s, h, h + .09, mb, stal); // pomost, poręcz i przeciąg
        const ile = Math.max(2, Math.round(dl / N / 2)); for (let j = 0; j < ile; j++) { const c = P(a + (b - a) * j / ile, s, 0); g.mur(mb, prost(c[0], -c[2], .1, .1, kat), c[1], c[1] + 1.05, { kol: stal }); } }
      if (i && i % 2 === 0) { const c = P(a, 0, 0);
        if (dw) { for (const s of [-w + .5, 0, w - .5]) { const q = P(a, s, 0); g.mur('drewno', prost(q[0], -q[2], .45, .45, kat), -3, c[1] - .1, { kol: k, od: -9 }); } g.mur('drewno', prost(c[0], -c[2], .5, r.w + .6, kat), c[1] - .55, c[1] - .15, { kol: k }); }
        else g.mur('tynk', prost(c[0], -c[2], .9, r.w, kat), -3, c[1] - .1, { kol: k, od: -9 }); } } }
  const trzciny = grod ? null : rzeka(g, H, e, przeprawy);
  if (syn) wid.push({ p: SYN_OBRYS.flatMap(([x, y]) => [x * 10, y * 10]), x: SYN_OBRYS[0][0], yy: SYN_OBRYS[0][1], z: 's' }); // obrys dla cienia i spaceru
  if (R > 2000) for (const o of [...OBRYS_J, ...OBRYS_P, ...OBRYS_A, ...OBRYS_K, ...OBRYS_S]) wid.push({ p: o.flatMap(([x, y]) => [x * 10, y * 10]), x: o[0][0], yy: o[0][1], z: 's' }); // kościoły szersze niż obrys z mapy
  const gr = g.siatki(MAT), wiezaDzw = g.dzw?.siatki(MAT); if (wiezaDzw) { wiezaDzw.name = 'dzwonnica'; gr.add(wiezaDzw); } if (g.wieza) { const w = g.wieza.siatki(MAT); w.name = 'wieza'; gr.add(w); } if (g.dachRemizy) { const d = g.dachRemizy.siatki(MAT); d.name = 'dachRemizy'; gr.add(d); } if (syn) gr.add(synagoga(H, R)); if (R >= 2004) gr.add(pomnikZydowski(H)); if (R >= 1970) gr.add(kino(H, R)); if (R >= 1979) gr.add(kaplica(H, R)); if (R > 2000) gr.add(zamekNowy(H, dane), szpital(H, dane), jozef(H), piotr(H), archiwum(H), krzyzKosciol(H), dzwonnicaKrzyza(H), cmentarz(H, dane)); if (trzciny) gr.add(trzciny); if (grod) gr.add(obcy(H)); if (R >= 1974 && ALEJA) gr.add(alejki(H, R, ALEJA.p)); if (R >= 2020) gr.add(mozaika(H)); if (R >= 1970) gr.add(fontannaRynek(H, R)); if (wOgrodku(R)) gr.add(ogrodek(H), drzewaOgrodka(R === 1945)); if (R >= 1970) gr.add(amfiteatr(H, R > 2000)); if (R >= 1600) gr.add(portale(H, R)); if (R >= 1970 && R < 2000) gr.add(dworzec(H, R)); for (const [a, b, h, t = 'DOM RZEMIOSŁA'] of [...wid.napisy || [], ...g.napisy || []]) gr.add(napisNaScianie(a, b, h, t)); if (auta?.length) { const a = auta3d(auta, H); a.name = 'auta'; gr.add(a); } if (e.rok > 2000 && ulica.kw.length) gr.add(krawezniki(), oznakowanie()); else if (e.rok === 1995 && ulica.kw.length) gr.add(krawezniki()); else if (e.chodnik && ulica.kw.length) gr.add(krawezniki((q, zn) => zn && naRynku(q[0], q[1]))); if (R > 2000 || R === 1939 || R === 1914) gr.add(szpaler(R < 2000)); gr.traverse(o => { if (o.isMesh) o.customDepthMaterial = undefined; }); return { zdjecia: !!fasady, gr, wid };
}

// ---------- stan i zmiana roku ----------
let epoka, tryb = 'lot', ladow = 0; const st = { yaw: 0, pit: 0, x: 0, y: 0, h: 0 };
const kontr = new T.OrbitControls(kam, gl.domElement); Object.assign(kontr, { enableDamping: true, dampingFactor: .07, maxPolarAngle: 1.49, minDistance: 12, maxDistance: 1100, rotateSpeed: .6,
  // jak w mapach: lewy przycisk i jeden palec przesuwają, prawy i dwa palce obracają, zoom idzie w kursor
  zoomToCursor: true, screenSpacePanning: false, mouseButtons: { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE }, touches: { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_ROTATE } });
const cel = (x, y, h = 0) => new T.Vector3(x, H(x, y) + h, -y);
let przelot = null;
function lec(poz, na, ms = 1800) { if (!RUCH || ms === 0) { kam.position.copy(poz); kontr.target.copy(na); przelot = null; kontr.update(); return; } przelot = { a: kam.position.clone(), b: poz, c: kontr.target.clone(), d: na, t: 0, ms }; }
const wys = () => kam.aspect < 1 ? 1.35 : 1;
const widokOg = ms => { const t = cel(0, 60, 4), k = wys(); lec(new T.Vector3(175 * k, 130 * k + 6, 205 * k), t, ms); };
// link w pasku przeglądarki: otwarte miejsce albo wnętrze i rok, np. `?widok=dworzec#1995`, `?wejdz=kino#2026`; przy starcie zmienia się tylko rok, żeby nie zgubić parametrów z linku
let obiekt = null;
function adres() { const u = new URL(location.href); if (poZaladowaniu) { u.searchParams.delete('widok'); u.searchParams.delete('wejdz'); if (wn) u.searchParams.set('wejdz', wn.nazwa); else if (obiekt) u.searchParams.set('widok', obiekt); } u.hash = epoka.rok; if (u.href !== location.href) history.replaceState(null, '', u); }
async function ustaw(rok, szybko) {
  const e = EPOKI.find(q => q.rok === rok) || EPOKI.at(-1), nr = ++ladow; if (epoka === e) return;
  document.querySelectorAll('#os button').forEach(b => { const o = +b.dataset.r === e.rok; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); naSrodek(!szybko && RUCH);
  if (!szybko && RUCH) { $('zaslona').firstElementChild.textContent = pamiec[e.rok] ? '' : e.mono; $('zaslona').style.opacity = 1; await new Promise(r => setTimeout(r, 290)); } if (nr !== ladow) return;
  try { await niebo(e.niebo); } catch { /* bez nieba też działa */ } if (nr !== ladow) return;
  if (e.rok > 2000 || e.chodnik) { await wczytajUlice(); if (nr !== ladow) return; if (e.rok > 2000 && !fasady) dograjFasady(); }
  const p = pamiec[e.rok] ||= buduj(e); if (bieg) scena.remove(bieg.gr); bieg = p; scena.add(p.gr); epoka = e;
  maluj(e, p.wid); wsp.uSnieg.value = e.snieg || 0; wsp.uOdb.value = e.rok > 2000 ? .27 : 0; wsp.uNoc.value = e.niebo === 'noc' ? 1 : 0; koniecFilmu(false); $('met').hidden = e.rok !== 1868; $('gal').hidden = e.rok !== 1979; $('miej').hidden = true; $('wej').hidden = $('osN').hidden = true; zdejmijOsade(); wyjdz(); gZamknij(); zamknijWykop(false); $('podW').hidden = e.rok !== 2026; $('mapa').hidden = true; wsp.uSzary.value = e.szary || (e.ruiny ? .25 : 0); scena.userData.grunt.uZima.value = e.zima ? 1 : e.ogien ? .6 : 0; scena.userData.grunt.uDzis.value = e.rok > 2000 || e.rok === 1995 ? 1 : 0; scena.userData.grunt.uPlyty.value = e.chodnik ? 1 : 0;
  ustawWode(); $('woda0').hidden = $('woda1').hidden = $('woda2').hidden = !e.powodz; wodaM.color.set(e.powodz ? 0x3d3a2c : e.zima ? 0x2a3335 : 0x24332f);
  MAT.gruz.emissiveIntensity = e.ogien ? .28 : 0; drzewa.l.visible = !e.zima && !e.ruiny; drzewa.z.visible = !drzewa.l.visible; for (const g of [drzewa.l, drzewa.z]) for (const m of g.children) m.count = m.userData.ile[e.rok > 1850 && e.rok < 1950 ? 0 : 1]; dym.visible = !!(e.dym || e.ogien); maLiscie();
  przywroc(); for (const g of [drzewa.l, drzewa.z]) for (const m of g.children) karczuj(m, e.rok < 1400); const bezCerkwi = e.rok < 1905 || e.rok >= 1925; for (const g of [drzewa.l, drzewa.z]) for (const m of g.children) schowaj(m, !bezCerkwi);
  if (e.rok >= 1970) for (const g of [drzewa.l, drzewa.z]) for (const m of g.children) przesadz(m, e.rok < 2000);
  siatkaKol = null; $('opisH').textContent = e.karta || e.tytul; menu(false); $('rokB').firstElementChild.textContent = e.n || e.rok; $('rokB').lastElementChild.textContent = e.rok === 2026 ? 'Dziś' : ''; $('osW').disabled = e === EPOKI[0]; $('osD').disabled = e === EPOKI.at(-1); $('opisT').textContent = e.tekst; $('opisR').textContent = ''; $('miej').hidden = $('wej').hidden = $('karta').hidden = true; zamknijKarte(); linki(e, e.zrodla); if (obiekt && !wEpoce(obiekt)) obiekt = null; adres(); document.title = `Pułtusk ${e.n || e.rok}: ${e.tytul}`;
  gl.shadowMap.needsUpdate = true; wsp.uWzrost.value = szybko || !RUCH ? 1 : 0; $('zaslona').style.opacity = 0; $('tFoto').hidden = e.rok < 1400; document.body.classList.toggle('grod', e.rok < 1400); if (foto) epokiFoto(); if (tryb === 'spacer') st.h = podloga(st.x, st.y);
  if (!foto && tryb === 'lot') { if (e.widok && !wKadrze(e.widok)) { miejsce(e.widok, szybko ? 0 : undefined); $('opisH').textContent = e.karta || e.tytul; $('opisT').textContent = e.tekst; $('karta').hidden = true; linki(e, e.zrodla); obiekt = null; adres(); } }
  zwin(true);
  legenda(e);
}
function maLiscie() { cienOk = 0; }
function zwin(o) { document.body.classList.remove('bezOpisu', 'osOtw'); $('rokB').setAttribute('aria-expanded', false); $('opis').classList.toggle('zwin', o); $('opisX').setAttribute('aria-expanded', !o); }
const wKadrze = k => { const m = MIEJSCA[k], v = new T.Vector3(m.p[0], H(m.p[0], m.p[1]) + 3, -m.p[1]), d = v.distanceTo(kam.position); kam.updateMatrixWorld(); v.project(kam); return poZaladowaniu && d < 600 && v.z < 1 && Math.abs(v.x) < .7 && Math.abs(v.y) < .6; };
let poZaladowaniu = false;
const LEGENDA = [...document.querySelectorAll('#legenda span')], LEGENDA_STD = LEGENDA.map(s => s.textContent);
const legenda = e => LEGENDA.forEach((s, i) => { s.textContent = e.rok < 1400 ? ['położenie z wykopalisk, wygląd przybliżony', '', 'domyślne: chaty, wał, most'][i] : LEGENDA_STD[i]; s.hidden = !s.textContent; });
// w czasach osady wzgórze i przedpole bramy są bez drzew
function karczuj(m, tak) {
  const u = m.userData; if (!u.wzg) { const M = new T.Matrix4(); u.wzg = []; const a = m.instanceMatrix.array; for (let i = 0; i < m.instanceMatrix.count; i++) { m.getMatrixAt(i, M); if (wOsadzie(M.elements[12], -M.elements[14], 14)) u.wzg.push([i, a.slice(i * 16, i * 16 + 16)]); } }
  if (!u.wzg.length) return; for (const [i, org] of u.wzg) if (tak) m.instanceMatrix.array.fill(0, i * 16, i * 16 + 12); else m.instanceMatrix.array.set(org, i * 16); m.instanceMatrix.needsUpdate = true;
}
// na widowni i scenie amfiteatru nie ma drzew
function przesadz(m, plac) { const E = new T.Matrix4(); let zmiana = false; for (let i = 0; i < m.instanceMatrix.count; i++) { m.getMatrixAt(i, E); if ((naAmfiteatrze(E.elements[12], -E.elements[14]) || przyPortalu(E.elements[12], -E.elements[14]) || (plac && (naPlacu(E.elements[12], -E.elements[14]) || podPergola(E.elements[12], -E.elements[14], 2))))) { const u = m.userData; u.przed ||= m.instanceMatrix.array.slice(); m.instanceMatrix.array.fill(0, i * 16, i * 16 + 12); zmiana = true; } } if (zmiana) m.instanceMatrix.needsUpdate = true; }
// drzewa z dzisiejszej mapy, które zasłaniałyby cerkiew, są na czas jej istnienia zmniejszane do zera
function schowaj(m, tak) {
  const u = m.userData; if (!u.pelne) { const M = new T.Matrix4(); u.pelne = m.instanceMatrix.array.slice(); u.kolo = []; for (let i = 0; i < m.instanceMatrix.count; i++) { m.getMatrixAt(i, M); const x = M.elements[12], y = -M.elements[14]; if (x > CERKIEW[0] - 55 && x < CERKIEW[0] + 35 && y > CERKIEW[1] - 115 && y < CERKIEW[1] + 25) u.kolo.push(i); } }
  if (!u.kolo.length) return; m.instanceMatrix.array.set(u.pelne); if (tak) for (const i of u.kolo) m.instanceMatrix.array.fill(0, i * 16, i * 16 + 12); m.instanceMatrix.needsUpdate = true;
}
function linki(e, zr) { $('linki').replaceChildren(...[e.foto, ...zr.map(z => ZRODLA[z])].map(([n, u]) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; return a; })); }
function zamknijKarte() { $('opis').classList.remove('zKarta'); $('mKarta').textContent = 'Karta obiektu'; $('kartaT').hidden = true; $('mKarta').setAttribute('aria-expanded', 'false'); }
$('mKarta').onclick = e => {
  if (!$('kartaT').hidden) return zamknijKarte();
  const K = KARTY[e.currentTarget.dataset.k], el = (tag, t, cls) => { const x = document.createElement(tag); x.textContent = t; if (cls) x.className = cls; return x; };
  const wiersz = (a, b, cls, opis) => { const li = el('li', ''), z = el('b', a, cls); if (opis) z.title = opis; li.append(z, el('span', b)); return li; };
  const os = el('ul', ''), de = el('ul', ''); os.append(...K.os.map(([a, b]) => wiersz(a, b, 'rok')));
  de.append(...K.detale.map(([l, t]) => wiersz(l, t, 'lit l' + l, SKALA[l])));
  const uzyte = [...new Set(K.detale.map(d => d[0]))].sort().map(l => `${l}: ${SKALA[l]}`).join(' · ');
  $('kartaT').replaceChildren(el('h3', 'Dzieje'), os, el('h3', 'Jak pewny jest model'), de, el('small', uzyte)); $('kartaT').hidden = false; e.currentTarget.setAttribute('aria-expanded', 'true'); e.currentTarget.textContent = 'Zamknij kartę'; $('opis').classList.add('zKarta');
};
function miejsce(k, ms, stoj) { obiekt = k; adres(); const m = MIEJSCA[k], [x, y, h] = m.p, [r, w, a] = m.kam; $('podW').hidden = true; $('opisH').textContent = m.n; $('opisT').textContent = m.t; $('miej').hidden = !m.gal; $('mMiej').dataset.k = m.gal || ''; $('wej').hidden = !m.wejscie || !wpuszcza(m.wejscie, epoka.rok); $('osN').hidden = k !== 'zamek' || epoka.rok !== 2026 || !!nalozona; zamknijKarte(); $('karta').hidden = !KARTY[k]; $('mKarta').dataset.k = k; $('mWej').dataset.k = m.wejscie || ''; $('opisR').textContent = m.r[epoka.rok] ? `${epoka.rok}: ${m.r[epoka.rok]}` : ''; linki(epoka, k === 'cerkiew' ? ['cerkiew', 'cerkiewFoto'] : k === 'wieza' ? ['ratusz'] : k === 'zamek' ? ['zamek'] : ['wiki']); zwin(false);
  if (stoj) return; if (tryb === 'spacer') przelacz('lot'); zwin(false); const s = kam.aspect < 1 ? 1.45 : 1; lec(new T.Vector3(x + Math.cos(a) * r * s, H(x, y) + w * s + 4, -y + Math.sin(a) * r * s), cel(x, y, h * .38), ms); }

// ---------- osada z XIII w. na dzisiejszym mieście ----------
let nalozona = null;
function silaOsady(v) { $('osada0').querySelector('input').value = v; nalozona?.sila(v); }
function zdejmijOsade() { if (!nalozona) return; nalozona.usun(); nalozona = null; $('osada0').hidden = true; }
async function nalozOsade() {
  if (epoka.rok !== 2026) await ustaw(2026); if (nalozona || epoka.rok !== 2026) return;
  const m = await import('./nakladka.js').catch(() => null); if (!m || nalozona || epoka.rok !== 2026) return;
  nalozona = m.nakladka(H); scena.add(nalozona.g); silaOsady(tryb === 'spacer' ? .45 : .85); $('osada0').hidden = false; $('osN').hidden = true; zwin(true);
  if (tryb === 'lot') { const k = kam.aspect < 1 ? 1.5 : 1; lec(new T.Vector3(226, 14 + 112 * k, 148 + 62 * k), cel(220, -146), 1600); }
}
$('osada0').querySelector('input').oninput = e => nalozona?.sila(+e.target.value);
$('osX').onclick = zdejmijOsade; $('mOsN').onclick = nalozOsade; $('mOsM').onclick = () => { menu(false); if (tryb === 'spacer') przelacz('lot'); nalozOsade(); };

// ---------- spacer ----------
let siatkaKol = null; const KL = {};
// punkt na ziemi (lub tafli wody) pod kursorem: idziemy promieniem, aż zejdzie pod teren
const promien = new T.Raycaster(), mysz = new T.Vector2();
let klikCzas = 0; // pojedyncze kliknięcie czeka chwilę, bo dwuklik to podlot
// miejsce z listy, którego bryłę kliknięto: pierwsza trafiona ściana, potem najbliższe miejsce w jego zasięgu; zwykły dom daje null
function obiektPod(cx, cy) {
  promien.setFromCamera(mysz.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2), kam); const t = promien.intersectObject(bieg.gr, true).find(q => q.object.visible); if (!t) return null;
  const x = t.point.x, y = -t.point.z; if (t.point.y < H(x, y) + .3) return null; let naj = 1, w = null;
  for (const k in MIEJSCA) { if (!wEpoce(k)) continue; const { p, kam: [r] } = MIEJSCA[k], d = Math.hypot(x - p[0], y - p[1]) / Math.min(22, Math.max(4, r * .36)); if (d < naj) { naj = d; w = k; } } return w;
}
function naZiemi(cx, cy) {
  promien.setFromCamera(mysz.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2), kam); const { origin: o, direction: d } = promien.ray, p = new T.Vector3();
  for (let t = 1; t < 2500; t += Math.max(.5, t * .01)) { p.copy(d).multiplyScalar(t).add(o); if (p.y <= Math.max(H(p.x, -p.z), woda.position.y)) return p; }
  return null;
}
// cel kamery zostaje nad miastem, żeby nie dało się odlecieć w puste pole
const OBSZAR = { x0: -750, x1: 650, z0: -1520, z1: 500 }, popr = new T.Vector3();
function wObszarze() { const t = kontr.target; popr.set(T.MathUtils.clamp(t.x, OBSZAR.x0, OBSZAR.x1) - t.x, 0, T.MathUtils.clamp(t.z, OBSZAR.z0, OBSZAR.z1) - t.z); if (popr.x || popr.z) { t.add(popr); kam.position.add(popr); } }
function klawiszeLotu(dt) {
  if (!$('galeria').hidden) return; const f = (KL.KeyW || KL.ArrowUp ? 1 : 0) - (KL.KeyS || KL.ArrowDown ? 1 : 0), b = (KL.KeyD || KL.ArrowRight ? 1 : 0) - (KL.KeyA || KL.ArrowLeft ? 1 : 0); if (!f && !b) return;
  przelot = null; const az = kontr.getAzimuthalAngle(), v = Math.max(25, kam.position.distanceTo(kontr.target)) * (KL.ShiftLeft || KL.ShiftRight ? 1.8 : .7) * dt, dx = (-Math.sin(az) * f + Math.cos(az) * b) * v, dz = (-Math.cos(az) * f - Math.sin(az) * b) * v;
  kontr.target.x += dx; kontr.target.z += dz; kam.position.x += dx; kam.position.z += dz;
}
function podlec(p) { const o = kam.position.clone().sub(kontr.target), d = o.length(); o.setLength(Math.max(35, d * .45)); lec(p.clone().add(o), p, 900); }
$('kompas').onclick = () => { // najpierw na północ, przy kolejnym dotknięciu widok startowy
  const o = kam.position.clone().sub(kontr.target); if (Math.abs(kontr.getAzimuthalAngle()) < .05) return widokOg();
  lec(kontr.target.clone().add(new T.Vector3(0, o.y, Math.hypot(o.x, o.z))), kontr.target.clone(), 700);
};
const kolizja = (x, y) => { if (!siatkaKol) { siatkaKol = new Map(); for (const b of bieg.wid) { let a = 1e9, c = 1e9, d2 = -1e9, f = -1e9; for (let i = 0; i < b.p.length; i += 2) { a = Math.min(a, b.p[i]); d2 = Math.max(d2, b.p[i]); c = Math.min(c, b.p[i + 1]); f = Math.max(f, b.p[i + 1]); } for (let i = Math.floor(a / 200 - .1); i <= d2 / 200 + .1; i++) for (let j = Math.floor(c / 200 - .1); j <= f / 200 + .1; j++) { const k = i + ',' + j; siatkaKol.has(k) || siatkaKol.set(k, []); siatkaKol.get(k).push(b.p); } } }
  const X = x * 10, Y = y * 10, m = 5; for (const p of siatkaKol.get(Math.floor(X / 200) + ',' + Math.floor(Y / 200)) || []) { let w = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[i], ay = p[i + 1], bx = p[j], by = p[j + 1]; if ((ay > Y) !== (by > Y) && X < (bx - ax) * (Y - ay) / (by - ay) + ax) w = !w; const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(X - ax - dx * t, Y - ay - dy * t) < m) return true; } if (w) return true; } return false; };
// stan wody 1979 liczony od zwykłego lustra Narwi: 0 to rzeka w korycie, wyżej woda rozlewa się po terenie
function ustawWode(stan) {
  const p = epoka?.powodz, model = p ? dane.rynek + p : 0, v = stan ?? model; woda.position.y = p ? v : 0; wsp.uWoda.value = p && v > .05 ? v : -99; if (!p) return;
  const k = MIEJSCA.kolegiata.p, g = zalane(k[0], k[1], v) ? v - H(k[0], k[1]) : 0, m = x => x.toFixed(1).replace('.', ',');
  const opis = v < .05 ? 'Narew w korycie' : g > .05 ? `${m(g)} m przy kolegiacie` : `+${m(v)} m nad Narwią`;
  for (const id of ['woda0', 'woda1', 'woda2']) { const [we, wy] = [$(id).querySelector('input'), $(id).querySelector('output')]; we.min = 0; we.max = (model + .6).toFixed(2); we.value = v; wy.textContent = opis; }
}
for (const id of ['woda0', 'woda1', 'woda2']) $(id).querySelector('input').oninput = e => ustawWode(+e.target.value);
const podloga = (x, y) => Math.max(H(x, y), epoka?.rok >= 1989 ? naMoscieZamku(H, x, y) ?? -9 : -9, epoka?.rok >= 2015 ? naKladce(H, x, y) ?? -9 : -9, epoka?.powodz && zalane(x, y, woda.position.y) ? woda.position.y - .55 : -9) + 1.72;
const naMoscie = (x, y) => dane.roads.some(r => { if (!r.b) return false; for (let i = 0; i + 3 < r.p.length; i += 2) { const ax = r.p[i] / 10, ay = r.p[i + 1] / 10, dx = r.p[i + 2] / 10 - ax, dy = r.p[i + 3] / 10 - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * t, y - ay - dy * t) < r.w / 2 + 1) return true; } return false; });
const wolne = (x, y) => !wFontannie(epoka.rok, x, y) && !(epoka.rok >= 1989 && murMostu(x, y)) && !(epoka.rok >= 2000 && naPlocie(x, y)) && x > x0 + 20 && x < X1 - 20 && y > y0 + 20 && y < Y1 - 20 && !kolizja(x, y) && !(epoka.rok >= 1970 && epoka.rok < 2000 && (wDworcu(x, y) || (epoka.rok >= 1990 && wPergoli(x, y)))) && !(epoka.rok >= 1600 && wPortalu(x, y, epoka.rok)) && (epoka.powodz || H(x, y) > .35 || naMoscie(x, y));
// najbliższe miejsce, na którym da się stanąć; jeśli pod środkiem widoku stoi budynek, to kawałek od niego, żeby nie patrzeć nosem w ścianę
function gdzieStanac(x, y, od) { // od: kierunek ku kamerze, od niego zaczynamy szukać
  if (wolne(x, y)) return [x, y];
  for (const luz of [10, 6, 0]) for (let r = 2; r <= 150; r += 2) for (let i = 0, n = Math.ceil(r * 2); i < n; i++) { const a = od + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / n * 2 * Math.PI, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (wolne(u, v) && (!luz || [0, 1, 2, 3, 4, 5, 6, 7].every(k => wolne(u + Math.cos(k * .785) * luz, v + Math.sin(k * .785) * luz)))) return [u, v]; }
  return [44, 17];
}
let zGory = null; // odsunięcie kamery sprzed spaceru, żeby wrócić nad to samo miejsce
function przelacz(t) { const byl = tryb === 'spacer'; tryb = t; const s = t === 'spacer'; document.body.classList.toggle('sp', s); $('tLot').classList.toggle('on', !s); $('tSpacer').classList.toggle('on', s); $('widok').title = s ? 'Widok z góry' : 'Spacer po mieście'; $('widok').setAttribute('aria-label', $('widok').title); kontr.enabled = !s; $('galka').hidden = true; $('etykiety').hidden = s; zwin(true); if (nalozona && s !== byl) silaOsady(s ? .45 : .85); const skad = przelot ? przelot.d : kontr.target, kat = przelot ? Math.atan2(przelot.b.x - skad.x, przelot.b.z - skad.z) : kontr.getAzimuthalAngle(); if (s && !byl) zGory = (przelot ? przelot.b : kam.position).clone().sub(skad); const [sx, sy] = s ? gdzieStanac(skad.x, -skad.z, Math.atan2(-Math.cos(kat), Math.sin(kat))) : [0, 0]; przelot = null; st.cel = null; kam.fov = s ? 66 : 50; kam.near = s ? .15 : 1; rozm(); maLiscie();
  if (s) { Object.assign(st, { x: sx, y: sy, yaw: Math.hypot(sx - skad.x, sy + skad.z) > 1 ? Math.atan2(sx - skad.x, -skad.z - sy) : kat, pit: .05 }); st.h = podloga(st.x, st.y); const p = $('pomoc'); p.textContent = epoka.powodz ? 'Woda sięga tu ponad pas. Patrzysz jak z łodzi.' : DOTYK ? 'Lewym kciukiem idziesz, prawym się rozglądasz. Stuknij w ziemię, żeby tam podejść.' : 'WASD lub kliknięcie w ziemię: idziesz. Shift: szybciej. Myszą się rozglądasz.'; p.hidden = false; setTimeout(() => p.hidden = true, 3800); } else if (byl && zGory) { const c = cel(st.x, st.y, 3); lec(c.clone().add(zGory), c, 0); } else widokOg(0); }
const rusz = { x: 0, y: 0 };
// gałka pojawia się tam, gdzie dotkniesz lewej połowy ekranu, i znika po puszczeniu; prawa połowa to rozglądanie
const lewy = e => e.pointerType === 'touch' && e.clientX < innerWidth / 2;
{ const g = $('galka'), b = g.firstElementChild; let id = null, x0, y0; const k = e => { if (e.pointerId !== id) return; id = null; rusz.x = rusz.y = 0; g.hidden = true; b.style.transform = ''; };
  gl.domElement.addEventListener('pointerdown', e => { if ((tryb === 'spacer' || wn) && id === null && lewy(e)) { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; } });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = (e.clientX - x0) / 46, y = (e.clientY - y0) / 46; const l = Math.hypot(x, y); if (g.hidden && l < .2) return; if (l > 1) { x /= l; y /= l; } g.hidden = false; g.style.transform = `translate(${x0 - 60}px,${y0 - 60}px)`; b.style.transform = `translate(${x * 34}px,${y * 34}px)`; rusz.x = x; rusz.y = y; });
  addEventListener('pointerup', k); addEventListener('pointercancel', k); }
{ let id = null, px, py; const c = gl.domElement; c.addEventListener('pointerdown', e => { if ((tryb === 'spacer' || wn) && id === null && !lewy(e)) { id = e.pointerId; px = e.clientX; py = e.clientY; } przelot = null; }); addEventListener('pointermove', e => { if (e.pointerId !== id || (tryb !== 'spacer' && !wn)) return; const o = wn ? wn.st : st; if (Math.abs(e.clientX - px) + Math.abs(e.clientY - py) > 4) st.cel = null; const c = wn?.blisko ? .35 : 1; o.yaw += (e.clientX - px) * .0042 * c; o.pit = Math.max(-1.2, Math.min(1.35, o.pit + (e.clientY - py) * .0036 * c)); px = e.clientX; py = e.clientY; }); const k = e => { if (e.pointerId === id) id = null; }; addEventListener('pointerup', k); addEventListener('pointercancel', k); }
addEventListener('keydown', e => { KL[e.code] = 1; if (e.code.startsWith('Arrow') && !foto && $('galeria').hidden) e.preventDefault(); }); addEventListener('keyup', e => delete KL[e.code]); addEventListener('blur', () => { for (const k in KL) delete KL[k]; });
function idz(dt) { if (film) return; let f = (KL.KeyW || KL.ArrowUp ? 1 : 0) - (KL.KeyS || KL.ArrowDown ? 1 : 0) - rusz.y, b = (KL.KeyD || KL.ArrowRight ? 1 : 0) - (KL.KeyA || KL.ArrowLeft ? 1 : 0) + rusz.x; let l = Math.hypot(f, b); if (l > 1) { f /= l; b /= l; } const v = (KL.ShiftLeft || KL.ShiftRight ? 9 : 4.6) * dt, s = Math.sin(st.yaw), c = Math.cos(st.yaw); let dx = (-s * f + c * b) * v, dy = (c * f + s * b) * v;
  if (l > .02) st.cel = null; else if (st.cel) { const ex = st.cel.x - st.x, ey = st.cel.y - st.y, d = Math.hypot(ex, ey); if (d < .6 || st.cel.stoi > .6) st.cel = null; else { const k = Math.min(d, v) / d; dx = ex * k; dy = ey * k; l = 1; } }
  const px = st.x, py = st.y;
  if (l > .02) { if (wolne(st.x + dx, st.y + dy)) { st.x += dx; st.y += dy; } else if (wolne(st.x + dx, st.y)) st.x += dx; else if (wolne(st.x, st.y + dy)) st.y += dy; }
  if (st.cel) st.cel.stoi = Math.hypot(st.x - px, st.y - py) < v * .2 ? st.cel.stoi + dt : 0; // ściana na drodze: zatrzymaj się
  const w = epoka.rok >= 1600 && uWejscia(st.x, st.y, epoka.rok); // podejście pod portal: schodzimy do piwnic
  if (w && !wn) { przedPortalem(w.nazwa); wejdz('piwnice', w.nazwa); } // po wyjściu stoimy przed wejściem, tyłem do niego
  let z = podloga(st.x, st.y); if (H(st.x, st.y) < 2.2 && naMoscie(st.x, st.y)) z = Math.max(z, 1.9 + 1.72); st.h += (z - st.h) * Math.min(1, dt * 9); st.krok = (st.krok || 0) + l * dt * 7.5; if (!w) kroki(st.x, st.y, epoka.powodz && H(st.x, st.y) < woda.position.y ? 'woda' : epoka.zima ? 'snieg' : epoka.rok < 1400 ? 'ziemia' : 'bruk'); kam.position.set(st.x, st.h + (RUCH ? Math.sin(st.krok) * .022 : 0), -st.y); const cp = Math.cos(st.pit); kam.lookAt(st.x - Math.sin(st.yaw) * cp, st.h + Math.sin(st.pit), -(st.y + Math.cos(st.yaw) * cp)); }

// ---------- stare zdjęcia w tym samym kadrze co model ----------
const skok = $('skok');
function pokazMiniature(nr) {
  const z = zdjecia[nr];
  if (!z) return;
  const img = skok.querySelector('img');
  skok.hidden = true;
  img.onload = () => { skok.hidden = false; };
  img.src = U(`foto/${z.i}.jpg`);
  skok.title = `${z.t}, ${z.d}`;
  skok.setAttribute('aria-label', 'Przenieś się tutaj — ' + skok.title);
  skok.querySelector('span').textContent = z.k + ' ↗';
  skok.onclick = () => {
    otworz(nr);
    $('fotoS').focus();
  };
}
let foto = null; const pinT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), k = (r, kol) => { x.fillStyle = kol; x.beginPath(); x.arc(64, 56, r, 0, 7); x.fill(); };
  x.fillStyle = '#e8bf62'; x.beginPath(); x.moveTo(36, 90); x.lineTo(64, 126); x.lineTo(92, 90); x.fill(); k(54, '#e8bf62'); k(48, '#0f2421');
  x.strokeStyle = '#f3ead6'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); x.roundRect(36, 44, 56, 36, 7); x.moveTo(50, 44); x.lineTo(55, 35); x.lineTo(73, 35); x.lineTo(78, 44); x.stroke(); x.beginPath(); x.arc(64, 61, 11, 0, 7); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const piny = new T.Group(); zdjecia.forEach((z, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: pinT, sizeAttenuation: false, depthTest: true, toneMapped: false, fog: false })); s.position.set(z.x, z.h + 1, -z.y); s.scale.setScalar(.046); s.center.set(.5, 0); s.userData.i = i; piny.add(s); }); piny.renderOrder = 5; scena.add(piny);
function kadr() { const w = innerWidth, h = innerHeight, z = foto, W = z.r * z.c > 1 ? Math.min(w, (h - (w < 700 ? 215 : 150)) / z.r / z.c) : Math.max(w, Math.min(w * 1.5, h * .6 / z.r / z.c)), Hh = W * z.r, vis = Hh * z.c, dol = w < 700 ? 215 : 150, gora = w < 700 ? 118 : 0, ox = (w - W) / 2, oy = Math.round(w < 700 ? gora + Math.max(0, h - gora - dol - vis) / 2 : Math.min(0, (h - dol - vis) / 2)), im = $('fotoI');
  Object.assign(im.style, { left: ox + 'px', top: oy + 'px', width: W + 'px', height: vis + 'px' }); kam.fov = 2 * Math.atan(z.r / 2 / z.f) * 180 / Math.PI; kam.aspect = 1 / z.r; kam.setViewOffset(W, Hh, -ox, -oy, w, h); }
function otworz(i) { const z = zdjecia[i]; foto = { ...z, nr: i }; przelot = null; kontr.enabled = false; document.body.classList.add('fo'); $('foto').hidden = false; const im = $('fotoI'); im.src = U(`foto/${z.i}.jpg`); im.alt = z.t; im.style.opacity = $('fotoS').value = 1; $('fotoR').textContent = z.d; $('fotoP').innerHTML = ''; const a = document.createElement(z.o ? 'a' : 'span'); if (z.o) { a.href = z.o; a.target = '_blank'; a.rel = 'noopener'; } a.textContent = `${z.t}, ${z.d}`; $('fotoP').append(a, `. ${z.a}, ${z.l || 'domena publiczna'}, przycięte`);
  st.x = z.x; st.y = z.y; kam.near = .15; kam.position.set(z.x, z.h, -z.y); kam.quaternion.fromArray(z.q); const v = new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion); st.yaw = Math.atan2(-v.x, -v.z); st.pit = 0; piny.visible = false; rozm(); cienOk = 0; if (epoka.rok !== z.rok) { odslon(); ustaw(z.rok, true); } else epokiFoto(); }
// przełącznik „wtedy / dziś”: ten sam kadr, model z roku zdjęcia albo dzisiejszy
function przywroc() { scena.traverse(m => { const u = m.userData; if (m.isInstancedMesh && u.przed) { m.instanceMatrix.array.set(u.przed); u.przed = null; m.instanceMatrix.needsUpdate = true; } }); }
function odslon() { // w trybie zdjęcia znikają drzewa i auta tuż przed obiektywem, żeby nie zasłaniały kadru
  przywroc();
  const M = new T.Matrix4(), v = foto ? new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion) : null;
  scena.traverse(m => { if (!m.isInstancedMesh) return; const u = m.userData, a = m.instanceMatrix.array;
    if (!foto) return; for (let i = 0; i < m.instanceMatrix.count; i++) { m.getMatrixAt(i, M); const dx = M.elements[12] - foto.x, dz = M.elements[14] + foto.y, d = Math.hypot(dx, dz);
      if (d < 14 || d < (foto.w || 0) && (dx * v.x + dz * v.z) / d > .8) { u.przed ||= a.slice(); a.fill(0, i * 16, i * 16 + 12); m.instanceMatrix.needsUpdate = true; } } });
  cienOk = 0;
}
function epokiFoto() {
  odslon();
  $('fotoL').textContent = 'Model ' + epoka.rok;
  $('fotoE').replaceChildren(...[['Wtedy (zdjęcie)', foto.rok, 1], ['Dziś (model)', 2026, 0]].map(([n, r, op]) => { const b = document.createElement('button'); b.textContent = n; b.dataset.rok = r; b.dataset.op = op;
    b.onclick = () => { $('fotoI').style.opacity = $('fotoS').value = op; if (epoka.rok !== r) ustaw(r); else zaznacz(); }; return b; }));
  zaznacz();
}
function zaznacz() { // który z dwóch stanów widać; w pośrednim położeniu suwaka żaden
  for (const b of $('fotoE').children) { const on = +$('fotoS').value === +b.dataset.op && epoka.rok === +b.dataset.rok; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
}
function zamknijFoto() { if (!foto) return; pokazMiniature((foto.nr + 1) % zdjecia.length); const wysoko = foto.h - H(foto.x, foto.y) > 5; foto = null; odslon(); document.body.classList.remove('fo'); $('foto').hidden = true; const { x, y, yaw } = st; piny.visible = true; if (wysoko) { przelacz('lot'); return; } przelacz('spacer'); Object.assign(st, { x, y, yaw, pit: .05 }); st.h = podloga(x, y); }
$('fotoS').oninput = e => { $('fotoI').style.opacity = e.target.value; zaznacz(); }; $('fotoX').onclick = zamknijFoto;
const obok = k => { const n = zdjecia.length; let i = foto.nr; do i = (i + k + n) % n; while (zdjecia[i].rok !== foto.rok); otworz(i); }; $('fotoD').onclick = () => obok(1); $('fotoW').onclick = () => obok(-1);
{ let a = null, ost = null; gl.domElement.addEventListener('pointerdown', e => a = [e.clientX, e.clientY, performance.now()]); gl.domElement.addEventListener('pointerup', e => { if (!a || foto || Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 8 || performance.now() - a[2] > 500) return; let n = -1, m = 30; const glowka = .56 * .046 * innerHeight / (2 * Math.tan(kam.fov * Math.PI / 360)), v = new T.Vector3(); piny.children.forEach(s => { if (!s.visible) return; v.copy(s.position).project(kam); if (v.z > 1) return; const q = Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - glowka - e.clientY); if (q < m) { m = q; n = s.userData.i; } }); if (n >= 0) return otworz(n); if (film) return;
    if (tryb === 'spacer') { const p = naZiemi(e.clientX, e.clientY); if (p) st.cel = { x: p.x, y: -p.z, stoi: 0 }; return; }
    const teraz = performance.now(); if (ost && teraz - ost[2] < 400 && Math.hypot(e.clientX - ost[0], e.clientY - ost[1]) < 30) { ost = null; clearTimeout(klikCzas); const p = naZiemi(e.clientX, e.clientY); if (p) podlec(p); } else { ost = [e.clientX, e.clientY, teraz]; const [x, y] = ost; clearTimeout(klikCzas); klikCzas = setTimeout(() => { const k = tryb === 'lot' && !wn && !foto && !przelot && obiektPod(x, y); if (k) miejsce(k); }, 420); } }); }
$('tFoto').onclick = () => { let n = 0, m = 1e9; const x = tryb === 'spacer' ? st.x : kontr.target.x, y = tryb === 'spacer' ? st.y : -kontr.target.z; zdjecia.forEach((z, i) => { const q = Math.hypot(z.x - x, z.y - y) + (z.rok === epoka.rok ? 0 : 60); if (q < m) { m = q; n = i; } }); otworz(n); };

// ---------- meteoryt 1868 ----------
let kula = null, film = null; const WIDZ = { x: 24, y: 30 };
const kulaP = () => tl.loadAsync(U('tex/bolid.jpg')).then(t => { t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return kula ||= bolid(scena, t); });
function pokazMape() { $('mapaS').innerHTML = mapaSpadku(); $('mapa').hidden = false; }
async function pokazBolid() {
  if (film) return; $('mapa').hidden = true; const d = dzwiek(); // dźwięk musi powstać od razu po dotknięciu
  cicho = wyciszone(); $('kCisza').textContent = cicho ? 'Włącz dźwięk' : 'Wycisz'; // film też słucha przycisku z głównego ekranu
  try { await kulaP(); } catch { d?.stop(); return; } if (film || epoka.rok !== 1868) { d?.stop(); return; }
  if (tryb !== 'spacer') przelacz('spacer'); Object.assign(st, WIDZ); $('pomoc').hidden = true; document.body.classList.add('kino'); $('kino').hidden = false; d?.wycisz(cicho);
  film = { t0: performance.now(), d, k0: slonce.userData.k.clone(), napis: null };
}
let cicho = false;
function koniecFilmu(mapa) {
  if (!film) return; film.d?.stop(); slonce.userData.k.copy(film.k0); film = null; kula.stop(); document.body.classList.remove('kino'); $('kino').hidden = true;
  slonce.intensity = NIEBA.noc.sl; slonce.color.set(NIEBA.noc.kol); kopula.material.uniforms.jas.value = 1; cienOk = 0; if (tryb === 'spacer') przelacz('lot'); if (mapa) pokazMape();
}
function klatkaFilmu(t) {
  const k = kadrFilmu(t), z = H(WIDZ.x, WIDZ.y) + k.wys;
  kam.position.set(WIDZ.x, z, -WIDZ.y); kam.fov = k.fov; kam.near = .5; kam.updateProjectionMatrix();
  kam.lookAt(WIDZ.x + Math.sin(k.az) * Math.cos(k.el), z + Math.sin(k.el), -WIDZ.y - Math.cos(k.az) * Math.cos(k.el));
  st.yaw = -k.az; const { kierunek, blysk } = kula.ustaw(t, kam);
  slonce.userData.k.copy(blysk > .02 ? kierunek : film.k0); slonce.userData.k.y = Math.max(.22, slonce.userData.k.y); slonce.userData.k.normalize(); cienOk = 0;
  slonce.intensity = NIEBA.noc.sl + blysk * 4.5; slonce.color.set(blysk > .02 ? 0xffd9a8 : NIEBA.noc.kol); kopula.material.uniforms.jas.value = 1 + blysk * 2.6;
  const n = NAPISY.findLast(q => t >= q[0])?.[1] || ''; if (n !== film.napis) { film.napis = n; $('napis').textContent = n; }
  $('czern').style.opacity = Math.max(1 - t / 1.2, 0, (t - CZAS.koniec + .8) / .8);
}
$('mLot').onclick = pokazBolid; $('mMapa').onclick = pokazMape; $('mapaX').onclick = () => { $('mapa').hidden = true; };
$('kPomin').onclick = () => koniecFilmu(true); $('kCisza').onclick = () => { cicho = !cicho; film?.d?.wycisz(cicho); $('kCisza').textContent = cicho ? 'Włącz dźwięk' : 'Wycisz'; };
addEventListener('keydown', e => { if (e.code === 'Escape') koniecFilmu(false); });

// ---------- zajrzyj pod Rynek ----------
let dziura = null;
function otworzWykop() {
  if (dziura) return; if (tryb !== 'lot') przelacz('lot');
  dziura = { w: wykop(scena, H, X.cobble), t0: performance.now(), widok: [kam.position.clone(), kontr.target.clone()], min: kontr.minDistance };
  DOLU.uDolO.value.z = 1; kontr.minDistance = 6; $('pod').hidden = false; $('opis').hidden = true; document.body.classList.add('wykop');
  const [ax, ay] = dziura.w.os, pion = kam.aspect < 1, [kx, ky] = pion ? [-ax * 40, -ay * 40] : [-ay * 34 - ax * 10, ax * 34 - ay * 10];
  lec(new T.Vector3(DOL.x + kx, dziura.w.z + (pion ? 40 : 30), -(DOL.y + ky)), new T.Vector3(DOL.x + (pion ? kx * .38 : 0), dziura.w.z - (pion ? 0 : 3), -(DOL.y + (pion ? ky * .38 : 0))), 1600); cienOk = 0;
}
function zamknijWykop(wroc) {
  if (!dziura) return; dziura.w.usun(); DOLU.uDolO.value.z = 0; kontr.minDistance = dziura.min; $('pod').hidden = true; $('opis').hidden = false; document.body.classList.remove('wykop');
  if (wroc) lec(...dziura.widok, 1200); dziura = null; cienOk = 0;
}
$('mPod').onclick = otworzWykop; $('podX').onclick = () => zamknijWykop(true);
addEventListener('keydown', e => { if (e.code === 'Escape') zamknijWykop(true); });

// ---------- galeria zdjęć z powodzi ----------
let galeria = null, gNr = 0;
function gPokaz(k) {
  gNr = (k + galeria.length) % galeria.length; const z = galeria[gNr], im = $('gI');
  im.src = U(`foto/${z.i}.jpg`); im.alt = z.t; $('gT').textContent = z.t; $('gN').textContent = `${gNr + 1} / ${galeria.length}`;
  const a = document.createElement('a'); a.href = z.o; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'źródło'; $('gA').replaceChildren(...(z.o ? [`${z.a}, `, a] : [z.a]));
  $('gM').hidden = !z.m;
}
function gZamknij() { $('galeria').hidden = true; }
const GAL = { powodz: ['Powódź 1979', 0], dworzec: ['Dworzec PKS', 0], piwnice: ['Piwnice we wzgórzu', 0], kolegiata: ['Wnętrze kolegiaty', 0], stare: ['Album miasta', 0] }, zbiory = {}; let gKtora = 'powodz';
// „stare:wieza” = tylko zdjęcia z tego zbioru oznaczone danym miejscem
async function gOtworz(co, i) { // i – numer zdjęcia, od którego zacząć
  const [k, f] = co.split(':');
  try { zbiory[k] ||= await fetch(U(`data/${k}.json`)).then(r => r.json()); } catch { return; }
  GAL[gKtora][1] = gNr; gKtora = co; GAL[co] ||= [GAL[k][0], 0];
  galeria = f ? zbiory[k].filter(z => z.k.includes(f)) : zbiory[k]; $('gNaz').textContent = GAL[co][0]; $('galeria').setAttribute('aria-label', `Zdjęcia: ${GAL[co][0]}`); $('galeria').hidden = false; const nr = i ? galeria.findIndex(z => z.i === i) : -1; gPokaz(nr < 0 ? GAL[co][1] : nr);
}
$('mGal').onclick = () => gOtworz('powodz'); $('mMiej').onclick = () => gOtworz($('mMiej').dataset.k, MIEJSCA[obiekt]?.zdj);
$('gW').onclick = () => gPokaz(gNr - 1); $('gD').onclick = () => gPokaz(gNr + 1); $('gX').onclick = gZamknij;
$('gM').onclick = () => { const i = zdjecia.findIndex(z => z.i === galeria[gNr].m); if (i >= 0) { gZamknij(); otworz(i); } };
addEventListener('keydown', e => { if ($('galeria').hidden) return; if (e.code === 'ArrowLeft') gPokaz(gNr - 1); else if (e.code === 'ArrowRight') gPokaz(gNr + 1); else if (e.code === 'Escape') gZamknij(); });
{ let x = null; const g = $('gI'); g.addEventListener('pointerdown', e => { x = e.clientX; }); g.addEventListener('pointerup', e => { if (x !== null && Math.abs(e.clientX - x) > 40) gPokaz(gNr + (e.clientX < x ? 1 : -1)); x = null; }); }

// ---------- interfejs ----------
$('os').append(...EPOKI.map(e => { const b = document.createElement('button'); b.textContent = e.n || e.rok; b.dataset.r = e.rok; if (e.rok === 2026) b.append(Object.assign(document.createElement('small'), { textContent: 'Dziś' })); b.setAttribute('aria-label', `${e.n || e.rok}: ${e.tytul}`); b.onclick = () => ustaw(e.rok); return b; }));
// wybrany rok stoi na środku osi, sąsiednie widać po bokach i można je przesuwać
const skokEpoki = d => { const e = EPOKI[EPOKI.indexOf(epoka) + d]; if (e) ustaw(e.rok); };
$('osW').onclick = () => skokEpoki(-1); $('osD').onclick = () => skokEpoki(1);
function naSrodek(plynnie) { const os = $('os'), b = os.querySelector('.on'); if (b) os.scrollTo({ left: b.offsetLeft - (os.clientWidth - b.offsetWidth) / 2, behavior: plynnie ? 'smooth' : 'auto' }); }
$('os').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('os').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
addEventListener('resize', () => naSrodek(false));
const etyk = Object.entries(MIEJSCA).map(([k, m]) => { const b = document.createElement('button'); b.className = 'et'; b.textContent = m.n + ' ›'; b.onclick = () => miejsce(k); $('etykiety').append(b); return { b, k, v: new T.Vector3(m.p[0], H(m.p[0], m.p[1]) + m.p[2], -m.p[1]) }; });
$('tLot').onclick = () => tryb === 'lot' ? (obiekt = null, adres(), widokOg()) : przelacz('lot'); $('tSpacer').onclick = () => tryb !== 'spacer' && przelacz('spacer'); $('opisX').onclick = () => zwin(!$('opis').classList.contains('zwin')); $('opisZ').onclick = () => { zamknijKarte(); zwin(true); };
function menu(o) { $('menuL').hidden = $('menuT').hidden = !o; $('menu').setAttribute('aria-expanded', o); if (!o) return; $('zrL').replaceChildren(...[...$('linki').children].map(a => a.cloneNode(true))); listaMiejsc(); $('tLot').classList.toggle('on', tryb === 'lot'); $('tSpacer').classList.toggle('on', tryb === 'spacer'); }
$('menu').onclick = () => menu($('menuL').hidden); $('menuX').onclick = $('menuT').onclick = () => menu(false);
const przycisk = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { menu(false); f(); }; return b; };
const wEpoce = k => { const l = MIEJSCA[k].lata; return (k === 'grod') === (epoka.rok < 1400) && !(l && (epoka.rok < l[0] || epoka.rok > l[1])) && !(epoka.rok < 1700 && k === 'jozef') && !(k === 'cerkiew' && (epoka.rok < 1905 || epoka.rok >= 1925)); };
function listaMiejsc() { const q = $('szukaj').value.trim().toLocaleLowerCase('pl'); $('lMiejsca').replaceChildren(...Object.keys(MIEJSCA).filter(k => wEpoce(k) && MIEJSCA[k].n.toLocaleLowerCase('pl').includes(q)).map(k => przycisk(MIEJSCA[k].n, () => miejsce(k)))); }
$('szukaj').oninput = listaMiejsc;
$('lEpoki').append(...EPOKI.map(e => przycisk(`${e.n || e.rok} · ${e.tytul}`, () => ustaw(e.rok))));
for (const b of $('menuL').querySelectorAll('[data-rok]')) b.onclick = async () => { menu(false); await ustaw(+b.dataset.rok); if (b.dataset.wejdz) wejdz(b.dataset.wejdz); };
for (const id of ['tLot', 'tSpacer', 'tFoto']) $(id).addEventListener('click', () => menu(false));
pilnujDolu(); instalacja($('mInst'), () => menu(false));
if (!document.documentElement.requestFullscreen) { $('pelny').hidden = $('mPelny').hidden = true; document.body.classList.add('bezPelnego'); }
$('widok').onclick = () => przelacz(tryb === 'lot' ? 'spacer' : 'lot');
$('pelny').onclick = $('mPelny').onclick = () => { menu(false); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
$('rokB').onclick = () => { const o = document.body.classList.toggle('osOtw'); $('rokB').setAttribute('aria-expanded', o); if (o) naSrodek(false); };
gl.domElement.addEventListener('pointerdown', () => { document.body.classList.remove('osOtw'); $('rokB').setAttribute('aria-expanded', false); });
// gest w dół na nagłówku karty: najpierw zwija do paska, potem chowa
{ let y0 = null; const g = $('opis').querySelector('.glowa'); g.addEventListener('pointerdown', e => y0 = e.clientY); addEventListener('pointerup', e => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; if (d > 30) { if ($('opis').classList.contains('zwin')) document.body.classList.add('bezOpisu'); else zwin(true); } else if (d < -30) zwin(false); }); }
// w spacerze przy ciekawym miejscu pojawia się podpowiedź; po odejściu znika
let blisko = null;
function podpowiedz() { let k = null, m = 45; if (tryb === 'spacer' && !wn && !film) for (const q in MIEJSCA) { if (!wEpoce(q)) continue; const d = Math.hypot(MIEJSCA[q].p[0] - st.x, MIEJSCA[q].p[1] - st.y); if (d < m) { m = d; k = q; } } if (k === blisko) return; blisko = k; $('blisko').hidden = !k; if (k) $('blisko').textContent = `${MIEJSCA[k].n} · ${MIEJSCA[k].gal ? 'Zobacz dawne zdjęcia' : 'Poznaj historię'}`; else document.body.classList.add('bezOpisu'); }
$('blisko').onclick = () => { miejsce(blisko, 0, true); $('blisko').hidden = true; };
setInterval(podpowiedz, 400);
$('mPewne').onclick = () => { $('tPewne').click(); menu(false); }; $('mStart').onclick = () => { menu(false); przelacz('lot'); widokOg(); };
$('mAlbum').onclick = () => { menu(false); gOtworz('stare'); };
$('tPewne').onclick = () => { const o = !wsp.uPewne.value; wsp.uPewne.value = +o; $('tPewne').classList.toggle('on', o); $('tPewne').setAttribute('aria-pressed', o); $('legenda').hidden = !o; };
const rozm = () => { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); if (foto) { kadr(); kam.updateProjectionMatrix(); return; } kam.aspect = w / h; if (w < h && tryb === 'lot') kam.setViewOffset(w, h, 0, h * .04, w, h); else kam.clearViewOffset(); kam.updateProjectionMatrix(); }; addEventListener('resize', rozm); rozm();

// ---------- wejście do środka ----------
let wn = null, wchodze = false;
function przedPortalem(nazwa) { const w = WEJSCIA.find(q => q.nazwa === nazwa), a = w.kat * Math.PI / 180; Object.assign(st, { x: w.x + Math.cos(a) * 3, y: w.y + Math.sin(a) * 3, yaw: Math.atan2(-Math.cos(a), Math.sin(a)), pit: 0, cel: null }); st.h = podloga(st.x, st.y); }
async function wejdz(n, skad) {
  if (wn || wchodze) return; wchodze = true; const kol = n === 'kolegiata', dzw = n === 'dzwonnica', wrat = n === 'wieza', sal = n === 'kino' || n === 'synagoga'; if (!wpuszcza(n, epoka.rok)) return void (wchodze = false); let m; try { m = await import(kol ? './kolegiata.js' : dzw ? './dzwonnica.js' : wrat ? './wieza.js' : sal ? './sale.js' : n === 'piwnice' ? './piwnice.js' : './poczekalnia.js'); } catch { wchodze = false; return; } // wnętrza i ich zdjęcia pobierają się dopiero przy wejściu
  if (n === 'piwnice') { $('wn').hidden = false; $('wnT').textContent = 'Schodzimy do piwnic…'; $('wnP').hidden = $('wnO').hidden = $('wnF').hidden = $('wnL').hidden = true; await new Promise(r => setTimeout(r, 60)); } // mury liczą się chwilę: najpierw pokazujemy napis
  wchodze = false;
  wn = kol ? m.kolegiata(epoka.rok, epoka.powodz ? woda.position.y - H(MIEJSCA.kolegiata.p[0], MIEJSCA.kolegiata.p[1]) : 0) : dzw ? naDzwonnice(m) : wrat ? naWieze(m) : sal ? m.sala(n, epoka.rok, p => U(`foto/${p}`), n === 'kino' && epoka.powodz ? Math.max(0, woda.position.y - H(KINO.x, KINO.y)) : 0) : n === 'piwnice' ? m.piwnice(skad, epoka.rok) : m.poczekalnia(epoka.rok); wn.nazwa = n; adres(); $('wnF').hidden = dzw || wrat; przelot = null; kontr.enabled = false; document.body.classList.add('wn'); $('wn').hidden = false; $('galka').hidden = true; $('wnT').textContent = wn.tytul; $('wnO').textContent = wn.tekst; $('wnF').dataset.k = sal ? `stare:${n}` : n; $('wnL').hidden = n !== 'kolegiata' && !wn.przycisk; $('wnL').textContent = wn.przycisk?.opis || 'Z bliska';
  $('wnP').textContent = DOTYK ? 'Gałką idziesz, palcem się rozglądasz.' : 'WASD lub strzałki: idziesz. Myszą się rozglądasz.'; $('wnP').hidden = false; $('wnO').hidden = false; clearTimeout(wn.czas); const w = wn, chowaj = () => { w.czas = setTimeout(() => { $('wnP').hidden = true; if (DOTYK) $('wnO').hidden = true; }, 7000); };
  if (w.gotowe) { const rada = $('wnP').textContent; $('wnP').textContent = 'Wczytuję malowidła…'; w.gotowe.then(() => { if (wn !== w) return; $('wnP').textContent = rada; chowaj(); }); } else chowaj();
}
// z dzwonnicy widać prawdziwe miasto: chowamy bryłę wieży i pinezki, a w ich miejsce wstawiamy izbę dzwonów
function naDzwonnice(m) {
  const b = LM.dzwonnica, r = []; for (let i = 0; i < b.p.length; i += 2) r.push([b.p[i] / 10, b.p[i + 1] / 10]);
  const cx = r.reduce((s, p) => s + p[0], 0) / 4, cy = r.reduce((s, p) => s + p[1], 0) / 4, sciana = r.map((p, i) => [(p[0] + r[(i + 1) % 4][0]) / 2 - cx, (p[1] + r[(i + 1) % 4][1]) / 2 - cy]);
  const poRynku = sciana.reduce((a, q) => q[0] - q[1] > a[0] - a[1] ? q : a); // zaczynamy przy oknie od strony Rynku
  const w = m.dzwonnica(scena, { x: cx, y: cy, z: Math.min(...r.map(p => H(...p))) - .3, kat: Math.atan2(poRynku[1], poRynku[0]) }, epoka.rok), zam = w.zamknij, wieza = () => scena.getObjectByName('dzwonnica'), bylo = piny.visible;
  if (wieza()) wieza().visible = false; piny.visible = false; cienOk = 0;
  w.zamknij = () => { zam(); if (wieza()) wieza().visible = true; piny.visible = bylo; cienOk = 0; };
  w.zWiezy = 'dzwonnica'; return w;
}
const wpuszcza = (n, r) => n === 'wieza' ? r >= 1600 && r !== 1945 : n === 'kino' ? r >= 1970 : n === 'synagoga' ? r >= 1875 && r < 1945 : true; // w 1945 r. wieża i synagoga były zniszczone
function naWieze(m) {
  const o = -.82, x = -.8, y = 69.2, rogi = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * 4 * Math.cos(o) - b * 3.5 * Math.sin(o), y + a * 4 * Math.sin(o) + b * 3.5 * Math.cos(o)]); // jak w bryly.js
  const w = m.wieza(scena, { x, y, z: Math.min(...rogi.map(p => H(...p))) - .3, kat: o }, epoka.rok, p => U(`foto/${p}`)), zam = w.zamknij, bryla = () => scena.getObjectByName('wieza'), bylo = piny.visible, dach = scena.getObjectByName('dachRemizy'), ruch = w.ruch;
  if (dach) { w.ruch = (...a) => { ruch(...a); const v = w.st.h > 10.5; if (v !== dach.visible) { dach.visible = v; cienOk = 0; } }; dach.visible = false; } // dach sąsiada przechodzi przez wieżę: na niskich poziomach go chowamy
  if (bryla()) bryla().visible = false; piny.visible = false; cienOk = 0;
  w.zamknij = () => { zam(); if (dach) dach.visible = true; if (bryla()) bryla().visible = true; piny.visible = bylo; cienOk = 0; };
  w.zWiezy = 'wieza'; return w;
}
function wyjdz() { if (!wn) return; clearTimeout(wn.czas); wn.zamknij(); wn = null; adres(); document.body.classList.remove('wn'); $('wn').hidden = true; kontr.enabled = tryb === 'lot'; $('galka').hidden = true; rusz.x = rusz.y = 0; }
$('wnX').onclick = wyjdz; $('mWej').onclick = () => wejdz($('mWej').dataset.k); $('wnF').onclick = () => gOtworz($('wnF').dataset.k);
{ const p = $('mKroki'), k = $('dzwiek'), opis = () => { const c = wyciszone(); p.classList.toggle('cicho', c); k.classList.toggle('cicho', c); p.querySelector('span').textContent = c ? 'Dźwięk: wyłączony' : 'Dźwięk: włączony'; k.title = c ? 'Włącz dźwięk' : 'Wycisz dźwięk'; k.setAttribute('aria-label', k.title); }; p.onclick = k.onclick = () => { przelaczKroki(); opis(); }; opis(); }
$('wnL').onclick = () => { if (wn.zdjecieTu) return void (wn.zdj && gOtworz(wn.nazwa, wn.zdj)); if (wn.przycisk) return wn.przycisk.klik(); wn.blisko = !wn.blisko; wn.kam.aspect = 0; $('wnL').textContent = wn.blisko ? 'Oddal' : wn.zblizenie ? 'Luneta' : 'Z bliska'; }; // lornetka na polichromię
addEventListener('keydown', e => { if (e.code === 'Escape' && $('galeria').hidden) wyjdz(); });

// ---------- pętla ----------
let cienOk = 0, pop = performance.now(), kl = 0, suma = 0; const sc = new T.Vector3(1e9, 0, 0), vv = new T.Vector3(); let zas = 0;
gl.shadowMap.autoUpdate = false;
function cienie() { const naz = wn?.naz ? wn.naz : tryb === 'spacer' || foto ? new T.Vector3(st.x - Math.sin(st.yaw) * 60, 6, -(st.y + Math.cos(st.yaw) * 60)) : kontr.target.clone(), z = wn?.naz || tryb === 'spacer' || foto ? 110 : Math.min(620, Math.max(110, kam.position.distanceTo(kontr.target) * 1.15)); if (cienOk && naz.distanceTo(sc) < z * (tryb === 'spacer' ? .3 : .12) && Math.abs(z / zas - 1) < .15) return; sc.copy(naz); zas = z; cienOk = 1; const c = slonce.shadow.camera; c.left = c.bottom = -z; c.right = c.top = z; c.near = 10; c.far = 2600; c.updateProjectionMatrix(); slonce.target.position.copy(naz); slonce.position.copy(naz).addScaledVector(slonce.userData.k, 1200); slonce.shadow.normalBias = z / 700; gl.shadowMap.needsUpdate = true; }
function klatka(t) {
  const dt = Math.min(.05, (t - pop) / 1000), surowe = t - pop; pop = t; wsp.uT.value = t / 1000; if (!epoka) return;
  if (wn) {
    if (!$('galeria').hidden) return; const f = (KL.KeyW || KL.ArrowUp ? 1 : 0) - (KL.KeyS || KL.ArrowDown ? 1 : 0) - rusz.y, b = (KL.KeyD || KL.ArrowRight ? 1 : 0) - (KL.KeyA || KL.ArrowLeft ? 1 : 0) + rusz.x;
    if (wn.kam.aspect !== innerWidth / innerHeight) { wn.kam.aspect = innerWidth / innerHeight; wn.kam.fov = wn.blisko ? wn.zblizenie || 30 : wn.kam.aspect < 1 ? 82 : 68; wn.kam.updateProjectionMatrix(); }
    wn.ruch(dt, f, b, RUCH); kroki(wn.st.x, wn.st.y, { kolegiata: epoka.powodz && woda.position.y > H(MIEJSCA.kolegiata.p[0], MIEJSCA.kolegiata.p[1]) + .1 ? 'woda' : 'kamien', dworzec: 'kamien', piwnice: 'ziemia', dzwonnica: 'drewno', wieza: 'drewno', synagoga: 'drewno' }[wn.nazwa] || 'kamien', wn.nazwa !== 'dzwonnica');
    if (wn.zdjecieTu) { const z = wn.zdjecieTu(); if (z !== wn.zdj) { wn.zdj = z; $('wnL').hidden = !z; $('wnL').textContent = 'Zdjęcie stąd'; } if (wn.gdzie && $('wnT').textContent !== wn.gdzie) $('wnT').textContent = wn.gdzie; }
    else if (wn.przycisk) { const o = wn.przycisk.opis; if ($('wnL').textContent !== o) $('wnL').textContent = o; if ($('wnT').textContent !== wn.gdzie) $('wnT').textContent = wn.gdzie; }
    else if (wn.gdzie && $('wnT').textContent !== wn.gdzie) { $('wnT').textContent = wn.gdzie; $('wnL').hidden = !wn.luneta; if (!wn.luneta && wn.blisko) wn.kam.aspect = 0; if (!wn.luneta) wn.blisko = false; $('wnL').textContent = 'Luneta'; }
    const k = wn.koniec(); if (k) { const szedl = tryb === 'spacer'; wyjdz(); if (szedl) przedPortalem(k); return; }
    wn.plan($('wnM')); if (wn.naz) cienie(); gl.render(wn.scena, wn.kam); return;
  }
  if (wsp.uWzrost.value < 1) { wsp.uWzrost.value = Math.min(1, wsp.uWzrost.value + dt / 1.1); cienOk = 0; }
  scena.getObjectByName('zaczepki')?.userData.rusz(st, performance.now(), tryb === 'spacer' && !film);
  if (film) { const c = (performance.now() - film.t0) / 1000; if (c >= CZAS.koniec) koniecFilmu(true); else klatkaFilmu(c); } else if (foto) ; else if (tryb === 'spacer') idz(dt); else { klawiszeLotu(dt); if (przelot) { przelot.t = Math.min(1, przelot.t + dt * 1000 / przelot.ms); const k = przelot.t, s = k * k * (3 - 2 * k); kam.position.lerpVectors(przelot.a, przelot.b, s); kontr.target.lerpVectors(przelot.c, przelot.d, s); if (k === 1) przelot = null; } kontr.update(); wObszarze(); $('kompas').firstElementChild.style.transform = `rotate(${kontr.getAzimuthalAngle()}rad)`; const m = Math.max(H(kam.position.x, -kam.position.z), woda.position.y) + 2; if (kam.position.y < m) kam.position.y = m; }
  if (dziura) dziura.w.ustaw((performance.now() - dziura.t0) / 1000);
  if (dym.visible) for (const s of dym.children) { const { k, f } = s.userData, [x, y] = KOMINY[k], q = (t / 1000 * .045 + f + k * .13) % 1; s.position.set(x + q * 60 + Math.sin(q * 6 + k) * 5, H(x, y) + 5 + q * 85, -y - q * 22); s.scale.setScalar(9 + q * 58); s.material.opacity = Math.sin(Math.min(1, q * 1.1) * Math.PI) * (epoka.ogien ? .8 : .45); s.material.color.set(epoka.ogien && q < .14 ? 0x8a4a28 : 0x4a4542); }
  if (!foto) for (const s of piny.children) { const q = s.position.distanceTo(kam.position); s.visible = !film && !dziura && !nalozona && epoka.rok > 1400 && q > 4 && q < (tryb === 'spacer' ? 90 : 420); }
  if (tryb === 'lot' && !foto) { const w = innerWidth, h = innerHeight, zaj = []; etyk.map(e => ({ e, d: vv.copy(e.v).distanceTo(kam.position), p: vv.project(kam).clone() })).sort((a, b) => a.d - b.d).forEach(({ e, p }) => { const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h, s = (e.w ||= e.b.offsetWidth) / 2 + 4, ok = !nalozona && p.z < 1 && x > s && x < w - s && y > (x + s > w - 80 ? 190 : x - s < 200 ? 170 : 140) && y < h - 130 && (e.k === 'grod') === (epoka.rok < 1400) && !(MIEJSCA[e.k].lata && (epoka.rok < MIEJSCA[e.k].lata[0] || epoka.rok > MIEJSCA[e.k].lata[1])) && !(epoka.rok < 1700 && e.k === 'jozef') && !(e.k === 'cerkiew' && (epoka.rok < 1905 || epoka.rok >= 1925)) && !zaj.some(q => Math.abs(q[0] - x) < q[2] + s && Math.abs(q[1] - y) < 34); if (ok) zaj.push([x, y, s]); e.b.style.visibility = ok ? '' : 'hidden'; e.b.style.transform = `translate(${x}px,${y}px) translate(-50%,calc(-100% - 20px))`; }); }
  scena.getObjectByName('auta')?.userData.lod(kam.position);
  scena.getObjectByName('fontanna')?.userData.ruch(t / 1000);
  cienie();
  gl.render(scena, kam);
  // dopasowanie ostrości do wydajności telefonu
  if (surowe < 200) { suma += surowe; if (++kl === 50) { const s = suma / kl; if (s > 30 && dpr > .8 && !PAR.has('foto')) { dpr = Math.max(.8, dpr * .82); gl.setPixelRatio(dpr); rozm(); } kl = suma = 0; } }
}
await ustaw(+location.hash.slice(1) || 2026, true); if (!epoka.widok) widokOg(0); poZaladowaniu = true;
{ const p = $('pomoc'); p.textContent = DOTYK ? 'Jednym palcem przesuwasz, dwoma obracasz i przybliżasz. Dwa stuknięcia: podlot.' : 'Lewy przycisk przesuwa, prawy obraca, kółko przybliża. Dwuklik: podlot.'; p.hidden = false; setTimeout(() => { if (tryb === 'lot') p.hidden = true; }, 6000); }
if (PAR.get('widok') === 'spacer') przelacz('spacer'); else if (PAR.get('widok')?.startsWith('foto')) otworz(+PAR.get('widok').slice(4) || 0); else if (MIEJSCA[PAR.get('widok')]) { miejsce(PAR.get('widok')); if (przelot) { przelot.ms = 1; } }
if (['piwnice', 'dworzec', 'kolegiata', 'dzwonnica', 'wieza', 'kino', 'synagoga'].includes(PAR.get('wejdz'))) wejdz(PAR.get('wejdz'));
addEventListener('hashchange', () => ustaw(+location.hash.slice(1)));
// wszystkie programy graficzne naraz, zanim padnie pierwsza klatka: bez tego powstają po kolei i start trwa wielokrotnie dłużej
$('postep').textContent = 'Wczytuję miasto… ostatnie szlify';
try { await Promise.race([gl.compileAsync(scena, kam), new Promise(r => setTimeout(r, 6000))]); } catch { /* skompiluje się przy rysowaniu */ }
gl.setAnimationLoop(klatka); klatka(performance.now()); wystartowal = true; if (epoka.niebo !== 'noc') dograjHDR(epoka.niebo); $('start').style.opacity = 0; setTimeout(() => $('start').remove(), 700);
const powitanie = () => import('./intro.js').then(m => m.intro());
$('mIntro').onclick = () => { menu(false); if (tryb === 'spacer') przelacz('lot'); powitanie(); };
{ let byl = false; try { byl = !!localStorage.getItem('intro'); } catch { /* tryb prywatny */ } if (!['widok', 'wejdz', 'foto'].some(k => PAR.has(k))) setTimeout(() => import('./nowe.js').then(m => { if (byl && !window.powitany) m.prezent($('prezent')); else { m.widzial(); if (!window.powitany) powitanie(); } }), 900); }
$('mNowe').onclick = () => { menu(false); if (tryb === 'spacer') przelacz('lot'); import('./nowe.js').then(m => m.coNowego(false)); };
pokazMiniature(0);

// ---------- dogrywanie w tle ----------
// Po pierwszym kadrze po kolei: pliki do pamięci przeglądarki, potem w chwilach bezczynności budowa sąsiednich epok.
let ruch = performance.now(); for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(n, () => { ruch = performance.now(); }, { passive: true });
const czekaj = ms => new Promise(r => setTimeout(r, ms));
async function wTle() {
  if ('serviceWorker' in navigator) try {
    await navigator.serviceWorker.register(U('../sw.js')); await navigator.serviceWorker.ready;
    const c = await caches.open('pultusk-1'); // to, co wczytało się przed uruchomieniem pamięci
    await Promise.all([location.origin + location.pathname, ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(location.origin))].map(async u => { if (!await c.match(u.split('?')[0])) await c.add(u).catch(() => {}); }));
  } catch { /* bez pamięci podręcznej strona działa jak dotąd */ }
  await wczytajUlice(); await dograjFasady();
  for (const f of ['nakladka.js', 'nowe.js', ...Object.keys(NIEBA).filter(n => n !== 'noc').flatMap(n => [`sky/${n}.webp`, `sky/${n}.hdr`]), ...zdjecia.map(z => `foto/${z.i}.jpg`)]) await fetch(U(f)).then(r => r.blob()).catch(() => {});
  for (;;) {
    await czekaj(1500); if (document.hidden || foto || performance.now() - ruch < 4000) continue;
    // na telefonie tylko dwie sąsiednie epoki, żeby nie zapchać pamięci
    const i = EPOKI.indexOf(epoka), e = (DOTYK ? [EPOKI[i - 1], EPOKI[i + 1]] : EPOKI).find(q => q && !pamiec[q.rok] && (q.rok < 2000 || fasady));
    if (!e) continue; const p = pamiec[e.rok] = buduj(e); gl.compileAsync?.(p.gr, kam, scena).catch(() => {});
  }
}
wTle();
window.__m = { wejdz, get wn() { return wn; }, pokazBolid, klatkaFilmu, get film() { return film; }, pamiec, gl, scena, kam, kontr, st, ustaw, przelacz, miejsce, otworz, H, otworzWykop, get epoka() { return epoka; } };
