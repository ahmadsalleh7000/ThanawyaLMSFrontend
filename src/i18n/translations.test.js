import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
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

  it('defines every literal key the interface asks for', () => {
    // Feature copy files (src/**/i18n/*.js) carry their own keys and lookups.
    const files = (dir) =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const sources = files('src').filter((path) => /\.jsx?$/.test(path) && !path.includes('.test.'));
    const featureKeys = sources
      .filter((path) => /[/\\]i18n[/\\]/.test(path))
      .flatMap((path) =>
        [...readFileSync(path, 'utf8').matchAll(/^\s+'?(\w+)'?:/gm)].map((m) => m[1]),
      );
    const known = new Set([...Object.keys(translations.en), ...featureKeys]);
    const missing = sources
      .filter((path) => !/[/\\]i18n[/\\]/.test(path))
      .flatMap((path) =>
        [...readFileSync(path, 'utf8').matchAll(/\bt\(\s*'(\w+)'\s*\)/g)]
          .map((m) => m[1])
          .filter((key) => !known.has(key))
          .map((key) => `${key} (${path})`),
      );
    expect(missing).toEqual([]);
  });
});
