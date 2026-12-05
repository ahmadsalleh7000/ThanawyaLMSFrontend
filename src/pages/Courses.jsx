import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CatalogCourseCard from '../features/catalog/components/CatalogCourseCard';
import CatalogFilters, {
  getCategoryLabel,
  getLevelLabel,
} from '../features/catalog/components/CatalogFilters';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortCourses,
  getActiveCatalogFilters,
  getCatalogFilters,
  normalizeCatalogFilters,
} from '../features/catalog/model/catalogQuery';
import { useCatalog } from '../features/catalog';
import { useAuth } from '../features/auth';
import { useEngagement } from '../features/engagement';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import HeaderTechArt from '../shared/ui/HeaderTechArt';
import { trackUiEvent } from '../shared/lib/analytics';
import '../styles/catalog.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, language } = useLanguage();
  const { courses } = useCatalog();
  const { user } = useAuth();
  const { enrolledIds } = useLearning();
  const { wishlistIds, toggleWishlist } = useEngagement();
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches,
  );
  const [filtersOpen, setFiltersOpen] = useState(() => !isMobile);
  const [feedback, setFeedback] = useState(null);
  const categories = useMemo(
    () => ['All', ...new Set(courses.map((course) => course.category))],
    [courses],
  );
  const rawFilters = useMemo(() => getCatalogFilters(searchParams), [searchParams]);
  const filters = useMemo(
    () => normalizeCatalogFilters(rawFilters, courses),
    [rawFilters, courses],
  );

  const updateFilter = useCallback(
    (key, value) => {
      const next = new window.URLSearchParams(searchParams);
      if (!value || value === DEFAULT_CATALOG_FILTERS[key]) next.delete(key);
      else next.set(key, value);
      setSearchParams(next, { replace: true });
      trackUiEvent('catalog_filter_changed', {
        filter: key,
        value: key === 'q' ? undefined : value,
        queryLength: key === 'q' ? value.trim().length : undefined,
      });
    },
    [searchParams, setSearchParams],
  );

  const clearFilters = useCallback(() => {
    const sort = searchParams.get('sort');
    setSearchParams(sort && sort !== DEFAULT_CATALOG_FILTERS.sort ? { sort } : {}, {
      replace: true,
    });
    trackUiEvent('catalog_filters_cleared');
  }, [searchParams, setSearchParams]);

  const toggleFilters = useCallback(() => setFiltersOpen((value) => !value), []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)');
    const handleViewport = (event) => {
      setIsMobile(event.matches);
      setFiltersOpen(!event.matches);
    };
    handleViewport(media);
    media.addEventListener('change', handleViewport);
    return () => media.removeEventListener('change', handleViewport);
  }, []);

  useEffect(() => {
    const invalidKeys = Object.keys(DEFAULT_CATALOG_FILTERS).filter(
      (key) => rawFilters[key] !== filters[key],
    );
    if (!invalidKeys.length) return;
    setSearchParams(
      (current) => {
        const next = new window.URLSearchParams(current);
        invalidKeys.forEach((key) => next.delete(key));
        return next;
      },
      { replace: true },
    );
  }, [filters, rawFilters, setSearchParams]);

  useEffect(() => {
    trackUiEvent('catalog_viewed', { courseCount: courses.length, language });
  }, [courses.length, language]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const handleToggleSaved = async (courseId) => {
    if (!user) {
      setFeedback({ message: t('signInToSaveCourses'), login: true });
      trackUiEvent('catalog_wishlist_auth_required', { courseId });
      return;
    }
    const wasSaved = wishlistIds.includes(courseId);
    try {
      await toggleWishlist(courseId);
      setFeedback({ message: t(wasSaved ? 'courseRemovedFromSaved' : 'courseSaved') });
      trackUiEvent(wasSaved ? 'catalog_course_unsaved' : 'catalog_course_saved', { courseId });
    } catch {
      setFeedback({ message: t('wishlistUpdateFailed'), error: true });
    }
  };

  const visibleCourses = useMemo(
    () => filterAndSortCourses(courses, filters, language),
    [courses, filters, language],
  );
  const courseGroups = useMemo(() => {
    if (user?.role !== 'student') return [{ key: 'all', courses: visibleCourses }];
    return [
      { key: 'academic', title: t('myAcademicCourses'), courses: visibleCourses.filter((course) => course.scope !== 'general') },
      { key: 'general', title: t('generalCourses'), courses: visibleCourses.filter((course) => course.scope === 'general') },
    ].filter((group) => group.courses.length > 0);
  }, [t, user?.role, visibleCourses]);

  const activeFilters = getActiveCatalogFilters(filters);

  return (
    <main className="catalog-page">
      <header className="catalog-hero">
        <HeaderTechArt variant="about" />
        <div className="container catalog-hero-inner">
          <div>
            <span className="catalog-kicker">{t('catalogKicker')}</span>
            <h1>{t('allCourses')}</h1>
            <p>{t('catalogDescription')}</p>
            <div className="catalog-hero-categories" aria-label={t('courseCategory')}>
              {['Programming', 'Web Development', 'Backend'].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={filters.category === category}
                  onClick={() => updateFilter('category', category)}
                >
                  <Icon name="code" size={13} />
                  {t(getCategoryLabel(category))}
                </button>
              ))}
            </div>
          </div>
          <div className="catalog-hero-stat" aria-label={t('catalogResultsPlural')}>
            <Icon name="book" size={22} />
            <span>
              <strong>{courses.length.toLocaleString(intlLocale(language))}</strong>
              <small>{t(courses.length === 1 ? 'catalogResults' : 'catalogResultsPlural')}</small>
            </span>
          </div>
        </div>
      </header>

      <div className="container catalog-content">
        <div className={`catalog-workspace ${filtersOpen ? 'filters-open' : ''}`}>
          <CatalogFilters
            filters={filters}
            categories={categories}
            onChange={updateFilter}
            onClear={clearFilters}
            open={filtersOpen}
            onToggle={toggleFilters}
            isMobile={isMobile}
            t={t}
          />

          <div className="catalog-results-area">
            <div className="catalog-results-summary" role="status" aria-live="polite">
              <Icon name="book" size={16} />
              <span>
                <strong>{visibleCourses.length.toLocaleString(intlLocale(language))}</strong>{' '}
                {t(visibleCourses.length === 1 ? 'catalogResults' : 'catalogResultsPlural')}
              </span>
            </div>
            {activeFilters.length > 0 && (
              <div className="catalog-active-filters" aria-label={t('activeFilters')}>
                {activeFilters.map(([key, value]) => {
                  const label =
                    key === 'category'
                      ? t(getCategoryLabel(value))
                      : key === 'level'
                        ? t(getLevelLabel(value))
                        : key === 'grade'
                          ? t(value === 'grade-1' ? 'firstSecondary' : 'secondSecondary')
                          : key === 'semester'
                            ? t(value === 'semester-1' ? 'firstSemester' : 'secondSemester')
                            : value;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateFilter(key, DEFAULT_CATALOG_FILTERS[key])}
                    >
                      {label}
                      <span aria-hidden="true">×</span>
                    </button>
                  );
                })}
              </div>
            )}

            {visibleCourses.length > 0 ? (
              <div className="catalog-course-groups">
                {courseGroups.map((group) => (
                  <section key={group.key} className="catalog-course-group">
                    {group.title && <h2 className="catalog-course-group-title">{group.title}</h2>}
                    <div className="catalog-course-grid">
                      {group.courses.map((course) => (
                        <CatalogCourseCard
                          key={course.id}
                          course={course}
                          enrolled={Boolean(user) && enrolledIds.includes(course.id)}
                          saved={wishlistIds.includes(course.id)}
                          onToggleSaved={handleToggleSaved}
                          onCourseAction={(action) =>
                            trackUiEvent(`catalog_course_${action}`, { courseId: course.id })
                          }
                          language={language}
                          t={t}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="catalog-empty-state" role="status">
                <span>
                  <Icon name="search" size={28} />
                </span>
                <h2>{t('noCoursesTitle')}</h2>
                <p>{t('noCoursesDescription')}</p>
                <button type="button" className="button button-primary" onClick={clearFilters}>
                  {t('clearFilters')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {feedback && (
        <div className={`catalog-feedback ${feedback.error ? 'is-error' : ''}`} role="status">
          <Icon name={feedback.error ? 'bell' : 'check'} size={17} />
          <span>{feedback.message}</span>
          {feedback.login && <Link to="/login">{t('login')}</Link>}
          <button type="button" onClick={() => setFeedback(null)} aria-label={t('dismiss')}>
            ×
          </button>
        </div>
      )}
    </main>
  );
}
