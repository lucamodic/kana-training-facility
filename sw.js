const CACHE_NAME = 'kana-training-facility-offline-v33-0-travel';
const SHELL = [
  './', './index.html', './romaji.js?v=33.0', './meaning.js?v=33.0', './study-ui.js?v=33.0', './styles.css?v=33.0', './app.js?v=33.0', './study-clock.js?v=33.0', './config.js?v=33.0', './cloud-sync.js?v=33.0', './learning-progress.js?v=33.0', './manga-cache.js?v=33.0', './manga-reader.js?v=33.0', './custom-collection.js?v=33.0', './packs.js?v=33.0', './mini-todo.js?v=33.0', './custom-json.js?v=33.0', './grammar-data.js?v=33.0', './grammar.js?v=33.0', './review-scheduler.js?v=33.0', './spaced-review.js?v=33.0', './offline-readiness.js?v=33.0', './manifest.webmanifest',
  './favicon.svg', './favicon.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
const NAVIGATION_TIMEOUT = 4000;
const shellUrl = path => new URL(path, self.registration.scope).href;
const isShell = url => SHELL.some(path => shellUrl(path) === url);
const cacheable = response => response && response.ok && response.type === 'basic' && !response.redirected;
async function precache(cache) {
  const failed = [];
  await Promise.all(SHELL.map(async path => {
    try {
      const response = await fetch(new Request(path, {cache: 'reload'}));
      if (!cacheable(response)) throw new Error(String(response.status));
      await cache.put(path, response);
    } catch (_) {
      failed.push(path);
    }
  }));
  return failed;
}
async function offlineStatus() {
  const cache = await caches.open(CACHE_NAME);
  const missing = [];
  for (const path of SHELL) if (!(await cache.match(path))) missing.push(path);
  return {cache: CACHE_NAME, total: SHELL.length, missing};
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(path => new Request(path, {cache: 'reload'})));
  })());
});
self.addEventListener('message', event => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  const port = event.ports?.[0];
  if (!port) return;
  if (type === 'OFFLINE_STATUS') {
    event.waitUntil(offlineStatus().then(result => port.postMessage(result), error => port.postMessage({error: String(error)})));
  } else if (type === 'PREPARE_OFFLINE') {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        const failed = await precache(cache);
        port.postMessage({...(await offlineStatus()), failed});
      } catch (error) {
        port.postMessage({error: String(error)});
      }
    })());
  }
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kana-training-facility-offline-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
async function cachedShell(cache) {
  return (await cache.match(shellUrl('./index.html'))) || (await cache.match(shellUrl('./')));
}
async function navigate(request, cache) {
  const network = fetch(request).then(response => {
    if (cacheable(response)) {
      const copy = response.clone();
      cache.put(shellUrl('./'), copy.clone()).catch(() => {});
      cache.put(shellUrl('./index.html'), copy).catch(() => {});
    }
    return response;
  });
  const timeout = new Promise(resolve => setTimeout(resolve, NAVIGATION_TIMEOUT, null));
  try {
    const response = await Promise.race([network.catch(() => null), timeout]);
    if (response && response.ok) return response;
    const cached = await cachedShell(cache);
    if (cached) return cached;
    return response || await network;
  } catch (_) {
    const cached = await cachedShell(cache);
    if (cached) return cached;
    return Response.error();
  }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === 'navigate') return navigate(request, cache);
    if (isShell(url.href) && url.pathname !== new URL(self.registration.scope).pathname) {
      const cached = await cache.match(request);
      if (cached) return cached;
    }
    try {
      const response = await fetch(request);
      if (cacheable(response)) cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (_) {
      const cached = await cache.match(request);
      if (cached) return cached;
      return Response.error();
    }
  })());
});
