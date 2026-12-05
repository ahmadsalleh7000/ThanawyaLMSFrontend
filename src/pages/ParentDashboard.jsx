import { Link } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useEngagement } from '../features/engagement';
import FamilyLinkingPanel from '../features/engagement/components/FamilyLinkingPanel';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import '../styles/parent-experience.css';
import '../styles/parent-insights.css';
import '../styles/pages-art.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function ParentDashboard() {
  const { t, language } = useLanguage();
  const { getCourseById } = useCatalog();
  const { linkedStudents, notifications, status, error, reload } = useEngagement();
  if (status === 'loading') return <LoadingState message={t('loading')} />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const average = linkedStudents.length
    ? Math.round(
        linkedStudents.reduce((sum, student) => sum + (student.progress || 0), 0) /
          linkedStudents.length,
      )
    : 0;
  const attention = linkedStudents.filter(
    (student) => student.attentionStatus === 'needs_attention',
  ).length;
  const weekly = linkedStudents.reduce(
    (sum, student) => sum + (student.weeklyCompletedLessons || 0),
    0,
  );
  const onTrack = linkedStudents.filter((student) => student.attentionStatus === 'on_track').length;
  const familyStreakTotal = linkedStudents.reduce(
    (sum, student) => sum + (student.currentStreak || 0),
    0,
  );
  const labels =
    language === 'ar'
      ? {
          weekly: 'دروس هذا الأسبوع',
          attention: 'تحتاج متابعة',
          on_track: 'على المسار',
          needs_attention: 'تحتاج متابعة',
          not_started: 'لم يبدأ بعد',
          streak: 'أيام متتالية',
          schedule: 'خطة هذا الأسبوع',
          tasks: 'مهام اليوم',
          deadlines: 'مواعيد قادمة',
          goal: 'الهدف الأسبوعي',
        }
      : {
          weekly: 'Lessons this week',
          attention: 'Need attention',
          on_track: 'On track',
          needs_attention: 'Needs attention',
          not_started: 'Not started',
          streak: 'day streak',
          schedule: 'This week’s plan',
          tasks: 'Today’s tasks',
          deadlines: 'Upcoming deadlines',
          goal: 'Weekly goal',
        };
  return (
    <main className="container page parent-page">
      <header className="parent-hero">
        <span className="parent-hero-icon">
          <Icon name="users" size={25} />
        </span>
        <div>
          <small>{t('familyLearning')}</small>
          <h1>{t('parentDashboard')}</h1>
          <p>{t('parentDashboardDescription')}</p>
          <Link className="button button-secondary" to="/payment-history">
            {t('parentPurchaseHistory')}
            <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
        </div>
        <div className="parent-hero-stats">
          <span>
            <strong>{linkedStudents.length.toLocaleString(intlLocale(language))}</strong>
            <small>{t('linkedStudents')}</small>
          </span>
          <span>
            <strong>{average}%</strong>
            <small>{t('averageProgress')}</small>
          </span>
          <span>
            <strong>{weekly.toLocaleString(intlLocale(language))}</strong>
            <small>{labels.weekly}</small>
          </span>
          <span className={attention ? 'is-attention' : ''}>
            <strong>{attention.toLocaleString(intlLocale(language))}</strong>
            <small>{labels.attention}</small>
          </span>
        </div>
      </header>
      <FamilyLinkingPanel role="parent" onLinked={reload} />
      <section
        className="parent-family-overview"
        aria-label={language === 'ar' ? 'ملخص العائلة' : 'Family overview'}
      >
        <article className="family-overview-card">
          <small>{language === 'ar' ? 'متوسط التقدم' : 'Average progress'}</small>
          <strong>{average}%</strong>
          <span>{language === 'ar' ? 'لجميع الطلاب' : 'Across all students'}</span>
        </article>
        <article className="family-overview-card is-positive">
          <small>{language === 'ar' ? 'على المسار' : 'On track'}</small>
          <strong>{onTrack}</strong>
          <span>{language === 'ar' ? 'طلاب مستقرون' : 'Students progressing well'}</span>
        </article>
        <article className="family-overview-card is-warning">
          <small>{language === 'ar' ? 'تحتاج متابعة' : 'Needs attention'}</small>
          <strong>{attention}</strong>
          <span>{language === 'ar' ? 'احتياج إلى متابعة' : 'Check-ins recommended'}</span>
        </article>
        <article className="family-overview-card">
          <small>{language === 'ar' ? 'أيام متتالية' : 'Streak days'}</small>
          <strong>{familyStreakTotal}</strong>
          <span>{language === 'ar' ? 'مجموع الأسرة' : 'Combined family streak'}</span>
        </article>
      </section>
      {linkedStudents.length ? (
        <section className="parent-student-grid" aria-label={t('linkedStudents')}>
          {linkedStudents.map((student) => {
            const courses = (student.courses || []).map(getCourseById).filter(Boolean);
            const subscription = student.subscription;
            const subscriptionLabels =
              language === 'ar'
                ? {
                    title: 'حالة الاشتراك والدفع',
                    active: 'نشط',
                    pending_review: 'قيد المراجعة',
                    pending_payment: 'بانتظار الدفع',
                    rejected: 'يحتاج متابعة',
                    expired: 'منتهي',
                    none: 'لا يوجد اشتراك',
                    latest: 'آخر طلب',
                  }
                : {
                    title: 'Subscription and payment',
                    active: 'Active',
                    pending_review: 'Under review',
                    pending_payment: 'Payment pending',
                    rejected: 'Needs attention',
                    expired: 'Expired',
                    none: 'No subscription',
                    latest: 'Latest order',
                  };
            return (
              <article className="parent-student-card" key={student.id}>
                <header>
                  <span className="parent-avatar" aria-hidden="true">
                    {student.name.charAt(0)}
                  </span>
                  <div>
                    <h2>{student.name}</h2>
                    <p>{t(student.grade === 'grade-1' ? 'firstSecondary' : 'secondSecondary')}</p>
                  </div>
                  <span className={`parent-attention-status is-${student.attentionStatus}`}>
                    {labels[student.attentionStatus]}
                  </span>
                  <strong className="parent-progress-score">{student.progress || 0}%</strong>
                </header>
                <div className="parent-progress-track">
                  <span style={{ width: `${student.progress || 0}%` }} />
                </div>
                <div className="parent-student-pulse">
                  <span>
                    <Icon name="check" size={14} />
                    {student.weeklyCompletedLessons || 0} {labels.weekly}
                  </span>
                  <span>
                    <Icon name="clock" size={14} />
                    {student.currentStreak || 0} {labels.streak}
                  </span>
                </div>
                {student.schedule && (
                  <div className="parent-schedule-summary">
                    <strong>{labels.schedule}</strong>
                    <span>
                      {student.schedule.todayTasks?.length || 0} {labels.tasks}
                    </span>
                    <span>
                      {student.schedule.deadlines?.length || 0} {labels.deadlines}
                    </span>
                    <span>
                      {student.schedule.weeklyGoal?.percent || 0}% {labels.goal}
                    </span>
                  </div>
                )}
                <div className="parent-course-tags">
                  {courses.slice(0, 3).map((course) => (
                    <span key={course.id}>{localizeContent(course, 'title', language)}</span>
                  ))}
                  {courses.length === 0 && <small>{t('noActiveCourses')}</small>}
                </div>
                {subscription && (
                  <div className="parent-subscription-summary">
                    <div>
                      <small>{subscriptionLabels.title}</small>
                      <strong>
                        {subscriptionLabels[subscription.state] || subscription.state}
                      </strong>
                    </div>
                    {subscription.current?.plan && (
                      <span>
                        {localizeContent(
                          {
                            title: subscription.current.plan.name_en,
                            title_en: subscription.current.plan.name_en,
                            title_ar: subscription.current.plan.name_ar,
                          },
                          'title',
                          language,
                        )}
                      </span>
                    )}
                    {!subscription.current && subscription.orders?.[0] && (
                      <span>
                        {subscriptionLabels.latest}: {subscription.orders[0].amount}{' '}
                        {subscription.orders[0].currency}
                      </span>
                    )}
                  </div>
                )}
                <footer>
                  <span>
                    <Icon name="book" size={15} />
                    {courses.length.toLocaleString(intlLocale(language))} {t('courses')}
                  </span>
                  <Link to={`/parent-dashboard/${student.id}`}>
                    {t('viewStudent')}
                    <Icon name="arrow" size={15} className="directional-icon" />
                  </Link>
                </footer>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="parent-empty">
          <Icon name="users" size={30} />
          <h2>{t('noLinkedStudents')}</h2>
          <p>{t('noLinkedStudentsHint')}</p>
          <Link className="button button-primary" to="/contact">
            {t('contactSupport')}
          </Link>
        </section>
      )}
      <section className="parent-notifications-summary">
        <h2>{t('notifications')}</h2>
        {notifications.length === 0 ? (
          <p>{t('noNotifications')}</p>
        ) : (
          <ul>
            {notifications.map((notification) => (
              <li key={notification.id}>
                <Icon name="bell" size={14} />
                {t(notification.message)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
