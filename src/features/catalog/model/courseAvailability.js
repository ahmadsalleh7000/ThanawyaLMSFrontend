const SUPPORTED_AVAILABILITY = new Set(['open', 'upcoming', 'closed', 'full']);

export function getCourseAvailability(course) {
  if (SUPPORTED_AVAILABILITY.has(course?.availability)) return course.availability;
  return course?.enrollmentOpen === false ? 'closed' : 'open';
}

export function canEnrollInCourse(course) {
  return getCourseAvailability(course) === 'open';
}

export function getCoursePreviewLesson(course) {
  return course?.lessons?.find((lesson) => lesson.preview === true) ?? null;
}
