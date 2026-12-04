import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';

export default function AssessmentResults({
  result,
  assessment,
  answers,
  serverResult,
  demo,
  language,
  text,
  courseId,
  optionText,
  onRetry,
}) {
  return (
    <section className="assessment-results">
      <header className={result.passed ? 'is-passed' : ''}>
        <span>
          <Icon name={result.passed ? 'award' : 'book'} size={28} />
        </span>
        <div>
          <small>{text.results}</small>
          <h1 id="assessment-title">{result.passed ? text.passed : text.needsWork}</h1>
          <p>
            {text.score}: <strong>{result.percent}%</strong> · {result.correct}/{result.total}{' '}
            {text.correct}
          </p>
        </div>
        {/* Decorative: the score is already announced in the paragraph above. */}
        <div
          className="assessment-score-ring"
          style={{ '--score': result.percent }}
          aria-hidden="true"
        >
          <strong>{result.percent}%</strong>
        </div>
      </header>
      <div className="assessment-result-actions">
        <button type="button" className="button button-secondary" onClick={onRetry}>
          <Icon name="refresh" size={16} />
          {text.retry}
        </button>
        {result.certificateId ? (
          <Link className="button button-primary" to={`/certificate/${courseId}`}>
            {language === 'ar' ? 'عرض الشهادة' : 'View certificate'}
            <Icon name="award" size={16} />
          </Link>
        ) : (
          <Link className="button button-primary" to={`/course-player/${courseId}`}>
            {text.course}
            <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
        )}
      </div>
      <section className="assessment-weak">
        <h2>{text.weak}</h2>
        {result.weakTopics.length ? (
          <div>
            {result.weakTopics.map((topic) => (
              <span key={topic}>{topic}</span>
            ))}
          </div>
        ) : (
          <p>{text.allStrong}</p>
        )}
      </section>
      <section className="assessment-review">
        <h2>{text.reviewAnswers}</h2>
        {assessment.questions.map((item, index) => {
          const chosen = answers[item.id];
          const review = serverResult?.review?.find((entry) => entry.questionId === item.id);
          const correctOption = demo ? item.correct : review?.correctOption;
          const correctOptions = demo ? null : review?.correctOptions;
          const correctAnswer = demo ? null : review?.correctAnswer;
          const correct = demo ? chosen === correctOption : Boolean(review?.correct);
          const explanation = demo
            ? language === 'ar'
              ? item.explanationAr
              : item.explanation
            : language === 'ar'
              ? review?.explanationAr
              : review?.explanation;
          return (
            <article key={item.id} className={correct ? 'is-correct' : 'is-wrong'}>
              <span>{correct ? '✓' : '!'}</span>
              <div>
                <h3>
                  {index + 1}. {language === 'ar' ? item.promptAr : item.prompt}
                </h3>
                <p>
                  {text.yourAnswer}:{' '}
                  <strong>
                    {chosen === undefined ? text.unanswered : Array.isArray(chosen) ? chosen.map((option) => optionText(item, option)).join(', ') : optionText(item, chosen)}
                  </strong>
                </p>
                {!correct && (
                  <p>
                    {text.correctAnswer}: <strong>{correctAnswer || (Array.isArray(correctOptions) ? correctOptions.map((option) => optionText(item, option)).join(', ') : optionText(item, correctOption))}</strong>
                  </p>
                )}
                <small>
                  {text.explanation}: {explanation}
                </small>
              </div>
            </article>
          );
        })}
      </section>
    </section>
  );
}
