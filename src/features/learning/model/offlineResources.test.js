import { afterEach, expect, it, vi } from 'vitest';
import {
  canSaveResourceOffline,
  saveResourceOffline,
  savedResources,
  openSavedResource,
  removeSavedResource,
} from './offlineResources';

afterEach(() => vi.unstubAllGlobals());

it('allows only explicitly permitted public PDF endpoints, excluding signed/private content', () => {
  expect(canSaveResourceOffline({ url: '/api/media/1/offline', offlineAllowed: true })).toBe(true);
  expect(
    canSaveResourceOffline({ url: '/api/media/1/offline', offlineAllowed: true, private: true }),
  ).toBe(false);
  expect(
    canSaveResourceOffline({ url: '/api/media/1/stream?signature=secret', offlineAllowed: true }),
  ).toBe(false);
  expect(canSaveResourceOffline({ url: '/api/media/1/offline', offlineAllowed: false })).toBe(
    false,
  );
});

it('saves permitted reading, lists its Arabic name, opens it and removes it from the device', async () => {
  const entries = new Map();
  const cache = {
    put: async (key, value) => entries.set(key, value),
    keys: async () => [...entries.keys()].map((url) => ({ url })),
    match: async (request) => entries.get(request.url || request)?.clone(),
    delete: async (url) => entries.delete(url),
  };
  vi.stubGlobal('caches', { open: async () => cache });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
        new globalThis.Response('%PDF-1.4 synthetic', {
          headers: { 'Content-Type': 'application/pdf' },
        }),
      ),
  );
  const OriginalURL = globalThis.URL;
  vi.stubGlobal(
    'URL',
    class extends OriginalURL {
      static createObjectURL() {
        return 'blob:synthetic-reading';
      }
    },
  );
  const resource = { url: '/api/media/1/offline', name: 'قراءة.pdf', offlineAllowed: true };
  await saveResourceOffline(resource);
  expect(await savedResources()).toEqual([{ url: resource.url, name: resource.name }]);
  expect(await openSavedResource(resource.url)).toBe('blob:synthetic-reading');
  await removeSavedResource(resource.url);
  expect(await savedResources()).toEqual([]);
  await expect(openSavedResource(resource.url)).rejects.toThrow('Saved resource not found');
});
