import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { lmsApi } from '../../../shared/api/lmsApi';
import useAsyncResource from '../../../shared/hooks/useAsyncResource';
import { ErrorState } from '../../../shared/ui/StatusState';
import Icon from '../../../shared/ui/Icon';
import { localizeContent } from '../../../shared/lib/localizeContent';
import { formatLocalizedDate, formatLocalizedNumber } from '../../../shared/lib/formatLocale';
import useExamPolicy from '../model/useExamPolicy';

function AttemptHistory({ item, language, text, score }) {
  const [page, setPage] = useState(1);
  const loader = useCallback(
    () => lmsApi.studentAssessmentAttempts(item.type, item.id, { page }),
    [item.type, item.id, page],
  );
  const { status, data, error, reload } = useAsyncResource(loader);
  if (status === 'loading' && !data)
    return (
      <p className="student-assessment-history-loading" role="status">
        <Icon name="refresh" size={16} />
        {text.loadingHistory}
      </p>
    );
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="student-assessment-attempts">
      <table>
        <caption className="sr-only">
          {text.history}: {localizeContent(item, 'title', language)}
        </caption>
        <thead>
          <tr>
            <th scope="col">{text.submitted}</th>
            <th scope="col">{text.score}</th>
            <th scope="col">{text.status}</th>
          </tr>
        </thead>
        <tbody>
          {(data?.data || []).map((attempt) => (
            <tr key={attempt.id}>
              <td>
                <time dateTime={attempt.submittedAt}>
                  {formatLocalizedDate(attempt.submittedAt, language, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
              </td>
              <td>
                <bdi>{score(attempt.score)}</bdi>
              </td>
              <td>
                {attempt.passed ? text.passed : text.failed}
                {attempt.reviewUrl && (
                  <Link to={attempt.reviewUrl}>
                    {language === 'ar' ? ' مراجعة الإجابات' : ' Review answers'}
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data?.meta?.lastPage > 1 && (
        <nav className="student-assessment-pagination" aria-label={text.history}>
          <button
            className="button button-secondary"
            disabled={page === 1 || status === 'loading'}
            onClick={() => setPage((value) => value - 1)}
          >
            {text.previous}
          </button>
          <span>
            {formatLocalizedNumber(page, language)} /{' '}
            {formatLocalizedNumber(data.meta.lastPage, language)}
          </span>
          <button
            className="button button-secondary"
            disabled={page >= data.meta.lastPage || status === 'loading'}
            onClick={() => setPage((value) => value + 1)}
          >
            {text.next}
          </button>
        </nav>
      )}
    </div>
  );
}

export default function StudentAssessmentCard({ item, language, text, headingAs: Heading = 'h2' }) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const policy = useExamPolicy(item.policy);
  const reason =
    item.blockedReason === 'retry_delay' && policy?.canAttempt ? null : item.blockedReason;
  const canStart = item.canStart || (item.blockedReason === 'retry_delay' && policy?.canAttempt);
  const number = (value) => formatLocalizedNumber(value, language);
  const score = (value) =>
    value === null || value === undefined
      ? '—'
      : formatLocalizedNumber(value / 100, language, {
          style: 'percent',
          maximumFractionDigits: 1,
        });
  const date = (value) =>
    formatLocalizedDate(value, language, { dateStyle: 'medium', timeStyle: 'short' });
  const action = item.hasDraft ? text.resume : item.attemptsCount ? text.retry : text.start;
  const hasScore = item.bestScore !== null && item.bestScore !== undefined;
  const hasLatestScore =
    item.latestScore !== null &&
    item.latestScore !== undefined &&
    item.latestScore !== item.bestScore;
  const state =
    item.result === 'passed'
      ? 'passed'
      : reason === 'upcoming'
        ? 'upcoming'
        : reason === 'closed'
          ? 'closed'
          : item.result;
  const stateLabel = item.result === 'not_started' && canStart ? text.ready : text[state];
  const showOpening =
    item.availableFrom &&
    (reason === 'upcoming' || new Date(item.availableFrom).getTime() > Date.now());
  const showNote = reason || (canStart && item.hasDraft);
  return (
    <article className={`student-assessment-card is-${state}${canStart ? ' is-available' : ''}`}>
      <div className="student-assessment-card-main">
        <span className={`student-assessment-type-icon is-${item.type}`} aria-hidden="true">
          <Icon name={item.type === 'exam' ? 'award' : 'check'} size={24} />
        </span>
        <div className="student-assessment-copy">
          <div className="student-assessment-tags">
            <span className="student-assessment-kind">{text[item.type]}</span>
            <span
              className={`student-assessment-state is-${state}${canStart ? ' is-available' : ''}`}
            >
              {canStart && <span className="student-assessment-ready-dot" aria-hidden="true" />}
              {stateLabel}
            </span>
          </div>
          <Heading dir="auto">{localizeContent(item, 'title', language)}</Heading>
          <p dir="auto">
            {localizeContent(item.course, 'title', language)}
            {item.lesson && <> · {localizeContent(item.lesson, 'title', language)}</>}
          </p>
          <dl>
            <div>
              <dt>
                <Icon name="help" size={14} />
                {text.questions}
              </dt>
              <dd>{number(item.questionCount)}</dd>
            </div>
            {!!item.durationMinutes && (
              <div>
                <dt>
                  <Icon name="clock" size={14} />
                  <span className="sr-only">{text.duration}</span>
                </dt>
                <dd>
                  {number(item.durationMinutes)} {text.minutes}
                </dd>
              </div>
            )}
            <div>
              <dt>
                <Icon name="target" size={14} />
                {text.passing}
              </dt>
              <dd>
                <bdi>{score(item.passingScore)}</bdi>
              </dd>
            </div>
            {policy?.attemptsRemaining !== null && policy?.attemptsRemaining !== undefined ? (
              <div>
                <dt>
                  <Icon name="refresh" size={14} />
                  {text.remaining}
                </dt>
                <dd>{number(policy.attemptsRemaining)}</dd>
              </div>
            ) : (
              <div>
                <dt>
                  <Icon name="refresh" size={14} />
                  {text.unlimited}
                </dt>
              </div>
            )}
          </dl>
        </div>
        {hasScore && (
          <div className="student-assessment-grade">
            <span>{text.best}</span>
            <strong>
              <bdi>{score(item.bestScore)}</bdi>
            </strong>
            {hasLatestScore && (
              <small>
                {text.latest}: <bdi>{score(item.latestScore)}</bdi>
              </small>
            )}
          </div>
        )}
        <div className="student-assessment-action">
          {canStart && item.url ? (
            <Link className="button button-primary" to={item.url}>
              {action}
              <Icon name="arrow" size={16} className="directional-icon" />
            </Link>
          ) : (
            <button className="button button-secondary" disabled>
              {text.locked}
            </button>
          )}
        </div>
      </div>
      {(showOpening || item.dueAt || showNote) && (
        <div className="student-assessment-card-footer">
          {(showOpening || item.dueAt) && (
            <div className="student-assessment-dates">
              {showOpening && (
                <span>
                  <Icon name="calendar" size={14} />
                  {text.starts}:{' '}
                  <time dateTime={item.availableFrom}>{date(item.availableFrom)}</time>
                </span>
              )}
              {item.dueAt && (
                <span>
                  <Icon name="clock" size={14} />
                  {text.due}: <time dateTime={item.dueAt}>{date(item.dueAt)}</time>
                </span>
              )}
            </div>
          )}
          {showNote && (
            <p className={`student-assessment-availability${canStart ? ' is-resumable' : ''}`}>
              <Icon
                name={
                  canStart
                    ? 'bookmark'
                    : reason === 'upcoming' || reason === 'retry_delay'
                      ? 'clock'
                      : 'lock'
                }
                size={15}
              />
              <span>
                {reason ? text.reasons[reason] || text.locked : text.savedDraft}
                {reason === 'retry_delay' && policy?.retryAvailableAt && (
                  <>
                    {' '}
                    <time dateTime={policy.retryAvailableAt}>{date(policy.retryAvailableAt)}</time>
                  </>
                )}
              </span>
            </p>
          )}
        </div>
      )}
      {item.attemptsCount > 0 && (
        <details
          className="student-assessment-history"
          onToggle={(event) => setHistoryOpen(event.currentTarget.open)}
        >
          <summary>
            <Icon name="chart" size={15} />
            <span className="student-assessment-history-label">{text.history}</span>
            <span className="student-assessment-history-count">{number(item.attemptsCount)}</span>
            <Icon name="arrow" size={15} className="student-assessment-history-chevron" />
          </summary>
          {historyOpen && (
            <AttemptHistory
              key={item.attemptsCount}
              item={item}
              language={language}
              text={text}
              score={score}
            />
          )}
        </details>
      )}
    </article>
  );
}
