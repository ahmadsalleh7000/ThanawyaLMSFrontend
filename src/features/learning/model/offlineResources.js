const CACHE_NAME = 'ahmed-lms-permitted-resources-v1';

export const canSaveResourceOffline = (resource) =>
  Boolean(
    resource?.offlineAllowed &&
    !resource.private &&
    resource.url &&
    new globalThis.URL(resource.url, window.location.origin).origin === window.location.origin,
  );

export async function saveResourceOffline(resource) {
  if (!canSaveResourceOffline(resource) || !('caches' in globalThis))
    throw new Error('Offline storage is not permitted for this resource.');
  const request = new globalThis.Request(resource.url, { credentials: 'same-origin' });
  const response = await globalThis.fetch(request);
  if (!response.ok) throw new Error('Resource download failed.');
  const cache = await globalThis.caches.open(CACHE_NAME);
  await cache.put(request, response);
}
