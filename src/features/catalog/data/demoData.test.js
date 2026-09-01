import { describe, it, expect } from 'vitest';

import { demoCourses } from './demoData';
describe('course fixtures', () => {
  it('uses unique course and lesson ids', () => {
    expect(new Set(demoCourses.map((x) => x.id)).size).toBe(demoCourses.length);
    for (const course of demoCourses)
      expect(new Set(course.lessons.map((x) => x.id)).size).toBe(course.lessons.length);
  });
});
