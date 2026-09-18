import { useEffect, useMemo, useRef, useState } from 'react';
import useDialogFocus from '../shared/hooks/useDialogFocus';
import { Link, useParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useLanguage } from '../i18n/LanguageContext';
import { getAssessment, scoreAssessment } from '../features/assessment/data/demoAssessments';
import { saveAssessmentResult } from '../features/assessment/model/assessmentResult';
import { isDemoMode } from '../shared/api/repository';
import { lmsApi } from '../shared/api/lmsApi';
import { getApiError } from '../shared/api/client';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import AssessmentIntro from '../features/assessment/components/AssessmentIntro';
import AssessmentQuiz from '../features/assessment/components/AssessmentQuiz';
import AssessmentResults from '../features/assessment/components/AssessmentResults';

const copy = {
  en: {
    eyebrow: 'Course assessment',
    title: 'Check your understanding',
    intro: 'A focused practice check with clear feedback after submission.',
    questions: 'Questions',
    minutes: 'Estimated minutes',
    pass: 'Passing score',
    start: 'Start assessment',
    resume: 'Resume assessment',
    back: 'Back to progress',
    question: 'Question {current} of {total}',
    answered: '{count} answered',
    previous: 'Previous',
    next: 'Next question',
    review: 'Review answers',
    submit: 'Submit assessment',
    unanswered: 'Unanswered',
    confirmTitle: 'Submit your answers?',
    confirmText: 'You answered {answered} of {total} questions. You can review before submitting.',
    cancel: 'Keep reviewing',
    confirm: 'Submit now',
    results: 'Assessment result',
    passed: 'You passed',
    needsWork: 'Keep practicing',
    score: 'Your score',
    correct: 'correct answers',
    retry: 'Try again',
    course: 'Return to course',
    weak: 'Topics to review',
    allStrong: 'Strong work across every topic.',
    reviewAnswers: 'Answer review',
    yourAnswer: 'Your answer',
    correctAnswer: 'Correct answer',
    explanation: 'Why',
    saved: 'Draft synced securely.',
    saving: 'Saving draft…',
    timeLeft: 'Time remaining',
    attempts: 'Recent attempts',
    attemptDate: 'Submitted',
    unavailable: 'No assessment is available for this course yet.',
  },
  ar: {
    eyebrow: 'تقييم الدورة',
    title: 'اختبر فهمك',
    intro: 'تدريب مركز مع ملاحظات واضحة بعد التسليم.',
    questions: 'أسئلة',
    minutes: 'دقائق تقريبية',
    pass: 'درجة النجاح',
    start: 'ابدأ التقييم',
    resume: 'استكمل التقييم',
    back: 'العودة إلى التقدم',
    question: 'السؤال {current} من {total}',
    answered: 'تمت إجابة {count}',
    previous: 'السابق',
    next: 'السؤال التالي',
    review: 'راجع الإجابات',
    submit: 'سلّم التقييم',
    unanswered: 'لم تتم الإجابة',
    confirmTitle: 'هل تريد تسليم إجاباتك؟',
    confirmText: 'أجبت عن {answered} من {total} أسئلة. يمكنك المراجعة قبل التسليم.',
    cancel: 'متابعة المراجعة',
    confirm: 'سلّم الآن',
    results: 'نتيجة التقييم',
    passed: 'لقد نجحت',
    needsWork: 'واصل التدريب',
    score: 'درجتك',
    correct: 'إجابات صحيحة',
    retry: 'حاول مرة أخرى',
    course: 'العودة إلى الدورة',
    weak: 'موضوعات تحتاج مراجعة',
    allStrong: 'أداء قوي في جميع الموضوعات.',
    reviewAnswers: 'مراجعة الإجابات',
    yourAnswer: 'إجابتك',
    correctAnswer: 'الإجابة الصحيحة',
    explanation: 'التوضيح',
    saved: 'تمت مزامنة المسودة بأمان.',
    saving: 'جارٍ حفظ المسودة…',
    timeLeft: 'الوقت المتبقي',
    attempts: 'المحاولات الأخيرة',
    attemptDate: 'تاريخ التسليم',
    unavailable: 'لا يتوفر تقييم لهذه الدورة حتى الآن.',
  },
};

export default function CourseAssessment() {
  const { id } = useParams();
  const { language } = useLanguage();
  const { getCourseById } = useCatalog();
  const course = getCourseById(id);
  const demoAssessment = getAssessment(id);
  const t = copy[language] || copy.en;
  const storageKey = `lms_assessment_draft_${id}`;
  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [remoteAssessment, setRemoteAssessment] = useState(null);
  const [loadStatus, setLoadStatus] = useState(isDemoMode ? 'ready' : 'loading');
  const [error, setError] = useState('');
  const [serverResult, setServerResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const confirmationRef = useDialogFocus(confirming, () => {
    if (!submitting) setConfirming(false);
  });
  const [draft, setDraft] = useState(null);
  const [draftStatus, setDraftStatus] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(null);
  const submitRef = useRef(null);
  const autoSubmittedRef = useRef(false);
  const assessment = isDemoMode ? demoAssessment : remoteAssessment;

  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    setLoadStatus('loading');
    lmsApi
      .assessment(id)
      .then((data) => {
        if (active) {
          setRemoteAssessment(data);
          setDraft(data.draft);
          if (data.draft) {
            setAnswers(data.draft.answers || {});
            setIndex(data.draft.currentIndex || 0);
            setSecondsLeft(
              Math.max(
                0,
                Math.floor((new Date(data.draft.expiresAt).getTime() - Date.now()) / 1000),
              ),
            );
          }
          setLoadStatus('ready');
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiError(requestError));
          setLoadStatus('error');
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved) {
        setAnswers(saved.answers || {});
        setIndex(saved.index || 0);
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
  }, [storageKey]);
  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    if (isDemoMode) {
      localStorage.setItem(storageKey, JSON.stringify({ answers, index }));
      return undefined;
    }
    setDraftStatus('saving');
    const timer = window.setTimeout(
      () =>
        lmsApi
          .saveAssessmentDraft(id, { answers, current_index: index })
          .then((savedDraft) => {
            setDraft(savedDraft);
            setDraftStatus('saved');
          })
          .catch((requestError) => {
            setDraftStatus('error');
            setError(getApiError(requestError));
          }),
      500,
    );
    return () => window.clearTimeout(timer);
  }, [answers, index, phase, storageKey, id]);
  useEffect(() => {
    if (phase !== 'quiz' || !draft?.expiresAt) return undefined;
    const update = () =>
      setSecondsLeft(
        Math.max(0, Math.floor((new Date(draft.expiresAt).getTime() - Date.now()) / 1000)),
      );
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [phase, draft?.expiresAt]);
  useEffect(() => {
    if (phase === 'quiz' && secondsLeft === 0 && !submitting && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      submitRef.current?.();
    }
  }, [secondsLeft, phase, submitting]);
  const localResult = useMemo(
    () =>
      assessment && phase === 'results' && isDemoMode ? scoreAssessment(assessment, answers) : null,
    [assessment, answers, phase],
  );
  const result = serverResult || localResult;

  if (loadStatus === 'loading') return <LoadingState />;
  if (loadStatus === 'error') return <ErrorState message={error} />;
  if (!course)
    return <EmptyState message={language === 'ar' ? 'الدورة غير موجودة.' : 'Course not found.'} />;
  if (!assessment) return <EmptyState message={t.unavailable} />;
  const question = assessment.questions[index];
  const answeredCount = Object.keys(answers).length;
  const optionText = (item, optionIndex) =>
    language === 'ar' && item.optionsAr ? item.optionsAr[optionIndex] : item.options[optionIndex];
  const begin = async () => {
    setError('');
    if (!isDemoMode) {
      try {
        const savedDraft = await lmsApi.startAssessment(id);
        setDraft(savedDraft);
        setAnswers(savedDraft.answers || {});
        setIndex(savedDraft.currentIndex || 0);
        setSecondsLeft(
          Math.max(0, Math.floor((new Date(savedDraft.expiresAt).getTime() - Date.now()) / 1000)),
        );
      } catch (requestError) {
        setError(getApiError(requestError));
        return;
      }
    }
    autoSubmittedRef.current = false;
    setPhase('quiz');
  };
  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      if (isDemoMode) saveAssessmentResult(id, scoreAssessment(assessment, answers));
      else {
        const response = await lmsApi.submitAssessment(id, answers);
        const weakTopics = assessment.questions
          .filter((item) =>
            response.review?.some(
              (review) => review.questionId === item.id && !review.correct,
            ),
          )
          .map((item) => item.topic);
        setServerResult({
          ...response,
          percent: response.score,
          weakTopics: [...new Set(weakTopics)],
        });
      }
      setConfirming(false);
      setDraft(null);
      setPhase('results');
      localStorage.removeItem(storageKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (requestError) {
      setError(getApiError(requestError));
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
  };
  submitRef.current = submit;
  const retry = () => {
    setAnswers({});
    setIndex(0);
    setServerResult(null);
    setSecondsLeft(null);
    autoSubmittedRef.current = false;
    setPhase('intro');
  };

  return (
    <main className="assessment-page container page" aria-labelledby="assessment-title">
      <Link className="assessment-back" to={`/student-progress/${id}`}>
        <Icon name="arrow" size={16} className="back-directional-icon" />
        {t.back}
      </Link>
      {phase === 'intro' && (
        <AssessmentIntro
          assessment={assessment}
          course={course}
          language={language}
          text={t}
          draft={draft}
          onBegin={begin}
        />
      )}
      {phase === 'quiz' && (
        <AssessmentQuiz
          assessment={assessment}
          question={question}
          index={index}
          answers={answers}
          answeredCount={answeredCount}
          secondsLeft={secondsLeft}
          draftStatus={draftStatus}
          language={language}
          text={t}
          optionText={optionText}
          onIndexChange={setIndex}
          onAnswer={(questionId, optionIndex, multiple) =>
            setAnswers((previous) => {
              if (!multiple) return { ...previous, [questionId]: optionIndex };
              const selected = new Set(previous[questionId] || []);
              selected.has(optionIndex) ? selected.delete(optionIndex) : selected.add(optionIndex);
              return { ...previous, [questionId]: [...selected].sort((a, b) => a - b) };
            })
          }
          onConfirm={() => setConfirming(true)}
        />
      )}
      {phase === 'results' && result && (
        <AssessmentResults
          result={result}
          assessment={assessment}
          answers={answers}
          serverResult={serverResult}
          demo={isDemoMode}
          language={language}
          text={t}
          courseId={id}
          optionText={optionText}
          onRetry={retry}
        />
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {confirming && (
        <div className="assessment-dialog-backdrop" onMouseDown={() => { if (!submitting) setConfirming(false); }}>
          <div
            ref={confirmationRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-dialog-title"
            className="assessment-dialog"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <span>
              <Icon name="check" />
            </span>
            <h2 id="submit-dialog-title">{t.confirmTitle}</h2>
            <p>
              {t.confirmText
                .replace('{answered}', answeredCount)
                .replace('{total}', assessment.questions.length)}
            </p>
            <div>
              <button
                className="button button-secondary"
                disabled={submitting}
                onClick={() => setConfirming(false)}
              >
                {t.cancel}
              </button>
              <button className="button button-primary" disabled={submitting} onClick={submit}>
                {submitting ? '…' : t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
