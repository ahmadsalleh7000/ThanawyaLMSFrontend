import { describe, expect, it } from 'vitest';
import {
  canEnrollInCourse,
  getCourseAvailability,
  getCoursePreviewLesson,
} from './courseAvailability';

describe('course availability', () => {
  it('supports API availability states and a backwards-compatible enrollment flag', () => {
    expect(getCourseAvailability({ availability: 'upcoming' })).toBe('upcoming');
    expect(getCourseAvailability({ enrollmentOpen: false })).toBe('closed');
    expect(getCourseAvailability({})).toBe('open');
    expect(canEnrollInCourse({ availability: 'full' })).toBe(false);
  });

  it('never falls back to a locked lesson when no preview was published', () => {
    expect(getCoursePreviewLesson({ lessons: [{ id: 'locked-1' }] })).toBeNull();
    expect(getCoursePreviewLesson({ lessons: [{ id: 'preview-1', preview: true }] })).toMatchObject(
      { id: 'preview-1' },
    );
  });
});
