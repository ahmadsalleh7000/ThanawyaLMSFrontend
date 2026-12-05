import { Link } from 'react-router-dom';
import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';
import { getCourseAvailability } from '../model/courseAvailability';
import { getCategoryLabel, getLevelLabel } from './CatalogFilters';
import { formatDuration, intlLocale } from '../../../shared/lib/formatLocale';

const CATEGORY_VISUALS = {
  Programming: { className: 'programming', icon: 'terminal' },
  'Programming and Artificial Intelligence': { className: 'ai', icon: 'brain' },
  'Web Development': { className: 'web', icon: 'layout' },
  Backend: { className: 'backend', icon: 'database' },
  AI: { className: 'ai', icon: 'brain' },
};

export default function CatalogCourseCard({
  course,
  enrolled,
  saved,
  onToggleSaved,
  onCourseAction,
  language,
  t,
}) {
  const title = localizeContent(course, 'title', language);
  const summary = localizeContent(course, 'summary', language);
  const destination = enrolled ? `/course-player/${course.id}` : `/courses/${course.id}`;
  const availability = getCourseAvailability(course);
  const categoryVisual = CATEGORY_VISUALS[course.category] ?? {
    className: course.trackType === 'curriculum-support' ? 'academic' : 'programming',
    icon: course.trackType === 'curriculum-support' ? 'book' : 'code',
  };
  const rating = Number(course.rating);
  const hasRating = Number.isFinite(rating) && rating > 0;

  return (
    <article className="catalog-course-card">
      <div className={`catalog-course-cover catalog-course-cover-${categoryVisual.className}`}>
        <div className="catalog-cover-topline">
          <div>
            <span>{t(getCategoryLabel(course.category))}</span>
            {availability !== 'open' && (
              <span className={`catalog-availability catalog-availability-${availability}`}>
                {t(
                  `courseAvailability${availability.charAt(0).toUpperCase()}${availability.slice(1)}`,
                )}
              </span>
            )}
          </div>
          <div className="catalog-cover-actions">
            {hasRating && (
              <span className="catalog-cover-rating">
                <Icon name="star" size={13} /> {rating.toLocaleString(intlLocale(language))}
              </span>
            )}
            <button
              type="button"
              className={`catalog-save-button ${saved ? 'is-saved' : ''}`}
              onClick={() => onToggleSaved(course.id)}
              aria-pressed={saved}
              aria-label={saved ? t('saved') : t('save')}
            >
              <Icon name="bookmark" size={16} />
            </button>
          </div>
        </div>
        <span className="catalog-cover-icon" aria-hidden="true">
          <Icon name={categoryVisual.icon} size={32} />
        </span>
        <div className="catalog-cover-motif" aria-hidden="true">
          <i /><i /><i />
        </div>
      </div>

      <div className="catalog-course-body">
        <div className="catalog-course-heading">
          <span
            className={`catalog-course-level catalog-course-level-${course.level.toLowerCase()}`}
          >
            {t(getLevelLabel(course.level))}
          </span>
        </div>
        <h2>
          <Link to={`/courses/${course.id}`} dir="auto" onClick={() => onCourseAction?.('opened')}>
            <bdi>{title}</bdi>
          </Link>
        </h2>
        <p dir="auto">{summary}</p>

        <div className="catalog-course-meta">
          <span>
            <Icon name="clock" size={14} /> {formatDuration(course.duration, language)}
          </span>
          <span>
            <Icon name="award" size={14} />
            {course.scope === 'general'
              ? t('generalCourse')
              : t(course.grade === 'grade-1' ? 'firstSecondaryShort' : 'secondSecondaryShort')}
          </span>
        </div>

        <div className="catalog-card-actions">
          <div>
            <Link
              className="button button-primary catalog-course-cta"
              to={destination}
              onClick={() => onCourseAction?.(enrolled ? 'resumed' : 'opened')}
            >
              {enrolled ? t('resumeCourse') : t('openCourseDetails')}
              <Icon name="arrow" size={16} className="directional-icon" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
