/* global self, caches, fetch, URL */
const SHELL_CACHE = 'ahmed-lms-shell-v1';
const STATIC_CACHE = 'ahmed-lms-static-v1';
const APP_SHELL = ['/', '/offline.html', '/manifest.webmanifest', '/icons/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                ![SHELL_CACHE, STATIC_CACHE, 'ahmed-lms-permitted-resources-v1'].includes(key),
            )
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

const isPrivateRequest = (url) =>
  url.pathname.startsWith('/api/') ||
  url.pathname.includes('/media/') ||
  url.searchParams.has('signature') ||
  url.searchParams.has('token');

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || isPrivateRequest(url)) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(
        async () => (await caches.match('/')) || (await caches.match('/offline.html')),
      ),
    );
    return;
  }

  if (['script', 'style', 'font', 'image'].includes(event.request.destination)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const network = fetch(event.request).then((response) => {
          if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
          return response;
        });
        if (cached) {
          event.waitUntil(network.catch(() => {}));
          return cached;
        }
        return network;
      }),
    );
  }
});
