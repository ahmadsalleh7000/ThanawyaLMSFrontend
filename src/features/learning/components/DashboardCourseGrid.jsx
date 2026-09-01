import { Link } from 'react-router-dom';
import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';

export default function DashboardCourseGrid({
  courses,
  completedLessons,
  getCourseProgress,
  language,
  text,
}) {
  return (
    <section className="student-dashboard-section" aria-labelledby="continue-learning-title">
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
            const progress = getCourseProgress(course.id);
            const done = completedLessons[course.id]?.length || 0;
            const title = localizeContent(course, 'title', language);
            return (
              <article className="student-dashboard-course" key={course.id}>
                <div className="student-dashboard-course-art" aria-hidden="true">
                  <Icon name="code" size={27} />
                  <span>{course.category}</span>
                </div>
                <div className="student-dashboard-course-body">
                  <span className="student-dashboard-status">
                    {progress === 100 ? '✓ ' : ''}
                    {text.courseProgress}
                  </span>
                  <h3>{title}</h3>
                  <p>{localizeContent(course, 'summary', language)}</p>
                  <div className="student-dashboard-course-progress">
                    <span>
                      {text.lessonOf
                        .replace('{current}', done)
                        .replace('{total}', course.lessons.length)}
                    </span>
                    <strong>{progress}%</strong>
                    <div
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <Link
                    to={`/course-player/${course.id}`}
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
