import { describe, expect, it } from 'vitest';
import { formatCoursePrice } from './formatCurrency';
import { localizeContent } from './localizeContent';

describe('localized course presentation', () => {
  it('keeps EGP as the course currency in both interface languages', () => {
    expect(formatCoursePrice(250, 'ar')).toContain(
      '250'.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[digit]),
    );
    expect(formatCoursePrice(250, 'en')).toContain('EGP');
  });

  it('uses localized fields with a safe fallback', () => {
    const course = { title: 'العنوان', titleEn: 'Title' };

    expect(localizeContent(course, 'title', 'en')).toBe('Title');
    expect(localizeContent(course, 'title', 'ar')).toBe('العنوان');
    expect(localizeContent({ title: 'Fallback' }, 'title', 'en')).toBe('Fallback');
    expect(
      localizeContent({ outcomes: ['نتيجة'], outcomesEn: ['Outcome'] }, 'outcomes', 'en'),
    ).toEqual(['Outcome']);
  });
});
