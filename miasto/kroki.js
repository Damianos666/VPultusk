// Odgłos kroków, liczony w przeglądarce (bez plików): krótki szum przez filtr, inny dla każdego podłoża.
const A = window.AudioContext || window.webkitAudioContext;
let ctx = null, szum, wyj, echo, ost = null, droga = 0, kiedy = 0, nr = 0;
let cisza = false; try { cisza = localStorage.getItem('kroki') === '0'; } catch { /* tryb prywatny */ }

// dźwięk w przeglądarce wolno uruchomić dopiero po dotknięciu lub klawiszu
function obudz() {
  if (!A || cisza) return;
  if (!ctx) {
    ctx = new A(); szum = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = szum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    wyj = ctx.createGain(); wyj.gain.value = .5; wyj.connect(ctx.destination);
    echo = ctx.createDelay(); echo.delayTime.value = .11; const fb = ctx.createGain(), f = ctx.createBiquadFilter(); fb.gain.value = .34; f.type = 'lowpass'; f.frequency.value = 1800; echo.connect(f).connect(fb).connect(echo); f.connect(wyj);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
for (const z of ['pointerdown', 'keydown', 'touchend']) addEventListener(z, obudz, { passive: true });

export const wyciszone = () => cisza;
export function przelaczKroki() { cisza = !cisza; try { localStorage.setItem('kroki', cisza ? '0' : '1'); } catch { /* */ } if (!cisza) obudz(); return cisza; }

// [filtr, częstotliwość, Q, czas wybrzmienia, głośność]
const PODLOZE = {
  bruk: [['bandpass', 1500, .9, .09, .55], ['lowpass', 320, .7, .07, .8]],
  kamien: [['bandpass', 2200, 1.4, .07, .45], ['lowpass', 260, .7, .08, .8]],
  drewno: [['bandpass', 420, 3, .13, 1.1], ['bandpass', 1900, 1, .04, .2]],
  ziemia: [['lowpass', 700, .5, .11, .8], ['bandpass', 3200, .6, .05, .12]],
  snieg: [['bandpass', 3400, .7, .2, .4], ['lowpass', 500, .5, .12, .45]],
  woda: [['bandpass', 900, .8, .34, .7], ['highpass', 2600, .5, .22, .25]],
};

function stuk(rodzaj, poglos) {
  const t = ctx.currentTime, r = .88 + Math.random() * .24, noga = nr++ % 2 ? 1.07 : .94;
  for (const [typ, hz, q, czas, gl] of PODLOZE[rodzaj]) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = szum;
    f.type = typ; f.frequency.value = hz * r * noga; f.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gl * (.75 + Math.random() * .35), t + .006); g.gain.exponentialRampToValueAtTime(.001, t + czas);
    s.connect(f).connect(g).connect(wyj); if (poglos) g.connect(echo); s.start(t, Math.random() * .1); s.stop(t + czas + .02);
  }
}

/** Wywoływane co klatkę w czasie chodzenia: liczy przebytą drogę i co krok odtwarza stuknięcie. */
export function kroki(x, y, rodzaj, poglos = false) {
  const d = ost ? Math.hypot(x - ost[0], y - ost[1]) : 0; ost = [x, y];
  if (d > 2) { droga = 0; return; } // przeskok w inne miejsce
  if (d < .002) { droga = .45; return; } // po zatrzymaniu pierwszy krok słychać od razu
  droga += d; const t = performance.now();
  if (droga < .75 || t - kiedy < 340) return;
  droga = 0; kiedy = t; if (ctx && !cisza && ctx.state === 'running') stuk(rodzaj, poglos);
}
