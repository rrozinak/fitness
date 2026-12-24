/* Service worker: uloží aplikaci do telefonu, aby šla otevřít i bez signálu.
   Data (tabulka) jdou vždy přímo na server – ta se tu neukládají.
   Při změně souborů zvyš číslo verze, ať se telefon aktualizuje. */
const VERSION = 'fitness-v49';
const FILES = ['./', './index.html', './game.js', './skins.css', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  // cache: 'reload' = obejít mezipaměť prohlížeče, ať se nová verze neuloží se starými soubory
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k.indexOf('ilu') !== 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Soubory aplikace: okamžitě z paměti telefonu, na pozadí se stáhne novější verze (projeví se při dalším otevření).
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API (Google) jde mimo
  e.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(e.request, { ignoreSearch: true }).then((hit) => {
        const net = fetch(e.request)
          .then((res) => {
            if (res.ok) cache.put(e.request, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || net;
      })
    )
  );
});
