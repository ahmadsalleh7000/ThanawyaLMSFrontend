(() => {
  const storage = window.localStorage;
  // Arabic is the default; English only when the visitor chose it.
  const language = storage.getItem('language') === 'en' ? 'en' : 'ar';
  const savedTheme = storage.getItem('theme') || 'system';
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const theme =
    savedTheme === 'dark' || (savedTheme === 'system' && prefersDark) ? 'dark' : 'light';

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = savedTheme;
  document.documentElement.style.colorScheme = theme;

  // Only the home page shows the hero image; preloading it elsewhere wastes ~130 KB of mobile data.
  if (window.location.pathname === '/') {
    const preload = document.createElement('link');
    preload.rel = 'preload';
    preload.as = 'image';
    preload.type = 'image/webp';
    preload.href = '/images/main-hero-image.webp';
    preload.fetchPriority = 'high';
    document.head.appendChild(preload);
  }
})();
