import { expect, test } from 'vitest';
import { apiClient, getApiError, resolveApiUrl } from './client';

test('turns transport failures into useful messages without exposing Axios internals', () => {
  expect(
    getApiError({ message: 'Request failed with status code 404', response: { status: 404 } }),
  ).toBe('The requested information could not be found.');
  expect(getApiError({ message: 'Network Error' })).toBe(
    'Check your internet connection and try again.',
  );
});

test('preserves actionable server validation messages', () => {
  expect(
    getApiError({
      response: { status: 422, data: { errors: { email: ['Enter a valid email address.'] } } },
    }),
  ).toBe('Enter a valid email address.');
});

test('localizes rate limit fallback messages', () => {
  localStorage.setItem('language', 'ar');

  expect(
    getApiError({
      response: { status: 429, data: {} },
    }),
  ).toBe('تم إرسال عدة محاولات خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.');

  localStorage.removeItem('language');
});

test('never exposes database exception details from server failures', () => {
  expect(
    getApiError({
      response: {
        status: 500,
        data: { message: 'SQLSTATE[23000]: Integrity constraint violation at /secret/path' },
      },
    }),
  ).toBe('The service is temporarily unavailable. Please try again.');
});

test('normalizes local API media URLs to the configured backend origin', () => {
  const originalBaseUrl = apiClient.defaults.baseURL;
  apiClient.defaults.baseURL = 'http://127.0.0.1:8000/api';

  expect(resolveApiUrl('http://localhost/api/media/10/stream?signature=test')).toBe(
    'http://127.0.0.1:8000/api/media/10/stream?signature=test',
  );

  apiClient.defaults.baseURL = originalBaseUrl;
});

test('gives file uploads two minutes instead of the 15 second default', async () => {
  const seen = [];
  const adapter = (config) => {
    seen.push(config.timeout);
    return Promise.resolve({ data: {}, status: 200, statusText: 'OK', headers: {}, config });
  };
  await apiClient.post('/payments/manual/submit', new globalThis.FormData(), { adapter });
  await apiClient.post('/contact-messages', { message: 'hi' }, { adapter });

  expect(seen).toEqual([120000, 15000]);
});
