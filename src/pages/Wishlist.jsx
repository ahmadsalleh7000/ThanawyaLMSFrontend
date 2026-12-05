import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCatalog } from '../features/catalog';
import { useEngagement } from '../features/engagement';
import StudentCourseCard from '../features/learning/components/StudentCourseCard';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import '../styles/student-utility.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function Wishlist() {
  const { t, language } = useLanguage();
  const { courses } = useCatalog();
  const { wishlistIds, toggleWishlist, status, error, reload } = useEngagement();
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState('');
  if (status === 'loading') return <LoadingState message={t('loading')} />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const savedCourses = courses.filter((course) => wishlistIds.includes(course.id));
  const remove = async (id) => {
    setBusyId(id);
    setFeedback('');
    try {
      await toggleWishlist(id);
      setFeedback(t('courseRemovedFromSaved'));
    } catch {
      setFeedback(t('wishlistUpdateFailed'));
    } finally {
      setBusyId(null);
    }
  };
  return (
    <main className="container page student-utility-page">
      <StudentPageHeader
        icon="bookmark"
        eyebrow={t('savedForLater')}
        title={t('wishlist')}
        description={t('savedCourses')}
        stat={{
          value: savedCourses.length.toLocaleString(intlLocale(language)),
          label: t('savedCourses'),
        }}
      />
      {feedback && (
        <p className="student-utility-feedback" role="status">
          {feedback}
        </p>
      )}
      {savedCourses.length ? (
        <div className="student-course-grid">
          {savedCourses.map((course) => (
            <StudentCourseCard
              key={course.id}
              course={course}
              language={language}
              t={t}
              saved
              busy={busyId === course.id}
              onRemove={remove}
            />
          ))}
        </div>
      ) : (
        <section className="student-empty">
          <span>
            <Icon name="bookmark" size={28} />
          </span>
          <h2>{t('emptyWishlist')}</h2>
          <p>{t('emptyWishlistHint')}</p>
          <Link className="button button-primary" to="/courses">
            {t('browseCourses')}
          </Link>
        </section>
      )}
    </main>
  );
}
