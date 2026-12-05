// Arabic keeps its month and day names but uses Western digits (0123) everywhere, so
// prices, times and counts read the same in both languages (Arabic-Indic zero looks like a dot).
export function localeForLanguage(language) {
  return language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
}

// For Intl/toLocaleString calls that pass the bare language code: same output as before
// in English, Western digits in Arabic.
export function intlLocale(language) {
  return String(language).startsWith('ar') ? 'ar-u-nu-latn' : language;
}

export function formatLocalizedNumber(value, language, options = {}) {
  return new Intl.NumberFormat(localeForLanguage(language), options).format(value);
}

export function formatLocalizedDate(value, language, options = { dateStyle: 'medium' }) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat(localeForLanguage(language), {
    timeZone: 'Africa/Cairo',
    ...options,
  }).format(date);
}

export function calendarDay(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

// Durations arrive from the API as "3h 05m" (courses) or "24m" (lessons).
// Show them with the reader's digits and units; unknown formats pass through unchanged.
export function formatDuration(value, language) {
  const match = /^(?:(\d+)h\s*)?(\d+)m$/i.exec(String(value ?? '').trim());
  if (!match) return value ?? '';
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2]);
  const [hourUnit, minuteUnit] = language === 'ar' ? [' س', ' د'] : ['h', 'm'];
  const parts = [];
  if (hours) parts.push(`${formatLocalizedNumber(hours, language)}${hourUnit}`);
  if (minutes || !hours) parts.push(`${formatLocalizedNumber(minutes, language)}${minuteUnit}`);
  return parts.join(' ');
}
