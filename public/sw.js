const CACHE_NAME = 'starspectra-pwa-v2.3.0';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/og-cover.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Always fetch live external astronomy APIs and local /api/ proxy directly from network
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Navigation requests (including subpages like /database, /about):
  // Always bypass HTTP cache to avoid stale index.html pointing to deleted JS/CSS hashes
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(new Request('/index.html', { cache: 'no-store' }))
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Same-origin static assets: network-first so deployments never leave blank pages
  event.respondWith(
    fetch(request)
      .then((response) => {
        const contentType = response.headers.get('content-type') || '';
        const isAssetPath = url.pathname.startsWith('/assets/');
        // Never cache an HTML fallback under a JS/CSS asset URL
        if (response && response.status === 200 && !(isAssetPath && contentType.includes('text/html'))) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
