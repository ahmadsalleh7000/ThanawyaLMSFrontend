import { Link } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { useLanguage } from '../../i18n/LanguageContext';
import GradeLottie from '../../features/home/components/GradeLottie';
import Icon from '../ui/Icon';
import BrandMark from '../ui/BrandMark';

const PUBLIC_FOOTER_GROUPS = [
  {
    title: 'footerLearning',
    links: [
      ['courses', '/courses', 'book'],
      ['learningPaths', '/learning-paths', 'award'],
      ['subscriptions', '/subscriptions', 'wallet'],
    ],
  },
  {
    title: 'footerAcademy',
    links: [
      ['aboutAcademy', '/about', 'users'],
      ['faq', '/faq', 'award'],
      ['contactUs', '/contact', 'users'],
    ],
  },
];

export default function SiteFooter({ variant = 'full' }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const accountGroup = {
    title: 'footerAccount',
    links: user
      ? [
          user.role === 'parent'
            ? ['parentDashboard', '/parent-dashboard', 'users']
            : ['myCourses', '/my-courses', 'book'],
          ['profile', '/profile', 'user'],
          ['notifications', '/notifications', 'bell'],
          ['support', '/support', 'help'],
        ]
      : [
          ['login', '/login', 'login'],
          ['createAccount', '/register', 'user'],
          ['support', '/contact', 'help'],
        ],
  };
  const groups = [...PUBLIC_FOOTER_GROUPS, accountGroup];
  const followFooterLink = () => window.scrollTo({ top: 0, behavior: 'auto' });
  const backToTop = () => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  if (variant === 'compact') {
    return (
      <footer className="footer footer-compact">
        <div className="container footer-compact-inner">
          <Link className="brand" to="/" aria-label={t('goToHome')} onClick={followFooterLink}>
            <BrandMark />
            <strong>{t('academyBrand')}</strong>
          </Link>
          <span>
            © {new Date().getFullYear()} {t('academyBrand')}
          </span>
          <nav className="footer-legal" aria-label={t('footerTrust')}>
            <Link to="/privacy" onClick={followFooterLink}>
              {t('privacyPolicy')}
            </Link>
            <Link to="/terms" onClick={followFooterLink}>
              {t('termsOfService')}
            </Link>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="footer-tech-art" aria-hidden="true">
        <GradeLottie tone="section" className="footer-tech-art-end" />
      </div>
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="brand" to="/" aria-label={t('goToHome')} onClick={followFooterLink}>
            <BrandMark />
            <strong>{t('academyBrand')}</strong>
          </Link>
          <p>{t('footerDescription')}</p>
        </div>
        {groups.map((group) => (
          <nav className="footer-link-group" key={group.title} aria-label={t(group.title)}>
            <h2>{t(group.title)}</h2>
            {group.links.map(([label, path, icon]) => (
              <Link to={path} key={path} onClick={followFooterLink}>
                <Icon name={icon} size={15} /> {t(label)}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} {t('academyBrand')}. {t('allRightsReserved')}
        </span>
        <nav className="footer-legal" aria-label={t('footerTrust')}>
          <Link to="/privacy" onClick={followFooterLink}>
            {t('privacyPolicy')}
          </Link>
          <Link to="/terms" onClick={followFooterLink}>
            {t('termsOfService')}
          </Link>
        </nav>
        <button type="button" onClick={backToTop}>
          {t('backToTop')} <Icon name="arrow" size={14} />
        </button>
      </div>
    </footer>
  );
}
