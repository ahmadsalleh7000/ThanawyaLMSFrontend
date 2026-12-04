import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';
import { loadLanguage } from '../i18n/LanguageContext';

// The app defaults to Arabic; unit tests are written against English unless they pick a language.
await loadLanguage('en');
beforeEach(() => {
  try {
    if (!localStorage.getItem('language')) localStorage.setItem('language', 'en');
  } catch {
    // A test may have replaced storage with a failing mock; it does not need a language.
  }
});
