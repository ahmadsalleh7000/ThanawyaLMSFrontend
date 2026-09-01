import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';

export default function SubscriptionInstructionsSection() {
  const { language, t } = useLanguage();
  const [options, setOptions] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    lmsApi
      .registrationOptions()
      .then((data) => {
        setOptions(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  // Loading skeleton — prevents layout shift and shows progress instead of silent null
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

  // Graceful error fallback — instead of collapsing to nothing
  if (status === 'error' || !options?.plans?.length || !options?.paymentMethods?.length) {
    return null;
  }

  return (
    <section
      id="subscription"
      className="home-section subscription-instructions home-section-divider"
      aria-labelledby="subscription-title"
    >
      <div className="container">
        <header className="home-section-intro">
          <span className="eyebrow">{t('subscriptionEyebrow')}</span>
          <h2 id="subscription-title">{t('subscriptionHomeTitle')}</h2>
        </header>
        <div className="subscription-instructions-grid">
          <div className="subscription-plan-list">
            {options.plans.map((plan) => (
              <article key={plan.id}>
                <Icon name="book" size={19} />
                <div>
                  <strong>{language === 'ar' ? plan.nameAr : plan.nameEn}</strong>
                  <span>
                    {plan.price.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-EG')}{' '}
                    {language === 'ar' ? 'ج.م' : plan.currency}
                  </span>
                </div>
              </article>
            ))}
          </div>
          <ol className="subscription-steps">
            <li>
              <span>1</span>
              {t('subscriptionInstructionOne')}
            </li>
            <li>
              <span>2</span>
              {t('subscriptionInstructionTwo')}
            </li>
            <li>
              <span>3</span>
              {t('subscriptionInstructionThree').replace('{hours}', options.reviewEtaHours)}
            </li>
          </ol>
          <Link className="button button-primary" to="/register">
            {t('registerAndSubmitReceipt')}{' '}
            <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
