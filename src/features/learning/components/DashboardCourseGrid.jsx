import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getCategoryLabel } from '../../catalog';
import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';
import { getCourseImage, DEFAULT_COURSE_IMAGE } from '../../catalog/model/courseImages';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

export default function DashboardCourseGrid({
  courses,
  completedLessons,
  getCourseProgress,
  language,
  text,
}) {
  const { t } = useLanguage();
  return (
    <section
      className="student-dashboard-section"
      aria-labelledby="continue-learning-title"
      data-tour="courses"
    >
      <header className="student-dashboard-section-heading">
        <div>
          <span>{text.focus}</span>
          <h2 id="continue-learning-title">{text.focusTitle}</h2>
        </div>
        <Link to="/my-courses">
          {text.viewCourses}
          <Icon name="arrow" size={16} className="directional-icon" />
        </Link>
      </header>
      {courses.length ? (
        <div className="student-dashboard-course-grid">
          {courses.map((course) => {
            const progress = course.dashboardProgress ?? getCourseProgress(course.id);
            const done =
              course.dashboardCompletedLessons ?? completedLessons[course.id]?.length ?? 0;
            const title = localizeContent(course, 'title', language);
            const remaining =
              course.dashboardRemainingLessons ?? Math.max(course.lessons.length - done, 0);
            return (
              <article
                className={`student-dashboard-course ${progress === 100 ? 'is-complete' : ''}`}
                key={course.id}
              >
                <div className="student-dashboard-course-art" aria-hidden="true">
                  <img
                    src={getCourseImage(course)}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = DEFAULT_COURSE_IMAGE;
                    }}
                  />
                  <span>{t(getCategoryLabel(course.category))}</span>
                </div>
                <div className="student-dashboard-course-body">
                  <span className="student-dashboard-status">
                    <Icon name={progress === 100 ? 'check' : 'play'} size={13} />
                    {progress === 100 ? text.courseDone : text.courseInProgress}
                  </span>
                  <h3>{title}</h3>
                  <p>{localizeContent(course, 'summary', language)}</p>
                  {remaining > 0 && (
                    <small className="student-dashboard-course-next">
                      {text.remaining.replace(
                        '{count}',
                        formatLocalizedNumber(remaining, language),
                      )}
                    </small>
                  )}
                  <div className="student-dashboard-course-progress">
                    <span>
                      {text.lessonOf
                        .replace('{current}', formatLocalizedNumber(done, language))
                        .replace('{total}', formatLocalizedNumber(course.lessons.length, language))}
                    </span>
                    <strong>
                      {formatLocalizedNumber(progress / 100, language, { style: 'percent' })}
                    </strong>
                    <div
                      role="progressbar"
                      aria-label={`${text.courseProgress}: ${title}`}
                      aria-valuenow={progress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <Link
                    to={`/course-player/${course.id}${course.dashboardNextLesson && progress < 100 ? `?lesson=${course.dashboardNextLesson.id}` : ''}`}
                    aria-label={`${text.openCourse}: ${title}`}
                  >
                    {text.openCourse}
                    <Icon name="arrow" size={16} className="directional-icon" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="student-dashboard-empty">
          <Icon name="book" size={30} />
          <h3>{text.emptyTitle}</h3>
          <p>{text.emptyText}</p>
          <Link className="button button-primary" to="/courses">
            {text.browse}
          </Link>
        </div>
      )}
    </section>
  );
}
