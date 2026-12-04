import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import '../styles/pages-art.css';

export default function ResetPassword() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    email: params.get('email') || '',
    password: '',
    password_confirmation: '',
  });
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const submit = async (event) => {
    event.preventDefault();
    if (!params.get('token'))
      return setState({ busy: false, error: t('invalidResetLink'), done: false });
    if (form.password.length < 8)
      return setState({ busy: false, error: t('passwordMin'), done: false });
    if (form.password !== form.password_confirmation)
      return setState({ busy: false, error: t('passwordMismatch'), done: false });
    setState({ busy: true, error: '', done: false });
    try {
      await lmsApi.resetPassword({ ...form, token: params.get('token') });
      setState({ busy: false, error: '', done: true });
    } catch (error) {
      setState({ busy: false, error: getApiError(error), done: false });
    }
  };
  return (
    <main className="container page auth-page">
      <div className="auth-card">
        <span className="eyebrow">{t('accountSecurity')}</span>
        <h1>{t('resetPassword')}</h1>
        <p className="form-hint">{t('resetPasswordHint')}</p>
        {state.done ? (
          <div>
            <p className="profile-message is-success" role="status">
              {t('passwordResetDone')}
            </p>
            <Link to="/login">{t('login')}</Link>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            {state.error && (
              <p className="field-error" role="alert">
                {state.error}
              </p>
            )}
            <label>
              {t('email')}
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </label>
            <label>
              {t('newPassword')}
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="new-password"
              />
            </label>
            <label>
              {t('confirmPassword')}
              <input
                type="password"
                value={form.password_confirmation}
                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                autoComplete="new-password"
              />
            </label>
            <button className="button button-primary" disabled={state.busy}>
              {state.busy ? t('processing') : t('resetPassword')}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
