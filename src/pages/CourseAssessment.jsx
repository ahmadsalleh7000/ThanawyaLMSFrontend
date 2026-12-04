import { useEffect, useMemo, useRef, useState } from 'react';
import useDialogFocus from '../shared/hooks/useDialogFocus';
import { Link, useParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useAuth } from '../features/auth';
import {
  draftKey,
  readStudentDraft,
  writeStudentDraft,
  removeStudentDraft,
} from '../shared/lib/studentDrafts';
import { useLanguage } from '../i18n/LanguageContext';
import { getAssessment, scoreAssessment } from '../features/assessment/data/demoAssessments';
import { saveAssessmentResult } from '../features/assessment/model/assessmentResult';
import { isDemoMode } from '../shared/api/repository';
import { lmsApi } from '../shared/api/lmsApi';
import { getApiError } from '../shared/api/client';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import useExamPolicy, { hasAnswer } from '../features/assessment/model/useExamPolicy';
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
    allAssessments: 'My exams & quizzes',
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
    reviewHidden: 'Answer review is disabled for this assessment.',
    answerAll: 'Answer every question before submitting.',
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
    allAssessments: 'اختباراتي وامتحاناتي',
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
    reviewHidden: 'مراجعة الإجابات غير متاحة لهذا الاختبار.',
    answerAll: 'أجب عن كل الأسئلة قبل التسليم.',
    unavailable: 'لا يتوفر تقييم لهذه الدورة حتى الآن.',
  },
};

// The server sends the seconds left; turn them into a deadline on this phone's clock, so a
// phone set to the wrong time cannot end (and auto-submit) an exam early.
const onPhoneClock = (draft) =>
  draft && Number.isFinite(draft.secondsLeft)
    ? { ...draft, expiresAt: new Date(Date.now() + draft.secondsLeft * 1000).toISOString() }
    : draft;

export default function CourseAssessment({ practiceContext }) {
  const { id: routeId } = useParams();
  const id = practiceContext?.courseId || routeId;
  const lessonId = practiceContext?.lessonId;
  const trainingId = practiceContext?.trainingId;
  const practiceMode = Boolean(trainingId);
  const demo = isDemoMode && !practiceMode;
  const { language, t: translate } = useLanguage();
  const { user } = useAuth();
  const { getCourseById } = useCatalog();
  const course = getCourseById(id);
  const demoAssessment = getAssessment(id);
  const baseText = copy[language] || copy.en;
  const t = practiceMode
    ? {
        ...baseText,
        eyebrow: language === 'ar' ? 'تدريب الدرس' : 'Lesson quiz',
        start: language === 'ar' ? 'ابدأ التدريب' : 'Start quiz',
        resume: language === 'ar' ? 'استكمل التدريب' : 'Resume quiz',
        back: language === 'ar' ? 'العودة للدرس' : 'Back to lesson',
        intro: '',
      }
    : baseText;
  const returnUrl = practiceMode
    ? `/course-player/${id}?lesson=${encodeURIComponent(lessonId)}&tab=practice`
    : `/student-progress/${id}`;
  const storageKey = `lms_assessment_draft_${id}${practiceMode ? `_practice_${trainingId}` : ''}`;
  const recoveryKey = draftKey(user?.id, 'assessment', `${id}:${trainingId || 'exam'}`);
  const [retryRevision, setRetryRevision] = useState(0);
  const [phase, setPhase] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [remoteAssessment, setRemoteAssessment] = useState(null);
  const [loadStatus, setLoadStatus] = useState(demo ? 'ready' : 'loading');
  const [error, setError] = useState('');
  const [serverResult, setServerResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const confirmationRef = useDialogFocus(confirming, () => {
    if (!submitting) setConfirming(false);
  });
  const [draft, setDraft] = useState(null);
  const [draftStatus, setDraftStatus] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(null);
  const expired = secondsLeft === 0;
  const draftId = draft?.id;
  const submitRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());
  const autoSubmittedRef = useRef(false);
  const assessment = demo ? demoAssessment : remoteAssessment;
  const api = useMemo(() => {
    const server = practiceMode
      ? {
          load: () => lmsApi.lessonPractice(id, lessonId, trainingId),
          start: () => lmsApi.startLessonPractice(id, lessonId, trainingId),
          save: (details) => lmsApi.saveLessonPracticeDraft(id, lessonId, trainingId, details),
          submit: (values, draftId) =>
            lmsApi
              .submitLessonPractice(id, lessonId, trainingId, values, draftId)
              .then((data) => data.result),
        }
      : {
          load: () => lmsApi.assessment(id),
          start: () => lmsApi.startAssessment(id),
          save: (details) => lmsApi.saveAssessmentDraft(id, details),
          submit: (values, draftId) => lmsApi.submitAssessment(id, values, draftId),
        };
    return {
      ...server,
      load: () => server.load().then((data) => ({ ...data, draft: onPhoneClock(data.draft) })),
      start: () => server.start().then(onPhoneClock),
      save: (details) => server.save(details).then(onPhoneClock),
    };
  }, [id, lessonId, trainingId, practiceMode]);
  const configuredPolicy = serverResult?.policy || assessment?.policy;
  const policy = useExamPolicy(
    draft && !serverResult && configuredPolicy
      ? { ...configuredPolicy, canAttempt: true, blockedReason: null, retryAvailableAt: null }
      : configuredPolicy,
  );

  useEffect(() => {
    if (demo) return;
    let active = true;
    setLoadStatus('loading');
    api
      .load()
      .then((data) => {
        if (active) {
          setRemoteAssessment(data);
          setDraft(data.draft);
          if (data.draft) {
            const local = readStudentDraft(recoveryKey);
            const recover = local?.draftId === data.draft.id && local.pending;
            setAnswers(recover ? local.answers : data.draft.answers || {});
            setIndex(recover ? local.index : data.draft.currentIndex || 0);
            setDraftStatus(recover ? 'error' : 'saved');
            setSecondsLeft(
              data.draft.expiresAt
                ? Math.max(
                    0,
                    Math.floor((new Date(data.draft.expiresAt).getTime() - Date.now()) / 1000),
                  )
                : null,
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
  }, [api, demo, recoveryKey]);

  useEffect(() => {
    if (!demo) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved) {
        setAnswers(saved.answers || {});
        setIndex(saved.index || 0);
      }
    } catch {
      localStorage.removeItem(storageKey);
      removeStudentDraft(recoveryKey);
    }
  }, [storageKey, demo, recoveryKey]);
  useEffect(() => {
    if (phase !== 'quiz' || submitting || expired || starting) return undefined;
    if (demo) {
      localStorage.setItem(storageKey, JSON.stringify({ answers, index }));
      return undefined;
    }
    let active = true;
    writeStudentDraft(recoveryKey, { draftId, answers, index, pending: true });
    setDraftStatus('saving');
    // Wait for a typing pause: a save per keystroke would hit the server's 120-per-minute limit.
    const timer = window.setTimeout(() => {
      const request = saveQueueRef.current
        .catch(() => {})
        .then(() => {
          if (!active) return null;
          return api.save({ answers, current_index: index, draft_id: draftId });
        });
      saveQueueRef.current = request;
      request
        .then((savedDraft) => {
          if (!active || !savedDraft) return;
          setDraft(savedDraft);
          writeStudentDraft(recoveryKey, {
            draftId: savedDraft.id,
            answers,
            index,
            pending: false,
          });
          setDraftStatus('saved');
          setError('');
        })
        .catch((requestError) => {
          if (!active) return;
          setDraftStatus('error');
          setError(getApiError(requestError));
        });
    }, 800);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    answers,
    index,
    phase,
    storageKey,
    api,
    demo,
    submitting,
    expired,
    starting,
    draftId,
    recoveryKey,
    retryRevision,
  ]);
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
  useEffect(() => {
    const retry = () => setRetryRevision((value) => value + 1);
    window.addEventListener('online', retry);
    const timer = window.setInterval(() => {
      if (phase === 'quiz' && draftStatus === 'error') retry();
    }, 5000);
    return () => {
      window.removeEventListener('online', retry);
      window.clearInterval(timer);
    };
  }, [phase, draftStatus]);
  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    const warn = (event) => {
      if (draftStatus !== 'saved') {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [phase, draftStatus]);
  const localResult = useMemo(
    () => (assessment && phase === 'results' && demo ? scoreAssessment(assessment, answers) : null),
    [assessment, answers, phase, demo],
  );
  const result = serverResult || localResult;

  if (loadStatus === 'loading') return <LoadingState />;
  if (loadStatus === 'error')
    return (
      <ErrorState
        message={error}
        action={{ to: '/my-courses', label: translate('backToMyCourses') }}
      />
    );
  if (!course)
    return <EmptyState message={language === 'ar' ? 'الدورة غير موجودة.' : 'Course not found.'} />;
  if (!assessment?.questions?.length) return <EmptyState message={t.unavailable} />;
  const question = assessment.questions[index];
  const answeredCount = assessment.questions.filter((item) => hasAnswer(answers[item.id])).length;
  const optionText = (item, optionIndex) =>
    language === 'ar' && item.optionsAr ? item.optionsAr[optionIndex] : item.options[optionIndex];
  const begin = async () => {
    if (starting || policy?.canAttempt === false) return;
    setStarting(true);
    setError('');
    if (!demo) {
      try {
        const savedDraft = await api.start();
        // Start freezes the delivered questions. Refresh them before rendering in
        // case the teacher changed the quiz between the introduction and start.
        setRemoteAssessment(await api.load());
        setDraft(savedDraft);
        const local = readStudentDraft(recoveryKey);
        const recover = local?.draftId === savedDraft.id && local.pending;
        setAnswers(recover ? local.answers : savedDraft.answers || {});
        setIndex(recover ? local.index : savedDraft.currentIndex || 0);
        setSecondsLeft(
          savedDraft.expiresAt
            ? Math.max(
                0,
                Math.floor((new Date(savedDraft.expiresAt).getTime() - Date.now()) / 1000),
              )
            : null,
        );
      } catch (requestError) {
        setError(getApiError(requestError));
        setStarting(false);
        return;
      }
    }
    autoSubmittedRef.current = false;
    setStarting(false);
    setPhase('quiz');
  };
  const submit = async () => {
    if (submitting) return;
    if (
      assessment.requireAllAnswers &&
      answeredCount < assessment.questions.length &&
      secondsLeft !== 0
    ) {
      setError(t.answerAll);
      setConfirming(false);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      if (demo) saveAssessmentResult(id, scoreAssessment(assessment, answers));
      else {
        await saveQueueRef.current.catch(() => {});
        const response = await api.submit(answers, draft?.id);
        if (response.answers) setAnswers(response.answers);
        setRemoteAssessment((current) => ({ ...current, policy: response.policy }));
        const weakTopics = assessment.questions
          .filter((item) =>
            response.review?.some((review) => review.questionId === item.id && !review.correct),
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
      removeStudentDraft(recoveryKey);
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
      <Link className="assessment-back" to={returnUrl}>
        <Icon name="arrow" size={16} className="back-directional-icon" />
        {t.back}
      </Link>
      {phase === 'intro' && (
        <AssessmentIntro
          assessment={assessment}
          course={course}
          language={language}
          text={
            practiceMode && assessment
              ? {
                  ...t,
                  title: (language === 'ar' ? assessment.title : assessment.titleEn) || t.title,
                  intro:
                    (language === 'ar' ? assessment.instructions : assessment.instructionsEn) || '',
                }
              : t
          }
          draft={draft}
          policy={policy}
          starting={starting}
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
          onIndexChange={async (nextIndex) => {
            if (starting) return;
            if (!demo && assessment.allowQuestionNavigation === false) {
              setStarting(true);
              try {
                await saveQueueRef.current.catch(() => {});
                const navigationSave = api.save({
                  answers,
                  current_index: nextIndex,
                  draft_id: draft?.id,
                });
                saveQueueRef.current = navigationSave;
                const saved = await navigationSave;
                setDraft(saved);
              } catch (requestError) {
                setError(getApiError(requestError));
                setStarting(false);
                return;
              }
              setStarting(false);
            }
            writeStudentDraft(recoveryKey, { draftId, answers, index: nextIndex, pending: true });
            setIndex(nextIndex);
          }}
          moving={starting || submitting}
          onAnswer={(questionId, optionIndex, multiple) => {
            const previous = answers;
            let value = optionIndex;
            if (multiple) {
              const selected = new Set(previous[questionId] || []);
              selected.has(optionIndex) ? selected.delete(optionIndex) : selected.add(optionIndex);
              value = [...selected].sort((a, b) => a - b);
            }
            const next = { ...previous, [questionId]: value };
            writeStudentDraft(recoveryKey, { draftId, answers: next, index, pending: true });
            setDraftStatus('saving');
            setAnswers(next);
          }}
          onConfirm={() => setConfirming(true)}
        />
      )}
      {phase === 'results' && result && (
        <AssessmentResults
          result={result}
          assessment={assessment}
          answers={answers}
          serverResult={serverResult}
          demo={demo}
          language={language}
          text={t}
          courseId={id}
          returnUrl={practiceMode ? returnUrl : undefined}
          optionText={optionText}
          onRetry={retry}
          policy={policy}
        />
      )}
      {phase === 'quiz' && !demo && (
        <p role="status">
          {language === 'ar'
            ? 'تُحتسب الإجابات المحفوظة على الخادم قبل انتهاء الوقت فقط. إذا تعذرت المزامنة، احتفظ بهذه الصفحة مفتوحة حتى يعود الاتصال.'
            : 'Only answers saved to the server before the deadline count. If syncing fails, keep this page open until your connection returns.'}
        </p>
      )}
      {draftStatus === 'error' && phase === 'quiz' && (
        <button
          className="button button-secondary"
          onClick={() => setRetryRevision((value) => value + 1)}
        >
          {language === 'ar' ? 'إعادة مزامنة الإجابات' : 'Retry answer sync'}
        </button>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {confirming && (
        <div
          className="assessment-dialog-backdrop"
          onMouseDown={() => {
            if (!submitting) setConfirming(false);
          }}
        >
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
