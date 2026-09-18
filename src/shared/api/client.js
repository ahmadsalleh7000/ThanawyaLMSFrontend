import axios from 'axios';

const TOKEN_KEY = 'lms_access_token';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Axios sets JSON or multipart headers per payload. A global Content-Type would
  // prevent the browser from adding the boundary required for receipt uploads.
  headers: { Accept: 'application/json' },
  timeout: 15000,
});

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

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const language = localStorage.getItem('language') || document.documentElement.lang;
  if (language) config.headers['Accept-Language'] = language;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new window.CustomEvent('lms:session-expired'));
    }
    return Promise.reject(error);
  },
);

export function storeAccessToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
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
