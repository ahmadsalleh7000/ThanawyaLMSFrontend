import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

export default function SubscriptionInstructionsSection() {
  const { language, t } = useLanguage();
  const [options, setOptions] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  const loadOptions = useCallback(() => {
    setStatus('loading');
    return lmsApi
      .registrationOptions()
      .then((data) => {
        setOptions(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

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

  const optionsUnavailable =
    status === 'error' || !options?.plans?.length || !options?.paymentMethods?.length;

  if (optionsUnavailable) {
    return (
      <section
        id="subscription"
        className="home-section subscription-instructions home-section-divider"
        aria-labelledby="subscription-title"
      >
        <div
          className="semantic-lottie-background subscription-lottie-background"
          aria-hidden="true"
        >
          <GradeLottie tone="trust" className="subscription-lottie subscription-lottie-start" />
          <GradeLottie tone="journey" className="subscription-lottie subscription-lottie-end" />
        </div>
        <div className="container">
          <header className="home-section-intro">
            <span className="eyebrow">{t('subscriptionEyebrow')}</span>
            <h2 id="subscription-title">{t('subscriptionHomeTitle')}</h2>
          </header>
          <div className="subscription-fallback" role="alert">
            <p>{t('homeLoadErrorDescription')}</p>
            <div className="subscription-fallback-actions">
              <button type="button" className="button button-primary" onClick={loadOptions}>
                {t('retry')}
              </button>
              <Link className="button button-secondary" to="/subscriptions">
                {t('subscriptions')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="subscription"
      className="home-section subscription-instructions home-section-divider"
      aria-labelledby="subscription-title"
    >
      <div className="semantic-lottie-background subscription-lottie-background" aria-hidden="true">
        <GradeLottie tone="trust" className="subscription-lottie subscription-lottie-start" />
        <GradeLottie tone="journey" className="subscription-lottie subscription-lottie-end" />
      </div>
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
          <Link className="button button-primary" to="/register">
            {t('registerAndSubmitReceipt')}{' '}
            <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
