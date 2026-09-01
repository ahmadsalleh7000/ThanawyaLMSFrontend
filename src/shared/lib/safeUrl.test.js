import { expect, test } from 'vitest';
import { getSafeHttpUrl, navigateToSafeUrl } from './safeUrl';

test('accepts HTTP links and rejects executable URL schemes', () => {
  expect(getSafeHttpUrl('/courses')).toBe('http://localhost:3000/courses');
  expect(getSafeHttpUrl('javascript:alert(1)')).toBeNull();
  expect(getSafeHttpUrl('data:text/html,unsafe')).toBeNull();
});

test('does not navigate when a server returns an unsafe redirect', () => {
  expect(() => navigateToSafeUrl('javascript:alert(1)')).toThrow('Unsafe navigation URL.');
});
