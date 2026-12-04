import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A var() without a fallback that nothing defines makes the whole declaration invalid,
// so the style silently disappears (this hid colours and borders in the teacher area).
describe('CSS custom properties', () => {
  it('defines every variable that is used without a fallback', () => {
    const files = (dir) =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const sources = files('src').filter((path) => /\.(css|jsx?)$/.test(path));
    const defined = new Set();
    const used = new Map();
    for (const path of sources) {
      const text = readFileSync(path, 'utf8');
      for (const [, name] of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(name);
      // Inline styles and style.setProperty use quoted names.
      for (const [, name] of text.matchAll(/'(--[\w-]+)'/g)) defined.add(name);
      if (path.endsWith('.css')) {
        for (const [, name] of text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) used.set(name, path);
      }
    }
    const missing = [...used].filter(([name]) => !defined.has(name)).map(([n, p]) => `${n} (${p})`);
    expect(missing).toEqual([]);
  });
});
