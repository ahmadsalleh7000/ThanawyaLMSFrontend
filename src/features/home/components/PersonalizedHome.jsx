import { Link } from 'react-router-dom';
import { useCatalog } from '../../catalog';
import { useLearning } from '../../learning';
import { useEngagement } from '../../engagement';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { localizeContent } from '../../../shared/lib/localizeContent';
import { LoadingState } from '../../../shared/ui/StatusState';
import { getCourseImage, DEFAULT_COURSE_IMAGE } from '../../catalog/model/courseImages';
import { formatLocalizedDate, formatLocalizedNumber, formatDuration, intlLocale } from '../../../shared/lib/formatLocale';
import { resumeLesson } from '../../learning/model/resumeLesson';
import { homeRefinementCopy } from '../i18n/homeRefinementCopy';

// ─── Shared sub-components ────────────────────────────────────────────────────

function ProgressRing({ value }) {
  const { language, t } = useLanguage();
  return (
    <div
      className="home-progress-ring"
      role="progressbar"
      aria-label={t('overallLearningProgress')}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={value}
      style={{ '--progress': `${value * 3.6}deg` }}
    >
      <span>{formatLocalizedNumber(value / 100, language, { style: 'percent' })}</span>
    </div>
  );
}

/** Shared hero banner used by both StudentHome and ParentHome */
function PersonalHero({ title, subtitle, kicker, children, actions }) {
  return (
    <section className="personal-hero">
      <div>
        {kicker && <span className="section-kicker">{kicker}</span>}
        {!kicker && (
          <span className="personal-date">
            {new Intl.DateTimeFormat(intlLocale(document.documentElement.lang), {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              timeZone: 'Africa/Cairo',
            }).format(new Date())}
          </span>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {actions && <div className="personal-hero-actions">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/** Shared KPI grid used by both StudentHome and ParentHome */
function KpiGrid({ items, label }) {
  const { language } = useLanguage();
  return (
    <section className="home-kpi-grid" aria-label={label}>
      {items.map(({ icon, color, value, label: itemLabel, href }) => {
        const content = (
          <>
            <span className={`kpi-icon ${color}`}>
              <Icon name={icon} />
            </span>
            <div>
              <strong>
                {typeof value === 'number' ? formatLocalizedNumber(value, language) : value}
              </strong>
              <span>{itemLabel}</span>
            </div>
          </>
        );
        return href ? (
          <Link key={itemLabel} to={href}>
            {content}
          </Link>
        ) : (
          <article key={itemLabel}>{content}</article>
        );
      })}
    </section>
  );
}

// ─── Student view ─────────────────────────────────────────────────────────────

function LearningCourseCard({ course, progress, language, t, nextLesson }) {
  const title = localizeContent(course, 'title', language);
  const instructor = localizeContent(course, 'instructor', language);
  const imageUrl = getCourseImage(course);
  return (
    <article className="active-course-card">
      <div className="active-course-cover">
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = DEFAULT_COURSE_IMAGE;
          }}
        />
        <Icon name="book" size={28} />
        <span>{localizeContent(course, 'category', language) || course.category}</span>
      </div>
      <div className="active-course-content">
        <div>
          <span className="status-label">{t('inProgress')}</span>
          <h3>{title}</h3>
          <p>{instructor}</p>
        </div>
        <div className="active-progress">
          <div>
            <span>{t('progress')}</span>
            <strong>{formatLocalizedNumber(progress / 100, language, { style: 'percent' })}</strong>
          </div>
          <div
            className="progress-bar"
            role="progressbar"
            aria-label={`${t('progress')}: ${title}`}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={progress}
          >
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <Link
          to={`/course-player/${course.id}${nextLesson && progress < 100 ? `?lesson=${nextLesson.id}` : ''}`}
          className="button button-primary"
        >
          {t('continuelearning')} <Icon name="arrow" size={17} className="directional-icon" />
        </Link>
      </div>
    </article>
  );
}

function HomeShortcuts({ language, parent = false }) {
  const text = homeRefinementCopy[language] || homeRefinementCopy.en;
  const links = parent
    ? [
        [text.dashboard, '/parent-dashboard', 'dashboard'],
        [text.notifications, '/notifications', 'bell'],
        [text.profile, '/profile', 'user'],
      ]
    : [
        [text.dashboard, '/dashboard', 'dashboard'],
        [text.assessments, '/my-assessments', 'edit'],
        [text.calendar, '/calendar', 'calendar'],
        [text.support, '/support', 'help'],
      ];
  return (
    <nav className="home-workspace-shortcuts" aria-label={text.workspace}>
      {links.map(([label, to, icon]) => (
        <Link key={to} to={to}>
          <Icon name={icon} size={18} />
          <span>{label}</span>
          <Icon name="arrow" size={14} className="directional-icon" />
        </Link>
      ))}
    </nav>
  );
}

function StudentHome({
  user,
  courses,
  enrolledIds,
  completedLessons,
  lessonWorkspace,
  getCourseProgress,
  wishlistIds,
  notifications,
  language,
  t,
}) {
  const activeCourses = courses
    .filter((course) => enrolledIds.includes(course.id))
    .sort((a, b) => {
      const first = getCourseProgress(a.id),
        second = getCourseProgress(b.id);
      if (first === 100 && second < 100) return 1;
      if (second === 100 && first < 100) return -1;
      return second - first;
    });
  const nextCourse = activeCourses.find((course) => getCourseProgress(course.id) < 100);
  const nextLesson =
    nextCourse && resumeLesson(nextCourse, completedLessons[nextCourse.id] || [], lessonWorkspace);

  const recommendations = courses.filter((course) => !enrolledIds.includes(course.id)).slice(0, 3);

  const completedCount = activeCourses.reduce(
    (sum, course) =>
      sum +
      (course.lessons || []).filter((lesson) =>
        (completedLessons[course.id] || []).includes(lesson.id),
      ).length,
    0,
  );
  const totalLessons = activeCourses.reduce(
    (sum, course) => sum + (course.lessons?.length ?? 0),
    0,
  );
  const averageProgress = activeCourses.length
    ? Math.round(
        activeCourses.reduce((sum, course) => sum + getCourseProgress(course.id), 0) /
          activeCourses.length,
      )
    : 0;
  const lessonProgress = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  const kpiItems = [
    { icon: 'book', color: 'blue', value: activeCourses.length, label: t('activeCourses') },
    {
      icon: 'chart',
      color: 'violet',
      value: formatLocalizedNumber(averageProgress / 100, language, { style: 'percent' }),
      label: t('averageProgress'),
    },
    { icon: 'check', color: 'green', value: completedCount, label: t('lessonsCompleted') },
    {
      icon: 'star',
      color: 'amber',
      value: wishlistIds.length,
      label: t('savedCourses'),
      href: '/wishlist',
    },
  ];

  return (
    <main className="personal-home home-refined container page">
      <PersonalHero
        title={`${t('welcomeBack')}, ${user.name}`}
        subtitle={activeCourses.length ? t('studentWelcomeActive') : t('studentWelcomeEmpty')}
        actions={
          <>
            <Link
              className="button button-primary"
              to={
                nextCourse && nextLesson
                  ? `/course-player/${nextCourse.id}?lesson=${nextLesson.id}`
                  : activeCourses.length
                    ? '/my-courses'
                    : '/courses'
              }
            >
              {activeCourses.length ? t('continuelearning') : t('exploreCourses')}
              <Icon name="arrow" size={17} className="directional-icon" />
            </Link>
            <Link className="button button-secondary" to="/planner">
              <Icon name="calendar" size={17} /> {t('learningPlanner')}
            </Link>
          </>
        }
      >
        <div className="goal-card">
          <ProgressRing value={lessonProgress} />
          <div>
            <span>{t('overallLearningProgress')}</span>
            <strong>
              {formatLocalizedNumber(completedCount, language)} /{' '}
              {formatLocalizedNumber(totalLessons, language)} {t('lessons')}
            </strong>
            <small>{t('keepMomentum')}</small>
          </div>
        </div>
      </PersonalHero>

      <HomeShortcuts language={language} />

      <section className="personal-section">
        <div className="personal-section-heading">
          <div>
            <span className="section-kicker">{t('yourLearning')}</span>
            <h2>{t('continueWhereLeft')}</h2>
          </div>
          <Link to="/my-courses">
            {t('viewAll')} <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
        {activeCourses.length ? (
          <div className="active-courses-grid">
            {activeCourses.map((course) => (
              <LearningCourseCard
                key={course.id}
                course={course}
                progress={getCourseProgress(course.id)}
                language={language}
                t={t}
                nextLesson={resumeLesson(
                  course,
                  completedLessons[course.id] || [],
                  lessonWorkspace,
                )}
              />
            ))}
          </div>
        ) : (
          /* Enhanced empty state — shows top recommendations inline instead of just one button */
          <div className="personal-empty">
            <Icon name="book" size={28} />
            <h3>{t('noActiveCourses')}</h3>
            <p>{t('noActiveCoursesDescription')}</p>
            {recommendations.length > 0 && (
              <div className="personal-empty-suggestions">
                <span className="section-kicker">{t('suggestedForYou')}</span>
                <div className="compact-course-list">
                  {recommendations.map((course) => (
                    <Link key={course.id} to={`/courses/${course.id}`} className="compact-course">
                      <span className="compact-course-icon">
                        <Icon name="code" />
                      </span>
                      <span>
                        <strong>{localizeContent(course, 'title', language)}</strong>
                        <small>
                          {course.level} · {formatDuration(course.duration, language)}
                        </small>
                      </span>
                      <Icon name="arrow" className="directional-icon" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <Link to="/courses" className="button button-primary">
              {t('exploreCourses')}
            </Link>
          </div>
        )}
      </section>

      <KpiGrid items={kpiItems} label={t('learningOverview')} />

      <section className="personal-dashboard-grid">
        <div className="personal-section recommendation-panel">
          <div className="personal-section-heading">
            <div>
              <span className="section-kicker">{t('discoverNext')}</span>
              <h2>{t('recommendedForGrowth')}</h2>
            </div>
          </div>
          <div className="compact-course-list">
            {recommendations.length ? (
              recommendations.map((course) => (
                <Link key={course.id} to={`/courses/${course.id}`} className="compact-course">
                  <span className="compact-course-icon">
                    <Icon name="code" />
                  </span>
                  <span>
                    <strong>{localizeContent(course, 'title', language)}</strong>
                    <small>
                      {course.level} · {formatDuration(course.duration, language)}
                    </small>
                  </span>
                  <Icon name="arrow" className="directional-icon" />
                </Link>
              ))
            ) : (
              <p className="personal-panel-empty">{t('noRecommendations')}</p>
            )}
          </div>
        </div>
        <aside className="activity-panel">
          <div className="personal-section-heading">
            <div>
              <span className="section-kicker">{t('stayUpdated')}</span>
              <h2>{t('recentActivity')}</h2>
            </div>
          </div>
          {notifications.length ? (
            <ul>
              {notifications.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <span className="activity-dot" />
                  <div>
                    <strong>{localizeContent(item, 'message', language)}</strong>
                    <time dateTime={item.date}>
                      {/^\d{4}-\d{2}-\d{2}/.test(item.date)
                        ? formatLocalizedDate(item.date, language)
                        : item.date}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('noNotifications')}</p>
          )}
          <Link to="/notifications">{t('viewNotifications')}</Link>
        </aside>
      </section>
    </main>
  );
}

// ─── Parent view ──────────────────────────────────────────────────────────────

function ParentHome({ user, courses, linkedStudents, notifications, language, t }) {
  const average = linkedStudents.length
    ? Math.round(
        linkedStudents.reduce((sum, student) => sum + student.progress, 0) / linkedStudents.length,
      )
    : 0;

  const kpiItems = [
    { icon: 'users', color: 'violet', value: linkedStudents.length, label: t('linkedStudents') },
    {
      icon: 'book',
      color: 'blue',
      value: new Set(linkedStudents.flatMap((student) => student.courses)).size,
      label: t('activeCourses'),
    },
    {
      icon: 'star',
      color: 'amber',
      value: notifications.length,
      label: t('notifications'),
      href: '/notifications',
    },
  ];

  return (
    <main className="personal-home home-refined container page">
      <PersonalHero
        kicker={t('parentOverview')}
        title={`${t('welcomeBack')}, ${user.name}`}
        subtitle={t('parentWelcomeDescription')}
      >
        <div className="goal-card">
          <ProgressRing value={average} />
          <div>
            <span>{t('averageStudentProgress')}</span>
            <strong>{formatLocalizedNumber(average / 100, language, { style: 'percent' })}</strong>
            <small>{t('acrossLinkedStudents')}</small>
          </div>
        </div>
      </PersonalHero>
      <HomeShortcuts language={language} parent />

      <KpiGrid items={kpiItems} label={t('learningOverview')} />

      <section className="personal-section">
        <div className="personal-section-heading">
          <div>
            <span className="section-kicker">{t('studentProgress')}</span>
            <h2>{t('linkedStudents')}</h2>
          </div>
          <Link to="/parent-dashboard">
            {t('viewAll')} <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
        {linkedStudents.length ? (
          <div className="parent-students-grid">
            {linkedStudents.map((student) => (
              <article key={student.id} className="parent-student-card">
                <div className="student-card-top">
                  <span className="student-avatar">{student.name.charAt(0)}</span>
                  <div>
                    <h3>{student.name}</h3>
                    <p>{student.grade}</p>
                  </div>
                  <ProgressRing value={student.progress} />
                </div>
                <div className="student-course-tags">
                  {student.courses.map((id) => (
                    <span key={id}>
                      {localizeContent(
                        courses.find((course) => course.id === id),
                        'title',
                        language,
                      )}
                    </span>
                  ))}
                </div>
                <Link to={`/parent-dashboard/${student.id}`} className="button button-outline">
                  {t('viewStudent')} <Icon name="arrow" size={16} className="directional-icon" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="personal-empty">
            <Icon name="users" size={28} />
            <h3>{t('noLinkedStudents')}</h3>
            <p>{t('noLinkedStudentsDescription')}</p>
            <Link to="/parent-dashboard" className="button button-primary">
              {t('openParentDashboard')}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

// ─── Personalized home router ─────────────────────────────────────────────────

export default function PersonalizedHome({ user }) {
  const { t, language } = useLanguage();
  const { courses } = useCatalog();
  const {
    enrolledIds,
    completedLessons,
    lessonWorkspace,
    getCourseProgress,
    status: learningStatus,
  } = useLearning();
  const { wishlistIds, notifications, linkedStudents, status: engagementStatus } = useEngagement();

  if (
    learningStatus === 'loading' ||
    engagementStatus === 'loading' ||
    engagementStatus === 'idle'
  ) {
    return <LoadingState message={t('loadingLearningHome')} />;
  }

  return user.role === 'parent' ? (
    <ParentHome
      user={user}
      courses={courses}
      linkedStudents={linkedStudents}
      notifications={notifications}
      language={language}
      t={t}
    />
  ) : (
    <StudentHome
      user={user}
      courses={courses}
      enrolledIds={enrolledIds}
      completedLessons={completedLessons}
      lessonWorkspace={lessonWorkspace}
      getCourseProgress={getCourseProgress}
      wishlistIds={wishlistIds}
      notifications={notifications}
      language={language}
      t={t}
    />
  );
}
