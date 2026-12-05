import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import Icon from '../shared/ui/Icon';
import '../styles/certificate-verification.css';
import { intlLocale } from '../shared/lib/formatLocale';

const cleanCredential = (value) =>
  String(value || '')
    .trim()
    .slice(0, 100);

export default function CertificateVerification() {
  const { publicId } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [credential, setCredential] = useState(cleanCredential(publicId));
  const [state, setState] = useState({ status: publicId ? 'loading' : 'idle', certificate: null });

  useEffect(() => {
    const id = cleanCredential(publicId);
    setCredential(id);
    if (!id) {
      setState({ status: 'idle', certificate: null });
      return undefined;
    }
    let active = true;
    setState({ status: 'loading', certificate: null });
    lmsApi
      .verifyCertificate(id)
      .then((certificate) => {
        if (active) setState({ status: 'verified', certificate });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          status: error.response?.status === 410 ? 'revoked' : 'invalid',
          certificate: null,
        });
      });
    return () => {
      active = false;
    };
  }, [publicId]);

  const submit = (event) => {
    event.preventDefault();
    const id = cleanCredential(credential);
    if (id) navigate(`/certificates/verify/${encodeURIComponent(id)}`);
  };
  const certificate = state.certificate;
  const course = language === 'ar' ? certificate?.course : certificate?.courseEn;

  return (
    <main className="certificate-verify-page">
      <section className="container certificate-verify-hero">
        <span className="certificate-verify-kicker">
          <Icon name="award" size={15} />
          {t('credentialVerification')}
        </span>
        <h1>{t('verifyCertificateTitle')}</h1>
        <p>{t('verifyCertificateDescription')}</p>
        <form role="search" onSubmit={submit}>
          <Icon name="search" size={19} />
          <label className="sr-only" htmlFor="credential-id">
            {t('credentialId')}
          </label>
          <input
            id="credential-id"
            value={credential}
            onChange={(event) => setCredential(event.target.value)}
            placeholder={t('credentialPlaceholder')}
            dir="ltr"
            maxLength={100}
          />
          <button className="button button-primary">{t('verifyNow')}</button>
        </form>
      </section>
      <section className="container certificate-verify-result" aria-live="polite">
        {state.status === 'idle' && (
          <div className="certificate-state is-idle">
            <span>
              <Icon name="code" size={30} />
            </span>
            <h2>{t('enterCredential')}</h2>
            <p>{t('enterCredentialHint')}</p>
          </div>
        )}
        {state.status === 'loading' && (
          <div className="certificate-state is-loading" role="status">
            <span className="certificate-spinner" />
            <h2>{t('verifyingCredential')}</h2>
          </div>
        )}
        {state.status === 'invalid' && (
          <div className="certificate-state is-invalid" role="alert">
            <span>×</span>
            <h2>{t('certificateInvalid')}</h2>
            <p>{t('certificateInvalidHint')}</p>
          </div>
        )}
        {state.status === 'revoked' && (
          <div className="certificate-state is-revoked" role="alert">
            <span>!</span>
            <h2>{t('certificateRevoked')}</h2>
            <p>{t('certificateRevokedHint')}</p>
          </div>
        )}
        {state.status === 'verified' && certificate && (
          <article className="verified-certificate">
            <header>
              <span>
                <Icon name="check" size={25} />
              </span>
              <div>
                <small>{t('verifiedCredential')}</small>
                <h2>{t('certificateAuthentic')}</h2>
              </div>
            </header>
            <dl>
              <div>
                <dt>{t('studentName')}</dt>
                <dd>{certificate.student}</dd>
              </div>
              <div>
                <dt>{t('course')}</dt>
                <dd>{course}</dd>
              </div>
              <div>
                <dt>{t('issuedOn')}</dt>
                <dd>
                  {new Intl.DateTimeFormat(intlLocale(language), { dateStyle: 'long' }).format(
                    new Date(certificate.issuedAt),
                  )}
                </dd>
              </div>
              <div>
                <dt>{t('credentialId')}</dt>
                <dd dir="ltr">{certificate.id}</dd>
              </div>
            </dl>
            <footer>
              <span>
                <Icon name="award" size={18} />
                {t('issuedByAcademy')}
              </span>
              <Link to="/courses">
                {t('browseCourses')}
                <Icon name="arrow" size={15} className="directional-icon" />
              </Link>
            </footer>
          </article>
        )}
      </section>
    </main>
  );
}
