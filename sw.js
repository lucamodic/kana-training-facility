const CACHE_NAME = 'kana-training-facility-offline-v32-0-manga-cloud';
const SHELL = [
  './', './index.html', './romaji.js?v=32.0', './meaning.js?v=32.0', './study-ui.js?v=32.0', './styles.css?v=32.0', './app.js?v=32.0', './study-clock.js?v=32.0', './config.js?v=32.0', './cloud-sync.js?v=32.0', './learning-progress.js?v=32.0', './manga-cache.js?v=32.0', './manga-reader.js?v=32.0', './custom-collection.js?v=32.0', './packs.js?v=32.0', './custom-json.js?v=32.0', './grammar-data.js?v=32.0', './grammar.js?v=32.0', './review-scheduler.js?v=32.0', './spaced-review.js?v=32.0', './manifest.webmanifest',
  './favicon.svg', './favicon.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(path => new Request(path, {cache: 'reload'})));
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kana-training-facility-offline-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (_) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const fallback = await cache.match(new URL('./index.html', self.registration.scope));
        if (fallback) return fallback;
      }
      return Response.error();
    }
  })());
});
