import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ThemeContext = createContext();
const STORAGE_KEY = 'theme';
const THEME_PREFERENCES = new Set(['light', 'dark', 'system']);

function resolveTheme(preference) {
  if (preference === 'dark' || preference === 'light') return preference;
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  return THEME_PREFERENCES.has(savedTheme) ? savedTheme : 'system';
}

export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState(getInitialTheme);
  const [theme, setTheme] = useState(() => resolveTheme(getInitialTheme()));

  useEffect(() => {
    const applyTheme = () => {
      const resolvedTheme = resolveTheme(themePreference);
      setTheme(resolvedTheme);
      document.documentElement.dataset.theme = resolvedTheme;
      document.documentElement.dataset.themePreference = themePreference;
      document.documentElement.style.colorScheme = resolvedTheme;
      localStorage.setItem(STORAGE_KEY, themePreference);
    };
    applyTheme();

    if (themePreference !== 'system') return undefined;
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    media?.addEventListener('change', applyTheme);
    return () => media?.removeEventListener('change', applyTheme);
  }, [themePreference]);

  const toggleTheme = useCallback(() => {
    setThemePreference((current) => (current === 'dark' ? 'system' : current === 'system' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({ theme, themePreference, setThemePreference, toggleTheme }),
    [theme, themePreference, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
