/* Service worker mínimo: cachea la app para que abra sin internet.
   Al publicar una versión nueva, subir CACHE de nombre. */
const CACHE = 'despensa-v1';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest',
                  './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Network-first para el HTML (así una versión nueva se toma sola),
   cache-first para el resto. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const esDoc = e.request.mode === 'navigate';
  if (esDoc){
    e.respondWith(
      fetch(e.request).then(r => {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copia));
        return r;
      }).catch(() => caches.match('./index.html'))
    );
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
