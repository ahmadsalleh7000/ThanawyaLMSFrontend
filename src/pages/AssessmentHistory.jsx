import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  localeForLanguage,
} from '../shared/lib/formatLocale';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import '../styles/assessment-history.css';

const copy = {
  en: {
    eyebrow: 'Learning results',
    title: 'Assessment history',
    intro: 'Review your attempts, recognize progress, and return to courses that need attention.',
    attempts: 'Attempts',
    passed: 'Passed',
    average: 'Average score',
    best: 'Best score',
    all: 'All results',
    passedFilter: 'Passed',
    reviewFilter: 'Needs review',
    empty: 'No assessment attempts match this view yet.',
    pass: 'Passed',
    review: 'Needs review',
    passingScore: 'Passing score',
    submitted: 'Submitted',
    openCourse: 'View course progress',
    previous: 'Previous page',
    next: 'Next page',
    page: 'Page {current} of {last}',
  },
  ar: {
    eyebrow: 'نتائج التعلم',
    title: 'سجل التقييمات',
    intro: 'راجع محاولاتك، وتابع تقدمك، وعُد إلى الدورات التي تحتاج إلى مزيد من المراجعة.',
    attempts: 'المحاولات',
    passed: 'محاولات ناجحة',
    average: 'متوسط الدرجات',
    best: 'أفضل درجة',
    all: 'كل النتائج',
    passedFilter: 'ناجح',
    reviewFilter: 'يحتاج مراجعة',
    empty: 'لا توجد محاولات تقييم مطابقة لهذا العرض حتى الآن.',
    pass: 'ناجح',
    review: 'يحتاج مراجعة',
    passingScore: 'درجة النجاح',
    submitted: 'تاريخ المحاولة',
    openCourse: 'عرض تقدم الدورة',
    previous: 'الصفحة السابقة',
    next: 'الصفحة التالية',
    page: 'الصفحة {current} من {last}',
  },
};

export default function AssessmentHistory() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [result, setResult] = useState('all');
  const [page, setPage] = useState(1);
  const loadHistory = useCallback(
    () => lmsApi.assessmentHistory({ page, ...(result === 'all' ? {} : { result }) }),
    [page, result],
  );
  const { status, data, error, reload } = useAsyncResource(loadHistory, null);

  const selectResult = (value) => {
    setResult(value);
    setPage(1);
  };

  if (status === 'loading' && !data) return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;

  const attempts = data?.data || [];
  const meta = data?.meta || {};
  const summary = meta.summary || {};
  const locale = localeForLanguage(language);
  const formatNumber = (value) => formatLocalizedNumber(value, language);
  const formatScore = (value) =>
    new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: 2,
    }).format(value / 100);
  const formatDate = (value) =>
    formatLocalizedDate(value, language, { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <main className="assessment-history-page container page" aria-labelledby="history-title">
      <header className="assessment-history-header">
        <span>{text.eyebrow}</span>
        <h1 id="history-title">{text.title}</h1>
        <p>{text.intro}</p>
      </header>

      <section className="assessment-history-summary" aria-label={text.title}>
        {[
          ['chart', text.attempts, formatNumber(summary.attempts || 0)],
          ['check', text.passed, formatNumber(summary.passed || 0)],
          ['refresh', text.average, formatScore(summary.averageScore || 0)],
          ['award', text.best, formatScore(summary.bestScore || 0)],
        ].map(([icon, label, value]) => (
          <article key={label}>
            <Icon name={icon} size={18} />
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <div className="assessment-history-toolbar">
        <div className="assessment-history-filters" role="group" aria-label={text.title}>
          {[
            ['all', text.all],
            ['passed', text.passedFilter],
            ['needs_review', text.reviewFilter],
          ].map(([value, label]) => (
            <button
              type="button"
              key={value}
              aria-pressed={result === value}
              onClick={() => selectResult(value)}
            >
              {label}
            </button>
          ))}
        </div>
        {status === 'loading' && <span className="assessment-history-refreshing">...</span>}
      </div>

      {attempts.length ? (
        <section className="assessment-history-list" aria-live="polite">
          {attempts.map((attempt) => (
            <article key={attempt.id} className={attempt.passed ? 'is-passed' : 'needs-review'}>
              <div className="assessment-history-score" aria-label={formatScore(attempt.score)}>
                <strong>
                  <bdi>{formatScore(attempt.score)}</bdi>
                </strong>
                <span>{attempt.passed ? text.pass : text.review}</span>
              </div>
              <div className="assessment-history-attempt-copy">
                <span className="assessment-history-state">
                  <Icon name={attempt.passed ? 'check' : 'refresh'} size={14} />
                  {attempt.passed ? text.pass : text.review}
                </span>
                <h2>
                  {(language === 'ar' ? attempt.course.titleAr : attempt.course.titleEn) ||
                    attempt.course.titleAr ||
                    attempt.course.titleEn}
                </h2>
                <dl>
                  <div>
                    <dt>{text.passingScore}</dt>
                    <dd>
                      <bdi>{formatScore(attempt.passingScore)}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt>{text.submitted}</dt>
                    <dd>
                      <time dateTime={attempt.submittedAt || undefined}>
                        {formatDate(attempt.submittedAt)}
                      </time>
                    </dd>
                  </div>
                </dl>
              </div>
              <Link
                to={`/student-progress/${attempt.course.id}`}
                className="button button-secondary"
              >
                {text.openCourse}
                <Icon name="arrow" size={15} className="directional-icon" />
              </Link>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState message={text.empty} />
      )}

      {meta.lastPage > 1 && (
        <nav className="assessment-history-pagination" aria-label={text.title}>
          <button
            type="button"
            className="button button-secondary"
            disabled={page <= 1 || status === 'loading'}
            onClick={() => setPage((current) => current - 1)}
          >
            {text.previous}
          </button>
          <span>
            {text.page
              .replace('{current}', formatNumber(meta.currentPage))
              .replace('{last}', formatNumber(meta.lastPage))}
          </span>
          <button
            type="button"
            className="button button-secondary"
            disabled={page >= meta.lastPage || status === 'loading'}
            onClick={() => setPage((current) => current + 1)}
          >
            {text.next}
          </button>
        </nav>
      )}
    </main>
  );
}
