import { useState } from 'react';
import { useLocation, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import AppSelect from '../shared/ui/AppSelect';
import AppAlert from '../shared/ui/AppAlert';
import Icon from '../shared/ui/Icon';
import GradeLottie from '../features/home/components/GradeLottie';
import '../styles/login.css';
import '../styles/credential-art.css';
export default function Login() {
  const { t } = useLanguage(),
    { login, isDemoMode } = useAuth(),
    navigate = useNavigate(),
    location = useLocation(),
    [searchParams] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '', role: 'student' }),
    [errors, setErrors] = useState({}),
    [busy, setBusy] = useState(false),
    [showPassword, setShowPassword] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const isEmail = /^\S+@\S+\.\S+$/.test(form.email);
    const isEgyptianMobile = /^(?:\+?20|0)?1[0125]\d{8}$/.test(form.email.replace(/[\s()-]/g, ''));
    if (!isEmail && !isEgyptianMobile) next.email = t('validEmailOrMobileRequired');
    if (form.password.length < 8) next.password = t('passwordMin');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const user = await login({ ...form, identity: form.email });
      const defaultDestination = user.must_change_password
        ? '/create-password'
        : user.payment_only
          ? '/payment-history'
          : user.role === 'parent'
            ? '/parent-dashboard'
            : user.role === 'teacher'
              ? '/teacher-dashboard'
              : '/dashboard';
      const requestedDestination = searchParams.get('redirect');
      const from = location.state?.from;
      const returnTo =
        typeof from === 'string'
          ? from
          : from?.pathname
            ? `${from.pathname}${from.search || ''}${from.hash || ''}`
            : requestedDestination;
      const safeDestination =
        returnTo?.startsWith('/') && !returnTo.startsWith('//') && !returnTo.includes('\\')
          ? returnTo
          : null;
      navigate(user.payment_only ? '/payment-history' : safeDestination || defaultDestination, {
        replace: true,
      });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="container page auth-page login-page">
      <div className="login-page-art" aria-hidden="true">
        <GradeLottie tone="section" className="is-login-code" />
        <GradeLottie tone="blue" className="is-login-book" />
        <GradeLottie tone="violet" className="is-login-tech" />
      </div>
      <div className="login-shell">
        <aside className="login-intro">
          <div className="login-intro-art" aria-hidden="true">
            <GradeLottie tone="section" />
          </div>
          <header className="login-intro-header">
            <span className="eyebrow login-intro-badge">
              <span aria-hidden="true">
                <Icon name="login" size={15} />
              </span>
              {t('studentPortal')}
            </span>
            <h1>{t('loginWelcomeTitle')}</h1>
            <p>{t('loginWelcomeHint')}</p>
          </header>
          <div className="login-intro-body">
            <div className="login-benefits" aria-label={t('footerTrustSignals')}>
              <div>
                <Icon name="book" size={18} />
                <span>{t('structuredLessons')}</span>
              </div>
              <div>
                <Icon name="chart" size={18} />
                <span>{t('visibleProgress')}</span>
              </div>
              <div>
                <Icon name="users" size={18} />
                <span>{t('parentConnection')}</span>
              </div>
            </div>
          </div>
          <footer className="login-intro-footer">
            <div className="login-security-note">
              <Icon name="lock" size={17} />
              <span>{t('loginSecurityNote')}</span>
            </div>
          </footer>
        </aside>

        <section className="auth-card login-card" aria-labelledby="login-title">
          <header>
            <GradeLottie tone="section" className="login-zone-lottie login-header-lottie" />
            <span className="login-header-label">{t('welcomeBack')}</span>
            <div className="login-header-main">
              <span className="login-header-icon" aria-hidden="true">
                <Icon name="login" size={20} />
              </span>
              <div>
                <h2 id="login-title">{t('login')}</h2>
                <p className="form-hint">{t('loginHint')}</p>
              </div>
            </div>
          </header>
          <div className="login-card-body">
            <div className="login-form-art" aria-hidden="true">
              <GradeLottie
                tone="journey"
                className="login-zone-lottie login-body-lottie is-primary"
              />
              <GradeLottie
                tone="section"
                className="login-zone-lottie login-body-lottie is-secondary"
              />
              <GradeLottie
                tone="blue"
                className="login-zone-lottie login-body-lottie is-tertiary"
              />
            </div>
            {isDemoMode && <p className="demo-banner">{t('demoMode')}</p>}
            <form onSubmit={submit} noValidate>
              {errors.form && (
                <AppAlert type="error" title={t('unableToLogin')}>
                  {errors.form}
                </AppAlert>
              )}
              <label>
                {t('emailOrMobile')}
                <input
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  aria-invalid={!!errors.email}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </label>
              <div className="login-field">
                <label htmlFor="login-password">{t('password')}</label>
                <span className="login-password-field">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    aria-invalid={!!errors.password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={t(showPassword ? 'hidePassword' : 'showPassword')}
                    title={t(showPassword ? 'hidePassword' : 'showPassword')}
                  >
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                  </button>
                </span>
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>
              <div className="auth-form-meta">
                <Link className="auth-inline-link" to="/forgot-password">
                  {t('forgotPassword')}
                </Link>
              </div>
              {isDemoMode && (
                <label>
                  {t('role')}
                  <AppSelect
                    id="demo-role"
                    value={form.role}
                    onChange={(value) => setForm({ ...form, role: value })}
                    options={[
                      { value: 'student', label: t('student') },
                      { value: 'parent', label: t('parent') },
                    ]}
                  />
                </label>
              )}
              <button disabled={busy} className="button button-primary" type="submit">
                {busy ? (
                  t('processing')
                ) : (
                  <>
                    <span>{t('login')}</span>
                    <Icon name="arrow" size={17} className="forgot-direction-icon" />
                  </>
                )}
              </button>
            </form>
          </div>
          <footer className="login-card-footer">
            <div className="auth-secondary-action">
              <span>{t('newToAcademy')}</span> <Link to="/register">{t('signup')}</Link>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
