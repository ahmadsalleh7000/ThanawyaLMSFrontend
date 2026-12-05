import { localizeContent } from '../../../shared/lib/localizeContent';
import ExamAttemptNotice from './ExamAttemptNotice';
import Icon from '../../../shared/ui/Icon';
import '../../../styles/learning-art.css';
import { intlLocale } from '../../../shared/lib/formatLocale';

export default function AssessmentIntro({
  assessment,
  course,
  language,
  text,
  draft,
  policy,
  starting,
  onBegin,
}) {
  return (
    <>
      <section className="assessment-intro">
        <div>
          <span className="assessment-eyebrow">
            <Icon name="check" size={17} />
            {text.eyebrow}
          </span>
          <h1 id="assessment-title">{text.title}</h1>
          <p>
            {localizeContent(course, 'title', language)} · {text.intro}
          </p>
          <ExamAttemptNotice policy={policy} language={language} />
          <button
            disabled={starting || policy?.canAttempt === false}
            type="button"
            className="button button-primary"
            onClick={onBegin}
          >
            {draft ? text.resume : text.start}
            <Icon name="arrow" size={17} className="directional-icon" />
          </button>
        </div>
        <div className="assessment-intro-stats">
          <article>
            <Icon name="book" />
            <strong>{assessment.questions.length}</strong>
            <span>{text.questions}</span>
          </article>
          <article>
            <Icon name="clock" />
            <strong>{assessment.duration ?? (language === 'ar' ? 'دون مؤقت' : 'Untimed')}</strong>
            <span>{text.minutes}</span>
          </article>
          <article>
            <Icon name="award" />
            <strong>{assessment.passingScore}%</strong>
            <span>{text.pass}</span>
          </article>
        </div>
      </section>
      {assessment.attempts?.length > 0 && (
        <section className="assessment-attempts">
          <h2>{text.attempts}</h2>
          <div>
            {assessment.attempts.map((attempt) => (
              <article key={attempt.id} className={attempt.passed ? 'is-passed' : ''}>
                <Icon name={attempt.passed ? 'award' : 'refresh'} size={18} />
                <strong>{attempt.score}%</strong>
                <small>
                  {text.attemptDate}:{' '}
                  {new Intl.DateTimeFormat(intlLocale(language), { dateStyle: 'medium' }).format(
                    new Date(attempt.submittedAt),
                  )}
                </small>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
