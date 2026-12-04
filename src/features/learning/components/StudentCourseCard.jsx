import { Link } from 'react-router-dom';
import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';
import { getCourseImage } from '../../catalog/model/courseImages';
import { formatDuration } from '../../../shared/lib/formatLocale';

export default function StudentCourseCard({
  course,
  language,
  t,
  progress,
  saved,
  busy,
  onRemove,
}) {
  const title = localizeContent(course, 'title', language);
  const summary = localizeContent(course, 'summary', language);
  const imageUrl = getCourseImage(course);
  return (
    <article className="student-course-card">
      <div className="student-course-card-accent">
        <img src={imageUrl} alt="" loading="lazy" />
        <Icon name={course.trackType === 'curriculum-support' ? 'book' : 'code'} size={26} />
      </div>
      <div className="student-course-card-body">
        <div className="student-course-card-tags">
          <span>
            {t(course.grade === 'grade-1' ? 'firstSecondaryShort' : 'secondSecondaryShort')}
          </span>
          <span>{formatDuration(course.duration, language)}</span>
        </div>
        <h2>{title}</h2>
        <p>{summary}</p>
        {progress !== undefined && (
          <div className="student-course-progress">
            <div>
              <span>{t('progress')}</span>
              <strong>{progress}%</strong>
            </div>
            <div
              className="progress-bar"
              role="progressbar"
              aria-label={t('progress')}
              aria-valuenow={progress}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>
      <footer>
        <Link
          className="button button-primary"
          to={progress !== undefined ? `/course-player/${course.id}` : `/courses/${course.id}`}
        >
          {progress !== undefined ? t('continuelearning') : t('viewCourse')}
          <Icon name="arrow" size={15} className="directional-icon" />
        </Link>
        {saved && (
          <button
            type="button"
            className="student-course-remove"
            disabled={busy}
            onClick={() => onRemove(course.id)}
            aria-label={t('removeFromWishlist')}
          >
            <Icon name="bookmark" size={17} />
            {busy ? t('processing') : t('remove')}
          </button>
        )}
      </footer>
    </article>
  );
}
