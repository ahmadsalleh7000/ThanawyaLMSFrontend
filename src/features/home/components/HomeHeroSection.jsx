import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import HeaderTechArt from '../../../shared/ui/HeaderTechArt';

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
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [typedLength, setTypedLength] = useState(1);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const typingTexts = useMemo(
    () => [
      t('schoolTypingUnderstand'),
      t('schoolTypingPractice'),
      t('schoolTypingSolve'),
      t('schoolTypingBuild'),
      t('schoolTypingPrepare'),
      t('schoolTypingProgress'),
    ],
    [t],
  );
  const typingText = typingTexts[phraseIndex] || typingTexts[0];

  useEffect(() => {
    setPhraseIndex(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLength(typingTexts[0].length);
      return;
    }

    setTypedLength(1);
    let length = 1;
    let index = 0;
    let timer;
    const typeNext = () => {
      if (length >= typingTexts[index].length) {
        index = (index + 1) % typingTexts.length;
        setPhraseIndex(index);
        length = 1;
      } else {
        length += 1;
      }
      setTypedLength(length);
      timer = window.setTimeout(typeNext, length === typingTexts[index].length ? 2800 : 150);
    };
    timer = window.setTimeout(typeNext, 150);
    return () => window.clearTimeout(timer);
  }, [typingTexts]);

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
      <HeaderTechArt variant="journey" className="home-hero-edge-art home-hero-edge-end" compact />
      <div className="hero learning-hero">
        <div className="hero-content learning-hero-content">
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
          <p className="learning-hero-description">{t('heroExperienceDescription')}</p>
          <div className="typewriter">
            <span className="typewriter-static" aria-hidden="true">
              {'>'}
            </span>
            <span className="sr-only">{typingTexts.join('، ')}</span>
            <span className="typewriter-text" aria-hidden="true">
              {typingText.slice(0, typedLength)}
            </span>
          </div>

          <div className="learning-hero-visual" aria-hidden="true">
            <img
              className="learning-hero-illustration learning-hero-preview"
              src="/images/main-hero-image.webp"
              alt=""
              width="960"
              height="1200"
              decoding="async"
              fetchPriority="high"
            />
          </div>

          <form className="learning-hero-search" role="search" onSubmit={submitSearch}>
            <Icon name="search" size={20} />
            <label className="sr-only" htmlFor="home-course-search">
              {t('searchCourses')}
            </label>
            <input
              id="home-course-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('searchCourseSkill')}
              maxLength={120}
              required
            />
            <button className="button button-primary" type="submit">
              {t('search')}
            </button>
          </form>

          <div className="hero-actions learning-hero-actions">
            <Link to="/#grades" className="button button-primary">
              {t('startLearning')} <Icon name="arrow" className="directional-icon" />
            </Link>
            <Link to="/courses" className="button button-secondary hero-catalog-action">
              {t('browseCourses')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
