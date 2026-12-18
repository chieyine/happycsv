// Bump VERSION when caching rules change; old caches are deleted on activate.
const VERSION = 'v3';
const PAGES_CACHE = `happycsv-pages-${VERSION}`;
const IMMUTABLE_CACHE = `happycsv-immutable-${VERSION}`;
const ASSETS_CACHE = `happycsv-assets-${VERSION}`;
const CURRENT_CACHES = [PAGES_CACHE, IMMUTABLE_CACHE, ASSETS_CACHE];
const PRECACHE_URLS = ['/', '/manifest.webmanifest', '/icon.png', '/favicon.svg'];
const MAX_PAGES = 60;
const MAX_IMMUTABLE = 300;

const OFFLINE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · HappyCSV</title><style>body{font-family:system-ui,sans-serif;background:#ffffff;color:#141311;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}main{max-width:28rem;text-align:center}a{color:#c2330f;font-weight:600}</style></head><body><main><h1>You are offline</h1><p>This page has not been saved on this device yet. Tools you have opened before still work offline.</p><p><a href="/">Open the workspace</a></p></main></body></html>`;

const trim = async (cacheName, max) => {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
};

const store = (cacheName, request, response, max) => {
  if (!response || !response.ok || response.type !== 'basic') return;
  const copy = response.clone();
  caches.open(cacheName)
    .then((cache) => cache.put(request, copy))
    .then(() => (max ? trim(cacheName, max) : undefined))
    .catch(() => undefined);
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('happycsv-') && !CURRENT_CACHES.includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_vercel/')) return;

  // Pages: network first, then the saved copy, then a dedicated offline page.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => { store(PAGES_CACHE, request, response, MAX_PAGES); return response; })
        .catch(async () => (await caches.match(request, { ignoreSearch: true }))
          || new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
    );
    return;
  }

  // Content-hashed build output never changes: cache first.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        store(IMMUTABLE_CACHE, request, response, MAX_IMMUTABLE);
        return response;
      }))
    );
    return;
  }

  // Unhashed assets (OCR runtime, samples, icons): serve the saved copy, refresh it in the background.
  const isUnhashedAsset =
    url.pathname.startsWith('/samples/') ||
    url.pathname.startsWith('/tesseract/') ||
    url.pathname === '/icon.png' ||
    url.pathname === '/favicon.svg';

  if (isUnhashedAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request).then((response) => { store(ASSETS_CACHE, request, response); return response; });
        if (cached) {
          event.waitUntil(network.catch(() => undefined));
          return cached;
        }
        return network;
      })
    );
  }
});
