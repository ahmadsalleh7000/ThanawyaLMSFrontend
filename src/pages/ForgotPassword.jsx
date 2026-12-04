import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import AppAlert from '../shared/ui/AppAlert';
import Icon from '../shared/ui/Icon';
import GradeLottie from '../features/home/components/GradeLottie';
import '../styles/login.css';
import '../styles/credential-art.css';

const initialRequestState = { busy: false, error: '', sent: false };

function ForgotPageArt() {
  return (
    <div className="login-page-art" aria-hidden="true">
      <GradeLottie tone="section" className="is-login-code" />
      <GradeLottie tone="blue" className="is-login-book" />
      <GradeLottie tone="violet" className="is-login-tech" />
    </div>
  );
}

function ForgotBodyArt({ compact = false }) {
  return (
    <div className="login-form-art" aria-hidden="true">
      <GradeLottie tone="journey" className="login-zone-lottie login-body-lottie is-primary" />
      {!compact && (
        <GradeLottie tone="section" className="login-zone-lottie login-body-lottie is-secondary" />
      )}
    </div>
  );
}

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [request, setRequest] = useState(initialRequestState);

  const submit = async (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setRequest({ ...initialRequestState, error: t('validEmailRequired') });
      return;
    }

    setRequest({ ...initialRequestState, busy: true });
    try {
      await lmsApi.forgotPassword(normalizedEmail);
      setRequest({ ...initialRequestState, sent: true });
    } catch (error) {
      setRequest({ ...initialRequestState, error: getApiError(error) });
    }
  };

  return (
    <main className="container page auth-page login-page forgot-page">
      <ForgotPageArt />
      <section className="auth-card login-card forgot-card" aria-labelledby="forgot-title">
        <header>
          <GradeLottie tone="section" className="login-zone-lottie login-header-lottie" />
          <span className="login-header-label">{t('accountAccess')}</span>
          <div className="login-header-main">
            <span className="login-header-icon" aria-hidden="true">
              <Icon name="lock" size={20} />
            </span>
            <div>
              <h1 id="forgot-title">{t('forgotPassword')}</h1>
              <p className="form-hint">{t('forgotPasswordHint')}</p>
            </div>
          </div>
        </header>
        {request.sent ? (
          <div className="login-card-body forgot-success">
            <ForgotBodyArt compact />
            <p className="profile-message is-success" role="status">
              <Icon name="check" size={17} />
              <span>{t('resetLinkSent')}</span>
            </p>
            <Link className="button button-secondary" to="/login">
              <Icon name="arrow" size={17} className="forgot-direction-icon" />
              <span>{t('backToLogin')}</span>
            </Link>
          </div>
        ) : (
          <div className="login-card-body">
            <ForgotBodyArt />
            <form onSubmit={submit} noValidate>
              {request.error && (
                <AppAlert type="error" title={t('unableToLogin')}>
                  {request.error}
                </AppAlert>
              )}
              <label>
                {t('email')}
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  aria-invalid={!!request.error}
                />
              </label>
              <button
                className="button button-primary"
                disabled={request.busy}
              >
                {request.busy ? (
                  t('processing')
                ) : (
                  <>
                    <span>{t('sendResetLink')}</span>
                    <Icon name="arrow" size={17} className="forgot-direction-icon" />
                  </>
                )}
              </button>
              <Link className="auth-back-link" to="/login">
                {t('backToLogin')}
              </Link>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
