export function localeForLanguage(language) {
  return language === 'ar' ? 'ar-EG' : 'en-GB';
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
