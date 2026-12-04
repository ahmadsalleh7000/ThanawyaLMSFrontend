import { Link } from 'react-router-dom';
import ExamAttemptNotice from './ExamAttemptNotice';
import Icon from '../../../shared/ui/Icon';
import '../../../styles/learning-art.css';

export default function AssessmentResults({
  result,
  assessment,
  answers,
  serverResult,
  demo,
  language,
  text,
  courseId,
  returnUrl,
  optionText,
  onRetry,
  policy,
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
        {/* The number is drawn by CSS from data-score, so the page holds the score text once. */}
        <div
          className="assessment-score-ring"
          style={{ '--score': result.percent }}
          data-score={`${result.percent}%`}
          aria-hidden="true"
        />
      </header>
      <div className="assessment-result-actions">
        {text.allAssessments && (
          <Link to="/my-assessments" className="button button-secondary">
            {text.allAssessments}
          </Link>
        )}
        <button
          disabled={policy?.canAttempt === false}
          type="button"
          className="button button-secondary"
          onClick={onRetry}
        >
          <Icon name="refresh" size={16} />
          {text.retry}
        </button>
        {result.certificateId ? (
          <Link className="button button-primary" to={`/certificate/${courseId}`}>
            {language === 'ar' ? 'عرض الشهادة' : 'View certificate'}
            <Icon name="award" size={16} />
          </Link>
        ) : (
          <Link className="button button-primary" to={returnUrl || `/course-player/${courseId}`}>
            {text.course}
            <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
        )}
      </div>
      <ExamAttemptNotice policy={policy} language={language} />
      {result.reviewAllowed === false && <p>{text.reviewHidden}</p>}
      {result.reviewAllowed !== false && (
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
      )}
      {result.reviewAllowed !== false && (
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
                      {chosen === undefined
                        ? text.unanswered
                        : ['short_answer', 'fill_in_blank'].includes(item.type)
                          ? chosen
                          : Array.isArray(chosen)
                            ? chosen.map((option) => optionText(item, option)).join(', ')
                            : optionText(item, chosen)}
                    </strong>
                  </p>
                  {!correct && (
                    <p>
                      {text.correctAnswer}:{' '}
                      <strong>
                        {correctAnswer ||
                          (Array.isArray(correctOptions)
                            ? correctOptions.map((option) => optionText(item, option)).join(', ')
                            : optionText(item, correctOption))}
                      </strong>
                    </p>
                  )}
                  {explanation && (
                    <small>
                      {text.explanation}: {explanation}
                    </small>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </section>
  );
}
