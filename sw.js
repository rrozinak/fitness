/* Service worker: uloží aplikaci do telefonu, aby šla otevřít i bez signálu.
   Data (tabulka) jdou vždy přímo na server – ta se tu neukládají.
   Při změně souborů zvyš číslo verze, ať se telefon aktualizuje. */
const VERSION = 'fitness-v63';
const FILES = ['./', './index.html', './game.js', './en.js', './skins.css', './manifest.json', './icon-192.png', './icon-512.png',
  // malovaný skin Zlatá kronika
  './art/bg-dnes.webp', './art/bg-zapis.webp', './art/bg-vyprava.webp', './art/bg-prehled.webp', './art/hero.webp', './art/ribbon.webp', './art/title.webp', './art/ember.webp', './art/btn-gold.webp', './art/frame.webp', './art/parchment.webp', './art/icons.webp', './art/icons2.webp', './art/icons3.webp'];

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
