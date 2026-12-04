import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { formatCoursePrice } from '../../../shared/lib/formatCurrency';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

/** The year plan's saving against two semester plans, when both exist and it is cheaper. */
export function yearPlanSaving(plans) {
  const semester = plans.find((plan) => plan.period === 'semester');
  const year = plans.find((plan) => plan.period === 'year');
  const saving = semester && year ? semester.price * 2 - year.price : 0;
  return saving > 0 ? { planId: year.id, amount: saving } : null;
}

function PlanCard({ plan, saving }) {
  const { language, t } = useLanguage();
  const isYear = plan.period === 'year';
  return (
    <article className={`home-plan-card${saving ? ' is-recommended' : ''}`}>
      {saving && <span className="home-plan-badge">{t('planBestValue')}</span>}
      <h3>{language === 'ar' ? plan.nameAr : plan.nameEn}</h3>
      <p className="home-plan-price">
        <strong>{formatCoursePrice(plan.price, language)}</strong>
        <span>{t(isYear ? 'planPerYear' : 'planPerSemester')}</span>
      </p>
      {saving && (
        <p className="home-plan-saving">
          {t('planSaving').replace('{amount}', formatCoursePrice(saving.amount, language))}
        </p>
      )}
      <ul className="home-plan-features">
        {[isYear ? 'planFeatureYearLessons' : 'planFeatureSemesterLessons', 'planFeatureProgress'].map(
          (feature) => (
            <li key={feature}>
              <Icon name="check" size={16} />
              {t(feature)}
            </li>
          ),
        )}
      </ul>
      <Link
        className={`button ${saving ? 'button-primary' : 'button-secondary'} home-plan-action`}
        to={`/register?plan=${plan.id}`}
      >
        {t('planSubscribe')} <Icon name="arrow" size={17} className="directional-icon" />
      </Link>
    </article>
  );
}

/** Plans with prices, each one a direct way into sign-up, plus the three payment steps. */
export default function SubscriptionInstructionsSection({ status, options, onRetry }) {
  const { language, t } = useLanguage();

  if (status === 'loading') {
    return (
      <section
        id="subscription"
        className="home-section subscription-instructions home-section-divider"
        aria-busy="true"
        aria-label={t('loadingSubscriptionOptions')}
      >
        <div className="subscription-skeleton">
          <span className="subscription-skeleton-bar" />
          <span className="subscription-skeleton-bar subscription-skeleton-bar-short" />
          <span className="subscription-skeleton-bar" />
        </div>
      </section>
    );
  }

  const plans = options?.plans || [];
  const saving = yearPlanSaving(plans);

  return (
    <section
      id="subscription"
      className="home-section subscription-instructions home-section-divider"
      aria-labelledby="subscription-title"
    >
      <div className="container">
        <header className="home-section-intro">
          <span className="eyebrow">{t('pricingEyebrow')}</span>
          <h2 id="subscription-title">{t('pricingTitle')}</h2>
          <p>{t('pricingSubtitle')}</p>
        </header>
        {status === 'error' || !plans.length ? (
          <div className="subscription-fallback" role="alert">
            <p>{t('homeLoadErrorDescription')}</p>
            <div className="subscription-fallback-actions">
              <button type="button" className="button button-primary" onClick={onRetry}>
                {t('retry')}
              </button>
              <Link className="button button-secondary" to="/subscriptions">
                {t('subscriptions')}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="home-plan-grid">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  saving={saving?.planId === plan.id ? saving : null}
                />
              ))}
            </div>
            <ol className="subscription-steps">
              <li>
                <span>{formatLocalizedNumber(1, language)}</span>
                {t('subscriptionInstructionOne')}
              </li>
              <li>
                <span>{formatLocalizedNumber(2, language)}</span>
                {t('subscriptionInstructionTwo')}
              </li>
              <li>
                <span>{formatLocalizedNumber(3, language)}</span>
                {t('subscriptionInstructionThree').replace(
                  '{hours}',
                  formatLocalizedNumber(options.reviewEtaHours, language),
                )}
              </li>
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
