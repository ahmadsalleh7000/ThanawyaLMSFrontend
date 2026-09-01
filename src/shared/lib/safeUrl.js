export function getSafeHttpUrl(value, { allowExternal = true } = {}) {
  if (!value) return null;
  try {
    const url = new globalThis.URL(value, window.location.origin);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!allowExternal && url.origin !== window.location.origin) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function navigateToSafeUrl(value, options) {
  const url = getSafeHttpUrl(value, options);
  if (!url) throw new Error('Unsafe navigation URL.');
  window.location.assign(url);
}
