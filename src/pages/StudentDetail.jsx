import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useEngagement } from '../features/engagement';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { localizeContent } from '../shared/lib/localizeContent';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import '../styles/parent-experience.css';
import '../styles/parent-insights.css';
import '../styles/pages-art.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function StudentDetail() {
  const { studentId } = useParams();
  const { t, language } = useLanguage();
  const { getCourseById } = useCatalog();
  const { getStudentReport } = useEngagement();
  const [state, setState] = useState({ status: 'loading', student: null, error: '' });
  const [assignmentState, setAssignmentState] = useState({ status: 'loading', items: [] });
  const load = () => {
    setState({ status: 'loading', student: null, error: '' });
    setAssignmentState({ status: 'loading', items: [] });
    getStudentReport(studentId)
      .then((student) =>
        setState(
          student
            ? { status: 'ready', student, error: '' }
            : { status: 'not-found', student: null, error: '' },
        ),
      )
      .catch((error) =>
        setState(
          error.response?.status === 404
            ? { status: 'not-found', student: null, error: '' }
            : { status: 'error', student: null, error: getApiError(error) },
        ),
      );
    lmsApi
      .parentStudentAssignments(studentId)
      .then((items) => setAssignmentState({ status: 'ready', items: items || [] }))
      .catch(() => setAssignmentState({ status: 'error', items: [] }));
  };
  useEffect(() => {
    let active = true;
    setState({ status: 'loading', student: null, error: '' });
    setAssignmentState({ status: 'loading', items: [] });
    getStudentReport(studentId)
      .then((student) => {
        if (active)
          setState(
            student
              ? { status: 'ready', student, error: '' }
              : { status: 'not-found', student: null, error: '' },
          );
      })
      .catch((error) => {
        if (active)
          setState(
            error.response?.status === 404
              ? { status: 'not-found', student: null, error: '' }
              : { status: 'error', student: null, error: getApiError(error) },
          );
      });
    lmsApi
      .parentStudentAssignments(studentId)
      .then((items) => {
        if (active) setAssignmentState({ status: 'ready', items: items || [] });
      })
      .catch(() => {
        if (active) setAssignmentState({ status: 'error', items: [] });
      });
    return () => {
      active = false;
    };
  }, [getStudentReport, studentId]);
  if (state.status === 'loading') return <LoadingState message={t('loading')} />;
  if (state.status === 'error') return <ErrorState message={state.error} onRetry={load} />;
  if (state.status === 'not-found')
    return (
      <main className="container page">
        <section className="parent-empty">
          <h2>{t('notFound')}</h2>
          <p>{t('studentReportUnavailable')}</p>
          <Link className="button button-primary" to="/parent-dashboard">
            {t('backToParentDashboard')}
          </Link>
        </section>
      </main>
    );
  const student = state.student;
  const formatDate = (value) =>
    value
      ? new Intl.DateTimeFormat(intlLocale(language), { dateStyle: 'medium' }).format(new Date(value))
      : t('noRecentActivity');
  const labels =
    language === 'ar'
      ? {
          weekly: 'نشاط آخر 7 أيام',
          weeklyHint: 'عدد الدروس المكتملة كل يوم',
          streak: 'أيام متتالية',
          certificates: 'شهادات مكتسبة',
          on_track: 'التعلم منتظم. شجّعه على الاستمرار.',
          needs_attention: 'يحتاج إلى متابعة لطيفة لاستعادة انتظامه.',
          not_started: 'ساعده على اختيار أول درس والبدء.',
          support: 'تواصل مع الدعم',
          today: 'اليوم',
        }
      : {
          weekly: 'Last 7 days',
          weeklyHint: 'Completed lessons per day',
          streak: 'Day streak',
          certificates: 'Certificates earned',
          on_track: 'Learning is consistent. Encourage them to keep going.',
          needs_attention: 'A gentle check-in may help restore momentum.',
          not_started: 'Help them choose a first lesson and get started.',
          support: 'Contact support',
          today: 'Today',
        };
  const maxActivity = Math.max(
    1,
    ...(student.weeklyActivity || []).map((item) => item.completedLessons),
  );
  return (
    <main className="container page parent-page">
      <Link className="parent-back" to="/parent-dashboard">
        <Icon name="arrow" size={15} className="back-directional-icon" />
        {t('backToParentDashboard')}
      </Link>
      <header className="parent-detail-hero">
        <span className="parent-avatar large" aria-hidden="true">
          {student.name.charAt(0)}
        </span>
        <div>
          <small>{t('studentLearningReport')}</small>
          <h1>{student.name}</h1>
          <p>
            {t(student.grade === 'grade-1' ? 'firstSecondary' : 'secondSecondary')} ·{' '}
            {t('lastActivity')}: {formatDate(student.lastActivityAt)}
          </p>
        </div>
        <div className={`parent-insight is-${student.attentionStatus}`}>
          <Icon name={student.attentionStatus === 'on_track' ? 'check' : 'bell'} size={18} />
          <p>{labels[student.attentionStatus]}</p>
          <Link to={`/support?new=1&category=course&subject=${encodeURIComponent(student.name)}`}>
            {labels.support}
          </Link>
        </div>
      </header>
      <section className="parent-metric-grid">
        <article>
          <Icon name="chart" size={20} />
          <strong>{student.progress}%</strong>
          <span>{t('averageProgress')}</span>
        </article>
        <article>
          <Icon name="clock" size={20} />
          <strong>{student.learningMinutes || 0}</strong>
          <span>{t('learningMinutes')}</span>
        </article>
        <article>
          <Icon name="check" size={20} />
          <strong>{student.completedLessons || 0}</strong>
          <span>{t('completedLessons')}</span>
        </article>
        <article>
          <Icon name="book" size={20} />
          <strong>{(student.courses || []).length}</strong>
          <span>{t('activeCourses')}</span>
        </article>
        <article>
          <Icon name="refresh" size={20} />
          <strong>{student.currentStreak || 0}</strong>
          <span>{labels.streak}</span>
        </article>
        <article>
          <Icon name="award" size={20} />
          <strong>{student.certificateCount || 0}</strong>
          <span>{labels.certificates}</span>
        </article>
      </section>
      <section className="parent-report-section parent-weekly">
        <div className="parent-section-heading">
          <small>{labels.weeklyHint}</small>
          <h2>{labels.weekly}</h2>
        </div>
        <div className="parent-weekly-chart">
          {(student.weeklyActivity || []).map((item, index) => (
            <div key={item.date}>
              <span>
                <i
                  style={{ height: `${Math.max(8, (item.completedLessons / maxActivity) * 100)}%` }}
                />
                <b>{item.completedLessons}</b>
              </span>
              <small>
                {index === 6
                  ? labels.today
                  : new Intl.DateTimeFormat(intlLocale(language), { weekday: 'short' }).format(
                      new Date(`${item.date}T12:00:00`),
                    )}
              </small>
            </div>
          ))}
        </div>
      </section>
      <section className="parent-report-section">
        <div className="parent-section-heading">
          <div>
            <small>{t('courseProgress')}</small>
            <h2>{t('learningByCourse')}</h2>
          </div>
        </div>
        <div className="parent-course-reports">
          {(student.courseProgress || []).length ? (
            student.courseProgress.map((report) => {
              const course = getCourseById(report.courseId);
              if (!course) return null;
              return (
                <article key={report.courseId}>
                  <header>
                    <div>
                      <h3>{localizeContent(course, 'title', language)}</h3>
                      <small>
                        {report.completedLessons}/{report.totalLessons} {t('lessons')}
                      </small>
                    </div>
                    <strong>{report.progress}%</strong>
                  </header>
                  <div className="parent-progress-track">
                    <span style={{ width: `${report.progress}%` }} />
                  </div>
                  <footer>
                    {report.assessmentScore !== null && report.assessmentScore !== undefined ? (
                      <span className={report.assessmentPassed ? 'is-success' : 'is-warning'}>
                        <Icon name="award" size={14} />
                        {t('assessment')}: {report.assessmentScore}%
                      </span>
                    ) : (
                      <span>{t('noAssessmentYet')}</span>
                    )}
                    {report.certificateIssued && (
                      <span className="is-success">
                        <Icon name="award" size={14} />
                        {t('certificateIssued')}
                      </span>
                    )}
                  </footer>
                </article>
              );
            })
          ) : (
            <p className="parent-inline-empty">{t('noActiveCourses')}</p>
          )}
        </div>
      </section>
      <section className="parent-report-section parent-assignment-report">
        <div className="parent-section-heading">
          <div>
            <small>{language === 'ar' ? 'متابعة المهام' : 'Assignment follow-up'}</small>
            <h2>{language === 'ar' ? 'المهام الدراسية' : 'Assignments'}</h2>
          </div>
          <span className="parent-report-count">{assignmentState.items.length}</span>
        </div>
        {assignmentState.status === 'loading' ? (
          <p className="parent-inline-empty">{t('loading')}</p>
        ) : assignmentState.status === 'error' ? (
          <p className="parent-inline-empty">
            {language === 'ar' ? 'تعذر تحميل حالة المهام.' : 'Assignment status is temporarily unavailable.'}
          </p>
        ) : assignmentState.items.length ? (
          <div className="parent-assignment-list">
            {assignmentState.items.map((assignment) => {
              const statusLabels =
                language === 'ar'
                  ? { ready: 'لم يبدأ', submitted: 'قيد المراجعة', graded: 'تم التصحيح', returned: 'يحتاج تعديل' }
                  : { ready: 'Not started', submitted: 'Under review', graded: 'Graded', returned: 'Revision requested' };
              return (
                <article key={assignment.id}>
                  <div>
                    <strong>{language === 'ar' ? assignment.title : assignment.titleEn}</strong>
                    <small>{language === 'ar' ? assignment.course : assignment.courseEn}</small>
                  </div>
                  <div className={`parent-assignment-status is-${assignment.status}`}>
                    <span>{statusLabels[assignment.status] || assignment.status}</span>
                    {assignment.score !== null && assignment.score !== undefined && <strong>{assignment.score}%</strong>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="parent-inline-empty">{language === 'ar' ? 'لا توجد مهام منشورة.' : 'No published assignments yet.'}</p>
        )}
      </section>
      <div className="parent-detail-columns">
        <section className="parent-report-section">
          <div className="parent-section-heading">
            <h2>{t('recentActivity')}</h2>
          </div>
          <div className="parent-timeline">
            {student.recentActivity?.length ? (
              student.recentActivity.map((activity, index) => (
                <article key={`${activity.lessonId}-${index}`}>
                  <span>
                    <Icon name="check" size={14} />
                  </span>
                  <div>
                    <strong>{language === 'ar' ? activity.lesson : activity.lessonEn}</strong>
                    <p>{language === 'ar' ? activity.course : activity.courseEn}</p>
                    <time>{formatDate(activity.completedAt)}</time>
                  </div>
                </article>
              ))
            ) : (
              <p className="parent-inline-empty">{t('noRecentActivity')}</p>
            )}
          </div>
        </section>
        <section className="parent-report-section">
          <div className="parent-section-heading">
            <h2>{t('assessmentHistory')}</h2>
          </div>
          <div className="parent-assessments">
            {student.assessmentHistory?.length ? (
              student.assessmentHistory.map((attempt) => (
                <article key={attempt.id}>
                  <div>
                    <strong>{language === 'ar' ? attempt.course : attempt.courseEn}</strong>
                    <time>{formatDate(attempt.submittedAt)}</time>
                  </div>
                  <span className={attempt.passed ? 'passed' : 'needs-review'}>
                    {attempt.score}%
                  </span>
                </article>
              ))
            ) : (
              <p className="parent-inline-empty">{t('noAssessmentHistory')}</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
