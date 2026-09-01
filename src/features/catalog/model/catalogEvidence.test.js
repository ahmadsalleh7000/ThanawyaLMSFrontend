import { describe, expect, it } from 'vitest';
import { buildCatalogEvidence } from './catalogEvidence';

const courses = [
  {
    enrolled: 10,
    rating: 4,
    instructor: 'Ahmed',
    practiceCount: 5,
    examCount: 1,
    lessons: [{ preview: true }, {}],
  },
  {
    enrolled: 20,
    rating: 5,
    instructor: 'Mona',
    practiceCount: 7,
    examCount: 2,
    lessons: [{ preview: true }],
  },
];

describe('catalog evidence', () => {
  it('derives honest fallback metrics from catalog records', () => {
    expect(buildCatalogEvidence(courses)).toMatchObject({
      courseEnrollments: 30,
      averageRating: 4.5,
      instructorCount: 2,
      previewCount: 2,
      practiceCount: 12,
      assessmentCount: 3,
      source: 'catalog',
    });
  });

  it('prefers explicit server evidence and marks its source', () => {
    expect(
      buildCatalogEvidence(courses, {
        course_enrollments: 42,
        average_rating: 4.8,
        verified_at: '2026-08-01T10:00:00Z',
      }),
    ).toMatchObject({
      courseEnrollments: 42,
      averageRating: 4.8,
      source: 'server',
      verifiedAt: '2026-08-01T10:00:00Z',
    });
  });
});
