/* Service worker — cache only public, same-origin application assets. */
const CACHE = 'daquran-v13';
const CORE = ['./', './index.html', './register.html', './manifest.webmanifest', './icon.svg'];
const APP_DOCUMENTS = new Set(['/', '/index.html', '/register.html']);
const STATIC_ASSET = /\.(?:css|js|mjs|svg|png|jpe?g|webp|ico|webmanifest|woff2?)$/i;

function isCacheable(request) {
  if (!request || request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (request.headers.has('authorization')) return false;
  if (request.destination === 'document') return APP_DOCUMENTS.has(url.pathname);
  return STATIC_ASSET.test(url.pathname);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('daquran-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(() => {})
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (!isCacheable(request)) return;
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() => {
        if (request.destination === 'document') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
