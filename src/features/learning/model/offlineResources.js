const CACHE_NAME = 'ahmed-lms-permitted-resources-v1';

export const canSaveResourceOffline = (resource) => {
  try {
    const url = new globalThis.URL(resource?.url, window.location.origin);
    return Boolean(
      resource?.offlineAllowed &&
      !resource.private &&
      ['https:', 'http:'].includes(url.protocol) &&
      /\/api\/media\/\d+\/offline$/.test(url.pathname),
    );
  } catch {
    return false;
  }
};

export async function saveResourceOffline(resource) {
  if (!canSaveResourceOffline(resource) || !('caches' in globalThis))
    throw new Error('Offline storage is not permitted for this resource.');
  const response = await globalThis.fetch(resource.url, { credentials: 'omit' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf'))
    throw new Error('Resource download failed.');
  const cache = await globalThis.caches.open(CACHE_NAME);
  const headers = new globalThis.Headers({
    'Content-Type': 'application/pdf',
    'X-Lms-Name': encodeURIComponent(resource.name || 'Reading.pdf'),
  });
  await cache.put(resource.url, new globalThis.Response(await response.blob(), { headers }));
  // Cache the reader's lazy chunk while online, before promising offline access.
  await import('../../../pages/SavedReading');
}

export async function savedResources() {
  if (!('caches' in globalThis)) return [];
  const cache = await globalThis.caches.open(CACHE_NAME);
  return Promise.all(
    (await cache.keys()).map(async (request) => {
      const response = await cache.match(request);
      return {
        url: request.url,
        name: decodeURIComponent(response.headers.get('X-Lms-Name') || 'Reading.pdf'),
      };
    }),
  );
}
export async function openSavedResource(url) {
  const cache = await globalThis.caches.open(CACHE_NAME);
  const response = await cache.match(url);
  if (!response) throw new Error('Saved resource not found.');
  return globalThis.URL.createObjectURL(await response.blob());
}
export async function removeSavedResource(url) {
  return (await globalThis.caches.open(CACHE_NAME)).delete(url);
}
