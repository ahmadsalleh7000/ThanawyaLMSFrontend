import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useCatalog } from '../../catalog';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

const ACADEMY_PILLARS = [
  {
    label: 'learningStepLearn',
    name: 'curriculumMapped',
    description: 'curriculumMappedDescription',
    icon: 'book',
    signal: 'learn();',
    mark: '01',
    ctaKey: 'journeyLearnCta',
    ctaHref: null, // resolved to free preview link below
  },
  {
    label: 'learningStepPractice',
    name: 'guidedPractice',
    description: 'guidedPracticeDescription',
    icon: 'code',
    signal: 'tasks.map(run);',
    mark: '02',
    ctaKey: 'journeyPracticeCta',
    ctaHref: '/courses',
  },
  {
    label: 'learningStepTest',
    name: 'assessmentReady',
    description: 'assessmentReadyDescription',
    icon: 'check',
    signal: 'test(ready);',
    mark: '03',
    ctaKey: 'journeyTestCta',
    ctaHref: '/courses',
  },
  {
    label: 'learningStepProgress',
    name: 'parentVisibility',
    description: 'parentVisibilityDescription',
    icon: 'chart',
    signal: 'progress += 1;',
    mark: '04',
    ctaKey: 'journeyProgressCta',
    ctaHref: '/register',
  },
];

export default function LearningJourneySection() {
  const { t, language } = useLanguage();
  const { courses } = useCatalog();

  const previewCourse = courses.find((course) => course.lessons.some((lesson) => lesson.preview));
  const previewHref = previewCourse ? `/course-preview/${previewCourse.id}` : '/courses';

  return (
    <section
      id="journey"
      className="home-journey-section home-section-divider"
      aria-labelledby="learning-journey-title"
      data-reveal
    >
      <div className="semantic-lottie-background journey-lottie-background" aria-hidden="true">
        <GradeLottie tone="journey" />
        <GradeLottie tone="journey" />
      </div>
      <div className="container home-proof-panel">
        <header className="proof-intro home-section-intro">
          <span className="section-kicker">{t('builtForSecondaryStudents')}</span>
          <h2 id="learning-journey-title">{t('academicLearningSystem')}</h2>
        </header>
        <ol className="technology-rail">
          {ACADEMY_PILLARS.map(
            ({ label, name, description, icon, signal, mark, ctaKey, ctaHref }) => {
              const href = mark === '01' ? previewHref : ctaHref;
              return (
                <li key={name} className={`technology-pill technology-pill-${mark}`}>
                  <div className="technology-pill-top">
                    <span className="technology-icon">
                      <Icon name={icon} size={19} />
                    </span>
                    <span className="technology-step">
                      {formatLocalizedNumber(Number(mark), language, { minimumIntegerDigits: 2 })}
                    </span>
                  </div>
                  <span className="technology-label">{t(label)}</span>
                  <strong>{t(name)}</strong>
                  <p>{t(description)}</p>
                  <div className="journey-card-footer" aria-hidden="true">
                    <span className="journey-code-cue">{signal}</span>
                    <span className="journey-mini-progress">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                  {/* Per-step micro-CTA — converts explanatory content into an action */}
                  <Link to={href} className="journey-step-cta">
                    {t(ctaKey)} <Icon name="arrow" size={14} className="directional-icon" />
                  </Link>
                </li>
              );
            },
          )}
        </ol>
      </div>
    </section>
  );
}
