export function lessonGroups(lessons = []) {
  const groups = new Map();
  lessons.forEach((lesson, index) => {
    const key = lesson.unitId ? String(lesson.unitId) : 'ungrouped';
    if (!groups.has(key))
      groups.set(key, {
        id: key,
        title: lesson.unitTitle,
        titleEn: lesson.unitTitleEn,
        position: lesson.unitPosition ?? index,
        lessons: [],
      });
    groups.get(key).lessons.push({ ...lesson, number: index + 1 });
  });
  return [...groups.values()].sort((a, b) => a.position - b.position);
}
