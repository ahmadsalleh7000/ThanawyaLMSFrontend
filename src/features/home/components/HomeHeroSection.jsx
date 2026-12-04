import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { formatCoursePrice } from '../../../shared/lib/formatCurrency';
import { homeRefinementCopy } from '../i18n/homeRefinementCopy';
import '../../../styles/home-hero.css';

const heroCodeSymbols = [
  '</>',
  '{ }',
  '01',
  '=>',
  '[ ]',
  '&&',
  'const',
  '( )',
  '#',
  '++',
  '/**/',
  'fn()',
  '===',
  'git',
  'npm',
  'API',
  'SQL',
  'λ',
  '$_',
  '/* */',
  '404',
  'true',
  '::',
  '0x',
  '<div>',
  '{};',
  '!==',
  'await',
  'async',
  'JSON',
  'HTTP',
  '200',
  'CLI',
  'DOM',
  'CSS',
  'JS',
  'py',
  'C++',
  '&&=',
  '||',
  '??',
  '?.',
  '@',
  '~/',
  'root',
  'sudo',
  '>>>',
  '|>',
  '%',
  '*',
  '!=',
  '<=',
  '>=',
  ':=',
  'NaN',
  'null',
  'React',
  'Vite',
  'Node',
  'DB',
  'JWT',
  'REST',
  'GET',
  'POST',
  '404',
  '1010',
  '0b',
  '<',
  '>',
  '^',
  '~',
  '$()',
  'map()',
  'for()',
  'if()',
  'return',
  'class',
  'import',
  'export',
  'commit',
];

/** One headline, one sentence, two actions (sign-up first), then the price and benefits in one row. */
export default function HomeHeroSection({ plans = [], previewHref = '/courses' }) {
  const { t, language } = useLanguage();
  const text = homeRefinementCopy[language] || homeRefinementCopy.en;
  const lowestPrice = plans.length ? Math.min(...plans.map((plan) => plan.price)) : null;

  return (
    <section id="home" className="page home-hero-section" aria-labelledby="home-hero-title">
      <div className="hero-code-transition" aria-hidden="true">
        {heroCodeSymbols.map((symbol, index) => (
          <span key={`${symbol}-${index}`}>{symbol}</span>
        ))}
      </div>
      <div className="hero learning-hero">
        <div className="hero-content learning-hero-content">
          <div className="home-hero-copy">
            <span className="learning-hero-eyebrow">
              <Icon name="book" size={16} />
              {t('heroContextLabel')}
            </span>
            <h1 id="home-hero-title">
              <span className="hero-title-lead">{t('schoolHeroLead')}</span>
              <span className="hero-title-accent">
                {language === 'ar' ? (
                  <>
                    <span className="hero-title-phrase">لنصنع تقنيات</span>{' '}
                    <span className="hero-title-keyword">المستقبل</span>
                  </>
                ) : (
                  t('schoolHeroAccent')
                )}
              </span>
            </h1>
            <p className="learning-hero-positioning">{t('heroPlatformDescription')}</p>

            <div className="hero-actions learning-hero-actions">
              <Link to="/register" className="button button-primary">
                {t('heroSignUpSubscribe')}{' '}
                <Icon name="arrow" size={20} className="directional-icon" />
              </Link>
              <Link to={previewHref} className="button button-secondary hero-catalog-action">
                <span className="hero-play-icon" aria-hidden="true">
                  <Icon name="play" size={14} />
                </span>
                {t('heroWatchFreeLesson')}
              </Link>
            </div>

            {/* What it costs, right under the actions; then what you get, in one quiet row. */}
            {lowestPrice !== null && (
              <p className="home-hero-price-chip">
                <Icon name="wallet" size={16} />
                {t('heroPriceChip').replace('{price}', formatCoursePrice(lowestPrice, language))}
              </p>
            )}
            <ul className="home-hero-trust" aria-label={text.benefitsLabel}>
              {text.benefits.map((benefit) => (
                <li key={benefit}>
                  <Icon name="check" size={16} />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <figure className="learning-hero-visual">
            <div className="home-hero-artwork">
              <img
                className="learning-hero-illustration learning-hero-preview"
                src="/images/main-hero-image.webp"
                alt=""
                width="960"
                height="1200"
                decoding="async"
                fetchpriority="high"
              />
            </div>
            <figcaption className="home-hero-caption">
              <span className="home-hero-caption-icon">
                <Icon name="code" size={24} />
              </span>
              <span>
                <strong>{text.visualTitle}</strong>
                <span>{text.visualDescription}</span>
              </span>
            </figcaption>
          </figure>
        </div>

      </div>
    </section>
  );
}
