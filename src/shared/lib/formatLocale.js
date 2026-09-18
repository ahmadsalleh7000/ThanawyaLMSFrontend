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
  return new Intl.DateTimeFormat(localeForLanguage(language), options).format(date);
}
