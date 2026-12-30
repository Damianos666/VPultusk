// Pamięć podręczna w przeglądarce: tekstury, niebo, czcionki i zdjęcia biorą się z niej od razu (i odświeżają w tle),
// kod i dane zawsze najpierw z sieci, a z pamięci tylko gdy sieci brak.
const P = 'pultusk-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pultusk-') && n !== P).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  const media = /\/miasto\/(tex|sky|fonts|vendor|foto)\//.test(u.pathname), klucz = u.origin + u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(P), jest = await c.match(klucz);
    const siec = fetch(q).then(r => { if (r.status === 200) e.waitUntil(c.put(klucz, r.clone())); return r; });
    if (media && jest) { e.waitUntil(siec.catch(() => {})); return jest; }
    try { return await siec; } catch (err) { if (jest) return jest; throw err; }
  })());
});
