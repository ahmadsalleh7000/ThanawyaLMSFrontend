import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';

const AUDIENCES = [
  {
    type: 'student',
    icon: 'book',
    kicker: 'forStudents',
    title: 'studentHomeTitle',
    description: 'studentHomeDescription',
    action: 'startLearning',
    buttonClass: 'button-primary',
  },
  {
    type: 'parent',
    icon: 'chart',
    kicker: 'forParents',
    title: 'parentHomeTitle',
    description: 'parentHomeDescription',
    action: 'createParentAccount',
    buttonClass: 'button-secondary',
  },
];

export function AudienceSection() {
  const { t } = useLanguage();
  return (
    <section
      id="audience"
      className="home-section audience-section home-section-divider"
      data-reveal
      aria-labelledby="audience-title"
    >
      <div className="semantic-lottie-background community-lottie-background" aria-hidden="true">
        <GradeLottie tone="community" />
        <GradeLottie tone="community" />
      </div>
      <div className="container audience-section-shell">
        <header className="home-section-intro audience-section-header">
          <span className="section-kicker">{t('audienceKicker')}</span>
          <h2 id="audience-title">{t('audienceHeadline')}</h2>
        </header>
        <div className="audience-grid">
          {AUDIENCES.map((audience) => (
            <article className={`audience-card ${audience.type}-audience`} key={audience.type}>
              <div className="audience-card-topline">
                <span className="audience-icon">
                  <Icon name={audience.icon} size={20} />
                </span>
                <span className="section-kicker">{t(audience.kicker)}</span>
              </div>
              <h3>{t(audience.title)}</h3>
              <p>{t(audience.description)}</p>
              <Link to="/register" className={`button ${audience.buttonClass} audience-action`}>
                {t(audience.action)} <Icon name="arrow" size={17} className="directional-icon" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeCallToAction() {
  const { t } = useLanguage();
  return (
    <section id="start" className="home-section home-cta-section home-section-divider" data-reveal>
      <div className="container">
        <div className="home-cta">
          <GradeLottie tone="section" className="home-cta-lottie home-cta-lottie-start" />
          <GradeLottie tone="section" className="home-cta-lottie home-cta-lottie-end" />
          <div className="home-cta-content">
            {/* Student testimonial — addresses remaining hesitation instead of repeating hero */}
            <blockquote className="home-cta-testimonial" cite="#">
              <p>{t('studentTestimonial')}</p>
              <footer>— {t('studentTestimonialAuthor')}</footer>
            </blockquote>
            <div className="home-cta-copy">
              <span className="section-kicker">{t('yourNextChapter')}</span>
              <h2>{t('readyToBuildFuture')}</h2>
            </div>
          </div>
          <div className="hero-actions">
            <Link to="/#grades" className="button button-primary">
              {t('chooseYourGrade')} <Icon name="arrow" size={17} className="directional-icon" />
            </Link>
            {/* Changed secondary action from "create account" to "browse free preview" */}
            <Link to="/courses" className="button button-secondary">
              <Icon name="play" size={17} /> {t('ctaSecondaryBrowse')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
