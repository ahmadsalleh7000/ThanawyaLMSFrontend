import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useCatalog } from '../../catalog';
import Icon from '../../../shared/ui/Icon';
import TypewriterText from '../../../shared/ui/TypewriterText';
import CourseSearchForm from './CourseSearchForm';

const CODING_SYMBOLS = [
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
  const { courses, evidence } = useCatalog();

  const identityPhrases = [
    t('schoolTypingUnderstand'),
    t('schoolTypingPractice'),
    t('schoolTypingPrepare'),
  ];

  // Find a course with a free preview lesson for the hero image CTA
  const previewCourse = courses.find((course) => course.lessons.some((lesson) => lesson.preview));
  const previewHref = previewCourse ? `/course-preview/${previewCourse.id}` : '/courses';
  const lessonCount = courses.reduce((total, course) => total + (course.lessons?.length || 0), 0);
  const gradeCount = new Set(courses.map((course) => course.grade).filter(Boolean)).size || 2;
  const academyMetrics = [
    [courses.length || 2, t('availableCourses'), 'book'],
    [lessonCount || 12, t('focusedLessons'), 'code'],
    [gradeCount, t('allGrades'), 'chart'],
  ];

  return (
    <section id="home" className="page home-hero-section">
      <div className="hero-code-transition" aria-hidden="true">
        {CODING_SYMBOLS.map((symbol, index) => (
          <span key={`${symbol}-${index}`}>{symbol}</span>
        ))}
      </div>
      <div className="hero">
        <div className="hero-students-atmosphere" aria-hidden="true" />
        <div className="hero-content">
          <span className="eyebrow">{t('secondaryProgrammingAcademy')}</span>
          <h1>
            {t('schoolHeroLead')} <span className="hero-title-accent">{t('schoolHeroAccent')}</span>
          </h1>
          <p>{t('schoolHeroDescription')}</p>
          <TypewriterText phrases={identityPhrases} />
          <div className="hero-actions">
            <Link to="/#grades" className="button button-primary">
              {t('chooseYourGrade')} <Icon name="arrow" className="directional-icon" />
            </Link>
            <Link to="/courses" className="button hero-catalog-action">
              <Icon name="search" size={17} /> {t('exploreCourses')}
            </Link>
          </div>

          {/* Course search — highest-discovery placement */}
          <CourseSearchForm />

          <dl className="hero-academy-metrics" aria-label={t('whyEvidenceLabel')}>
            {academyMetrics.map(([value, label, icon]) => (
              <div key={label}>
                <dt>
                  <Icon name={icon} size={15} />
                  <span>{label}</span>
                </dt>
                <dd>{Number(value).toLocaleString(language)}</dd>
              </div>
            ))}
          </dl>

          {/* Trust bar — live evidence pulled from catalog */}
          {evidence && (
            <div className="hero-trust-bar" aria-label={t('whyEvidenceLabel')}>
              <span className="hero-trust-item">
                <Icon name="users" size={15} />
                <span>
                  <strong>{evidence.courseEnrollments.toLocaleString(language)}</strong>
                  <small>{t('heroTrustLearners')}</small>
                </span>
              </span>
              <span className="hero-trust-item">
                <Icon name="star" size={15} />
                <span>
                  <strong>{evidence.averageRating?.toFixed(1) ?? '—'}</strong>
                  <small>{t('heroTrustRating')}</small>
                </span>
              </span>
              <span className="hero-trust-item">
                <Icon name="play" size={15} />
                <span>
                  <strong>{evidence.previewCount.toLocaleString(language)}</strong>
                  <small>{t('heroTrustFreePreviews')}</small>
                </span>
              </span>
            </div>
          )}
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="learning-preview-card">
            <div className="preview-top">
              <span className="window-dots">● ● ●</span>
              <span>{t('liveLearning')}</span>
            </div>
            <div className="preview-video hero-learning-image">
              {/* Wrapped in a real Link — fixes the deceptive unclickable play signal */}
              <Link
                to={previewHref}
                className="hero-image-link"
                aria-label={t('whyPreviewLesson')}
                tabIndex={-1}
              >
                <img
                  src="/images/academy-learning-visual.webp"
                  alt=""
                  width="960"
                  height="720"
                  decoding="async"
                  fetchPriority="high"
                />
                <span className="hero-image-signal">
                  <Icon name="play" size={12} /> {t('structuredLearningPath')}
                </span>
              </Link>
            </div>
            <div className="preview-copy">
              <div className="preview-lesson-heading">
                <span>
                  <small>{t('currentLesson')}</small>
                  <strong>{t('programmingFoundationsLesson')}</strong>
                </span>
                <b>68%</b>
              </div>
              <div className="preview-progress">
                <i />
              </div>
              <div className="preview-modules">
                <span className="module-done">
                  <Icon name="check" size={13} /> {t('conceptExplanation')}
                </span>
                <span className="module-active">
                  <i /> {t('guidedQuestions')}
                </span>
                <span>
                  <i /> {t('lessonAssessment')}
                </span>
              </div>
            </div>
          </div>
          <span className="hero-floating-badge">
            <Icon name="award" size={18} />
            learn(); apply(); grow();
          </span>
        </div>
      </div>
    </section>
  );
}
