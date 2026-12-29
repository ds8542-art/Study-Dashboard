// Bump this release whenever publishing changes to the cached files.
const release = '13';
const prefix = 'study-dashboard:' + self.registration.scope + ':';
const cacheName = prefix + release;
const root = self.registration.scope;
const entry = new URL('index.html', root).href;
const files = [
  entry, 'pwa.js', 'firebase-config.js', 'sync.js', 'manifest.webmanifest', 'icons/icon-192.png',
  'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/apple-touch-icon-dark.png',
  'icons/brightspace.ico'
].map(path => new URL(path, root).href);

self.addEventListener('install', event => {
  // Don't replace the working release unless the whole new shell is available.
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === root ? entry : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.match(key, { cacheName }).then(cached => cached || fetch(event.request)));
});
