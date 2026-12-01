const CACHE_NAME = 'kana-training-facility-offline-v32-1-mini-todo';
const SHELL = [
  './', './index.html', './romaji.js?v=32.1', './meaning.js?v=32.1', './study-ui.js?v=32.1', './styles.css?v=32.1', './app.js?v=32.1', './study-clock.js?v=32.1', './config.js?v=32.1', './cloud-sync.js?v=32.1', './learning-progress.js?v=32.1', './manga-cache.js?v=32.1', './manga-reader.js?v=32.1', './custom-collection.js?v=32.1', './packs.js?v=32.1', './mini-todo.js?v=32.1', './custom-json.js?v=32.1', './grammar-data.js?v=32.1', './grammar.js?v=32.1', './review-scheduler.js?v=32.1', './spaced-review.js?v=32.1', './manifest.webmanifest',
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
