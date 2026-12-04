import { afterEach, describe, expect, it, vi } from 'vitest';

// Loads the API client as it is built with VITE_AUTH_MODE=cookie.
async function loadCookieClient() {
  vi.resetModules();
  vi.stubEnv('VITE_AUTH_MODE', 'cookie');
  vi.stubEnv('VITE_API_URL', 'http://localhost:8000/api');
  const client = await import('./client');
  const sent = [];
  client.apiClient.defaults.adapter = async (config) => {
    sent.push({ url: `${config.baseURL}${config.url}`, auth: config.headers.Authorization });
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
  };
  return { ...client, sent };
}

afterEach(() => {
  vi.unstubAllEnvs();
  localStorage.clear();
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
});

describe('API client in cookie mode', () => {
  it('sends credentials and never a bearer token', async () => {
    const { apiClient, sent } = await loadCookieClient();
    localStorage.setItem('lms_access_token', 'leftover-token');

    await apiClient.get('/auth/me');

    expect(apiClient.defaults.withCredentials).toBe(true);
    expect(sent).toEqual([{ url: 'http://localhost:8000/api/auth/me', auth: undefined }]);
  });

  it('fetches the CSRF cookie before the first write', async () => {
    const { apiClient, sent } = await loadCookieClient();

    await apiClient.post('/auth/login', { email: 'a@example.com', password: 'x' });

    expect(sent.map((request) => request.url)).toEqual([
      'http://localhost:8000/sanctum/csrf-cookie',
      'http://localhost:8000/api/auth/login',
    ]);
  });

  it('keeps only a non-secret sign-in hint', async () => {
    const { storeSession, hasStoredSession, clearSession } = await loadCookieClient();

    storeSession(null);
    expect(hasStoredSession()).toBe(true);
    expect(localStorage.getItem('lms_access_token')).toBeNull();

    clearSession();
    expect(hasStoredSession()).toBe(false);
  });
});
