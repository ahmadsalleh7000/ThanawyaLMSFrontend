import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import { formatLocalizedDate } from '../shared/lib/formatLocale';
import '../styles/learning-art.css';

export default function AssessmentReview() {
  const { type, examId, attemptId } = useParams();
  const { language } = useLanguage();
  const ar = language === 'ar';
  const loader = useCallback(
    () => lmsApi.assessmentReview(type, examId, attemptId),
    [type, examId, attemptId],
  );
  const { status, data, error, reload } = useAsyncResource(loader);
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const showAnswer = (question, value) => {
    if (value === null || value === undefined || value === '')
      return ar ? 'دون إجابة' : 'Unanswered';
    if (['short_answer', 'fill_in_blank'].includes(question.type)) return value;
    const options = ar ? question.optionsAr || question.options : question.options;
    return Array.isArray(value) ? value.map((index) => options[index]).join('، ') : options[value];
  };
  return (
    <main className="container page assessment-page">
      <Link to="/my-assessments/results">{ar ? 'النتائج والسجل' : 'Results & history'}</Link>
      <h1>{ar ? 'مراجعة المحاولة' : 'Attempt review'}</h1>
      <h2>{ar ? data.course.title : data.course.titleEn}</h2>
      <p>
        <time>
          {formatLocalizedDate(data.submittedAt, language, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </time>{' '}
        · {data.result.score}% ·{' '}
        {data.result.passed ? (ar ? 'ناجح' : 'Passed') : ar ? 'يحتاج مراجعة' : 'Needs review'}
      </p>
      {data.feedback && <p className="course-detail-card">{data.feedback}</p>}
      {!data.result.reviewAllowed && (
        <p role="status">
          {ar
            ? 'لا يسمح المعلم بمراجعة الإجابات لهذا التقييم.'
            : 'Your teacher has disabled answer review for this assessment.'}
        </p>
      )}
      {data.result.reviewAllowed && (
        <section className="assessment-review">
          {data.questions.map((question, index) => {
            const review = data.result.review.find((item) => item.questionId === question.id);
            return (
              <article key={question.id} className={review?.correct ? 'is-correct' : 'is-wrong'}>
                <h3>
                  {index + 1}. {ar ? question.promptAr || question.prompt : question.prompt}
                </h3>
                <p>
                  {ar ? 'إجابتك: ' : 'Your answer: '}
                  {showAnswer(question, data.result.answers[question.id])}
                </p>
                <p>
                  {review?.correct
                    ? ar
                      ? 'إجابة صحيحة'
                      : 'Correct'
                    : (ar ? 'الإجابة الصحيحة: ' : 'Correct answer: ') +
                      showAnswer(
                        question,
                        review?.correctAnswer ?? review?.correctOptions ?? review?.correctOption,
                      )}
                </p>
                {(ar ? review?.explanationAr : review?.explanation) && (
                  <p>{ar ? review.explanationAr : review.explanation}</p>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
