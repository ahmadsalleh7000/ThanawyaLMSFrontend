import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import { formatLocalizedNumber, intlLocale } from '../shared/lib/formatLocale';
import { localizeContent } from '../shared/lib/localizeContent';
import Icon from '../shared/ui/Icon';
import { assignmentHubCopy } from '../features/learning/i18n/assignmentHubCopy';
import '../styles/student-assessments.css';
import '../styles/student-assignments.css';

export default function StudentAssignments({ embedded = false }) {
  const Container = embedded ? 'section' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const { language } = useLanguage();
  const text = assignmentHubCopy[language] || assignmentHubCopy.en;
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const course = params.get('course_id') || '';
  const filter = params.get('status') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [query, setQuery] = useState(search);
  useEffect(() => setQuery(search), [search]);
  const loader = useCallback(
    () =>
      lmsApi.studentAssignments({
        page,
        ...(search ? { search } : {}),
        ...(course ? { course_id: course } : {}),
        ...(filter ? { status: filter } : {}),
      }),
    [page, search, course, filter],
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
  const percent = (value) =>
    value === null || value === undefined
      ? '—'
      : formatLocalizedNumber(value / 100, language, {
          style: 'percent',
          maximumFractionDigits: 1,
        });
  const date = (value) => {
    if (!value || !Number.isFinite(new Date(value).getTime())) return text.noDeadline;
    return new Intl.DateTimeFormat(intlLocale(language), {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  };
  const meta = data?.meta || {};
  const summary = meta.summary || {};

  return (
    <Container
      className={`student-assessments-page student-assignments-page${embedded ? '' : ' container page'}`}
      aria-labelledby="student-assignments-title"
    >
      <header className="student-assessments-header">
        <div>
          {!embedded && <span>{text.eyebrow}</span>}
          <Heading id="student-assignments-title">{text.title}</Heading>
          <p>{text.intro}</p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          disabled={status === 'loading'}
          onClick={reload}
        >
          <Icon name="refresh" size={16} />
          {text.refresh}
        </button>
      </header>
      {data && (
        <section className="student-assessment-summary" aria-label={text.title}>
          {[
            [text.toDo, number(summary.toDo || 0), 'check'],
            [text.awaitingReview, number(summary.awaitingReview || 0), 'clock'],
            [text.gradedCount, number(summary.graded || 0), 'award'],
            [text.averageScore, percent(summary.averageScore), 'chart'],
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
        className="student-assessment-filters student-assignment-filters"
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
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={150}
              placeholder={text.placeholder}
              aria-label={text.search}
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
          <span>{text.status}</span>
          <select
            aria-label={text.status}
            value={filter}
            onChange={(event) => update('status', event.target.value)}
          >
            <option value="">{text.all}</option>
            {['ready', 'overdue', 'returned', 'submitted', 'late', 'resubmitted', 'graded'].map(
              (key) => (
                <option key={key} value={key}>
                  {text[key]}
                </option>
              ),
            )}
          </select>
        </label>
      </form>
      {params.size > 0 && (
        <button type="button" className="student-assessment-clear" onClick={() => setParams({})}>
          {text.clear}
        </button>
      )}
      {status === 'loading' && !data ? (
        <LoadingState />
      ) : status === 'error' ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <p className="student-assessment-count" role="status">
            {text.results.replace('{count}', number(meta.total || 0))}
          </p>
          {data?.data?.length ? (
            <section
              className="student-assignment-list"
              aria-label={text.title}
              aria-busy={status === 'loading'}
            >
              {data.data.map((item) => (
                <article key={item.id} className="student-assignment-card">
                  <div className="student-assignment-card-heading">
                    <div>
                      <small>
                        {localizeContent(item.course, 'title', language)} ·{' '}
                        {localizeContent(item.lesson, 'title', language)}
                      </small>
                      <h2>{localizeContent(item, 'title', language)}</h2>
                    </div>
                    <span className={`student-assignment-status is-${item.status}`}>
                      {text[item.status] || item.status}
                    </span>
                  </div>
                  <dl className="student-assignment-meta">
                    <div>
                      <dt>{text.due}</dt>
                      <dd>{date(item.dueAt)}</dd>
                    </div>
                    {item.submittedAt && (
                      <div>
                        <dt>{text.submittedAt}</dt>
                        <dd>{date(item.submittedAt)}</dd>
                      </div>
                    )}
                    {item.score !== null && item.score !== undefined && (
                      <div>
                        <dt>{text.score}</dt>
                        <dd className="student-assignment-score">
                          <bdi>{percent(item.score)}</bdi>
                        </dd>
                      </div>
                    )}
                  </dl>
                  {item.feedback && (
                    <details className="student-assignment-feedback">
                      <summary>{text.feedback}</summary>
                      <p>{item.feedback}</p>
                    </details>
                  )}
                  {item.fileName && (
                    <p className="student-assignment-file">
                      {text.attachment}: <bdi>{item.fileName}</bdi>
                    </p>
                  )}
                  <div className="student-assignment-card-actions">
                    {item.canOpen ? (
                      <>
                        <Link className="button button-primary" to={item.url}>
                          {item.status === 'returned'
                            ? text.revise
                            : item.status === 'graded'
                              ? text.result
                              : item.submittedAt
                                ? text.view
                                : text.start}
                          <Icon name="arrow" size={16} />
                        </Link>
                        {item.status === 'overdue' && <small>{text.lateHelp}</small>}
                      </>
                    ) : (
                      <p>{text.unavailable}</p>
                    )}
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <>
              <EmptyState message={text.empty} />
              <p className="student-assessment-empty-hint">{text.emptyHint}</p>
            </>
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
