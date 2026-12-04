import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';

const SkeletonLine = ({ className = '' }) => (
  <span className={`page-skeleton-block ${className}`.trim()} aria-hidden="true" />
);

export function LoadingState({ message }) {
  const { t } = useLanguage();
  return (
    <section
      className="page-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={message || t('loading')}
    >
      <span className="sr-only">{message || t('loading')}</span>
      <div className="page-skeleton-heading" aria-hidden="true">
        <SkeletonLine className="page-skeleton-kicker" />
        <SkeletonLine className="page-skeleton-title" />
        <SkeletonLine className="page-skeleton-copy" />
      </div>
      <div className="page-skeleton-toolbar" aria-hidden="true">
        <SkeletonLine className="page-skeleton-search" />
        <SkeletonLine className="page-skeleton-action" />
      </div>
      <div className="page-skeleton-content" aria-hidden="true">
        <div className="page-skeleton-panel">
          <SkeletonLine className="page-skeleton-panel-title" />
          <SkeletonLine className="page-skeleton-row" />
          <SkeletonLine className="page-skeleton-row is-short" />
          <SkeletonLine className="page-skeleton-row" />
        </div>
        <div className="page-skeleton-grid">
          {[0, 1, 2, 3].map((item) => (
            <article className="page-skeleton-card" key={item}>
              <SkeletonLine className="page-skeleton-card-visual" />
              <SkeletonLine className="page-skeleton-card-title" />
              <SkeletonLine className="page-skeleton-card-line" />
              <SkeletonLine className="page-skeleton-card-line is-short" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// `title` makes this the page heading (use it when the error replaces a whole route);
// `action` ({ to, label }) gives the learner somewhere to go instead of a dead end.
export function ErrorState({ message, onRetry, title, action }) {
  const { t } = useLanguage();
  return (
    <div className="status-state status-error" role="alert">
      {title && <h1>{title}</h1>}
      <p>{message || t('requestFailed')}</p>
      {onRetry && (
        <button type="button" className="button button-primary" onClick={onRetry}>
          {t('retry')}
        </button>
      )}
      {action && (
        <Link
          to={action.to}
          className={`button ${onRetry ? 'button-secondary' : 'button-primary'}`}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="status-state" role="status">
      <p>{message}</p>
    </div>
  );
}
