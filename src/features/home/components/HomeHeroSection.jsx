import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import HeaderTechArt from '../../../shared/ui/HeaderTechArt';

export default function HomeHeroSection() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (term) navigate(`/search?q=${encodeURIComponent(term.slice(0, 120))}`);
  };

  return (
    <section id="home" className="page home-hero-section" aria-labelledby="home-hero-title">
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
