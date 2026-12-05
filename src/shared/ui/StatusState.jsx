import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import PageSkeleton from './PageSkeleton';

// `layout` picks the skeleton's shape (see PageSkeleton); by default the URL decides.
// `withHeader` also draws the site header, for loading states shown outside the site layout.
export function LoadingState({ message, layout, withHeader = false }) {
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
      <PageSkeleton layout={layout} withHeader={withHeader} />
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
