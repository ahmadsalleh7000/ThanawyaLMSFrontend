import { useLanguage } from '../../../i18n/LanguageContext';

export default function CatalogSkeleton() {
  const { t } = useLanguage();
  return (
    <section className="catalog-page catalog-loading" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t('loadingCourses')}</span>
      <div className="catalog-skeleton-hero" aria-hidden="true">
        <div className="container">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="container catalog-skeleton-layout" aria-hidden="true">
        <aside />
        <div>
          {Array.from({ length: 4 }, (_, index) => (
            <article key={index}>
              <span />
              <i />
              <i />
              <i />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
