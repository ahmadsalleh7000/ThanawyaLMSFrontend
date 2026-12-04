import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';
import { localizeContent } from '../../../shared/lib/localizeContent';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

function ProgressRing({ value, label, language }) {
  return (
    <div
      className="student-dashboard-ring"
      role="progressbar"
      aria-label={label}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={value}
      style={{ '--dashboard-progress': `${value * 3.6}deg` }}
    >
      <strong>{formatLocalizedNumber(value / 100, language, { style: 'percent' })}</strong>
    </div>
  );
}

function Metric({ icon, value, label, to }) {
  const content = (
    <>
      <span className="student-dashboard-metric-icon">
        <Icon name={icon} />
      </span>
      <span>
        <strong>{value}</strong>
        <small>{label}</small>
      </span>
    </>
  );
  return to ? (
    <Link to={to} className="student-dashboard-metric">
      {content}
    </Link>
  ) : (
    <article className="student-dashboard-metric">{content}</article>
  );
}

export function DashboardHero({
  text,
  name,
  nextCourse,
  nextLesson,
  averageProgress,
  completedCount,
  lessonCount,
  language = 'en',
}) {
  const canResume = nextCourse && nextLesson && nextCourse.dashboardProgress < 100;
  return (
    <section className="student-dashboard-hero">
      <div className="student-dashboard-hero-copy">
        <span className="student-dashboard-eyebrow">
          <Icon name="book" size={17} />
          {text.eyebrow}
        </span>
        <h1 id="student-dashboard-title">{text.greeting.replace('{name}', name)}</h1>
        <p>
          {nextCourse?.dashboardProgress === 100
            ? text.heroComplete
            : nextCourse
              ? text.heroActive
              : text.heroEmpty}
        </p>
        {canResume && (
          <div className="dashboard-resume-context">
            <span>{text.nextLesson}</span>
            <strong>{localizeContent(nextCourse, 'title', language)}</strong>
            <small>{localizeContent(nextLesson, 'title', language)}</small>
          </div>
        )}
        <div className="student-dashboard-hero-actions">
          <Link
            className="button button-primary"
            to={
              canResume
                ? `/course-player/${nextCourse.id}?lesson=${nextLesson.id}`
                : nextCourse
                  ? `/courses/${nextCourse.id}`
                  : '/courses'
            }
          >
            {canResume ? text.continue : nextCourse ? text.reviewCourse : text.browse}
            <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
          {nextCourse && (
            <Link className="student-dashboard-text-link" to="/courses">
              {text.browse}
            </Link>
          )}
        </div>
      </div>
      <div className="student-dashboard-hero-progress">
        <ProgressRing value={averageProgress} label={text.overall} language={language} />
        <div>
          <span>{text.overall}</span>
          <strong>
            {formatLocalizedNumber(completedCount, language)} /{' '}
            {formatLocalizedNumber(lessonCount, language)}
          </strong>
          <small>{text.completed}</small>
        </div>
      </div>
    </section>
  );
}

export function DashboardMetrics({
  text,
  activeCount,
  averageProgress,
  completedCount,
  learningSummary,
  language = 'en',
}) {
  return (
    <section aria-label={text.overview} className="student-dashboard-metrics" data-tour="progress">
      <Metric
        icon="book"
        value={formatLocalizedNumber(activeCount, language)}
        label={text.active}
      />
      <Metric
        icon="chart"
        value={formatLocalizedNumber(averageProgress / 100, language, { style: 'percent' })}
        label={text.average}
      />
      <Metric
        icon="check"
        value={formatLocalizedNumber(completedCount, language)}
        label={text.lessons}
      />
      {learningSummary && (
        <Metric
          icon="award"
          value={formatLocalizedNumber(learningSummary.certificateCount, language)}
          label={text.certificates}
          to="/credentials"
        />
      )}
    </section>
  );
}

export function DashboardAchievements({ achievements, labels, text }) {
  if (!achievements?.length) return null;
  return (
    <section className="student-dashboard-section" aria-labelledby="dashboard-achievements-title">
      <header className="student-dashboard-section-heading">
        <div>
          <span>{text.achievements}</span>
          <h2 id="dashboard-achievements-title">{text.achievementsTitle}</h2>
        </div>
        <Link to="/credentials">
          {text.credentials}
          <Icon name="arrow" size={16} className="directional-icon" />
        </Link>
      </header>
      <div className="student-dashboard-achievements">
        {achievements.map((achievement) => {
          const content = labels[achievement.key] || [achievement.key, ''];
          const percent = Math.round((achievement.progress / achievement.target) * 100);
          return (
            <article key={achievement.key} className={achievement.earned ? 'is-earned' : ''}>
              <span>
                <Icon name={achievement.earned ? 'award' : 'lock'} size={19} />
              </span>
              <div>
                <h3>{content[0]}</h3>
                <p>{content[1]}</p>
                <div
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <span style={{ width: `${percent}%` }} />
                </div>
                <small>
                  {achievement.earned
                    ? text.earned
                    : text.achievementProgress
                        .replace('{progress}', achievement.progress)
                        .replace('{target}', achievement.target)}
                </small>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
