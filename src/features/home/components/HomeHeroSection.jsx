import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { homeRefinementCopy } from '../i18n/homeRefinementCopy';
import HeroTypewriter from './HeroTypewriter';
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

export default function HomeHeroSection() {
  const { t, language } = useLanguage();
  const text = homeRefinementCopy[language] || homeRefinementCopy.en;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (term) navigate(`/search?q=${encodeURIComponent(term.slice(0, 120))}`);
  };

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
            <p className="learning-hero-description">{t('schoolHeroDescription')}</p>
            <HeroTypewriter />

            <div className="hero-actions learning-hero-actions">
              <Link to="/#grades" className="button button-primary">
                <Icon name="book" size={19} /> {t('startLearning')}
              </Link>
              <Link to="/courses" className="button button-secondary hero-catalog-action">
                {t('browseCourses')}
              </Link>
            </div>
            <ul className="home-hero-assurances" aria-label={text.benefitsLabel}>
              {text.benefits.map((benefit) => (
                <li key={benefit}>
                  <Icon name="check" size={16} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <p className="home-hero-signin">
              {text.signInHint} <Link to="/login">{text.signIn}</Link>
            </p>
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

        <div className="home-hero-discovery">
          <label className="home-hero-search-label" htmlFor="home-course-search">
            {text.searchHint}
          </label>
          <form className="learning-hero-search" role="search" onSubmit={submitSearch}>
            <Icon name="search" size={20} />
            <input
              id="home-course-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('searchCourseSkill')}
              enterKeyHint="search"
              maxLength={120}
              required
            />
            <button className="button button-secondary" type="submit">
              {text.searchAction}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
