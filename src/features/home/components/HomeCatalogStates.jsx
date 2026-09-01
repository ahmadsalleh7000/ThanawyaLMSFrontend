import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';

function SkeletonBlock({ className = '' }) {
  return <span className={`home-skeleton-block ${className}`} aria-hidden="true" />;
}

export function HomeSkeleton() {
  const { t } = useLanguage();

  return (
    <main className="home-page home-loading" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{t('loadingHome')}</span>
      <section className="container page home-skeleton-hero">
        <div className="home-skeleton-copy">
          <SkeletonBlock className="skeleton-kicker" />
          <SkeletonBlock className="skeleton-title" />
          <SkeletonBlock className="skeleton-title skeleton-title-short" />
          <SkeletonBlock className="skeleton-line" />
          <SkeletonBlock className="skeleton-line skeleton-line-short" />
          <div className="home-skeleton-actions">
            <SkeletonBlock className="skeleton-button" />
            <SkeletonBlock className="skeleton-button" />
          </div>
        </div>
        <SkeletonBlock className="home-skeleton-visual" />
      </section>
      {[2, 3, 4].map((count) => (
        <section className="container home-skeleton-section" key={count} aria-hidden="true">
          <SkeletonBlock className="skeleton-kicker" />
          <SkeletonBlock className="skeleton-heading" />
          <div className={`home-skeleton-grid home-skeleton-grid-${count}`}>
            {Array.from({ length: count }, (_, index) => (
              <SkeletonBlock className="home-skeleton-card" key={index} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

export function HomeCatalogState({ type, message, onRetry }) {
  const { t } = useLanguage();
  const isError = type === 'error';

  return (
    <main className="container page home-data-state">
      <div
        className={`home-data-state-card${isError ? ' is-error' : ''}`}
        role={isError ? 'alert' : 'status'}
      >
        <span className="home-data-state-icon" aria-hidden="true">
          <Icon name={isError ? 'chart' : 'book'} size={26} />
        </span>
        <span className="section-kicker">{t(isError ? 'catalogUnavailable' : 'catalogEmpty')}</span>
        <h1>{t(isError ? 'homeLoadErrorTitle' : 'homeEmptyTitle')}</h1>
        <p>{message || t(isError ? 'homeLoadErrorDescription' : 'homeEmptyDescription')}</p>
        <div className="home-data-state-actions">
          {onRetry && (
            <button type="button" className="button button-primary" onClick={onRetry}>
              {t('retry')} <Icon name="arrow" size={17} />
            </button>
          )}
          <Link to="/contact" className="button button-secondary">
            {t('contactSupport')}
          </Link>
        </div>
      </div>
    </main>
  );
}
