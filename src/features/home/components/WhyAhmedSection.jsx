import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

const pillars = [
  ['whyPracticeTitle', 'whyPracticeDescription', 'code', 'whyPracticeOutcome'],
  ['whyMomentumTitle', 'whyMomentumDescription', 'chart', 'whyMomentumOutcome'],
  ['whyProofTitle', 'whyProofDescription', 'award', 'whyProofOutcome'],
];

export default function WhyAhmedSection({ evidence, showEvidence = true, previewHref = '/courses' }) {
  const { t, language } = useLanguage();
  // Real numbers from the first paint (a count-up started at 0, which is what the pre-rendered
  // page and fast scrollers saw), and only the ones that have something to show.
  const statistics = [
    { value: evidence.courseEnrollments, label: t('whyCatalogLearners'), icon: 'users' },
    { value: evidence.averageRating, label: t('whyCourseRating'), icon: 'star', decimals: 1 },
    { value: evidence.instructorCount, label: t('whyInstructors'), icon: 'award' },
    { value: evidence.previewCount, label: t('whyFreePreviews'), icon: 'play' },
  ].filter(({ value }) => Number(value) > 0);

  return (
    <section
      id="why-us"
      className="home-section why-ahmed home-section-divider"
      aria-labelledby="why-ahmed-title"
      data-reveal
    >
      <div className="semantic-lottie-background trust-lottie-background" aria-hidden="true">
        <GradeLottie tone="trust" />
        <GradeLottie tone="trust" />
      </div>
      <div className="container why-ahmed-shell">
        <header className="why-ahmed-header home-section-intro">
          <span className="section-kicker">{t('whyAhmedLms')}</span>
          <h2 id="why-ahmed-title">{t('whyAhmedHeadline')}</h2>
        </header>

        <div className="why-pillars">
          {pillars.map(([title, description, icon, outcome], index) => (
            <article className="why-pillar" key={title}>
              <div className="why-pillar-icon">
                <Icon name={icon} size={22} />
              </div>
              <div>
                <span className="why-pillar-label">
                  {String(index + 1).padStart(2, '0')} · {t(outcome)}
                </span>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Trust bar with count-up animation on viewport entry */}
        {showEvidence && statistics.length > 0 && (
          <div className="why-trust-bar" aria-label={t('whyEvidenceLabel')}>
            <div className="why-trust-intro">
              <Icon name="users" size={20} />
              <span>
                <strong>{t('whyEvidenceTitle')}</strong>
                <small>
                  {t(
                    evidence.source === 'server'
                      ? 'serverVerifiedEvidence'
                      : 'catalogDerivedEvidence',
                  )}
                </small>
              </span>
            </div>
            <dl>
              {statistics.map(({ value, label, icon, decimals = 0 }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <span className="why-stat-icon" aria-hidden="true">
                      <Icon name={icon} size={14} />
                    </span>
                    {formatLocalizedNumber(Number(value), language, {
                      minimumFractionDigits: decimals,
                      maximumFractionDigits: decimals,
                    })}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="why-actions">
              <Link to={previewHref} className="button button-primary">
                <Icon name="play" size={16} /> {t('whyPreviewLesson')}
              </Link>
              <Link to="/courses" className="why-text-link">
                {t('viewAllCourses')} <Icon name="arrow" size={16} className="directional-icon" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
