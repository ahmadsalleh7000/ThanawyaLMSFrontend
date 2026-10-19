import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';

const pillars = [
  ['whyPracticeTitle', 'whyPracticeDescription', 'code', 'whyPracticeOutcome'],
  ['whyMomentumTitle', 'whyMomentumDescription', 'chart', 'whyMomentumOutcome'],
  ['whyProofTitle', 'whyProofDescription', 'award', 'whyProofOutcome'],
];

/** Animates a numeric value from 0 to `target` when `active` becomes true. */
function useCountUp(target, active, duration = 1200) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!active || typeof target !== 'number') return;

    // Respect prefers-reduced-motion — skip animation, jump to final value
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }

    const start = performance.now();
    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, active, duration]);

  return value;
}

function AnimatedStat({ rawValue, label, icon, active, language }) {
  const numericValue = typeof rawValue === 'number' ? rawValue : parseFloat(rawValue);
  const isDecimal = !Number.isInteger(numericValue);
  const countedValue = useCountUp(isDecimal ? Math.round(numericValue * 10) : numericValue, active);
  const displayValue =
    rawValue === '—'
      ? '—'
      : isDecimal
        ? (countedValue / 10).toFixed(1)
        : countedValue.toLocaleString(language);

  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className="why-stat-icon" aria-hidden="true">
          <Icon name={icon} size={14} />
        </span>
        {displayValue}
      </dd>
    </div>
  );
}

export default function WhyAhmedSection({ courses, evidence, showEvidence = true }) {
  const { t, language } = useLanguage();
  const sectionRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  // Trigger count-up when the trust bar enters the viewport
  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !('IntersectionObserver' in window)) {
      setHasEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const previewCourse = courses.find((course) => course.lessons.some((lesson) => lesson.preview));
  const previewHref = previewCourse ? `/course-preview/${previewCourse.id}` : '/courses';
  const statistics = [
    { value: evidence.courseEnrollments, label: t('whyCatalogLearners'), icon: 'users' },
    { value: evidence.averageRating ?? '—', label: t('whyCourseRating'), icon: 'star' },
    { value: evidence.instructorCount, label: t('whyInstructors'), icon: 'award' },
    { value: evidence.previewCount, label: t('whyFreePreviews'), icon: 'play' },
  ];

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
        {showEvidence && (
          <div className="why-trust-bar" aria-label={t('whyEvidenceLabel')} ref={sectionRef}>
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
              {statistics.map(({ value, label, icon }) => (
                <AnimatedStat
                  key={label}
                  rawValue={value}
                  label={label}
                  icon={icon}
                  active={hasEntered}
                  language={language}
                />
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
