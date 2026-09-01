import { describe, expect, it } from 'vitest';
import { isNavigationTargetActive } from './navigation';

const location = (pathname, search = '', hash = '') => ({ pathname, search, hash });

describe('isNavigationTargetActive', () => {
  it('matches plain routes exactly', () => {
    expect(isNavigationTargetActive('/courses', location('/courses'))).toBe(true);
    expect(isNavigationTargetActive('/courses', location('/courses/1'))).toBe(false);
  });

  it('distinguishes filtered course routes', () => {
    const current = location('/courses', '?grade=grade-1');
    expect(isNavigationTargetActive('/courses?grade=grade-1', current)).toBe(true);
    expect(isNavigationTargetActive('/courses?grade=grade-2', current)).toBe(false);
  });

  it('matches hash navigation independently', () => {
    expect(isNavigationTargetActive('/#practice', location('/', '', '#practice'))).toBe(true);
    expect(isNavigationTargetActive('/', location('/', '', '#practice'))).toBe(true);
  });
});
