import { describe, expect, it } from 'vitest';
import { demoCourses } from '../data/demoData';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortCourses,
  getActiveCatalogFilters,
  getCatalogFilters,
  normalizeCatalogFilters,
} from './catalogQuery';

describe('catalog query model', () => {
  it('reads URL filters while preserving defaults', () => {
    const params = new window.URLSearchParams('grade=grade-1&q=python');
    expect(getCatalogFilters(params)).toEqual({
      ...DEFAULT_CATALOG_FILTERS,
      grade: 'grade-1',
      q: 'python',
    });
  });

  it('searches localized English and Arabic fields', () => {
    expect(
      filterAndSortCourses(demoCourses, { ...DEFAULT_CATALOG_FILTERS, q: 'backend' }, 'en'),
    ).toHaveLength(1);
    expect(
      filterAndSortCourses(demoCourses, { ...DEFAULT_CATALOG_FILTERS, q: 'خوادم' }, 'ar'),
    ).toHaveLength(1);
    expect(
      filterAndSortCourses(demoCourses, { ...DEFAULT_CATALOG_FILTERS, q: 'Express' }, 'en'),
    ).toHaveLength(1);
  });

  it('normalizes unsupported deep-link filters and limits search length', () => {
    expect(
      normalizeCatalogFilters(
        {
          ...DEFAULT_CATALOG_FILTERS,
          category: 'Unknown',
          grade: 'grade-9',
          sort: 'newest',
          q: 'x'.repeat(140),
        },
        demoCourses,
      ),
    ).toMatchObject({
      category: 'All',
      grade: 'All',
      sort: 'recommended',
      q: 'x'.repeat(120),
    });
  });

  it('combines filters and applies deterministic sorting', () => {
    const result = filterAndSortCourses(
      demoCourses,
      { ...DEFAULT_CATALOG_FILTERS, grade: 'grade-2', sort: 'rating' },
      'en',
    );
    expect(result.map(({ id }) => id)).toEqual(['web-1', 'nodejs-1']);
  });

  it('excludes sorting and defaults from active filter chips', () => {
    expect(
      getActiveCatalogFilters({
        ...DEFAULT_CATALOG_FILTERS,
        category: 'Backend',
        sort: 'popular',
      }),
    ).toEqual([['category', 'Backend']]);
  });
});
