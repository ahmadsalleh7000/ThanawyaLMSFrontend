import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { EmptyState, ErrorState } from '../../../shared/ui/StatusState';
import { localizeContent } from '../../../shared/lib/localizeContent';
import { getCourseImage, DEFAULT_COURSE_IMAGE } from '../../catalog/model/courseImages';
import { formatLocalizedNumber, formatDuration } from '../../../shared/lib/formatLocale';
import GradeLottie from './GradeLottie';

const categoryIcons = {
  Programming: 'code',
  'Web Development': 'book',
  Backend: 'chart',
};

function FeaturedCourseCard({ course, rank, t, language }) {
  const detailUrl = `/courses/${course.id}`;
  const hasPreview = course.lessons.some((lesson) => lesson.preview);
  const title = localizeContent(course, 'title', language);
  const summary = localizeContent(course, 'summary', language);
  const imageUrl = getCourseImage(course);

  return (
    <article className="featured-course-card">
      <GradeLottie tone="section" className="featured-card-lottie" />
      <Link
        to={detailUrl}
        className={`featured-course-cover featured-cover-${rank + 1}`}
        // Mouse shortcut only: the "View course" button below is the accessible link.
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          className="featured-course-image"
          src={imageUrl}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = DEFAULT_COURSE_IMAGE;
          }}
        />
        <div className="featured-cover-visual" aria-hidden="true">
          <span className="featured-code-line" />
          <span className="featured-code-line short" />
          <Icon name={categoryIcons[course.category] ?? 'book'} size={48} />
        </div>
        <div className="featured-cover-bottom">
          <span className="featured-category">
            {course.scope === 'general'
              ? t('generalCourse')
              : course.grade
                ? t(course.grade === 'grade-1' ? 'firstSecondary' : 'secondSecondary')
                : course.category}
          </span>
          {hasPreview && (
            <span className="featured-preview-label">
              <Icon name="play" size={13} /> {t('freePreview')}
            </span>
          )}
        </div>
      </Link>

      <div className="featured-course-body">
        <div className="featured-course-proof">
          <span className="featured-rating" aria-label={`${t('courseRating')}: ${course.rating}`}>
            <Icon name="star" size={14} />{' '}
            <strong>
              {formatLocalizedNumber(course.rating, language, { maximumFractionDigits: 1 })}
            </strong>
          </span>
          <span>
            <Icon name="clock" size={14} /> {formatDuration(course.duration, language)}
          </span>
        </div>

        <h3>
          {title}
          {hasPreview && <span className="sr-only"> · {t('freePreview')}</span>}
        </h3>
        <p className="featured-course-instructor">
          <Icon name="user" size={13} />
          <span>{localizeContent(course, 'instructor', language) || course.instructor}</span>
        </p>
        <div className="featured-course-outcome">
          <Icon name="check" size={15} />
          <span>
            <small>{t('courseOutcome')}</small>
            <p>{summary}</p>
          </span>
        </div>

        <div className="featured-course-action-row">
          <Link to={detailUrl} className="button button-primary featured-course-view-button">
            {course.isFree ? t('viewFreeCourse') : t('viewCourse')}
            <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedCoursesSection({ courses, status = 'ready', error, onRetry }) {
  const { t, language } = useLanguage();
  const [grade, setGrade] = useState('all');
  const rankedCourses = [...courses].sort(
    (first, second) => second.enrolled - first.enrolled || second.rating - first.rating,
  );
  const grades = [...new Set(rankedCourses.map((course) => course.grade).filter(Boolean))];
  const visibleCourses =
    grade === 'all' ? rankedCourses : rankedCourses.filter((course) => course.grade === grade);

  return (
    <section
      id="courses"
      className="featured-courses-section home-section-divider"
      data-reveal
      aria-labelledby="featured-courses-title"
    >
      <div className="container">
        <header className="featured-section-header">
          <div className="home-section-intro">
            <span className="section-kicker">{t('popularWithLearners')}</span>
            <h2 id="featured-courses-title">{t('popularCoursesHeadline')}</h2>
          </div>
          <Link to="/courses" className="featured-view-all">
            {t('viewAllCourses')} <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </header>

        {grades.length > 1 && (
          <div
            className="featured-category-filters"
            role="group"
            aria-label={t('filterFeaturedCourses')}
          >
            <button
              type="button"
              className={grade === 'all' ? 'is-active' : ''}
              aria-pressed={grade === 'all'}
              onClick={() => setGrade('all')}
            >
              <span className="featured-filter-icon" aria-hidden="true">
                <Icon name="chart" size={15} />
              </span>
              {t('allFeatured')}
            </button>
            {grades.map((item) => (
              <button
                type="button"
                key={item}
                className={grade === item ? 'is-active' : ''}
                aria-pressed={grade === item}
                onClick={() => setGrade(item)}
              >
                <span className="featured-filter-icon" aria-hidden="true">
                  <Icon name={item === 'grade-1' ? 'book' : 'code'} size={15} />
                </span>
                {t(item === 'grade-1' ? 'firstSecondary' : 'secondSecondary')}
              </button>
            ))}
          </div>
        )}

        {status === 'loading' ? (
          <div className="status-state" role="status" aria-live="polite" aria-busy="true">
            <p>{t('loading')}</p>
          </div>
        ) : status === 'error' ? (
          <ErrorState message={error || t('homeLoadErrorDescription')} onRetry={onRetry} />
        ) : visibleCourses.length ? (
          <div className="featured-course-grid" aria-live="polite">
            {visibleCourses.map((course) => (
              <FeaturedCourseCard
                key={course.id}
                course={course}
                rank={rankedCourses.indexOf(course)}
                t={t}
                language={language}
              />
            ))}
          </div>
        ) : (
          <EmptyState message={t('noFeaturedCourses')} />
        )}

        <div className="featured-mobile-all">
          <Link to="/courses" className="button button-secondary">
            {t('browseCompleteCatalog')} <Icon name="arrow" className="directional-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
