import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

// Runs public/sw.js against in-memory caches: no browser needed.
function loadWorker(fetchImpl) {
  const stores = new Map();
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    const key = (request) => (typeof request === 'string' ? request : request.url);
    return {
      put: async (request, response) => {
        store.delete(key(request));
        store.set(key(request), response);
      },
      match: async (request) => store.get(key(request)),
      keys: async () => [...store.keys()].map((url) => ({ url })),
      delete: async (request) => store.delete(key(request)),
      addAll: async () => {},
    };
  };
  const caches = {
    open,
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    match: async (request) => {
      for (const name of stores.keys()) {
        const hit = await (await open(name)).match(request);
        if (hit) return hit;
      }
      return undefined;
    },
  };
  const handlers = {};
  const self = {
    location: { origin: 'https://app.test' },
    addEventListener: (type, handler) => (handlers[type] = handler),
    skipWaiting: () => {},
    clients: { claim: () => {} },
  };
  const source = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8');
  new Function('self', 'caches', 'fetch', 'URL', source)(self, caches, fetchImpl, globalThis.URL);

  const dispatch = async (url, { mode = 'no-cors', destination = 'script' } = {}) => {
    const pending = [];
    let reply;
    handlers.fetch({
      request: { url, method: 'GET', mode, destination },
      respondWith: (promise) => (reply = promise),
      waitUntil: (promise) => pending.push(promise),
    });
    const response = await reply;
    await Promise.all(pending);
    await Promise.all(pending);
    return response;
  };
  return { stores, dispatch };
}

const ok = (body) => ({ ok: true, body, clone: () => ok(body) });

it('keeps only the most recent built files instead of every deploy', async () => {
  const { stores, dispatch } = loadWorker(async (request) => ok(request.url));
  for (let i = 0; i < 160; i += 1) await dispatch(`https://app.test/assets/chunk-${i}.js`);

  const kept = [...stores.get('ahmed-lms-static-v2').keys()];
  expect(kept).toHaveLength(150);
  expect(kept[0]).toBe('https://app.test/assets/chunk-10.js');
});

it('falls back offline to the last copy of the same page', async () => {
  let online = true;
  const { dispatch } = loadWorker(async (request) => {
    if (!online) throw new Error('offline');
    return ok(`page ${request.url}`);
  });
  await dispatch('https://app.test/dashboard', { mode: 'navigate', destination: 'document' });

  online = false;
  const offline = await dispatch('https://app.test/dashboard', {
    mode: 'navigate',
    destination: 'document',
  });
  expect(offline.body).toBe('page https://app.test/dashboard');
});
