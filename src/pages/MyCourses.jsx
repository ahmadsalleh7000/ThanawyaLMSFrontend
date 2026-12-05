import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import StudentCourseCard from '../features/learning/components/StudentCourseCard';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import '../styles/student-utility.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function MyCourses() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { courses } = useCatalog();
  const { enrolledIds, getCourseProgress, status, error, reload } = useLearning();
  if (status === 'loading') return <LoadingState message={t('loading')} />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const enrolledCourses = courses.filter((course) => enrolledIds.includes(course.id));
  const academicCourses = enrolledCourses.filter(
    (course) => course.trackType === 'curriculum-support',
  );
  const generalCourses = enrolledCourses.filter(
    (course) => course.trackType !== 'curriculum-support',
  );
  const average = enrolledCourses.length
    ? Math.round(
        enrolledCourses.reduce((sum, course) => sum + getCourseProgress(course.id), 0) /
          enrolledCourses.length,
      )
    : 0;
  const sectionCopy =
    language === 'ar'
      ? {
          academicHint: 'مرتبطة بنطاق اشتراكك الدراسي الحالي.',
          generalHint: 'مهارات إضافية متاحة بجانب مسارك الأكاديمي.',
          emptyTitle: 'لا توجد دورات مفعلة بعد',
          emptyText:
            'بعد اعتماد الاشتراك ستظهر دوراتك الأكاديمية هنا حسب الصف والفصل، ومعها أي دورات عامة متاحة.',
          subscription: 'مراجعة الاشتراكات',
        }
      : {
          academicHint: 'Linked to your current grade and semester subscription.',
          generalHint: 'Extra skills available alongside your academic path.',
          emptyTitle: 'No active courses yet',
          emptyText:
            'After subscription approval, academic courses for your grade and semester will appear here, along with any available general courses.',
          subscription: 'Review subscriptions',
        };
  const renderCourseSection = (key, title, description, items) =>
    items.length ? (
      <section className="student-course-section" aria-labelledby={`${key}-courses-title`}>
        <header className="student-course-section-heading">
          <div>
            <h2 id={`${key}-courses-title`}>{title}</h2>
            <p>{description}</p>
          </div>
          <span>{items.length.toLocaleString(intlLocale(language))}</span>
        </header>
        <div className="student-course-grid">
          {items.map((course) => (
            <StudentCourseCard
              key={course.id}
              course={course}
              language={language}
              t={t}
              progress={getCourseProgress(course.id)}
            />
          ))}
        </div>
      </section>
    ) : null;
  return (
    <main className="container page student-utility-page">
      <StudentPageHeader
        icon="book"
        eyebrow={t('learningWorkspace')}
        title={t('myCoursesList')}
        description={t('myCoursesDesc')}
        action={
          user?.role === 'student' ? (
            <Link className="button button-secondary" to="/my-assessments">
              <Icon name="check" size={16} />
              {t('assessmentHub')}
            </Link>
          ) : null
        }
        stat={{ value: `${average}%`, label: t('averageProgress') }}
      />
      {enrolledCourses.length ? (
        <div className="student-course-sections">
          {renderCourseSection(
            'academic',
            t('myAcademicCourses'),
            sectionCopy.academicHint,
            academicCourses,
          )}
          {renderCourseSection(
            'general',
            t('generalCourses'),
            sectionCopy.generalHint,
            generalCourses,
          )}
        </div>
      ) : (
        <section className="student-empty">
          <span>
            <Icon name="book" size={28} />
          </span>
          <h2>{sectionCopy.emptyTitle}</h2>
          <p>{sectionCopy.emptyText}</p>
          <Link className="button button-primary" to="/subscriptions">
            {sectionCopy.subscription}
          </Link>
          <Link className="button button-secondary" to="/courses">
            {t('browseCourses')}
          </Link>
        </section>
      )}
    </main>
  );
}
