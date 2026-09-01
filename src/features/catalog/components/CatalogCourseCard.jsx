import { Link } from 'react-router-dom';
import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';
import { getCourseAvailability } from '../model/courseAvailability';
import { getCourseImage } from '../model/courseImages';
import { getCategoryLabel, getLevelLabel } from './CatalogFilters';

export default function CatalogCourseCard({
  course,
  index,
  enrolled,
  saved,
  onToggleSaved,
  onCourseAction,
  language,
  t,
}) {
  const title = localizeContent(course, 'title', language);
  const summary = localizeContent(course, 'summary', language);
  const instructor = localizeContent(course, 'instructor', language);
  const previewLesson = course.lessons.find((lesson) => lesson.preview);
  const destination = enrolled ? `/course-player/${course.id}` : `/courses/${course.id}`;
  const availability = getCourseAvailability(course);
  const subjectIcon = course.trackType === 'curriculum-support' ? 'book' : 'code';
  const imageUrl = getCourseImage(course);

  return (
    <article className="catalog-course-card">
      <div className={`catalog-course-cover catalog-course-cover-${(index % 3) + 1}`}>
        <img className="catalog-course-image" src={imageUrl} alt="" loading="lazy" />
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
            <span>
              <Icon name="star" size={14} /> {course.rating}
            </span>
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
          <Icon name={subjectIcon} size={34} />
        </span>
        <div className="catalog-code-lines" aria-hidden="true">
          <i />
          <i />
          <i />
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
            {title}
          </Link>
        </h2>
        <p dir="auto">{summary}</p>

        <div className="catalog-course-meta">
          <span dir="auto">
            <strong aria-hidden="true">{instructor?.charAt(0)}</strong>
            {instructor}
          </span>
          <span>
            <Icon name="clock" size={14} /> {course.duration}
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
            {previewLesson && !enrolled && (
              <Link
                className="catalog-preview-link"
                to={`/course-preview/${course.id}`}
                onClick={() => onCourseAction?.('previewed')}
              >
                {t('previewLesson')} <Icon name="play" size={15} />
              </Link>
            )}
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
