import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useLearning } from '../features/learning';
import { useCatalog } from '../features/catalog';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import '../styles/student-utility.css';

export default function SavedLessons() {
  const { language } = useLanguage(),
    ar = language === 'ar';
  const { lessonWorkspace, status, error, reload } = useLearning();
  const { courses } = useCatalog();
  const [query, setQuery] = useState('');
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const rows = Object.entries(lessonWorkspace)
    .filter(([, state]) => state.isBookmarked || state.note)
    .map(([key, state]) => {
      const split = key.indexOf('.');
      const courseId = key.slice(0, split),
        lessonId = key.slice(split + 1);
      const course = courses.find((item) => item.id === courseId),
        lesson = course?.lessons.find((item) => item.id === lessonId);
      const title = (ar ? lesson?.title : lesson?.titleEn) || lessonId;
      return { key, state, courseId, lessonId, title, course, lesson };
    })
    .filter((row) =>
      `${row.title} ${row.state.note || ''}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
    );
  return (
    <main className="container page student-utility-page saved-page">
      <StudentPageHeader
        icon="bookmark"
        eyebrow={ar ? 'مكتبتي' : 'My library'}
        title={ar ? 'دروسي المحفوظة وملاحظاتي' : 'Saved lessons & notes'}
        description={
          ar
            ? 'الدروس التي حفظتها والملاحظات التي كتبتها أثناء التعلم.'
            : 'Lessons you bookmarked and the notes you wrote while learning.'
        }
      />
      <label className="saved-search">
        <span>{ar ? 'بحث في الملاحظات والدروس المحفوظة' : 'Search saved lessons and notes'}</span>
        <span className="saved-search-field">
          <Icon name="search" size={17} />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </span>
      </label>
      {!rows.length && (
        <section className="student-empty" role="status">
          <span>
            <Icon name="bookmark" size={30} />
          </span>
          <p>
            {ar
              ? 'لا توجد ملاحظات أو دروس محفوظة تطابق البحث.'
              : 'No matching saved lessons or notes.'}
          </p>
        </section>
      )}
      <section className="saved-grid">
        {rows.map((row) => (
          <article className="saved-card" key={row.key}>
            <small>{(ar ? row.course?.title : row.course?.titleEn) || row.courseId}</small>
            <h2>{row.title}</h2>
            {row.state.isBookmarked && (
              <span className="saved-card-flag">
                <Icon name="bookmark" size={14} />
                {ar ? 'محفوظ' : 'Bookmarked'}
              </span>
            )}
            {row.state.note && <p className="saved-note">{row.state.note}</p>}
            {row.course && (
              <Link
                className="button button-secondary"
                to={`/course-player/${row.courseId}?lesson=${encodeURIComponent(row.lessonId)}&tab=notes`}
              >
                {ar ? 'فتح الدرس' : 'Open lesson'}
                <Icon name="arrow" size={15} className="directional-icon" />
              </Link>
            )}
            {!row.course && (
              <Link to="/subscriptions">
                {ar
                  ? 'راجع الاشتراك للوصول للدرس مجدداً'
                  : 'Review subscription to regain lesson access'}
              </Link>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
