import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import ConnectionStatus from '../ui/ConnectionStatus';

export default function SiteLayout({ children, footerVariant = 'full' }) {
  const { t } = useLanguage();
  const location = useLocation();
  const [transitionKey, setTransitionKey] = useState(0);
  const previousPath = useRef(location.pathname);
  const isAuthPage = /^\/(login|register|forgot-password|reset-password|email-verification|guardian-invitation)(\/|$)/.test(
    location.pathname,
  );

  useEffect(() => {
    setTransitionKey((current) => current + 1);
    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname;
      window.requestAnimationFrame(() => document.getElementById('main-content')?.focus());
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) return undefined;
    const scrollToTarget = () =>
      document.querySelector(location.hash)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    window.requestAnimationFrame(scrollToTarget);
    const retries = [100, 300, 700].map((delay) => window.setTimeout(scrollToTarget, delay));
    return () => retries.forEach((timer) => window.clearTimeout(timer));
  }, [location.hash]);

  return (
    <div className={isAuthPage ? 'app-shell is-auth-layout' : 'app-shell'}>
      <a className="skip-link" href="#main-content">
        {t('skipToContent')}
      </a>
      <SiteHeader />
      <ConnectionStatus />
      <div id="main-content" tabIndex="-1">
        <div key={transitionKey} className="page-wrapper">
          {children}
          {isAuthPage && (
            <div className="auth-legal" aria-label={t('footerTrust')}>
              <span>© {new Date().getFullYear()} {t('academyBrand')}. {t('allRightsReserved')}</span>
              <nav>
                <Link to="/privacy">{t('privacyPolicy')}</Link>
                <Link to="/terms">{t('termsOfService')}</Link>
              </nav>
            </div>
          )}
        </div>
      </div>
      {!isAuthPage && <SiteFooter variant={footerVariant} />}
    </div>
  );
}
