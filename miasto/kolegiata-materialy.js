// Materiały wnętrza bazyliki: tynk, kamień, drewno ze słojami, złocenia i polerowana posadzka.
// Wszystko liczone w przeglądarce; układ wnętrza i malowidła są w kolegiata.js.
import * as T from './vendor/three.min.js';
import { faktura } from './dom.js';
import { h01 } from './bryly.js';

const ZLOTE = [0xd8a83e, 0xa8802e], DREWNIANE = [0x5a3a22, 0x3c332c, 0x5a2a22], KAMIENNE = [0x6d6a66, 0x8a8078, 0x7a2e26, 0x9a5a4a], SREBRNE = [0xc9cbc8];

function plotno(w, h, f, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}

export function materialyWnetrza() {
  // otoczenie do odbić: ciemna posadzka, ciepłe ściany, jasne okna po bokach
  const env = plotno(512, 256, c => {
    const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8a6a48'); g.addColorStop(.4, '#e8dcc4'); g.addColorStop(.62, '#8d8070'); g.addColorStop(1, '#241c16'); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) c.fillRect(20 + i * 64, 72, 16, 44);
    c.fillStyle = '#ffd98a'; for (let i = 0; i < 40; i++) c.fillRect(h01(i, 1) * 512, 120 + h01(i, 2) * 40, 3, 6);
  }, true); env.mapping = T.EquirectangularReflectionMapping;

  const tynk = faktura(3, .09, .82, .97, 1.4), kamien = faktura(9, .34, .45, .8, 2.4);
  const sloje = plotno(256, 256, c => { c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const y = h01(i, 3) * 256, j = 110 + h01(i, 4) * 145 | 0; c.strokeStyle = `rgba(${j},${j},${j},.7)`; c.lineWidth = 1 + h01(i, 5) * 2.5; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(85, y + h01(i, 6) * 8 - 4, 170, y + h01(i, 7) * 8 - 4, 256, y); c.stroke(); } }, true);

  // uv z położenia w świecie (jeden rozmiar faktury na każdej bryle) i przyciemnienie przy posadzce
  const popraw = (m, skala, dol = .62) => {
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWys;')
        .replace('#include <fog_vertex>', `#include <fog_vertex>
        { vec4 wp=vec4(transformed,1.); vec3 wn=objectNormal;
          #ifdef USE_INSTANCING
          wp=instanceMatrix*wp; wn=mat3(instanceMatrix)*wn;
          #endif
          wp=modelMatrix*wp; wn=abs(normalize(mat3(modelMatrix)*wn)); vWys=wp.y;
          vec2 q=(wn.y>.6?wp.xz:wn.x>wn.z?wp.zy:wp.xy)/${skala.toFixed(2)};
          #ifdef USE_MAP
          vMapUv=q;
          #endif
          #ifdef USE_NORMALMAP
          vNormalMapUv=q;
          #endif
          #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv=q;
          #endif
        }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWys;')
        .replace('#include <opaque_fragment>', `outgoingLight*=mix(${dol.toFixed(2)},1.,smoothstep(0.,2.2,vWys));\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `kol${skala}|${dol}`;
    return m;
  };

  const zrob = (color, o = {}) => {
    const { emissiveIntensity = .1, ...reszta } = o, wsp = { color, emissive: color, emissiveIntensity, ...reszta };
    if (ZLOTE.includes(color)) return popraw(new T.MeshStandardMaterial({ ...wsp, emissiveIntensity: .07, metalness: .85, roughness: .34, roughnessMap: tynk.szorstka, normalMap: kamien.wypukla, normalScale: new T.Vector2(.5, .5), envMap: env, envMapIntensity: 1.5 }), .35, .8);
    if (SREBRNE.includes(color)) return popraw(new T.MeshStandardMaterial({ ...wsp, metalness: .85, roughness: .3, envMap: env, envMapIntensity: 1.3 }), 1, .9);
    if (DREWNIANE.includes(color)) return popraw(new T.MeshStandardMaterial({ ...wsp, color: new T.Color(color).multiplyScalar(1.5), map: sloje, roughness: .42, envMap: env, envMapIntensity: .45 }), 1.4, .7);
    if (KAMIENNE.includes(color)) return popraw(new T.MeshStandardMaterial({ ...wsp, map: kamien.barwa, normalMap: kamien.wypukla, roughness: .9, roughnessMap: kamien.szorstka, envMap: env, envMapIntensity: .3 }), 1.3);
    return popraw(new T.MeshStandardMaterial({ ...wsp, emissiveIntensity: emissiveIntensity > .5 ? emissiveIntensity : emissiveIntensity * .65, map: tynk.barwa, normalMap: tynk.wypukla, normalScale: new T.Vector2(.55, .55), roughness: .95 }), 2.2);
  };

  // posadzka: polerowane płyty z cienkimi fugami, odbijają światło okien
  const plyty = plotno(512, 512, c => {
    c.fillStyle = '#2a2622'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 128, y = j * 128; c.fillStyle = (i + j) % 2 ? '#3d3834' : '#5d554c'; c.fillRect(x + 2, y + 2, 124, 124);
      for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(${k % 2 ? '255,245,225' : '20,14,10'},.13)`; c.lineWidth = .6 + h01(k, i + j * 4) * 1.6; c.beginPath(); const a = x + h01(k, i * 7 + j) * 100, b = y + h01(k, j * 9 + i) * 100; c.moveTo(a + 4, b + 4); c.quadraticCurveTo(a + 20, b + h01(k, 5) * 30, a + 26, b + 24); c.stroke(); }
    }
  }, true);
  const posadzka = popraw(new T.MeshStandardMaterial({ map: plyty, roughness: .2, metalness: .1, envMap: env, envMapIntensity: .5 }), 2.4, 1);
  return { zrob, posadzka };
}
