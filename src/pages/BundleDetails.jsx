import { useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import '../styles/bundles.css';

const copy = {
  en: {
    back: 'All learning paths',
    path: 'Learning path',
    courses: 'courses',
    hours: 'hours',
    access: 'Access through subscription',
    accessHint: 'Choose the subscription plan that matches your grade and study period.',
    roadmap: 'Your course roadmap',
    roadmapHint: 'Complete each stage in order for a clear progression.',
    prerequisite: 'Prerequisite',
    lessons: 'lessons',
    start: 'Open course',
    locked: 'Complete the previous stage first',
    buy: 'View subscription plans',
    parentBuy: 'View subscription plans',
    signIn: 'Sign in to continue',
    progress: 'Path progress',
    complete: 'complete',
    unavailable: 'This learning path is unavailable.',
  },
  ar: {
    back: 'كل مسارات التعلم',
    path: 'مسار تعلم',
    courses: 'دورات',
    hours: 'ساعة',
    access: 'متاح عبر الاشتراك',
    accessHint: 'اختر خطة الاشتراك المناسبة لصفك ومدة الدراسة.',
    roadmap: 'خريطة مسارك',
    roadmapHint: 'أكمل كل مرحلة بالترتيب لتحقق تقدماً واضحاً.',
    prerequisite: 'المتطلب السابق',
    lessons: 'دروس',
    start: 'فتح الدورة',
    locked: 'أكمل المرحلة السابقة أولاً',
    buy: 'عرض خطط الاشتراك',
    parentBuy: 'عرض خطط الاشتراك',
    signIn: 'سجّل الدخول للمتابعة',
    progress: 'تقدم المسار',
    complete: 'مكتمل',
    unavailable: 'مسار التعلم غير متاح.',
  },
};
export default function BundleDetails() {
  const { id } = useParams(),
    { language } = useLanguage(),
    text = copy[language] || copy.en,
    { user } = useAuth(),
    { enrolledIds, getCourseProgress } = useLearning();
  const loadLearningPath = useCallback(() => lmsApi.learningPath(id), [id]);
  const { status, data: bundle, error, reload } = useAsyncResource(loadLearningPath);
  const progress = useMemo(
    () =>
      bundle
        ? Math.round(
            bundle.courses.reduce(
              (sum, c) => sum + (enrolledIds.includes(c.id) ? getCourseProgress(c.id) : 0),
              0,
            ) / bundle.courses.length,
          )
        : 0,
    [bundle, enrolledIds, getCourseProgress],
  );
  if (status === 'loading') return <LoadingState />;
  if (status === 'error')
    return <ErrorState message={error || text.unavailable} onRetry={reload} />;
  const b = bundle;
  return (
    <main className="bundle-detail-page">
      <section className="bundle-detail-hero">
        <div className="container">
          <Link to="/learning-paths">← {text.back}</Link>
          <div className="bundle-detail-hero-grid">
            <div>
              <small>{text.path}</small>
              <h1>{language === 'ar' ? b.name : b.nameEn}</h1>
              <p>{language === 'ar' ? b.description : b.descriptionEn}</p>
              <div className="bundle-detail-facts">
                <span>
                  <Icon name="book" />
                  {b.courseCount} {text.courses}
                </span>
                <span>
                  <Icon name="clock" />
                  {Math.round(b.durationMinutes / 60)} {text.hours}
                </span>
              </div>
            </div>
            <aside>
              <div>
                <span>{text.access}</span>
                <strong>{text.accessHint}</strong>
              </div>
              {user ? (
                <Link className="button button-primary" to="/subscriptions">
                  {user.role === 'parent' ? text.parentBuy : text.buy}
                </Link>
              ) : (
                <Link
                  className="button button-primary"
                  to="/login"
                  state={{ from: `/learning-paths/${b.id}` }}
                >
                  {text.signIn}
                </Link>
              )}
            </aside>
          </div>
        </div>
      </section>
      <section className="container bundle-roadmap">
        <header>
          <div>
            <small>{text.path}</small>
            <h2>{text.roadmap}</h2>
            <p>{text.roadmapHint}</p>
          </div>
          {user?.role === 'student' && (
            <div className="bundle-progress">
              <span>
                {text.progress}
                <strong>{progress}%</strong>
              </span>
              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <i style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </header>
        <ol>
          {b.courses.map((course, index) => {
            const previous = b.courses[index - 1],
              unlocked =
                !previous ||
                !enrolledIds.includes(course.id) ||
                getCourseProgress(previous.id) === 100;
            const courseProgress = enrolledIds.includes(course.id)
              ? getCourseProgress(course.id)
              : 0;
            return (
              <li key={course.id} className={courseProgress === 100 ? 'complete' : ''}>
                <span className="bundle-stage-number">
                  {courseProgress === 100 ? '✓' : course.position}
                </span>
                <article>
                  <div>
                    <small>
                      {course.level} · {course.lessonCount ?? '—'} {text.lessons}
                    </small>
                    <h3>{language === 'ar' ? course.title : course.titleEn}</h3>
                    <p>{language === 'ar' ? course.summary : course.summaryEn}</p>
                    {course.prerequisiteCourseId && (
                      <span className="bundle-prerequisite">
                        <Icon name="lock" size={14} />
                        {text.prerequisite}:{' '}
                        {language === 'ar' ? previous?.title : previous?.titleEn}
                      </span>
                    )}
                  </div>
                  {enrolledIds.includes(course.id) &&
                    (unlocked ? (
                      <Link className="button button-secondary" to={`/course-player/${course.id}`}>
                        {text.start}
                      </Link>
                    ) : (
                      <span className="bundle-locked">{text.locked}</span>
                    ))}
                  {courseProgress > 0 && (
                    <div className="bundle-course-progress">
                      <span style={{ width: `${courseProgress}%` }} />
                      <small>
                        {courseProgress}% {text.complete}
                      </small>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
