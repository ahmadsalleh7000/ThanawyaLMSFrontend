import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import { formatLocalizedNumber } from '../shared/lib/formatLocale';
import { localizeContent } from '../shared/lib/localizeContent';
import Icon from '../shared/ui/Icon';
import StudentAssessmentCard from '../features/assessment/components/StudentAssessmentCard';
import { studentHubCopy } from '../features/assessment/i18n/studentHubCopy';
import '../styles/student-assessments.css';

export default function StudentAssessments({ embedded = false }) {
  const Container = embedded ? 'section' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const { language } = useLanguage();
  const text = studentHubCopy[language] || studentHubCopy.en;
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const type = params.get('type') || '';
  const course = params.get('course_id') || '';
  const filter = params.get('status') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [query, setQuery] = useState(search);
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(
      course ||
      type ||
      (filter && !['available', 'in_progress', 'needs_review', 'passed'].includes(filter)),
    ),
  );
  useEffect(() => setQuery(search), [search]);
  const loader = useCallback(
    () =>
      lmsApi.studentAssessments({
        page,
        ...(search ? { search } : {}),
        ...(type ? { type } : {}),
        ...(course ? { course_id: course } : {}),
        ...(['available', 'upcoming', 'closed'].includes(filter)
          ? { availability: filter }
          : filter
            ? { result: filter }
            : {}),
      }),
    [page, search, type, course, filter],
  );
  const { status, data, error, reload } = useAsyncResource(loader);
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') reload();
    };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [reload]);
  const update = (field, value) => {
    setParams((current) => {
      const next = new globalThis.URLSearchParams(current);
      value ? next.set(field, value) : next.delete(field);
      if (field !== 'page') next.delete('page');
      return next;
    });
  };
  const number = (value) => formatLocalizedNumber(value, language);
  const summary = data?.meta?.summary || {};
  const score =
    summary.averageBestScore === null || summary.averageBestScore === undefined
      ? '—'
      : formatLocalizedNumber(summary.averageBestScore / 100, language, {
          style: 'percent',
          maximumFractionDigits: 1,
        });
  const meta = data?.meta || {};
  const activeFilters = [
    search && ['search', search],
    course && [
      'course_id',
      localizeContent(
        (meta.courses || []).find((item) => item.id === course) || { title: course },
        'title',
        language,
      ),
    ],
    type && ['type', text[type] || type],
    filter && ['status', text[filter] || filter],
  ].filter(Boolean);
  const clearFilters = () => {
    setQuery('');
    setParams({});
  };
  const summaryItems = [
    ['check', text.available, number(summary.available || 0), text.availableHint, 'available'],
    ['award', text.passed, number(summary.passed || 0), text.passedHint, 'passed'],
    ['refresh', text.attempts, number(summary.attempts || 0), text.attemptsHint],
    ['chart', text.average, score, text.averageHint],
  ];

  return (
    <Container
      className={`student-assessments-page student-exams-panel${embedded ? '' : ' container page'}`}
      aria-labelledby="student-assessments-title"
    >
      <header className="student-assessments-header">
        <div>
          {!embedded && <span>{text.eyebrow}</span>}
          <Heading id="student-assessments-title">{text.title}</Heading>
          {!embedded && <p>{text.intro}</p>}
        </div>
        <button
          type="button"
          className="button button-secondary student-assessment-refresh"
          disabled={status === 'loading'}
          onClick={reload}
        >
          <Icon name="refresh" size={16} />
          {text.refresh}
        </button>
      </header>
      {data && (
        <section className="student-assessment-summary" aria-label={text.title}>
          {summaryItems.map(([icon, label, value, hint, target]) => {
            const content = (
              <>
                <span className="student-assessment-stat-icon">
                  <Icon name={icon} size={19} />
                </span>
                <span className="student-assessment-stat-copy">
                  <span>{label}</span>
                  <strong>
                    <bdi>{value}</bdi>
                  </strong>
                  <small>{hint}</small>
                </span>
                {target && (
                  <Icon
                    name="arrow"
                    size={15}
                    className="student-assessment-stat-arrow directional-icon"
                  />
                )}
              </>
            );
            return (
              <article
                key={label}
                className={
                  target ? `student-assessment-stat is-${target}` : 'student-assessment-stat'
                }
              >
                {target ? (
                  <button
                    type="button"
                    aria-label={`${label}: ${value}`}
                    aria-pressed={filter === target}
                    onClick={() => update('status', filter === target ? '' : target)}
                  >
                    {content}
                  </button>
                ) : (
                  <div>{content}</div>
                )}
              </article>
            );
          })}
        </section>
      )}
      <div className="student-exam-discovery">
        <div
          className="student-assessment-quick-filters"
          role="group"
          aria-label={text.quickFilters}
        >
          {['', 'available', 'in_progress', 'needs_review', 'passed'].map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => update('status', key)}
            >
              {key === 'available' && (
                <span className="student-assessment-ready-dot" aria-hidden="true" />
              )}
              {key ? text[key] : text.allFilter}
              {data && (key === '' || key === 'available' || key === 'passed') && (
                <span className="student-assessment-filter-count">
                  {number(key === '' ? (summary.total ?? meta.total ?? 0) : summary[key] || 0)}
                </span>
              )}
            </button>
          ))}
        </div>
        <form
          className="student-exam-controls"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            update('search', query.trim());
          }}
        >
          <div className="student-exam-search-row">
            <label className="student-assessment-search">
              <span className="sr-only">{text.search}</span>
              <div>
                <Icon name="search" size={18} />
                <input
                  type="search"
                  aria-label={text.search}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  maxLength={150}
                  placeholder={text.searchPlaceholder}
                />
                <button type="submit" className="button button-secondary">
                  {text.search}
                </button>
              </div>
            </label>
            <button
              type="button"
              className="button button-secondary student-assessment-filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="assessment-advanced-filters"
              onClick={() => setFiltersOpen((current) => !current)}
            >
              <Icon name="filter" size={17} />
              {text.filters}
              {activeFilters.length > 0 && <span>{number(activeFilters.length)}</span>}
            </button>
          </div>
          {filtersOpen && (
            <div id="assessment-advanced-filters" className="student-assessment-filters">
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
                  <option value="exam">{text.exam}</option>
                  <option value="quiz">{text.quiz}</option>
                </select>
              </label>
              <label>
                <span>{text.status}</span>
                <select
                  aria-label={text.status}
                  value={filter}
                  onChange={(event) => update('status', event.target.value)}
                >
                  {[
                    '',
                    'available',
                    'not_started',
                    'in_progress',
                    'upcoming',
                    'passed',
                    'needs_review',
                    'closed',
                  ].map((key) => (
                    <option key={key} value={key}>
                      {key ? text[key] : text.all}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </form>
        {activeFilters.length > 0 && (
          <div
            className="student-assessment-active-filters"
            role="group"
            aria-label={text.activeFilters}
          >
            {activeFilters.map(([field, label]) => (
              <button
                key={field}
                type="button"
                aria-label={text.removeFilter.replace('{label}', label)}
                onClick={() => {
                  if (field === 'search') setQuery('');
                  update(field, '');
                }}
              >
                <span>{label}</span>
                <Icon name="x" size={13} />
              </button>
            ))}
            <button type="button" className="student-assessment-clear" onClick={clearFilters}>
              {text.clear}
            </button>
          </div>
        )}
      </div>
      {status === 'loading' && !data ? (
        <LoadingState />
      ) : status === 'error' ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <div className="student-assessment-list-heading">
            <p className="student-assessment-count" role="status">
              {text.results.replace('{count}', number(meta.total || 0))}
            </p>
            {status === 'loading' && (
              <span className="student-assessment-updating">
                <Icon name="refresh" size={14} />
                {text.updating}
              </span>
            )}
          </div>
          {data?.data?.length ? (
            <section
              className="student-assessment-list"
              aria-label={text.title}
              aria-busy={status === 'loading'}
            >
              {data.data.map((item) => (
                <StudentAssessmentCard
                  key={item.key}
                  item={item}
                  language={language}
                  text={text}
                  headingAs={embedded ? 'h3' : 'h2'}
                />
              ))}
            </section>
          ) : (
            <div className="student-assessment-empty">
              <span className="student-assessment-empty-icon">
                <Icon name="search" size={26} />
              </span>
              <h3>{text.noResultsTitle}</h3>
              <p>{text.noResults}</p>
              <small>{text.noResultsHint}</small>
              {activeFilters.length > 0 && (
                <button type="button" className="button button-secondary" onClick={clearFilters}>
                  {text.clear}
                </button>
              )}
            </div>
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
