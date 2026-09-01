import { describe, expect, it } from 'vitest';

import { translations } from './translations';

describe('translations', () => {
  it('keeps Arabic and English key sets in sync', () => {
    expect(Object.keys(translations.ar).sort()).toEqual(Object.keys(translations.en).sort());
  });

  it('has non-empty translated copy and matching interpolation variables', () => {
    const variables = (value) =>
      [...String(value).matchAll(/\{([^}]+)\}/g)].map((match) => match[1]).sort();
    Object.keys(translations.en).forEach((key) => {
      expect(String(translations.en[key]).trim(), `English: ${key}`).not.toBe('');
      expect(String(translations.ar[key]).trim(), `Arabic: ${key}`).not.toBe('');
      expect(variables(translations.ar[key]), `Variables: ${key}`).toEqual(
        variables(translations.en[key]),
      );
    });
  });
});
