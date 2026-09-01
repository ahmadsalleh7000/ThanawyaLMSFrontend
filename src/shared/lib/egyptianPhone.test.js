import { describe, expect, it } from 'vitest';
import { normalizeEgyptianPhone } from './egyptianPhone';

describe('normalizeEgyptianPhone', () => {
  it.each([
    ['01012345678', '+201012345678'],
    ['+20 101 234 5678', '+201012345678'],
    ['00201012345678', '+201012345678'],
    ['٠١٠١٢٣٤٥٦٧٨', '+201012345678'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizeEgyptianPhone(input)).toBe(expected);
  });

  it.each(['', '1234', '01312345678', '+20101234567'])('rejects %s', (input) => {
    expect(normalizeEgyptianPhone(input)).toBeNull();
  });
});
