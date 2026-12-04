import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { formatLocalizedDate, formatLocalizedNumber } from '../shared/lib/formatLocale';
import { localizeContent } from '../shared/lib/localizeContent';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import { resultsCopy } from '../features/assessment/i18n/resultsCopy';
import '../styles/student-assessments.css';
import '../styles/student-assignments.css';

export default function AssessmentHistory({ embedded = false }) {
  const Container = embedded ? 'section' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const { language } = useLanguage();
  const text = resultsCopy[language] || resultsCopy.en;
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const type = params.get('type') || '';
  const course = params.get('course_id') || '';
  const result = params.get('result') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [query, setQuery] = useState(search);
  useEffect(() => setQuery(search), [search]);
  const loader = useCallback(
    () =>
      lmsApi.learningResults({
        page,
        ...(search ? { search } : {}),
        ...(type ? { type } : {}),
        ...(course ? { course_id: course } : {}),
        ...(result ? { result } : {}),
      }),
    [page, search, type, course, result],
  );
  const { status, data, error, reload } = useAsyncResource(loader);
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') reload();
    };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [reload]);
  const update = (field, value) =>
    setParams((current) => {
      const next = new globalThis.URLSearchParams(current);
      value ? next.set(field, value) : next.delete(field);
      if (field !== 'page') next.delete('page');
      return next;
    });
  const number = (value) => formatLocalizedNumber(value, language);
  const score = (value) =>
    value === null || value === undefined
      ? '—'
      : formatLocalizedNumber(value / 100, language, {
          style: 'percent',
          maximumFractionDigits: 1,
        });
  const meta = data?.meta || {};
  const summary = meta.summary || {};

  return (
    <Container
      className={`student-assessments-page${embedded ? '' : ' container page'}`}
      aria-labelledby="history-title"
    >
      <header className="student-assessments-header">
        <div>
          <Heading id="history-title">{text.title}</Heading>
          <p>{text.intro}</p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          onClick={reload}
          disabled={status === 'loading'}
        >
          <Icon name="refresh" size={16} />
          {text.refresh}
        </button>
      </header>
      {data && (
        <section className="student-assessment-summary" aria-label={text.title}>
          {[
            [text.total, number(summary.total || 0), 'chart'],
            [text.passed, number(summary.passed || 0), 'check'],
            [text.awaitingReview, number(summary.awaitingReview || 0), 'clock'],
            [text.average, score(summary.averageScore), 'award'],
          ].map(([label, value, icon]) => (
            <article key={label}>
              <Icon name={icon} size={20} />
              <span>{label}</span>
              <strong>
                <bdi>{value}</bdi>
              </strong>
            </article>
          ))}
        </section>
      )}
      <form
        className="student-assessment-filters"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          update('search', query.trim());
        }}
      >
        <label className="student-assessment-search">
          <span>{text.search}</span>
          <div>
            <Icon name="search" size={17} />
            <input
              type="search"
              aria-label={text.search}
              maxLength={150}
              placeholder={text.placeholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button className="button button-secondary">{text.search}</button>
          </div>
        </label>
        <label>
          <span>{text.course}</span>
          <select
            aria-label={text.course}
            value={course}
            onChange={(event) => update('course_id', event.target.value)}
          >
            <option value="">{text.allCourses}</option>
            {(meta.courses || []).map((item) => (
              <option key={item.id} value={item.id}>
                {localizeContent(item, 'title', language)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{text.type}</span>
          <select
            aria-label={text.type}
            value={type}
            onChange={(event) => update('type', event.target.value)}
          >
            <option value="">{text.allTypes}</option>
            {['exam', 'quiz', 'assignment'].map((key) => (
              <option key={key} value={key}>
                {text[key]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{text.result}</span>
          <select
            aria-label={text.result}
            value={result}
            onChange={(event) => update('result', event.target.value)}
          >
            <option value="">{text.allResults}</option>
            {['passed', 'needs_review', 'awaiting_review', 'returned', 'graded'].map((key) => (
              <option key={key} value={key}>
                {key === 'passed' ? text.passedResult : text[key]}
              </option>
            ))}
          </select>
        </label>
      </form>
      {params.size > 0 && (
        <button type="button" className="student-assessment-clear" onClick={() => setParams({})}>
          {text.clear}
        </button>
      )}
      <p className="student-result-note">{text.note}</p>
      {status === 'loading' && !data ? (
        <LoadingState />
      ) : status === 'error' ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <p className="student-assessment-count" role="status">
            {text.count.replace('{count}', number(meta.total || 0))}
          </p>
          {data?.data?.length ? (
            <section
              className="student-assignment-list student-result-list assessment-history-list"
              aria-label={text.title}
              aria-busy={status === 'loading'}
            >
              {data.data.map((item) => (
                <article key={item.id} className="student-assignment-card">
                  <div className="student-assignment-card-heading">
                    <div>
                      <span className="student-result-kind">{text[item.type]}</span>
                      <h2>{localizeContent(item, 'title', language)}</h2>
                      <small>
                        {localizeContent(item.course, 'title', language)}
                        {item.lesson && ` · ${localizeContent(item.lesson, 'title', language)}`}
                      </small>
                    </div>
                    <span className={`student-assignment-status is-${item.result}`}>
                      {item.result === 'passed' ? text.passedResult : text[item.result]}
                    </span>
                  </div>
                  <dl className="student-assignment-meta">
                    <div>
                      <dt>{text.score}</dt>
                      <dd className="student-assignment-score">
                        <bdi>{score(item.score)}</bdi>
                      </dd>
                    </div>
                    <div>
                      <dt>{text.submitted}</dt>
                      <dd>
                        <time dateTime={item.submittedAt}>
                          {formatLocalizedDate(item.submittedAt, language, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </time>
                      </dd>
                    </div>
                  </dl>
                  {item.feedback && (
                    <details className="student-assignment-feedback">
                      <summary>{text.feedback}</summary>
                      <p>{item.feedback}</p>
                    </details>
                  )}
                  <div className="student-assignment-card-actions">
                    <Link className="button button-secondary" to={item.url}>
                      {item.type === 'assignment' ? text.openAssignment : text.open}
                      <Icon name="arrow" size={15} />
                    </Link>
                    {item.type === 'assignment' && <small>{text.latest}</small>}
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <EmptyState message={text.empty} />
          )}
          {meta.lastPage > 1 && (
            <nav className="student-assessment-pagination" aria-label={text.title}>
              <button
                type="button"
                className="button button-secondary"
                disabled={page <= 1 || status === 'loading'}
                onClick={() => update('page', String(page - 1))}
              >
                {text.previous}
              </button>
              <span>
                {text.page
                  .replace('{current}', number(page))
                  .replace('{last}', number(meta.lastPage))}
              </span>
              <button
                type="button"
                className="button button-secondary"
                disabled={page >= meta.lastPage || status === 'loading'}
                onClick={() => update('page', String(page + 1))}
              >
                {text.next}
              </button>
            </nav>
          )}
        </>
      )}
    </Container>
  );
}
