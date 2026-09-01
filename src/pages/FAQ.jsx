import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../features/auth';
import Icon from '../shared/ui/Icon';
import '../styles/faq.css';

const faqItems = [
  {
    q: 'howToEnroll',
    a: 'howToEnrollAnswer',
    icon: 'book',
  },
  {
    q: 'canIDownload',
    a: 'canIDownloadAnswer',
    icon: 'download',
  },
  {
    q: 'refundPolicy',
    a: 'refundPolicyAnswer',
    icon: 'receipt',
  },
  {
    q: 'technicalSupport',
    a: 'technicalSupportAnswer',
    icon: 'help',
  },
];

export default function FAQ() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <main className="container page faq-page">
      <header className="faq-hero">
        <span>{t('howTo')}</span>
        <h1>{t('faq')}</h1>
        <p>{t('faqIntro')}</p>
      </header>

      <div className="faq-content">
        <div className="faq-list">
          {faqItems.map((item, idx) => (
            <details key={item.q} open={idx === 0}>
              <summary>
                <span aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
                <Icon name={item.icon} size={18} />
                <strong>{t(item.q)}</strong>
                <i aria-hidden="true" />
              </summary>
              <p>{t(item.a)}</p>
            </details>
          ))}
        </div>
        <aside className="faq-support-escalation">
          <Icon name="users" size={20} />
          <div>
            <strong>{t('faqSupportTitle')}</strong>
          <p>{t('contactDetailsHint')}</p>
        </div>
        <Link className="button button-primary" to={user ? '/support?new=1' : '/contact'}>
          {user ? t('contactSupport') : t('contactUs')}
          <Icon name="arrow" size={16} className="directional-icon" />
        </Link>
      </aside>
      </div>
    </main>
  );
}
