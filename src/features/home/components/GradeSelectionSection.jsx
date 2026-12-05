import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';
import { formatLocalizedNumber, intlLocale } from '../../../shared/lib/formatLocale';

const grades = [
  {
    id: 'grade-1',
    title: 'firstSecondary',
    label: 'officialSubjectSupport',
    description: 'gradeOneDescription',
    tone: 'blue',
    number: '01',
  },
  {
    id: 'grade-2',
    title: 'secondSecondary',
    label: 'academyExtensionTrack',
    description: 'gradeTwoDescription',
    tone: 'violet',
    number: '02',
  },
];

function formatUnitCount(count, language) {
  if (language === 'ar') {
    if (count === 1) return 'وحدة';
    if (count === 2) return 'وحدتين';
    return `${count.toLocaleString(intlLocale(language))} وحدات`;
  }

  return `${count.toLocaleString(intlLocale(language))} ${count === 1 ? 'Unit' : 'Units'}`;
}

function GradeTrackCard({ grade, courses, language, t, catalogReady }) {
  const gradeCourses = courses.filter((course) => course.grade === grade.id);
  const hasPreview = gradeCourses.some((course) =>
    course.lessons?.some((lesson) => lesson.preview),
  );

  return (
    <article className={`grade-card grade-card-${grade.tone}`}>
      {/* Removed background Lottie — keeps only the icon Lottie to reduce simultaneous animations */}
      <div className="grade-card-header">
        <div className="grade-track-identity">
          <span className="grade-icon" aria-hidden="true">
            <Icon name="code" size={22} />
          </span>
          <span className="grade-track-text">
            <span className="grade-track-number" aria-hidden="true">
              {formatLocalizedNumber(Number(grade.number), language, { minimumIntegerDigits: 2 })}
            </span>
            <span className="grade-status">
              <Icon name="check" size={13} /> {t(grade.label)}
            </span>
          </span>
        </div>
        {catalogReady && (
          <span className="grade-program-stamp">
            <Icon name="book" size={13} />
            {formatUnitCount(gradeCourses.length, language)}
          </span>
        )}
      </div>

      <div className="grade-card-copy">
        <h3>{t(grade.title)}</h3>
        <p>{t(grade.description)}</p>
      </div>

      <div className="grade-metrics-row">
        <div className="grade-card-meta">
          {hasPreview && (
            <span className="grade-preview-badge">
              <Icon name="play" size={12} /> {t('hasFreePreview')}
            </span>
          )}
        </div>
        <div className="grade-card-actions">
          <Link
            to={`/courses?grade=${grade.id}`}
            className="button button-secondary grade-card-action"
          >
            {t('exploreGrade')}
            <Icon name="arrow" size={18} className="directional-icon" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function GradeSelectionSection({ courses, catalogReady = true }) {
  const { t, language } = useLanguage();

  return (
    <section
      id="grades"
      className="home-section grade-selection home-section-divider"
      data-reveal
      aria-labelledby="grade-title"
    >
      <div className="grade-blueprint-overlay" aria-hidden="true">
        <span className="blueprint-coordinate blueprint-coordinate-start">01 / FOUNDATION</span>
        <span className="blueprint-coordinate blueprint-coordinate-end">02 / ADVANCE</span>
        <i className="blueprint-crosshair blueprint-crosshair-one" />
        <i className="blueprint-crosshair blueprint-crosshair-two" />
      </div>
      <div className="grade-students-atmosphere" aria-hidden="true" />
      <div className="grade-section-lottie-background" aria-hidden="true">
        <GradeLottie
          tone="section"
          className="grade-background-orbit grade-background-orbit-right"
        />
        <GradeLottie
          tone="section"
          className="grade-background-orbit grade-background-orbit-left"
        />
      </div>
      <div className="container grade-selection-shell">
        <header className="school-section-heading home-section-intro">
          <span className="section-kicker">{t('chooseYourGrade')}</span>
          <h2 id="grade-title">{t('gradeSelectionHeadline')}</h2>
        </header>
        <div className="grade-card-grid">
          <div className="grade-learning-route" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          {grades.map((grade) => (
            <GradeTrackCard
              key={grade.id}
              grade={grade}
              courses={courses}
              language={language}
              t={t}
              catalogReady={catalogReady}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
