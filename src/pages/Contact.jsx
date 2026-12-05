import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import Icon from '../shared/ui/Icon';
import '../styles/contact-reviews.css';
import '../styles/pages-art.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function Contact() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
    website: '',
  });
  const [state, setState] = useState({ busy: false, error: '', reference: '' });
  const dismissFeedback = useCallback(
    () => setState((current) => ({ ...current, error: '', reference: '' })),
    [],
  );
  const field = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  useEffect(() => {
    if (!state.error && !state.reference) return undefined;
    const timer = window.setTimeout(dismissFeedback, 8000);
    return () => window.clearTimeout(timer);
  }, [dismissFeedback, state.error, state.reference]);

  const submit = async (event) => {
    event.preventDefault();
    if (
      form.name.trim().length < 2 ||
      !/^\S+@\S+\.\S+$/.test(form.email) ||
      form.subject.trim().length < 4 ||
      form.message.trim().length < 20
    ) {
      setState({ busy: false, error: t('contactValidation'), reference: '' });
      return;
    }
    setState({ busy: true, error: '', reference: '' });
    try {
      const result = await lmsApi.contact({ ...form, locale: language });
      setForm((current) => ({ ...current, subject: '', message: '', website: '' }));
      setState({ busy: false, error: '', reference: result.reference });
    } catch (error) {
      setState({ busy: false, error: getApiError(error), reference: '' });
    }
  };

  return (
    <main className="container page contact-page">
      <header className="contact-header">
        <span>
          <Icon name="users" size={15} />
          {t('contactUs')}
        </span>
        <h1>{t('contactHeadline')}</h1>
        <p>{t('contactDescription')}</p>
      </header>
      <div className="contact-layout">
        <aside className="contact-aside">
          <div className="contact-aside-intro">
            <span>{t('support')}</span>
            <strong>{t('contactHeadline')}</strong>
            <p>{t('contactDescription')}</p>
          </div>
          <ol>
            <li>
              <span aria-hidden="true">
                <Icon name="clock" size={18} />
              </span>
              <div>
                <h2>{t('contactResponseTitle')}</h2>
                <p>{t('contactResponseHint')}</p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <Icon name="book" size={18} />
              </span>
              <div>
                <h2>{t('contactDetailsTitle')}</h2>
                <p>{t('contactDetailsHint')}</p>
              </div>
            </li>
            <li>
              <span aria-hidden="true">
                <Icon name="check" size={18} />
              </span>
              <div>
                <h2>{t('contactNextTitle')}</h2>
                <p>{t('contactNextHint')}</p>
              </div>
            </li>
          </ol>
        </aside>
        <section className="contact-form-card" aria-labelledby="contact-form-title">
          <header className="contact-form-header">
            <span aria-hidden="true">
              <Icon name="users" size={18} />
            </span>
            <h2 id="contact-form-title">{t('sendMessage')}</h2>
          </header>
          {state.error && (
            <div className="contact-feedback is-error" role="alert">
              <span aria-hidden="true">
                <Icon name="bell" size={18} />
              </span>
              <p>{state.error}</p>
              <button type="button" onClick={dismissFeedback} aria-label={t('dismissAlert')}>
                <Icon name="x" size={16} />
              </button>
            </div>
          )}
          {state.reference && (
            <div className="contact-feedback is-success" role="status">
              <span aria-hidden="true">
                <Icon name="check" size={18} />
              </span>
              <div>
                <strong>{t('contactSent')}</strong>
                <p>
                  {t('contactReference')}: <b>{state.reference}</b>
                </p>
              </div>
              <button type="button" onClick={dismissFeedback} aria-label={t('dismissAlert')}>
                <Icon name="x" size={16} />
              </button>
            </div>
          )}
          <form onSubmit={submit} noValidate>
            <div className="contact-fields">
              <label>
                {t('fullName')}
                <input
                  value={form.name}
                  onChange={field('name')}
                  autoComplete="name"
                  maxLength={120}
                  placeholder={t('contactNamePlaceholder')}
                />
              </label>
              <label>
                {t('emailAddress')}
                <input
                  type="email"
                  value={form.email}
                  onChange={field('email')}
                  autoComplete="email"
                  maxLength={255}
                  placeholder={t('contactEmailPlaceholder')}
                />
              </label>
            </div>
            <label>
              {t('subject')}
              <input
                value={form.subject}
                onChange={field('subject')}
                maxLength={160}
                placeholder={t('contactSubjectPlaceholder')}
              />
            </label>
            <label>
              {t('message')}
              <textarea
                rows="6"
                value={form.message}
                onChange={field('message')}
                maxLength={5000}
                placeholder={t('contactMessagePlaceholder')}
              />
              <small>{form.message.length.toLocaleString(intlLocale(language))} / 5000</small>
            </label>
            <label className="contact-honeypot" aria-hidden="true">
              Contact reference
              <input
                value={form.website}
                onChange={field('website')}
                tabIndex="-1"
                name="contact_reference"
                autoComplete="new-password"
                inputMode="none"
              />
            </label>
            <div className="contact-submit-row">
              <button type="submit" className="button button-primary" disabled={state.busy}>
                {state.busy ? t('processing') : t('sendMessage')}
                <Icon name="arrow" size={16} className="directional-icon" />
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
