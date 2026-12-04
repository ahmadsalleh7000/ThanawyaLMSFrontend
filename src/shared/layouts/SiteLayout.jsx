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
  const isAuthPage =
    /^\/(login|register|forgot-password|reset-password|email-verification|guardian-invitation)(\/|$)/.test(
      location.pathname,
    );

  useEffect(() => {
    setTransitionKey((current) => current + 1);
    const pathChanged = previousPath.current !== location.pathname;
    previousPath.current = location.pathname;
    const frame = window.requestAnimationFrame(() => {
      if (pathChanged) {
        document.getElementById('main-content')?.focus({ preventScroll: true });
      }
      if (!location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!location.hash) return undefined;
    const scrollToTarget = () =>
      document
        .getElementById(decodeURIComponent(location.hash.slice(1)))
        ?.scrollIntoView({ behavior: 'instant', block: 'start' });
    const frame = window.requestAnimationFrame(scrollToTarget);
    const retries = [100, 300, 700].map((delay) => window.setTimeout(scrollToTarget, delay));
    return () => {
      window.cancelAnimationFrame(frame);
      retries.forEach((timer) => window.clearTimeout(timer));
    };
  }, [location.pathname, location.hash]);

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
        </div>
      </div>
      {isAuthPage && (
        <footer className="auth-legal" aria-label={t('footerTrust')}>
          <span>
            © {new Date().getFullYear()} {t('academyBrand')}. {t('allRightsReserved')}
          </span>
          <nav>
            <Link to="/privacy">{t('privacyPolicy')}</Link>
            <Link to="/terms">{t('termsOfService')}</Link>
          </nav>
        </footer>
      )}
      {!isAuthPage && (
        <SiteFooter
          variant={location.pathname.startsWith('/course-player/') ? 'compact' : footerVariant}
        />
      )}
    </div>
  );
}
