const finiteNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

const readMetric = (evidence, camelKey, snakeKey) =>
  finiteNumber(evidence?.[camelKey] ?? evidence?.[snakeKey]);

export function buildCatalogEvidence(courses, serverEvidence) {
  const safeCourses = Array.isArray(courses) ? courses : [];
  const ratings = safeCourses.map((course) => finiteNumber(course.rating)).filter(Boolean);
  const derived = {
    courseEnrollments: safeCourses.reduce(
      (total, course) => total + (finiteNumber(course.enrolled) ?? 0),
      0,
    ),
    averageRating: ratings.length
      ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
      : null,
    instructorCount: new Set(safeCourses.map((course) => course.instructor).filter(Boolean)).size,
    previewCount: safeCourses.reduce(
      (total, course) =>
        total +
        (Array.isArray(course.lessons)
          ? course.lessons.filter((lesson) => lesson.preview === true).length
          : 0),
      0,
    ),
    courseCount: safeCourses.length,
    practiceCount: safeCourses.reduce(
      (total, course) => total + (finiteNumber(course.practiceCount) ?? 0),
      0,
    ),
    assessmentCount: safeCourses.reduce(
      (total, course) => total + (finiteNumber(course.examCount) ?? 0),
      0,
    ),
  };

  if (!serverEvidence || typeof serverEvidence !== 'object') {
    return { ...derived, source: 'catalog', verifiedAt: null };
  }

  return {
    courseEnrollments:
      readMetric(serverEvidence, 'courseEnrollments', 'course_enrollments') ??
      derived.courseEnrollments,
    averageRating:
      readMetric(serverEvidence, 'averageRating', 'average_rating') ?? derived.averageRating,
    instructorCount:
      readMetric(serverEvidence, 'instructorCount', 'instructor_count') ?? derived.instructorCount,
    previewCount:
      readMetric(serverEvidence, 'previewCount', 'preview_count') ?? derived.previewCount,
    courseCount: readMetric(serverEvidence, 'courseCount', 'course_count') ?? derived.courseCount,
    practiceCount:
      readMetric(serverEvidence, 'practiceCount', 'practice_count') ?? derived.practiceCount,
    assessmentCount:
      readMetric(serverEvidence, 'assessmentCount', 'assessment_count') ?? derived.assessmentCount,
    source: 'server',
    verifiedAt: serverEvidence.verifiedAt ?? serverEvidence.verified_at ?? null,
  };
}
