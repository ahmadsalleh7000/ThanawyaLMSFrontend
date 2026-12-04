/* global self, caches, fetch, URL */
// v2: v1 kept every deploy's files forever. Changing this file makes browsers install the new
// worker, whose activate step deletes every cache not listed here (v1 included).
const SHELL_CACHE = 'ahmed-lms-shell-v2';
const STATIC_CACHE = 'ahmed-lms-static-v2';
const PAGES_CACHE = 'ahmed-lms-pages-v2';
// Each deploy renames its files; keep only the most recently used ones.
const MAX_STATIC_ENTRIES = 150;
const MAX_PAGES = 30;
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
                ![
                  SHELL_CACHE,
                  STATIC_CACHE,
                  PAGES_CACHE,
                  'ahmed-lms-permitted-resources-v1',
                ].includes(key),
            )
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

// Cache.put moves an entry to the end, so the oldest entries come first.
const trimCache = async (cache, max) => {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((key) => cache.delete(key)));
};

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
    // Keep the latest copy of each visited page, so offline mode shows a page that points
    // at files from the same deploy instead of the copy saved when the app was installed.
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok)
            event.waitUntil(
              caches.open(PAGES_CACHE).then(async (cache) => {
                await cache.put(event.request, response.clone());
                await trimCache(cache, MAX_PAGES);
              }),
            );
          return response;
        })
        .catch(
          async () =>
            (await caches.match(event.request)) ||
            (await caches.match('/')) ||
            (await caches.match('/offline.html')),
        ),
    );
    return;
  }

  if (['script', 'style', 'font', 'image'].includes(event.request.destination)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        const network = fetch(event.request).then((response) => {
          if (response.ok)
            event.waitUntil(
              cache
                .put(event.request, response.clone())
                .then(() => trimCache(cache, MAX_STATIC_ENTRIES)),
            );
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
