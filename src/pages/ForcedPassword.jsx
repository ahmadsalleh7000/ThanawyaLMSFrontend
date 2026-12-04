import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import AppAlert from '../shared/ui/AppAlert';
import Icon from '../shared/ui/Icon';
import '../styles/login.css';
import '../styles/credential-art.css';

export default function ForcedPassword() {
  const { user, setForcedPassword } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', password_confirmation: '' });
  const [state, setState] = useState({ busy: false, error: '' });
  const [visible, setVisible] = useState(false);

  if (!user?.must_change_password) return <Navigate to={user?.role === 'parent' ? '/parent-dashboard' : '/dashboard'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    if (form.password.length < 8) return setState({ busy: false, error: t('passwordMin') });
    if (form.password !== form.password_confirmation) return setState({ busy: false, error: t('passwordMismatch') });
    setState({ busy: true, error: '' });
    try {
      await setForcedPassword(form);
      navigate('/parent-dashboard', { replace: true });
    } catch (error) {
      setState({ busy: false, error: error.message });
    }
  };

  return (
    <main className="container page auth-page login-page">
      <section className="auth-card login-card" aria-labelledby="forced-password-title">
        <header><span className="eyebrow">{t('secureGuardianAccount')}</span><h1 id="forced-password-title">{t('createNewPassword')}</h1><p className="form-hint">{t('forcedPasswordHint')}</p></header>
        {state.error && <AppAlert type="error" title={t('unableToSave')}>{state.error}</AppAlert>}
        <form onSubmit={submit} noValidate>
          <label>{t('newPassword')}<span className="login-password-field"><input type={visible ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><button type="button" onClick={() => setVisible((value) => !value)} aria-label={t(visible ? 'hidePassword' : 'showPassword')}><Icon name={visible ? 'eyeOff' : 'eye'} size={17} /></button></span></label>
          <label>{t('confirmPassword')}<input type={visible ? 'text' : 'password'} autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })} required /></label>
          <small className="form-hint">{t('temporaryPasswordReplacementHint')}</small>
          <button className="button button-primary" type="submit" disabled={state.busy}>{state.busy ? t('processing') : t('setNewPassword')}</button>
        </form>
      </section>
    </main>
  );
}
