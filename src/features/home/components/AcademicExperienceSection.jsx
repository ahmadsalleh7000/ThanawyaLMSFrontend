import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import GradeLottie from './GradeLottie';
import { intlLocale } from '../../../shared/lib/formatLocale';

const practiceSignals = [
  ['practiceSignalGuided', 'practiceSignalGuidedDescription', 'code'],
  ['practiceSignalFeedback', 'practiceSignalFeedbackDescription', 'check'],
  ['practiceSignalRevision', 'practiceSignalRevisionDescription', 'chart'],
];

export default function AcademicExperienceSection({ evidence }) {
  const { t, language } = useLanguage();

  return (
    <section
      id="practice"
      className="academic-experience home-section-divider"
      data-reveal
      aria-labelledby="practice-system-title"
    >
      <div className="container">
        <header className="school-section-heading home-section-intro">
          <span className="section-kicker">{t('practiceSystem')}</span>
          <h2 id="practice-system-title">{t('practiceSystemHeadline')}</h2>
        </header>
        <div className="practice-lab">
          <article className="practice-preview-card">
            <GradeLottie tone="section" className="practice-card-lottie" />
            <div className="practice-preview-topline">
              <span>{t('lessonCheck')}</span>
              <span>{t('questionProgress')}</span>
            </div>
            <div className="practice-progress" aria-hidden="true">
              <span />
            </div>
            <span className="practice-code-tag">JavaScript</span>
            <h3>{t('practiceQuestion')}</h3>
            <div className="practice-code-sample" dir="ltr">
              <div className="practice-code-header">
                <span aria-hidden="true">● ● ●</span>
                <strong>challenge.js</strong>
              </div>
              <pre aria-label="JavaScript example">
                <code>
                  <span>
                    <b>const</b> scores = <i>[8, 9, 10]</i>;
                  </span>
                  <span>
                    <b>const</b> passed = scores.<em>every</em>(
                  </span>
                  <span>
                    {' '}
                    (score) =&gt; score &gt;= <i>5</i>
                  </span>
                  <span>);</span>
                  <span>
                    <em>console</em>.log(passed); <small>// true</small>
                  </span>
                </code>
              </pre>
            </div>
            <div className="practice-answer" aria-label={t('selectedAnswer')}>
              <Icon name="check" size={18} />
              <span>{t('practiceAnswer')}</span>
              <small>{t('correctAnswer')}</small>
            </div>
            <p className="practice-feedback">
              <Icon name="award" size={18} />
              <span>{t('practiceFeedback')}</span>
            </p>
          </article>

          <div className="practice-signal-list">
            {practiceSignals.map(([title, description, icon], index) => (
              <article key={title}>
                <GradeLottie tone="section" className="practice-signal-lottie" />
                <span className="practice-signal-icon">
                  <Icon name={icon} size={20} />
                </span>
                <span className="practice-signal-copy">
                  <small>{String(index + 1).padStart(2, '0')}</small>
                  <strong>{t(title)}</strong>
                  <p>{t(description)}</p>
                </span>
              </article>
            ))}
          </div>
        </div>

        <div className="practice-proof-card">
          <GradeLottie tone="section" className="practice-proof-lottie" />
          <div className="practice-proof-copy">
            <span className="practice-label">
              {t(
                evidence.source === 'server' ? 'serverVerifiedEvidence' : 'catalogDerivedEvidence',
              )}
            </span>
            <h3>{t('practiceProofHeadline')}</h3>
            <p>{t('practiceProofDescription')}</p>
          </div>
          <dl>
            <div>
              <dt>{t('practiceQuestions')}</dt>
              <dd>
                <span className="practice-stat-icon" aria-hidden="true">
                  <Icon name="code" size={14} />
                </span>
                {evidence.practiceCount.toLocaleString(intlLocale(language))}
              </dd>
            </div>
            <div>
              <dt>{t('practiceAssessments')}</dt>
              <dd>
                <span className="practice-stat-icon" aria-hidden="true">
                  <Icon name="award" size={14} />
                </span>
                {evidence.assessmentCount.toLocaleString(intlLocale(language))}
              </dd>
            </div>
            <div>
              <dt>{t('progressTracking')}</dt>
              <dd>
                <span className="practice-stat-icon" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                <span className="sr-only">{t('included')}</span>
              </dd>
            </div>
          </dl>
          <Link to="/#grades" className="button button-primary practice-cta">
            {t('chooseYourGrade')} <Icon name="arrow" size={17} className="directional-icon" />
          </Link>
        </div>
      </div>
    </section>
  );
}
