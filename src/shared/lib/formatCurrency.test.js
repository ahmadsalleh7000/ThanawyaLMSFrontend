import { describe, expect, it } from 'vitest';
import { formatPaymentAmount } from './formatCurrency';

describe('payment amount display', () => {
  it('preserves fractional EGP amounts', () => {
    expect(formatPaymentAmount(1234.56, 'en')).toContain('1,234.56');
    expect(formatPaymentAmount('1234.56', 'en')).toContain('1,234.56');
    expect(formatPaymentAmount(0, 'en')).toContain('0.00');
  });

  it('uses Western digits in Arabic, like prices everywhere else', () => {
    expect(formatPaymentAmount(1234.56, 'ar')).toContain('1,234.56');
  });

  it('honors the recorded currency and its precision', () => {
    expect(formatPaymentAmount(12.5, 'en', 'USD')).toContain('12.50');
    expect(formatPaymentAmount(12.5, 'en', 'USD')).not.toContain('EGP');
    expect(formatPaymentAmount(12.345, 'en', 'KWD')).toContain('12.345');
  });
});
