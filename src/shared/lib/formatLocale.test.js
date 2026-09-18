import { describe, expect, it } from 'vitest';
import { formatLocalizedDate, formatLocalizedNumber, localeForLanguage } from './formatLocale';

describe('localized formatting', () => {
  it('uses stable Arabic and English application locales', () => {
    expect(localeForLanguage('ar')).toBe('ar-EG');
    expect(localeForLanguage('en')).toBe('en-GB');
    expect(formatLocalizedNumber(1234, 'ar')).toContain('١');
    expect(formatLocalizedNumber(1234, 'en')).toContain('1,234');
  });

  it('formats valid dates and safely handles missing or invalid values', () => {
    expect(formatLocalizedDate('2026-09-04T12:00:00Z', 'en')).toMatch(/2026/);
    expect(formatLocalizedDate(null, 'ar')).toBe('-');
    expect(formatLocalizedDate('invalid', 'en')).toBe('-');
  });
});
