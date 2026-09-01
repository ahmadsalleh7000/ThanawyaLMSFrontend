export const DEFAULT_COURSE_IMAGE = '/images/academy-learning-visual.webp';

export function getCourseImage(course) {
  return course?.imageUrl || course?.image_url || DEFAULT_COURSE_IMAGE;
}
