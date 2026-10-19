(() => {
  const storage = window.localStorage;
  const language = storage.getItem('language') === 'ar' ? 'ar' : 'en';
  const savedTheme = storage.getItem('theme') || 'system';
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const theme =
    savedTheme === 'dark' || (savedTheme === 'system' && prefersDark) ? 'dark' : 'light';

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = savedTheme;
  document.documentElement.style.colorScheme = theme;
})();
