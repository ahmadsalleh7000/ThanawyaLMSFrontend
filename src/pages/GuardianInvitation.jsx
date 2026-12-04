import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import '../styles/pages-art.css';

export default function GuardianInvitation() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { activateGuardian } = useAuth();
  const [invitation, setInvitation] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [state, setState] = useState({ loading: true, busy: false, error: '' });

  useEffect(() => {
    let active = true;
    if (!/^[A-Za-z0-9]{64}$/.test(token)) {
      setState({ loading: false, busy: false, error: t('guardianInvitationUnavailable') });
      return undefined;
    }
    lmsApi
      .guardianInvitation(token)
      .then((data) => {
        if (active) setInvitation(data);
      })
      .catch((error) => {
        if (active) setState({ loading: false, busy: false, error: getApiError(error) });
      })
      .finally(() => {
        if (active) setState((current) => ({ ...current, loading: false }));
      });
    return () => {
      active = false;
    };
  }, [t, token]);

  const field = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2)
      return setState({ loading: false, busy: false, error: t('nameRequired') });
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return setState({ loading: false, busy: false, error: t('validEmailRequired') });
    if (form.password.length < 8)
      return setState({ loading: false, busy: false, error: t('passwordMin') });
    if (form.password !== form.password_confirmation)
      return setState({ loading: false, busy: false, error: t('passwordMismatch') });

    setState({ loading: false, busy: true, error: '' });
    try {
      await activateGuardian(token, form);
      navigate('/parent-dashboard', { replace: true });
    } catch (error) {
      setState({ loading: false, busy: false, error: error.message });
    }
    return undefined;
  };

  const unavailable = invitation && invitation.status !== 'pending';
  const existingParent = invitation?.activationMode === 'sign_in';

  return (
    <main className="container page auth-page">
      <div className="auth-card">
        <span className="eyebrow">{t('guardianAccount')}</span>
        <h1>{t('activateGuardianAccount')}</h1>
        <p className="form-hint">{t('guardianActivationHint')}</p>

        {state.loading && <p role="status">{t('loading')}</p>}
        {state.error && (
          <p className="field-error" role="alert">
            {state.error}
          </p>
        )}
        {unavailable && (
          <p className="profile-message is-error">{t('guardianInvitationUnavailable')}</p>
        )}
        {existingParent && (
          <div className="profile-message">
            <p>{t('guardianAccountAlreadyExists')}</p>
            <Link className="button button-primary" to="/login?redirect=/parent-dashboard">
              {t('login')}
            </Link>
          </div>
        )}
        {invitation?.status === 'pending' && !existingParent && (
          <form onSubmit={submit} noValidate>
            <label>
              {t('fullName')}
              <input value={form.name} onChange={field('name')} autoComplete="name" required />
            </label>
            <label>
              {t('email')}
              <input
                type="email"
                value={form.email}
                onChange={field('email')}
                autoComplete="email"
                required
              />
            </label>
            <label>
              {t('password')}
              <input
                type="password"
                value={form.password}
                onChange={field('password')}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              {t('confirmPassword')}
              <input
                type="password"
                value={form.password_confirmation}
                onChange={field('password_confirmation')}
                autoComplete="new-password"
                required
              />
            </label>
            <button className="button button-primary" disabled={state.busy}>
              {state.busy ? t('processing') : t('activateAndContinue')}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
