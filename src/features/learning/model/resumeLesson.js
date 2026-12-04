export function resumeLesson(course, completed = [], workspace = {}) {
  const lessons = (course?.lessons || []).filter((lesson) => !lesson.locked);
  const visited = lessons
    .filter((lesson) => workspace[`${course.id}.${lesson.id}`]?.lastOpenedAt)
    .sort(
      (a, b) =>
        Date.parse(workspace[`${course.id}.${b.id}`].lastOpenedAt) -
        Date.parse(workspace[`${course.id}.${a.id}`].lastOpenedAt),
    );
  return (
    visited[0] ||
    lessons.find((lesson) => !completed.includes(lesson.id)) ||
    lessons[0] ||
    course?.lessons?.[0]
  );
}
