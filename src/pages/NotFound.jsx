import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import '../styles/pages-art.css';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="container page not-found-page">
      <div className="not-found-card">
        {/* Decorative doodle "404"; the heading below carries the meaning. */}
        <div className="not-found-art" aria-hidden="true">
          <span>4</span>
          <span className="not-found-zero">0</span>
          <span>4</span>
        </div>
        <h1>{t('pageNotFound')}</h1>
        <div className="not-found-actions">
          <Link to="/" className="button button-primary">
            <Icon name="home" size={17} />
            {t('backHome')}
          </Link>
          <Link to="/courses" className="button button-secondary">
            {t('browseCourses')}
          </Link>
        </div>
      </div>
    </section>
  );
}
