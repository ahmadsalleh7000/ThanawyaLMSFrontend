import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import '../styles/pages-art.css';

export default function EmailVerification() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const verified = params.get('status') === 'verified';
  return (
    <main className="container page auth-page">
      <div className="auth-card">
        <span className="eyebrow">{t('accountSecurity')}</span>
        <h1>{t('emailVerification')}</h1>
        <p
          className={verified ? 'profile-message is-success' : 'profile-message is-error'}
          role="status"
        >
          {verified ? t('emailVerified') : t('verificationFailed')}
        </p>
        <Link to="/login">{t('backToLogin')}</Link>
      </div>
    </main>
  );
}
