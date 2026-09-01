export const DEFAULT_CATALOG_FILTERS = {
  q: '',
  category: 'All',
  level: 'All',
  grade: 'All',
  semester: 'All',
  sort: 'recommended',
};

export function getCatalogFilters(searchParams) {
  return Object.fromEntries(
    Object.entries(DEFAULT_CATALOG_FILTERS).map(([key, fallback]) => [
      key,
      searchParams.get(key) || fallback,
    ]),
  );
}

const STATIC_OPTIONS = {
  level: new Set(['All', 'Beginner', 'Intermediate']),
  grade: new Set(['All', 'grade-1', 'grade-2']),
  semester: new Set(['All', 'semester-1', 'semester-2']),
  sort: new Set(['recommended', 'rating', 'popular']),
};

export function normalizeCatalogFilters(filters, courses = []) {
  const categories = new Set(['All', ...courses.map((course) => course.category).filter(Boolean)]);
  return Object.fromEntries(
    Object.entries(DEFAULT_CATALOG_FILTERS).map(([key, fallback]) => {
      const value = filters[key] ?? fallback;
      if (key === 'q') return [key, String(value).slice(0, 120)];
      const options = key === 'category' ? categories : STATIC_OPTIONS[key];
      return [key, options?.has(value) ? value : fallback];
    }),
  );
}

export function filterAndSortCourses(courses, filters, language) {
  const query = filters.q.trim().toLocaleLowerCase(language);
  const result = courses.filter((course) => {
    const searchable = [
      course.title,
      course.titleEn,
      course.summary,
      course.summaryEn,
      course.description,
      course.descriptionEn,
      course.instructor,
      course.instructorEn,
      course.unit,
      course.unitEn,
      ...(course.skills ?? []),
      ...(course.skillsEn ?? []),
      ...(course.outcomes ?? []),
      ...(course.outcomesEn ?? []),
      ...(course.lessons ?? []).flatMap((lesson) => [lesson.title, lesson.titleEn]),
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase(language);

    return (
      (!query || searchable.includes(query)) &&
      (filters.category === 'All' || course.category === filters.category) &&
      (filters.level === 'All' || course.level === filters.level) &&
      (filters.grade === 'All' || course.grade === filters.grade) &&
      (filters.semester === 'All' || course.semester === filters.semester)
    );
  });

  return [...result].sort((a, b) => {
    if (filters.sort === 'rating') return b.rating - a.rating;
    if (filters.sort === 'popular') return b.enrolled - a.enrolled;
    return courses.indexOf(a) - courses.indexOf(b);
  });
}

export function getActiveCatalogFilters(filters) {
  return Object.entries(filters).filter(
    ([key, value]) => key !== 'sort' && value && value !== 'All',
  );
}
