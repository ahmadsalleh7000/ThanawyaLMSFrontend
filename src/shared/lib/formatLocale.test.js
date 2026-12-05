import { describe, expect, it } from 'vitest';
import { formatLocalizedDate, formatLocalizedNumber, localeForLanguage, formatDuration } from './formatLocale';

describe('localized formatting', () => {
  it('uses stable Arabic and English application locales', () => {
    expect(localeForLanguage('ar')).toBe('ar-EG-u-nu-latn');
    expect(localeForLanguage('en')).toBe('en-GB');
    expect(formatLocalizedNumber(1234, 'ar')).toContain('1,234');
    expect(formatLocalizedNumber(1234, 'en')).toContain('1,234');
  });

  it('formats valid dates and safely handles missing or invalid values', () => {
    expect(formatLocalizedDate('2026-09-04T12:00:00Z', 'en')).toMatch(/2026/);
    expect(formatLocalizedDate(null, 'ar')).toBe('-');
    expect(formatLocalizedDate('invalid', 'en')).toBe('-');
  });
});

describe('formatDuration', () => {
  it('shows course and lesson durations in the reader language', () => {
    expect(formatDuration('3h 00m', 'en')).toBe('3h');
    expect(formatDuration('1h 30m', 'en')).toBe('1h 30m');
    expect(formatDuration('24m', 'en')).toBe('24m');
    expect(formatDuration('0m', 'en')).toBe('0m');
    expect(formatDuration('10h 10m', 'ar')).toBe('10 س 10 د');
    expect(formatDuration('24m', 'ar')).toBe('24 د');
  });

  it('passes unknown formats through unchanged', () => {
    expect(formatDuration('Self-paced', 'ar')).toBe('Self-paced');
    expect(formatDuration(undefined, 'en')).toBe('');
  });
});
