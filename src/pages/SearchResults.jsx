import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CatalogCourseCard from '../features/catalog/components/CatalogCourseCard';
import {
  DEFAULT_CATALOG_FILTERS,
  filterAndSortCourses,
} from '../features/catalog/model/catalogQuery';
import { useCatalog } from '../features/catalog';
import { useAuth } from '../features/auth';
import { useEngagement } from '../features/engagement';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import { trackUiEvent } from '../shared/lib/analytics';
import Icon from '../shared/ui/Icon';
import '../styles/search-results.css';
import { intlLocale } from '../shared/lib/formatLocale';

const normalizeQuery = (value) =>
  String(value ?? '')
    .trim()
    .slice(0, 120);

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, language } = useLanguage();
  const { courses } = useCatalog();
  const { user } = useAuth();
  const { enrolledIds } = useLearning();
  const { wishlistIds, toggleWishlist } = useEngagement();
  const query = normalizeQuery(searchParams.get('q'));
  const [draft, setDraft] = useState(query);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => setDraft(query), [query]);
  useEffect(() => {
    trackUiEvent('search_results_viewed', {
      queryLength: query.length,
      resultCount: courses.length,
    });
  }, [courses.length, query]);
  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const results = useMemo(
    () =>
      query
        ? filterAndSortCourses(courses, { ...DEFAULT_CATALOG_FILTERS, q: query }, language)
        : [],
    [courses, language, query],
  );

  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = normalizeQuery(draft);
    setSearchParams(nextQuery ? { q: nextQuery } : {}, { replace: true });
    trackUiEvent('search_submitted', { queryLength: nextQuery.length });
  };

  const handleToggleSaved = async (courseId) => {
    if (!user) {
      setFeedback({ message: t('signInToSaveCourses'), login: true });
      return;
    }
    const wasSaved = wishlistIds.includes(courseId);
    try {
      await toggleWishlist(courseId);
      setFeedback({ message: t(wasSaved ? 'courseRemovedFromSaved' : 'courseSaved') });
    } catch {
      setFeedback({ message: t('wishlistUpdateFailed'), error: true });
    }
  };

  return (
    <main className="search-results-page">
      <header className="search-results-hero">
        <div className="container search-results-hero-inner">
          <span className="search-results-kicker">
            <Icon name="code" size={14} />
            {t('searchResults')}
          </span>
          <h1>{query ? `${t('searchFor')} “${query}”` : t('searchCourses')}</h1>
          <form className="search-results-form" role="search" onSubmit={submitSearch}>
            <Icon name="search" size={19} />
            <label className="sr-only" htmlFor="course-results-search">
              {t('searchCourses')}
            </label>
            <input
              id="course-results-search"
              type="search"
              value={draft}
              maxLength={120}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('searchCourseSkill')}
              autoComplete="off"
            />
            <button className="button button-primary" type="submit">
              {t('search')}
            </button>
          </form>
        </div>
      </header>

      <section className="container search-results-content" aria-labelledby="results-heading">
        <div className="search-results-summary">
          <div>
            <span aria-hidden="true">
              <Icon name="book" size={18} />
            </span>
            <div>
              <h2 id="results-heading">{t('searchResults')}</h2>
              <p aria-live="polite" role="status">
                {results.length.toLocaleString(intlLocale(language))}{' '}
                {t(results.length === 1 ? 'resultsCount' : 'resultsCountPlural')}
              </p>
            </div>
          </div>
          <Link to="/courses" className="search-results-browse-link">
            {t('browseCourses')}
            <Icon name="arrow" size={15} className="directional-icon" />
          </Link>
        </div>

        {results.length > 0 ? (
          <div className="catalog-course-grid search-results-grid">
            {results.map((course, index) => (
              <CatalogCourseCard
                key={course.id}
                course={course}
                index={index}
                enrolled={Boolean(user) && enrolledIds.includes(course.id)}
                saved={wishlistIds.includes(course.id)}
                onToggleSaved={handleToggleSaved}
                onCourseAction={(action) =>
                  trackUiEvent(`search_course_${action}`, { courseId: course.id })
                }
                language={language}
                t={t}
              />
            ))}
          </div>
        ) : (
          <div className="search-results-empty">
            <span>
              <Icon name="search" size={29} />
            </span>
            <h2>{t('noResults')}</h2>
            <p>{query ? t('noCoursesDescription') : t('searchCourseSkill')}</p>
            <Link to="/courses" className="button button-primary">
              {t('browseCourses')}
            </Link>
          </div>
        )}
      </section>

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
