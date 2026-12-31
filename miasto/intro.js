// Powitanie: kilka zdań o mieście i krótki przewodnik po przyciskach. Raz przy pierwszej wizycie, potem z menu.
const DOTYK = matchMedia('(pointer: coarse)').matches;
const KROKI = [
  { t: 'Witaj w Pułtusku', o: 'Miasto nad Narwią, na północ od Warszawy. Zaczęło się od grodu, przez stulecia należało do biskupów płockich. Ma jeden z najdłuższych brukowanych rynków w Europie, gotycką wieżę ratuszową i kolegiatę z renesansowym sklepieniem. Widziało bitwę 1806 roku, deszcz meteorytów w 1868, wielki pożar, wojnę i powodzie. Tu można do tych chwil wrócić.', dalej: 'Pokaż, co i jak' },
  { t: 'Poruszanie się', o: DOTYK ? 'Jednym palcem przesuwasz mapę, dwoma obracasz i przybliżasz. Dwa szybkie stuknięcia: podlot.' : 'Lewy przycisk myszy przesuwa, prawy obraca, kółko przybliża. Dwuklik: podlot.' },
  { t: 'Stare zdjęcia', o: 'Okrągłe znaczki z aparatem pokazują miejsca, z których zrobiono dawne fotografie. Stuknij, żeby porównać je z modelem.' },
  { el: '#dol', t: 'Podróż w czasie', o: 'Strzałkami albo stuknięciem w rok wybierasz epokę. Miejsce zostaje to samo, zmienia się miasto.' },
  { el: '#etykiety .et', t: 'Zabytki', o: 'Stuknij nazwę, żeby podlecieć i przeczytać o miejscu. Do kolegiaty, dzwonnicy, wieży ratuszowej, piwnic i dworca można wejść.' },
  { el: '#opis', t: 'Karta', o: 'Tu jest opis epoki lub miejsca. Krzyżyk ją zamyka, a stuknięcie w nazwę otwiera z powrotem.' },
  { el: '#widok', t: 'Spacer i widok z góry', o: 'Jedno stuknięcie: schodzisz na ulicę albo wracasz nad miasto.' },
  { el: '#kompas', t: 'Kompas', o: 'Obraca widok na północ. Drugie stuknięcie wraca do widoku startowego.' },
  { el: '#menu', t: 'Menu', o: 'Spacer po mieście, lista miejsc, wydarzenia, dźwięk kroków i ten przewodnik.', dalej: 'Zaczynam' },
];

/** Pierwsza wizyta: przewodnik od razu, a miasto ładuje się pod spodem. */
export function powitajPrzyStarcie() {
  if (['widok', 'wejdz', 'foto'].some(k => new URLSearchParams(location.search).has(k))) return;
  try { if (localStorage.getItem('intro')) return; } catch { /* tryb prywatny */ }
  window.powitany = true; intro();
}
export function intro() {
  if (document.getElementById('intro')) return;
  const w = document.createElement('div'); w.id = 'intro'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'iT');
  w.innerHTML = '<div id="iR" hidden></div><section><button id="iX" aria-label="Zamknij przewodnik">✕</button><h2 id="iT"></h2><p id="iO"></p><p id="iL" hidden></p><nav><small id="iN"></small><button id="iW">Wstecz</button><button id="iD"></button></nav></section>';
  document.body.append(w); document.body.classList.add('intro');
  try { localStorage.setItem('intro', '1'); } catch { /* tryb prywatny */ } // znacznik: przewodnik już był pokazany
  const $ = id => document.getElementById(id); let i = 0;
  const cel = k => { const e = k.el && [...document.querySelectorAll(k.el)].find(e => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden'; }); return e?.getBoundingClientRect(); };
  const trwa = () => !!$('start'); // ekran ładowania jeszcze stoi, pod nim powstaje miasto
  const pokaz = () => { const k = KROKI[i], czeka = k.el && trwa(), r = czeka ? null : cel(k), s = w.querySelector('section');
    $('iT').textContent = k.t; $('iO').textContent = k.o; $('iD').textContent = k.dalej || 'Dalej'; $('iD').disabled = false;
    if (k.el && trwa()) { $('iD').textContent = 'Poczekaj chwilę…'; $('iD').disabled = true; $('iO').textContent = 'Jeszcze chwila, miasto się buduje. Potem pokażę przyciski.'; $('iT').textContent = 'Już prawie'; } $('iN').textContent = `${i + 1} / ${KROKI.length}`; $('iW').hidden = !i;
    w.classList.toggle('cel', !!r); $('iR').hidden = !r; s.style.top = s.style.bottom = '';
    if (r) { Object.assign($('iR').style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
      if (r.top + r.height / 2 > innerHeight / 2) s.style.bottom = innerHeight - r.top + 18 + 'px'; else s.style.top = r.bottom + 18 + 'px'; } };
  let zegar = 0;
  const koniec = () => { clearInterval(zegar); w.remove(); document.body.classList.remove('intro'); removeEventListener('resize', pokaz); removeEventListener('keydown', klawisz, true); };
  const klawisz = e => { e.stopPropagation(); if (e.key === 'Escape') koniec(); };
  if (trwa()) { const stan = () => { const gotowe = !trwa(); $('iL').hidden = gotowe; w.classList.toggle('laduje', !gotowe); if (!gotowe) $('iL').textContent = $('postep').textContent; else { clearInterval(zegar); pokaz(); } };
    zegar = setInterval(stan, 250); w.classList.add('laduje'); $('iL').hidden = false; $('iL').textContent = $('postep').textContent; }
  $('iX').onclick = koniec; $('iW').onclick = () => { i--; pokaz(); }; $('iD').onclick = () => { if (++i === KROKI.length) koniec(); else pokaz(); };
  addEventListener('resize', pokaz); addEventListener('keydown', klawisz, true);
  pokaz(); $('iD').focus();
}
