import axios from 'axios';

const TOKEN_KEY = 'lms_access_token';
const SESSION_HINT_KEY = 'lms_signed_in';

// Cookie mode (VITE_AUTH_MODE=cookie, backend SANCTUM_SPA_COOKIES=true): Laravel keeps the
// session in an HTTP-only cookie and checks a CSRF token, so no token is readable by scripts.
// Requires the site and the API to be the same site (e.g. www.example.com + api.example.com).
export const usesCookieAuth = import.meta.env.VITE_AUTH_MODE === 'cookie';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Axios sets JSON or multipart headers per payload. A global Content-Type would
  // prevent the browser from adding the boundary required for receipt uploads.
  headers: { Accept: 'application/json' },
  timeout: 15000,
  withCredentials: usesCookieAuth,
  withXSRFToken: usesCookieAuth,
});

const apiOrigin = () =>
  new globalThis.URL(apiClient.defaults.baseURL, window.location.origin).origin;
const hasCsrfCookie = () => document.cookie.split('; ').some((c) => c.startsWith('XSRF-TOKEN='));

/** Sanctum sets the XSRF-TOKEN cookie that axios echoes back as the X-XSRF-TOKEN header. */
export function ensureCsrfCookie() {
  return apiClient.get('/sanctum/csrf-cookie', { baseURL: apiOrigin() });
}

export function resolveApiUrl(value) {
  if (!value) return null;
  try {
    const apiBase = new globalThis.URL(apiClient.defaults.baseURL, window.location.origin);
    const url = new globalThis.URL(value, apiBase.origin);
    const localHosts = ['localhost', '127.0.0.1'];

    if (
      localHosts.includes(url.hostname) &&
      localHosts.includes(apiBase.hostname) &&
      !url.port &&
      apiBase.port
    ) {
      url.protocol = apiBase.protocol;
      url.hostname = apiBase.hostname;
      url.port = apiBase.port;
    }

    return url.toString();
  } catch {
    return null;
  }
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (usesCookieAuth && !['get', 'head', 'options'].includes(method) && !hasCsrfCookie()) {
    await ensureCsrfCookie();
  }
  // A 5-10 MB receipt or homework file needs far more than 15 s on a slow mobile upload.
  if (config.data instanceof globalThis.FormData) config.timeout = 120000;
  const token = usesCookieAuth ? null : localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const language = localStorage.getItem('language') || document.documentElement.lang;
  if (language) config.headers['Accept-Language'] = language;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    // An expired CSRF token: fetch a fresh one and retry once.
    if (usesCookieAuth && response?.status === 419 && config && !config.csrfRetried) {
      await ensureCsrfCookie();
      return apiClient({ ...config, csrfRetried: true });
    }
    if (response?.status === 401 && hasStoredSession()) {
      clearSession();
      window.dispatchEvent(new window.CustomEvent('lms:session-expired'));
    }
    return Promise.reject(error);
  },
);

/** Remembers a sign-in: the token in token mode, only a non-secret hint in cookie mode. */
export function storeSession(token) {
  if (usesCookieAuth) localStorage.setItem(SESSION_HINT_KEY, '1');
  else if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_HINT_KEY);
}

/** Whether to ask the API who is signed in (avoids a /me call for anonymous visitors). */
export function hasStoredSession() {
  return Boolean(localStorage.getItem(usesCookieAuth ? SESSION_HINT_KEY : TOKEN_KEY));
}

export function getApiError(error) {
  const isArabic = (localStorage.getItem('language') || document.documentElement.lang) === 'ar';
  if (error.code === 'ECONNABORTED')
    return isArabic
      ? 'استغرق الطلب وقتاً طويلاً. حاول مرة أخرى.'
      : 'The request took too long. Please try again.';
  if (!error.response)
    return isArabic
      ? 'تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.'
      : 'Check your internet connection and try again.';
  if (error.response.status >= 500)
    return isArabic
      ? 'الخدمة غير متاحة مؤقتاً. حاول مرة أخرى.'
      : 'The service is temporarily unavailable. Please try again.';
  if (error.response.status === 429)
    return (
      error.response?.data?.message ||
      (isArabic
        ? 'تم إرسال عدة محاولات خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.'
        : 'Too many attempts in a short time. Please wait a moment and try again.')
    );
  const errors = error.response?.data?.errors;
  const firstValidationError = errors && Object.values(errors).flat()[0];
  if (firstValidationError) return firstValidationError;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response.status === 403)
    return isArabic
      ? 'ليس لديك صلاحية لتنفيذ هذا الإجراء.'
      : 'You do not have permission to perform this action.';
  if (error.response.status === 404)
    return isArabic
      ? 'تعذر العثور على البيانات المطلوبة.'
      : 'The requested information could not be found.';
  return isArabic ? 'تعذر إكمال الطلب.' : 'Unable to complete the request.';
}
