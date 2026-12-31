// Dopasowanie do ekranu telefonu i instalacja strony jako aplikacji.
const TEL = /iPhone|iPod/.test(navigator.userAgent), ZAPAS = 44; // iPhone w przeglądarce: zmierzone na zrzucie właściciela ok. 29 px + odstęp
const sam = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

let pomiar = 0;
/** Safari na iPhonie potrafi schować dół strony pod swoim paskiem. Mierzymy, ile wystaje, i o tyle podnosimy dolne przyciski (--nad). */
export function pilnujDolu() {
  const v = window.visualViewport; if (!v) return;
  const s = document.createElement('div'); s.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;visibility:hidden;pointer-events:none'; document.body.append(s);
  let bylo = 0, uciete = 0;
  // obserwator widzi przycięcie także wtedy, gdy strona siedzi w ramce pod inną domeną
  const p = document.createElement('div'); p.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:1px;visibility:hidden;pointer-events:none'; document.body.append(p);
  new IntersectionObserver(l => { const w = l[l.length - 1]; if (w.isIntersecting) { uciete = w.boundingClientRect.bottom - w.intersectionRect.bottom; mierz(); } }, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }).observe(p);
  const mierz = () => {
    if (Math.abs(v.scale - 1) > .02) return; // powiększenie palcami to nie pasek
    let n = Math.round(Math.max(uciete, s.getBoundingClientRect().bottom - v.height - v.offsetTop)); if (n < 2 || n > 160) n = 0; // więcej niż pasek: klawiatura
    pomiar = n; if (TEL && !sam()) n = Math.max(n, ZAPAS); // Safari bywa, że podaje zero mimo zasłoniętego dołu
    if (n !== bylo) document.documentElement.style.setProperty('--nad', (bylo = n) + 'px');
  };
  v.addEventListener('resize', mierz); v.addEventListener('scroll', mierz); addEventListener('resize', mierz); addEventListener('pageshow', () => setTimeout(mierz, 300)); mierz();
}

/** Przycisk „Zainstaluj”: Android i komputer pokazują własne okno, iPhone nie ma go wcale, więc tłumaczymy, gdzie stuknąć. */
export function instalacja(b, przed) {
  let okno = null; const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (sam()) return;
  if (ios) b.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); okno = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  b.onclick = () => { przed(); if (okno) { okno.prompt(); okno = null; b.hidden = true; } else instrukcja(); };
}

function instrukcja() {
  if (document.getElementById('intro')) return;
  const w = document.createElement('div'); w.id = 'intro'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'iT');
  w.innerHTML = `<section><button id="iX" aria-label="Zamknij">✕</button><h2 id="iT">Pułtusk na ekranie telefonu</h2><div><ol>
    <li>Stuknij „Udostępnij” (kwadrat ze strzałką w górę). Jeśli go nie widać, szukaj w menu przy adresie strony albo pod „…”.</li>
    <li>Wybierz „Do ekranu początkowego”.</li><li>Stuknij „Dodaj”.</li></ol>
    <p>Miasto otworzy się wtedy na całym ekranie, bez pasków przeglądarki.</p></div><nav><small></small><button id="iD">Rozumiem</button></nav></section>`;
  let ramka = true; try { ramka = window.top !== window; } catch { /* obca ramka */ }
  const v = window.visualViewport; w.querySelector('small').textContent = `Ekran ${screen.height} / ${innerHeight} / ${Math.round(v?.height || 0)} / ${pomiar}, ramka: ${ramka ? 'tak' : 'nie'}`; // do diagnozy ze zrzutu
  document.body.append(w); document.body.classList.add('intro');
  const klawisz = e => { e.stopPropagation(); if (e.key === 'Escape') koniec(); }, koniec = () => { w.remove(); document.body.classList.remove('intro'); removeEventListener('keydown', klawisz, true); };
  w.querySelector('#iX').onclick = w.querySelector('#iD').onclick = koniec; addEventListener('keydown', klawisz, true); w.querySelector('#iD').focus();
}
