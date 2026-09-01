export function trackUiEvent(name, detail = {}) {
  if (typeof window === 'undefined') return;

  const payload = { name, ...detail };
  window.dispatchEvent(new window.CustomEvent('lms:analytics', { detail: payload }));

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...detail });
  }
}
