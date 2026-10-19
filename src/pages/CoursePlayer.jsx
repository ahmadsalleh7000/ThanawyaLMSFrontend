import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useDialogFocus from '../shared/hooks/useDialogFocus';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import LessonMedia from '../features/learning/components/LessonMedia';
import { playerCopy } from '../features/learning/i18n/playerCopy';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import Icon from '../shared/ui/Icon';
import { lmsApi } from '../shared/api/lmsApi';
import {
  canSaveResourceOffline,
  saveResourceOffline,
} from '../features/learning/model/offlineResources';
import { getSafeHttpUrl, navigateToSafeUrl } from '../shared/lib/safeUrl';
import CourseCurriculumSidebar from '../features/learning/components/CourseCurriculumSidebar';
import LearningWorkspaceSummary from '../features/learning/components/LearningWorkspaceSummary';
import LessonAssignments from '../features/learning/components/LessonAssignments';
import LessonFeedback from '../features/learning/components/LessonFeedback';
import CourseDiscussion from '../features/learning/components/CourseDiscussion';
import LessonDiscussion from '../features/learning/components/LessonDiscussion';
import '../styles/course-player.css';
import '../styles/lesson-assignments.css';
import '../styles/lesson-feedback.css';
import '../styles/lesson-discussion.css';

const sectionLabels = {
  heading: 'sectionHeading',
  paragraph: 'sectionParagraph',
  introduction: 'sectionIntroduction',
  objectives: 'sectionObjectives',
  key_terms: 'sectionKeyTerms',
  definition: 'sectionDefinition',
  explanation: 'sectionExplanation',
  important_note: 'sectionImportantNote',
  common_mistake: 'sectionCommonMistake',
  example: 'sectionExample',
  worked_example: 'sectionWorkedExample',
  comparison: 'sectionComparison',
  formula: 'sectionFormula',
  table: 'sectionTable',
  image: 'sectionImage',
  code: 'sectionCode',
  activity: 'sectionActivity',
  question: 'sectionQuestion',
  question_group: 'sectionQuestionGroup',
  summary: 'sectionSummary',
  challenge: 'sectionChallenge',
  answer_key: 'sectionAnswerKey',
};

const lessonDurationMinutes = (lesson) => {
  const numericDuration = Number(lesson?.durationMinutes);
  if (Number.isFinite(numericDuration)) return numericDuration;

  const duration = String(lesson?.duration || '');
  const hours = duration.match(/(\d+(?:\.\d+)?)\s*h/i);
  const minutes = duration.match(/(\d+)\s*m/i);

  if (hours || minutes) {
    return Math.round(Number(hours?.[1] || 0) * 60) + Number(minutes?.[1] || 0);
  }

  const fallback = Number.parseInt(duration, 10);
  return Number.isFinite(fallback) ? fallback : 0;
};

function LessonSectionBlock({ section, t }) {
  const title = section.title || t(sectionLabels[section.type] || 'sectionContent');
  const text = section.content?.text || '';
  const items = Array.isArray(section.content?.items) ? section.content.items : [];
  const commonMistake = section.content?.common_mistake || {};
  const workedExample = section.content?.worked_example || {};
  const codeExample = section.content?.code_example || {};
  const formula = section.content?.formula || '';
  const tableRows = Array.isArray(section.content?.table?.rows) ? section.content.table.rows : [];
  const image = section.content?.image || {};
  const question = section.content?.question || {};
  const questionGroup = Array.isArray(section.content?.question_group?.questions)
    ? section.content.question_group.questions
    : [];
  const codeBody = codeExample.code || text;
  const isCallout = [
    'definition',
    'important_note',
    'common_mistake',
    'example',
    'worked_example',
    'activity',
    'question',
    'question_group',
    'challenge',
    'answer_key',
  ].includes(section.type);

  if (section.type === 'page_break') return null;

  return (
    <section
      id={section.anchor}
      className={`lesson-section-block ${isCallout ? 'is-callout' : ''} is-${section.type}`}
    >
      <h3 dir="auto">{title}</h3>
      {section.type === 'image' && image.url ? (
        <figure className={`lesson-image is-${image.alignment || 'center'}`}>
          <img src={getSafeHttpUrl(image.url)} alt={image.alt || title} loading="lazy" />
          {image.caption && <figcaption dir="auto">{image.caption}</figcaption>}
        </figure>
      ) : section.type === 'question' && (question.prompt || question.options?.length) ? (
        <div className="lesson-question">
          {question.type && (
            <span className="lesson-question-type">{question.type.replaceAll('_', ' ')}</span>
          )}
          {question.prompt && <p dir="auto">{question.prompt}</p>}
          {Array.isArray(question.options) && question.options.length > 0 && (
            <ul className="lesson-question-options">
              {question.options.map((option, index) => (
                <li key={`${section.id}-option-${index}`} dir="auto">
                  {option}
                </li>
              ))}
            </ul>
          )}
          {(question.answer || question.explanation) && (
            <details className="lesson-question-answer">
              <summary>{t('answerKey')}</summary>
              {question.answer && (
                <div className="lesson-section-field">
                  <strong>{t('modelAnswer')}</strong>
                  <p dir="auto">{question.answer}</p>
                </div>
              )}
              {question.explanation && (
                <div className="lesson-section-field">
                  <strong>{t('answerExplanation')}</strong>
                  <p dir="auto">{question.explanation}</p>
                </div>
              )}
            </details>
          )}
        </div>
      ) : section.type === 'question_group' && questionGroup.length > 0 ? (
        <ol className="lesson-question-group">
          {questionGroup.map((item, index) => (
            <li key={`${section.id}-question-${index}`} dir="auto">
              {item.prompt}
            </li>
          ))}
        </ol>
      ) : ['table', 'comparison', 'key_terms'].includes(section.type) && tableRows.length > 0 ? (
        <>
          {text && <p dir="auto">{text}</p>}
          <div className="lesson-table-scroll">
            <table className="lesson-table">
              <tbody>
                {tableRows.map((row, rowIndex) => (
                  <tr key={`${section.id}-row-${rowIndex}`}>
                    {(Array.isArray(row) ? row : []).map((cell, cellIndex) =>
                      rowIndex === 0 ? (
                        <th key={`${rowIndex}-${cellIndex}`} dir="auto">
                          {cell}
                        </th>
                      ) : (
                        <td key={`${rowIndex}-${cellIndex}`} dir="auto">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : section.type === 'formula' && formula ? (
        <div className="lesson-formula" dir="ltr" role="math" aria-label={title}>
          <code>{formula}</code>
        </div>
      ) : section.type === 'code' ? (
        <>
          {codeExample.problem && (
            <div className="lesson-section-field">
              <strong>{t('codeProblem')}</strong>
              <p dir="auto">{codeExample.problem}</p>
            </div>
          )}
          {codeExample.logic && (
            <div className="lesson-section-field">
              <strong>{t('codeLogic')}</strong>
              <p dir="auto">{codeExample.logic}</p>
            </div>
          )}
          {codeBody && (
            <pre className="lesson-code" dir="ltr">
              <code>{codeBody}</code>
            </pre>
          )}
          {codeExample.explanation && (
            <div className="lesson-section-field">
              <strong>{t('codeExplanation')}</strong>
              <p dir="auto">{codeExample.explanation}</p>
            </div>
          )}
          {codeExample.expected_output && (
            <div className="lesson-section-field">
              <strong>{t('codeExpectedOutput')}</strong>
              <pre className="lesson-code is-output" dir="ltr">
                <code>{codeExample.expected_output}</code>
              </pre>
            </div>
          )}
          {codeExample.try_it && (
            <div className="lesson-section-field">
              <strong>{t('codeTryIt')}</strong>
              <p dir="auto">{codeExample.try_it}</p>
            </div>
          )}
        </>
      ) : section.type === 'worked_example' &&
        Object.values(workedExample).some((value) => Boolean(value)) ? (
        <div className="lesson-section-fields">
          {[
            ['problem', 'workedProblem'],
            ['thinking', 'workedThinking'],
            ['solution', 'workedSolution'],
            ['explanation', 'workedExplanation'],
            ['key_lesson', 'workedKeyLesson'],
          ].map(([field, label]) =>
            workedExample[field] ? (
              <div className="lesson-section-field" key={field}>
                <strong>{t(label)}</strong>
                <p dir="auto">{workedExample[field]}</p>
              </div>
            ) : null,
          )}
        </div>
      ) : section.type === 'common_mistake' && commonMistake.mistake ? (
        <div className="lesson-section-fields">
          <div className="lesson-section-field">
            <strong>{t('mistake')}</strong>
            <p dir="auto">{commonMistake.mistake}</p>
          </div>
          {commonMistake.correction && (
            <div className="lesson-section-field">
              <strong>{t('correction')}</strong>
              <p dir="auto">{commonMistake.correction}</p>
            </div>
          )}
        </div>
      ) : (
        text && <p dir="auto">{text}</p>
      )}
      {items.length > 0 && (
        <ul>
          {items.map((item, index) => (
            <li key={`${section.id}-${index}`} dir="auto">
              {item}
            </li>
          ))}
        </ul>
      )}
      {['activity', 'question', 'question_group', 'challenge'].includes(section.type) && (
        <div className="lesson-answer-prompt" aria-hidden="true">
          <span />
          <span />
        </div>
      )}
    </section>
  );
}

export default function CoursePlayer() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t: translate, language } = useLanguage();
  const t = useCallback(
    (key, values = {}) => {
      const template = playerCopy[language]?.[key] ?? translate(key);
      return Object.entries(values).reduce(
        (result, [name, value]) => result.replace(`{${name}}`, value),
        template,
      );
    },
    [language, translate],
  );
  const { getCourseById } = useCatalog();
  const {
    completedLessons,
    lessonWorkspace,
    markLessonComplete,
    saveLessonWorkspace,
    getCourseProgress,
  } = useLearning();
  const catalogCourse = getCourseById(id);
  const [courseDetail, setCourseDetail] = useState(null);
  const course = courseDetail || catalogCourse;
  const [activeTab, setActiveTab] = useState('overview');
  const [curriculumOpen, setCurriculumOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches,
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [celebration, setCelebration] = useState('');
  const completionTriggerRef = useRef(null);
  const completionFocusRef = useRef(null);
  const closeCelebration = useCallback(() => {
    setCelebration('');
    window.requestAnimationFrame(() => completionTriggerRef.current?.focus());
  }, []);
  const celebrationRef = useDialogFocus(
    Boolean(celebration),
    closeCelebration,
    completionTriggerRef,
  );
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [noteStatus, setNoteStatus] = useState('');
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [pdfReaderUrl, setPdfReaderUrl] = useState('');
  const [pdfReaderState, setPdfReaderState] = useState('idle');
  const [pdfExpanded, setPdfExpanded] = useState(false);
  const [practice, setPractice] = useState(null);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceResult, setPracticeResult] = useState(null);
  const [practiceState, setPracticeState] = useState('idle');
  const curriculumRef = useRef(null);
  const toggleRef = useRef(null);
  const openedContentRef = useRef('');
  const pdfExpandButtonRef = useRef(null);

  useEffect(() => {
    let active = true;
    setCourseDetail(null);

    lmsApi
      .course(id)
      .then((data) => {
        if (active) setCourseDetail(data);
      })
      .catch(() => {
        if (active) setCourseDetail(null);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const requestedLesson = searchParams.get('lesson');
  const currentIndex = useMemo(() => {
    if (!course?.lessons?.length) return -1;
    const index = course.lessons.findIndex((lesson) => lesson.id === requestedLesson);
    return index >= 0 ? index : 0;
  }, [course, requestedLesson]);
  const currentLesson = currentIndex >= 0 ? course.lessons[currentIndex] : null;
  const workspaceKey = currentLesson ? `${course?.id}.${currentLesson.id}` : '';
  const currentWorkspace = lessonWorkspace[workspaceKey] || {};
  const persistWorkspace = useCallback(
    async (details, successMessage = '') => {
      setError('');
      try {
        const saved = await saveLessonWorkspace(course.id, currentLesson.id, details);
        if (successMessage)
          setNoteStatus(saved?.pendingSync ? t('noteSavedOffline') : successMessage);
      } catch (saveError) {
        setError(saveError.message || t('workspaceSaveFailed'));
      }
    },
    [course?.id, currentLesson?.id, saveLessonWorkspace, t],
  );

  useEffect(() => {
    if (!course?.lessons?.length) return;
    if (!course.lessons.some((lesson) => lesson.id === requestedLesson)) {
      setSearchParams({ lesson: course.lessons[0].id }, { replace: true });
    }
  }, [course, requestedLesson, setSearchParams]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)');
    const update = (event) => {
      setIsMobile(event.matches);
      setCurriculumOpen(!event.matches);
    };
    update(media);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isMobile || !curriculumOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const toggleButton = toggleRef.current;
    document.body.style.overflow = 'hidden';
    const firstLesson = curriculumRef.current?.querySelector('button');
    window.requestAnimationFrame(() => firstLesson?.focus());
    const close = (event) => {
      if (event.key === 'Escape') {
        setCurriculumOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = curriculumRef.current?.querySelectorAll('button:not([disabled]), a[href]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', close);
      toggleButton?.focus();
    };
  }, [curriculumOpen, isMobile]);

  const contentPdf = currentLesson?.contentPdf || {};
  const contentPdfUrl = getSafeHttpUrl(contentPdf.url);
  const hasPdfContent = Boolean(contentPdf?.enabled && (contentPdf.mediaId || contentPdfUrl));
  const pdfTitle =
    contentPdf.title || (currentLesson ? localizeContent(currentLesson, 'title', language) : '');
  const pdfDescription = contentPdf.description || t('lessonPdfDescription');
  const pdfFrameUrl = pdfReaderUrl
    ? `${pdfReaderUrl}${pdfReaderUrl.includes('#') ? '' : '#view=FitH'}`
    : '';
  const lessonPractice = currentLesson?.trainings?.find((training) => training.questionsCount > 0);
  const lessonPracticeId = lessonPractice?.id;
  const practiceAttempt = lessonPractice?.bestAttempt || null;
  const requestedTab = searchParams.get('tab');
  const requestedSolvePractice = searchParams.get('solvePractice');
  const solvePracticeMode =
    requestedTab === 'practice' && requestedSolvePractice === String(lessonPractice?.id);
  useEffect(() => {
    if (solvePracticeMode) return;
    let active = true;
    const refreshTrainingStatus = () => {
      if (document.visibilityState !== 'visible') return;
      lmsApi
        .course(id)
        .then((data) => {
          if (active) setCourseDetail(data);
        })
        .catch(() => {});
    };
    window.addEventListener('focus', refreshTrainingStatus);
    document.addEventListener('visibilitychange', refreshTrainingStatus);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshTrainingStatus);
      document.removeEventListener('visibilitychange', refreshTrainingStatus);
    };
  }, [id, solvePracticeMode]);
  const practiceSolveUrl = lessonPractice
    ? `/course-player/${course.id}?lesson=${currentLesson.id}&tab=practice&solvePractice=${lessonPractice.id}`
    : '';
  const learningState = currentLesson?.learningState || {};
  const completionRules = currentLesson?.completionRules || {};

  useEffect(() => {
    setActiveTab(
      requestedTab === 'practice' && lessonPracticeId
        ? 'practice'
        : hasPdfContent
          ? 'content'
          : 'overview',
    );
    setFeedback('');
    setError('');
    setTranscriptQuery('');
    setNote(currentWorkspace.note || '');
    setNoteStatus('');
    setPdfReaderUrl(contentPdf.mediaId ? '' : contentPdfUrl || '');
    setPdfReaderState(hasPdfContent && contentPdf.mediaId ? 'loading' : 'ready');
    setPdfExpanded(false);
    setPractice(null);
    setPracticeAnswers({});
    setPracticeResult(null);
    setPracticeState('idle');
    openedContentRef.current = '';
  }, [
    currentLesson?.id,
    currentWorkspace.note,
    hasPdfContent,
    contentPdf.mediaId,
    contentPdfUrl,
    lessonPracticeId,
    requestedTab,
  ]);

  useEffect(() => {
    if (!hasPdfContent || !contentPdf.mediaId) return undefined;
    let active = true;
    setPdfReaderUrl('');
    setPdfReaderState('loading');
    lmsApi
      .mediaAccess(contentPdf.mediaId)
      .then((media) => {
        if (!active) return;
        const safeUrl = getSafeHttpUrl(media.url);
        setPdfReaderUrl(safeUrl || '');
        setPdfReaderState(safeUrl ? 'ready' : 'error');
      })
      .catch(() => {
        if (active) setPdfReaderState('error');
      });

    return () => {
      active = false;
    };
  }, [hasPdfContent, contentPdf.mediaId]);

  useEffect(() => {
    if (!pdfExpanded) return undefined;
    const previousOverflow = document.body.style.overflow;
    const expandButton = pdfExpandButtonRef.current;
    document.body.style.overflow = 'hidden';
    const closeExpandedReader = (event) => {
      if (event.key === 'Escape') setPdfExpanded(false);
    };
    document.addEventListener('keydown', closeExpandedReader);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeExpandedReader);
      expandButton?.focus();
    };
  }, [pdfExpanded]);

  useEffect(() => {
    if (
      !hasPdfContent ||
      activeTab !== 'content' ||
      !currentLesson ||
      openedContentRef.current === currentLesson.id
    )
      return;
    openedContentRef.current = currentLesson.id;
    persistWorkspace({ content_opened: true }).catch(() => {});
  }, [activeTab, currentLesson, hasPdfContent, persistWorkspace]);

  useEffect(() => {
    if (
      !lessonPractice ||
      !solvePracticeMode ||
      activeTab !== 'practice' ||
      practice?.id === lessonPractice.id
    )
      return;
    setPracticeState('loading');
    lmsApi
      .lessonPractice(course.id, currentLesson.id, lessonPractice.id)
      .then((data) => {
        setPractice(data);
        setPracticeState('ready');
      })
      .catch(() => {
        setPracticeState('error');
      });
  }, [activeTab, course?.id, currentLesson?.id, lessonPractice, practice?.id, solvePracticeMode]);

  useEffect(() => {
    const navigateLessons = (event) => {
      if (!event.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
      const target =
        event.key === 'ArrowLeft'
          ? course?.lessons?.[currentIndex - 1]
          : event.key === 'ArrowRight'
            ? course?.lessons?.[currentIndex + 1]
            : null;
      if (target) {
        event.preventDefault();
        setSearchParams({ lesson: target.id });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    document.addEventListener('keydown', navigateLessons);
    return () => document.removeEventListener('keydown', navigateLessons);
  }, [course, currentIndex, setSearchParams]);

  if (!course) {
    return (
      <section className="container page learning-player-empty" role="status">
        <Icon name="search" size={30} />
        <h1>{translate('courseNotFound')}</h1>
        <Link to="/my-courses" className="button button-primary">
          {t('backToMyCourses')}
        </Link>
      </section>
    );
  }

  if (!currentLesson) {
    return (
      <section className="container page learning-player-empty" role="status">
        <Icon name="book" size={30} />
        <h1>{t('noLessonsTitle')}</h1>
        <p>{t('noLessonsDescription')}</p>
        <Link to="/my-courses" className="button button-primary">
          {t('backToMyCourses')}
        </Link>
      </section>
    );
  }

  const progress = getCourseProgress(course.id);
  const completedIds = completedLessons[course.id] ?? [];
  const currentCompleted = completedIds.includes(currentLesson.id);
  const allCompleted = completedIds.length >= course.lessons.length;
  const title = localizeContent(course, 'title', language);
  const lessonTitle = localizeContent(currentLesson, 'title', language);
  const transcript = localizeContent(currentLesson, 'transcript', language);
  const transcriptItems = Array.isArray(transcript) ? transcript : [];
  const lessonSections = Array.isArray(currentLesson.sections) ? currentLesson.sections : [];
  const lessonToc = lessonSections
    .filter((section) => section.type !== 'page_break')
    .map((section) => ({
      id: section.id,
      anchor: section.anchor,
      title: section.title || t(sectionLabels[section.type] || 'sectionContent'),
    }));
  const visibleTranscriptItems = transcriptQuery.trim()
    ? transcriptItems.filter((item) =>
        item
          .toLocaleLowerCase(language)
          .includes(transcriptQuery.trim().toLocaleLowerCase(language)),
      )
    : transcriptItems;
  const resources = [
    ...(Array.isArray(currentLesson.resources) ? currentLesson.resources : []),
    ...(currentLesson.media || [])
      .filter((item) => item.kind === 'resource')
      .map((item) => ({ ...item, private: true })),
  ];
  const previousLesson = course.lessons[currentIndex - 1];
  const nextLesson = course.lessons[currentIndex + 1];
  const remainingMinutes = course.lessons
    .slice(currentIndex)
    .filter((lesson) => !completedIds.includes(lesson.id))
    .reduce((total, lesson) => total + lessonDurationMinutes(lesson), 0);
  const contentOpened = Boolean(currentWorkspace.contentOpened || learningState.contentOpened);
  const practicePassed = Boolean(
    currentWorkspace.practicePassed || learningState.practicePassed || practiceResult?.passed,
  );
  const playbackSeconds = Math.max(
    Number(currentWorkspace.playbackSeconds || 0),
    Number(learningState.playbackSeconds || 0),
  );
  const minimumVideoSeconds = Number(completionRules.minimum_video_seconds || 0);
  const completionChecks = [
    {
      key: 'content',
      required: Boolean(completionRules.require_content_opened),
      done: contentOpened,
      label: t('completionOpenContent'),
    },
    {
      key: 'practice',
      required: Boolean(completionRules.require_practice_passed),
      done: practicePassed,
      label: t('completionPassPractice'),
    },
    {
      key: 'video',
      required: minimumVideoSeconds > 0,
      done: playbackSeconds >= minimumVideoSeconds,
      label: t('completionWatchVideo', { seconds: minimumVideoSeconds }),
    },
  ].filter((item) => item.required);
  const completionBlocked = completionChecks.some((item) => !item.done);
  const studySteps = [
    {
      key: 'content',
      label: t('studyStepContent'),
      done: !hasPdfContent || contentOpened,
      muted: !hasPdfContent,
      action: hasPdfContent ? () => setActiveTab('content') : null,
    },
    {
      key: 'practice',
      label: lessonPractice ? t('studyStepPractice') : t('studyNoPractice'),
      done: !lessonPractice || practicePassed,
      muted: !lessonPractice,
      action: lessonPractice ? () => setActiveTab('practice') : null,
    },
    {
      key: 'complete',
      label: t('studyStepComplete'),
      done: currentCompleted || !completionBlocked,
      muted: false,
      action: null,
    },
  ];

  const lessonAssignments = Array.isArray(currentLesson.assignments)
    ? currentLesson.assignments
    : Array.isArray(currentLesson.tasks)
      ? currentLesson.tasks
      : [];

  const selectLesson = (lessonId) => {
    setSearchParams({ lesson: lessonId });
    if (isMobile) setCurriculumOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completeLesson = async () => {
    if (currentCompleted) return;
    setBusy(true);
    setError('');
    try {
      const completion = await markLessonComplete(course.id, currentLesson.id);
      setFeedback(t('lessonCompletionSaved'));
      if (completion?.celebration) setCelebration(completion.celebration);
    } catch (completionError) {
      setError(completionError.message || t('lessonCompletionFailed'));
    } finally {
      setBusy(false);
    }
  };

  const submitPractice = async () => {
    if (!lessonPractice || practiceState === 'submitting') return;
    setPracticeState('submitting');
    setError('');
    try {
      const data = await lmsApi.submitLessonPractice(
        course.id,
        currentLesson.id,
        lessonPractice.id,
        practiceAnswers,
      );
      setPractice(data);
      setPracticeResult(data.result);
      setFeedback(data.result?.passed ? t('practicePassed') : t('practiceNeedsRetry'));
      setPracticeState('ready');
    } catch (practiceError) {
      setError(practiceError.message || t('practiceSubmitFailed'));
      setPracticeState('ready');
    }
  };

  const practicePanel = (
    <section className="learning-practice" aria-label={t('lessonPractice')}>
      {!solvePracticeMode && (
        <div
          className={`learning-practice-status ${practiceAttempt ? (practiceAttempt.passed ? 'is-solved is-passed' : 'is-needs-retry') : 'is-empty'}`}
          role="status"
        >
          <span className="learning-practice-status-icon" aria-hidden="true">
            <Icon
              name={practiceAttempt ? (practiceAttempt.passed ? 'award' : 'refresh') : 'help'}
              size={22}
            />
          </span>
          <div>
            <span>
              {practiceAttempt
                ? t(practiceAttempt.passed ? 'practicePassed' : 'practiceNeedsRetry')
                : language === 'ar'
                  ? 'لم تبدأ التدريب بعد'
                  : 'Training not started'}
            </span>
            <h2 dir="auto">{localizeContent(lessonPractice, 'title', language)}</h2>
            {practiceAttempt ? (
              <>
                <div className="learning-practice-earned-score">
                  <strong>{Math.round(practiceAttempt.score)}%</strong>
                  <span>{language === 'ar' ? 'أفضل درجة' : 'Best score'}</span>
                </div>
                <p>
                  {practiceAttempt.passed
                    ? language === 'ar'
                      ? 'أتممت التدريب بنجاح. يمكنك متابعة الدرس أو إعادة التدريب لتحسين درجتك.'
                      : 'You passed this training. Continue your lesson or try again to improve your score.'
                    : language === 'ar'
                      ? 'أكملت المحاولة ولم تصل إلى درجة النجاح بعد. راجع إجاباتك ثم حاول مرة أخرى.'
                      : 'You completed an attempt but have not reached the passing score yet. Review your answers and try again.'}
                </p>
              </>
            ) : (
              <p>
                {language === 'ar'
                  ? 'لم تحل أسئلة هذا التدريب بعد. افتح الأسئلة في تبويب مستقل عندما تكون جاهزاً.'
                  : 'You have not solved this training yet. Open the questions in a separate tab when you are ready.'}
              </p>
            )}
          </div>
          <a
            className="button button-primary"
            href={practiceSolveUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name={practiceAttempt ? 'refresh' : 'arrow'} size={17} />
            {practiceAttempt
              ? language === 'ar'
                ? 'إعادة التدريب'
                : 'Try again'
              : language === 'ar'
                ? 'ابدأ حل الأسئلة'
                : 'Start questions'}
          </a>
        </div>
      )}
      {solvePracticeMode && practiceState === 'loading' && (
        <div className="learning-media-status">{t('loadingPractice')}</div>
      )}
      {solvePracticeMode && practiceState === 'error' && (
        <div className="learning-media-status is-error" role="alert">
          <Icon name="check" size={30} />
          <strong>{t('practiceLoadFailed')}</strong>
          <p>{t('lessonMediaErrorDescription')}</p>
        </div>
      )}
      {solvePracticeMode && practice && (
        <>
          {(() => {
            const answeredCount = practice.questions.filter(
              (question) => practiceAnswers[question.id] !== undefined,
            ).length;
            const totalQuestions = practice.questions.length;
            const firstUnanswered = practice.questions.find(
              (question) => practiceAnswers[question.id] === undefined,
            );
            const correctCount = practiceResult?.review?.filter(
              (item) => item.selected === item.correctOption,
            ).length;
            const progressPercent = totalQuestions
              ? Math.round((answeredCount / totalQuestions) * 100)
              : 0;
            const labels =
              language === 'ar'
                ? {
                    progress: 'تقدم التدريب',
                    answered: 'تمت الإجابة',
                    unanswered: 'بانتظار الإجابة',
                    ready: 'جاهز للتصحيح',
                    choose: 'اختر إجابة واحدة',
                    correct: 'إجابة صحيحة',
                    wrong: 'تحتاج مراجعة',
                    submit: 'تصحيح التدريب',
                  }
                : {
                    progress: 'Practice progress',
                    answered: 'Answered',
                    unanswered: 'Waiting for answer',
                    ready: 'Ready to check',
                    choose: 'Choose one answer',
                    correct: 'Correct answer',
                    wrong: 'Needs review',
                    submit: 'Check practice',
                  };

            return (
              <>
                <header>
                  <div>
                    <span>{t('practiceBadge')}</span>
                    <h2 dir="auto">{localizeContent(practice, 'title', language)}</h2>
                    {localizeContent(practice, 'instructions', language) && (
                      <p dir="auto">{localizeContent(practice, 'instructions', language)}</p>
                    )}
                  </div>
                  <strong>{t('practicePassingScore', { score: practice.passingScore })}</strong>
                </header>
                <dl className="learning-training-summary">
                  <div>
                    <dt>{language === 'ar' ? 'الأسئلة' : 'Questions'}</dt>
                    <dd>{totalQuestions}</dd>
                  </div>
                  <div>
                    <dt>{labels.answered}</dt>
                    <dd>{answeredCount}</dd>
                  </div>
                  <div>
                    <dt>{language === 'ar' ? 'المتبقي' : 'Remaining'}</dt>
                    <dd>{totalQuestions - answeredCount}</dd>
                  </div>
                </dl>
                {practiceResult && (
                  <div
                    className={`learning-practice-result ${practiceResult.passed ? 'is-passed' : ''}`}
                    role="status"
                  >
                    <Icon name={practiceResult.passed ? 'award' : 'refresh'} size={28} />
                    <strong>{practiceResult.score}%</strong>
                    <div>
                      <span>
                        {t(practiceResult.passed ? 'practicePassed' : 'practiceNeedsRetry')}
                      </span>
                      {correctCount !== undefined && (
                        <small>
                          {language === 'ar'
                            ? `${correctCount} من ${totalQuestions} إجابات صحيحة`
                            : `${correctCount} of ${totalQuestions} answers correct`}
                        </small>
                      )}
                    </div>
                  </div>
                )}
                <div className="learning-practice-progress" aria-label={labels.progress}>
                  <div>
                    <strong>
                      {answeredCount}/{totalQuestions}
                    </strong>
                    <span>{answeredCount === totalQuestions ? labels.ready : labels.answered}</span>
                  </div>
                  <span
                    className="learning-practice-progress-track"
                    role="progressbar"
                    aria-label={labels.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                  >
                    <span style={{ width: `${progressPercent}%` }} />
                  </span>
                </div>
                <nav
                  className="learning-training-question-nav"
                  aria-label={language === 'ar' ? 'الأسئلة' : 'Questions'}
                >
                  {practice.questions.map((question, index) => {
                    const review = practiceResult?.review?.find(
                      (item) => item.questionId === question.id,
                    );
                    const answered = practiceAnswers[question.id] !== undefined;
                    const state = review
                      ? review.selected === review.correctOption
                        ? 'is-correct'
                        : 'is-wrong'
                      : answered
                        ? 'is-answered'
                        : '';
                    return (
                      <a
                        key={question.id}
                        href={`#training-question-${question.id}`}
                        className={state}
                        aria-label={`${language === 'ar' ? 'السؤال' : 'Question'} ${index + 1}: ${review ? (review.selected === review.correctOption ? labels.correct : labels.wrong) : answered ? labels.answered : labels.unanswered}`}
                      >
                        {index + 1}
                      </a>
                    );
                  })}
                </nav>
                <div className="learning-practice-questions">
                  {practice.questions.map((question, questionIndex) => {
                    const review = practiceResult?.review?.find(
                      (item) => item.questionId === question.id,
                    );
                    const selectedAnswer = practiceAnswers[question.id];
                    const isAnswered = selectedAnswer !== undefined;
                    const isCorrect = review && review.selected === review.correctOption;
                    return (
                      <fieldset
                        key={question.id}
                        id={`training-question-${question.id}`}
                        disabled={practiceState === 'submitting'}
                        className={`${isAnswered ? 'is-answered' : ''} ${review ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`}
                      >
                        <legend>
                          <span>{questionIndex + 1}</span>
                          <div>
                            <strong dir="auto">
                              {localizeContent(question, 'prompt', language)}
                            </strong>
                            <small>
                              {review
                                ? isCorrect
                                  ? labels.correct
                                  : labels.wrong
                                : isAnswered
                                  ? labels.answered
                                  : labels.choose}
                            </small>
                          </div>
                        </legend>
                        <div className="learning-practice-options">
                          {(localizeContent(question, 'options', language) || []).map(
                            (option, optionIndex) => (
                              <label
                                key={`${question.id}-${optionIndex}`}
                                className={`${selectedAnswer === optionIndex ? 'is-selected' : ''} ${review && optionIndex === review.correctOption ? 'is-correct-option' : ''} ${review && selectedAnswer === optionIndex && !isCorrect ? 'is-wrong-option' : ''}`}
                              >
                                <input
                                  type="radio"
                                  name={`practice-${question.id}`}
                                  checked={practiceAnswers[question.id] === optionIndex}
                                  onChange={() => {
                                    setPracticeResult(null);
                                    setPracticeAnswers((previous) => ({
                                      ...previous,
                                      [question.id]: optionIndex,
                                    }));
                                  }}
                                />
                                <span
                                  className="learning-practice-option-marker"
                                  aria-hidden="true"
                                >
                                  {String.fromCharCode(65 + optionIndex)}
                                </span>
                                <span dir="auto">{option}</span>
                                {review &&
                                  (optionIndex === review.correctOption ||
                                    selectedAnswer === optionIndex) && (
                                    <Icon
                                      name={optionIndex === review.correctOption ? 'check' : 'x'}
                                      size={18}
                                      label={
                                        optionIndex === review.correctOption
                                          ? labels.correct
                                          : labels.wrong
                                      }
                                    />
                                  )}
                              </label>
                            ),
                          )}
                        </div>
                        {review && (
                          <div className="learning-practice-explanation">
                            <Icon name={isCorrect ? 'check' : 'refresh'} size={16} />
                            <p className={isCorrect ? 'is-correct' : 'is-wrong'} dir="auto">
                              {localizeContent(review, 'explanation', language)}
                            </p>
                          </div>
                        )}
                      </fieldset>
                    );
                  })}
                </div>
                <div className="learning-practice-submit">
                  <span>
                    {answeredCount === totalQuestions
                      ? labels.ready
                      : `${totalQuestions - answeredCount} ${labels.unanswered}`}
                  </span>
                  {firstUnanswered && (
                    <a
                      className="learning-training-next"
                      href={`#training-question-${firstUnanswered.id}`}
                    >
                      {language === 'ar' ? 'السؤال التالي' : 'Next unanswered'}
                      <Icon name="arrow" size={16} />
                    </a>
                  )}
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={
                      practiceState === 'submitting' ||
                      totalQuestions === 0 ||
                      practice.questions.some(
                        (question) => practiceAnswers[question.id] === undefined,
                      )
                    }
                    onClick={submitPractice}
                  >
                    <Icon name="check" size={17} />
                    {practiceState === 'submitting' ? translate('processing') : labels.submit}
                  </button>
                </div>
              </>
            );
          })()}
        </>
      )}
    </section>
  );

  if (solvePracticeMode) {
    return (
      <main className="learning-player learning-training-page">
        <div className="learning-training-topline">
          <Link to={`/course-player/${course.id}?lesson=${currentLesson.id}&tab=practice`}>
            <Icon name="arrow" size={18} className="back-icon" />
            {language === 'ar' ? 'العودة للدرس' : 'Back to lesson'}
          </Link>
          <span dir="auto">{lessonTitle}</span>
        </div>
        {practicePanel}
        {error && (
          <p className="learning-training-error" role="alert">
            {error}
          </p>
        )}
      </main>
    );
  }

  return (
    <article
      className={`learning-player ${curriculumOpen ? 'curriculum-open' : 'curriculum-closed'}`}
    >
      <header className="learning-player-topbar">
        <div className="container learning-player-topbar-inner">
          <div className="learning-player-course-copy">
            <Link to="/my-courses" aria-label={t('backToMyCourses')}>
              <Icon name="arrow" size={17} className="back-icon" />
            </Link>
            <span>
              <small>{t('learningWorkspace')}</small>
              <strong dir="auto">{title}</strong>
            </span>
          </div>
          <div className="learning-player-top-progress" aria-label={t('courseProgress')}>
            <span>
              <strong>{progress}%</strong>
              <small>{t('courseProgress')}</small>
            </span>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="learning-curriculum-toggle"
            aria-expanded={curriculumOpen}
            aria-controls="learning-curriculum"
            onClick={() => setCurriculumOpen((value) => !value)}
          >
            <Icon name="book" size={17} />
            <span>{t(curriculumOpen ? 'hideCurriculum' : 'showCurriculum')}</span>
          </button>
        </div>
      </header>

      {isMobile && curriculumOpen && (
        <button
          className="learning-curriculum-backdrop"
          type="button"
          aria-label={t('hideCurriculum')}
          onClick={() => setCurriculumOpen(false)}
        />
      )}

      <div className="learning-player-workspace">
        <CourseCurriculumSidebar
          sidebarRef={curriculumRef}
          open={curriculumOpen}
          mobile={isMobile}
          course={course}
          currentLessonId={currentLesson.id}
          completedIds={completedIds}
          progress={progress}
          language={language}
          t={t}
          onSelect={selectLesson}
          onToggle={() => setCurriculumOpen(false)}
        />

        {!curriculumOpen && !isMobile && (
          <button
            type="button"
            className="learning-curriculum-rail-toggle"
            aria-expanded={false}
            aria-controls="learning-curriculum"
            onClick={() => setCurriculumOpen(true)}
          >
            <Icon name="book" size={18} />
            <span>{t('showCurriculum')}</span>
          </button>
        )}

        <main className="learning-lesson-workspace">
          <section className="learning-media-card" aria-labelledby="current-lesson-title">
            <header>
              <div>
                <span>
                  {t('lessonOf', { current: currentIndex + 1, total: course.lessons.length })}
                </span>
                <h1 id="current-lesson-title" dir="auto">
                  {lessonTitle}
                </h1>
              </div>
              <div className="learning-lesson-meta">
                <button
                  type="button"
                  className={currentWorkspace.isBookmarked ? 'is-bookmarked' : ''}
                  aria-pressed={Boolean(currentWorkspace.isBookmarked)}
                  onClick={() =>
                    persistWorkspace({ is_bookmarked: !currentWorkspace.isBookmarked })
                  }
                >
                  <Icon name="bookmark" size={15} />{' '}
                  {t(currentWorkspace.isBookmarked ? 'bookmarked' : 'bookmarkLesson')}
                </button>
                <span className={currentCompleted ? 'is-completed' : ''}>
                  <Icon name={currentCompleted ? 'check' : 'clock'} size={15} />
                  {currentCompleted ? t('completedLesson') : currentLesson.duration}
                </span>
              </div>
            </header>
            <LessonMedia
              lesson={currentLesson}
              title={lessonTitle}
              t={t}
              resumeSeconds={currentWorkspace.playbackSeconds || 0}
              playbackRate={currentWorkspace.playbackRate || 1}
              onProgress={(seconds) => persistWorkspace({ playback_seconds: seconds })}
              onRateChange={(rate) => persistWorkspace({ playback_rate: rate })}
            />
          </section>

          <LearningWorkspaceSummary
            remainingMinutes={remainingMinutes}
            savedLessons={Object.values(lessonWorkspace).filter((item) => item.isBookmarked).length}
            courseTitle={title}
            lessonTitle={lessonTitle}
            t={t}
          />

          <div className="learning-study-layout">
            <section className="learning-lesson-panel">
              <div className="learning-lesson-tabs" role="tablist" aria-label={lessonTitle}>
                {[
                  ...(hasPdfContent ? [['content', 'lessonPdfContent', 'book']] : []),
                  ['overview', 'lessonOverview', 'code'],
                  ...(lessonPractice ? [['practice', 'lessonPractice', 'check']] : []),
                  ['assignments', 'lessonAssignments', 'check'],
                  ['discussion', 'lessonDiscussion', 'users'],
                  ['transcript', 'lessonTranscript', 'book'],
                  ['resources', 'lessonResources', 'award'],
                  ['notes', 'lessonNotes', 'bookmark'],
                ].map(([key, label, icon]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === key}
                    aria-controls={`lesson-panel-${key}`}
                    onClick={() => setActiveTab(key)}
                  >
                    <Icon name={icon} size={15} /> {t(label)}
                  </button>
                ))}
              </div>

              <div
                id={`lesson-panel-${activeTab}`}
                className="learning-tab-content"
                role="tabpanel"
              >
                {activeTab === 'content' && hasPdfContent && (
                  <section
                    className={`learning-pdf-reader ${pdfExpanded ? 'is-full-browser' : ''}`}
                    aria-label={t('lessonPdfContent')}
                  >
                    <header>
                      <div>
                        <span>{t('lessonPdfBadge')}</span>
                        <h2 dir="auto">{pdfTitle}</h2>
                        <p dir="auto">{pdfDescription}</p>
                      </div>
                      {pdfReaderUrl && (
                        <div className="learning-pdf-actions">
                          <button
                            ref={pdfExpandButtonRef}
                            type="button"
                            className="button button-secondary"
                            aria-pressed={pdfExpanded}
                            onClick={() => setPdfExpanded((expanded) => !expanded)}
                          >
                            <Icon name={pdfExpanded ? 'minimize' : 'maximize'} size={16} />
                            {t(pdfExpanded ? 'collapsePdf' : 'expandPdf')}
                          </button>
                          <a
                            className="button button-secondary"
                            href={pdfReaderUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Icon name="arrow" size={16} /> {t('openPdf')}
                          </a>
                        </div>
                      )}
                    </header>
                    <div className="learning-pdf-frame" aria-busy={pdfReaderState === 'loading'}>
                      {pdfReaderState === 'loading' && (
                        <div className="learning-media-status">{t('loadingLessonPdf')}</div>
                      )}
                      {pdfReaderState === 'error' && (
                        <div className="learning-media-status is-error" role="alert">
                          <Icon name="book" size={30} />
                          <strong>{t('lessonPdfError')}</strong>
                          <p>{t('lessonMediaErrorDescription')}</p>
                        </div>
                      )}
                      {pdfReaderState === 'ready' && pdfFrameUrl && (
                        <iframe
                          key={pdfFrameUrl}
                          title={pdfTitle}
                          src={pdfFrameUrl}
                          loading="lazy"
                        />
                      )}
                    </div>
                  </section>
                )}
                {activeTab === 'overview' && (
                  <div className="learning-overview">
                    <h2>{t('lessonOverview')}</h2>
                    <p>{currentLesson.summary || t('lessonOverviewDescription')}</p>
                    {completionChecks.length > 0 && (
                      <ul
                        className="learning-completion-checklist"
                        aria-label={t('completionRequirements')}
                      >
                        {completionChecks.map((item) => (
                          <li key={item.key} className={item.done ? 'is-done' : ''}>
                            <Icon name={item.done ? 'check' : 'clock'} size={15} />
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {Array.isArray(currentLesson.objectives) &&
                      currentLesson.objectives.length > 0 && (
                        <section className="learning-guidance-block">
                          <h3>{t('lessonObjectives')}</h3>
                          <ul>
                            {currentLesson.objectives.map((item) => (
                              <li key={item} dir="auto">
                                {item}
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}
                    {Array.isArray(currentLesson.keyPoints) &&
                      currentLesson.keyPoints.length > 0 && (
                        <section className="learning-guidance-block">
                          <h3>{t('lessonKeyPoints')}</h3>
                          <ul>
                            {currentLesson.keyPoints.map((item) => (
                              <li key={item} dir="auto">
                                {item}
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}
                    {lessonToc.length > 0 && (
                      <nav className="lesson-toc lesson-toc-inline" aria-label={t('inThisLesson')}>
                        <strong>{t('inThisLesson')}</strong>
                        <ol>
                          {lessonToc.map((item, index) => (
                            <li key={item.id}>
                              <a href={`#${item.anchor}`}>
                                <span>{String(index + 1).padStart(2, '0')}</span>
                                {item.title}
                              </a>
                            </li>
                          ))}
                        </ol>
                      </nav>
                    )}
                    {lessonSections.length > 0 && (
                      <div className="lesson-section-stream">
                        {lessonSections.map((section) => (
                          <LessonSectionBlock key={section.id} section={section} t={t} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {activeTab === 'practice' && lessonPractice && practicePanel}
                {activeTab === 'assignments' && (
                  <LessonAssignments
                    assignments={lessonAssignments}
                    lessonTitle={lessonTitle}
                    courseId={course.id}
                    lessonId={currentLesson.databaseId || currentLesson.id}
                  />
                )}
                {activeTab === 'discussion' && (
                  <LessonFeedback courseId={course.id} lessonId={currentLesson.id} />
                )}
                {activeTab === 'discussion' && <CourseDiscussion courseId={course.id} />}
                {activeTab === 'discussion' && (
                  <LessonDiscussion
                    courseId={course.id}
                    lessonId={currentLesson.id}
                    lessonTitle={lessonTitle}
                  />
                )}
                {activeTab === 'transcript' &&
                  (transcriptItems.length ? (
                    <div className="learning-transcript-wrap">
                      <label>
                        <Icon name="search" size={15} />
                        <span className="sr-only">{t('searchTranscript')}</span>
                        <input
                          value={transcriptQuery}
                          onChange={(event) => setTranscriptQuery(event.target.value)}
                          placeholder={t('searchTranscript')}
                        />
                      </label>
                      {visibleTranscriptItems.length ? (
                        <ol className="learning-transcript">
                          {visibleTranscriptItems.map((item, index) => (
                            <li key={`${index}-${item}`} dir="auto">
                              {item}
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <div className="learning-panel-empty">
                          <p>{t('noTranscriptMatches')}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="learning-panel-empty">
                      <Icon name="book" size={22} />
                      <p>{t('transcriptUnavailable')}</p>
                    </div>
                  ))}
                {activeTab === 'resources' &&
                  (resources.length ? (
                    <ul className="learning-resources">
                      {resources.map((resource) => (
                        <li key={resource.id}>
                          <span>
                            <Icon name="award" size={17} />
                            <strong dir="auto">
                              {localizeContent(resource, 'name', language)}
                            </strong>
                          </span>
                          {resource.private ? (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const media = await lmsApi.mediaAccess(resource.id);
                                  navigateToSafeUrl(media.url);
                                } catch {
                                  setError(t('lessonMediaError'));
                                }
                              }}
                            >
                              {t('downloadResource')}
                            </button>
                          ) : (
                            <span className="learning-resource-actions">
                              <a href={resource.url} download>
                                {t('downloadResource')}
                              </a>
                              {canSaveResourceOffline(resource) && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await saveResourceOffline(resource);
                                      setFeedback(t('resourceSavedOffline'));
                                    } catch {
                                      setError(t('resourceOfflineFailed'));
                                    }
                                  }}
                                >
                                  {t('saveResourceOffline')}
                                </button>
                              )}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="learning-panel-empty">
                      <Icon name="award" size={22} />
                      <p>{t('resourcesUnavailable')}</p>
                    </div>
                  ))}
                {activeTab === 'notes' && (
                  <div className="learning-notes">
                    <label htmlFor="lesson-note">{t('privateLessonNote')}</label>
                    <textarea
                      id="lesson-note"
                      value={note}
                      maxLength={10000}
                      onChange={(event) => {
                        setNote(event.target.value);
                        setNoteStatus('');
                      }}
                      placeholder={t('lessonNotePlaceholder')}
                    />
                    <div>
                      <small aria-live="polite">{noteStatus || t('notesPrivateHint')}</small>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => persistWorkspace({ note }, t('noteSaved'))}
                      >
                        {t('saveNote')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {feedback && (
                <p className="learning-feedback" role="status">
                  <Icon name="check" size={15} /> {feedback}
                </p>
              )}
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              <footer className="learning-lesson-actions">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!previousLesson}
                  onClick={() => previousLesson && selectLesson(previousLesson.id)}
                >
                  <Icon name="arrow" size={16} className="previous-icon" />{' '}
                  {translate('previousLesson')}
                </button>
                <button
                  ref={completionTriggerRef}
                  type="button"
                  className="button button-primary"
                  disabled={busy || completionBlocked}
                  onClick={completeLesson}
                  title={completionBlocked ? t('completeRequirementsFirst') : undefined}
                >
                  <Icon name="check" size={16} />{' '}
                  {busy
                    ? translate('processing')
                    : currentCompleted
                      ? t('completedLesson')
                      : completionBlocked
                        ? t('completeRequirementsFirst')
                        : t('completeLesson')}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && selectLesson(nextLesson.id)}
                >
                  {translate('nextLesson')}{' '}
                  <Icon name="arrow" size={16} className="directional-icon" />
                </button>
              </footer>
            </section>

            <aside className="learning-study-rail" aria-label={t('studyGuide')}>
              <section className="learning-study-card">
                <span>{t('studyGuide')}</span>
                <h2>{t('lessonReadiness')}</h2>
                <ol className="learning-study-steps">
                  {studySteps.map((step) => (
                    <li
                      key={step.key}
                      className={`${step.done ? 'is-done' : ''} ${step.muted ? 'is-muted' : ''}`}
                    >
                      <span>
                        <Icon name={step.done ? 'check' : 'clock'} size={14} />
                      </span>
                      <strong>{step.label}</strong>
                      {step.action && !step.done && (
                        <button type="button" onClick={step.action}>
                          {t('startStep')}
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              </section>

              {lessonToc.length > 0 && (
                <nav
                  className="learning-study-card lesson-toc lesson-toc-rail"
                  aria-label={t('inThisLesson')}
                >
                  <span>{t('inThisLesson')}</span>
                  <ol>
                    {lessonToc.slice(0, 8).map((item, index) => (
                      <li key={item.id}>
                        <a href={`#${item.anchor}`}>
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {Array.isArray(currentLesson.objectives) && currentLesson.objectives.length > 0 && (
                <section className="learning-study-card">
                  <span>{t('lessonObjectives')}</span>
                  <ul className="learning-study-list">
                    {currentLesson.objectives.slice(0, 4).map((item) => (
                      <li key={item} dir="auto">
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {Array.isArray(currentLesson.keyPoints) && currentLesson.keyPoints.length > 0 && (
                <section className="learning-study-card">
                  <span>{t('lessonKeyPoints')}</span>
                  <ul className="learning-study-list">
                    {currentLesson.keyPoints.slice(0, 5).map((item) => (
                      <li key={item} dir="auto">
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="learning-study-actions" aria-label={t('lessonQuickActions')}>
                <div className="learning-study-actions-copy">
                  <span>{t('lessonQuickActions')}</span>
                  <p>{t('lessonQuickActionsHint')}</p>
                </div>
                <div className="learning-study-action-buttons">
                  {lessonPractice && (
                    <button type="button" onClick={() => setActiveTab('practice')}>
                      <Icon name="check" size={15} />
                      {t('openPractice')}
                    </button>
                  )}
                  <button type="button" onClick={() => setActiveTab('notes')}>
                    <Icon name="bookmark" size={15} />
                    {t('openNotes')}
                  </button>
                </div>
              </section>
            </aside>
          </div>

          {allCompleted && (
            <section className="learning-course-complete" role="status">
              <span>
                <Icon name="award" size={24} />
              </span>
              <div>
                <h2>{t('courseComplete')}</h2>
                <p>{t('courseCompleteDescription')}</p>
              </div>
              <Link
                ref={completionFocusRef}
                to={`/student-progress/${course.id}`}
                className="button button-secondary"
              >
                {t('viewProgress')}
              </Link>
            </section>
          )}
          {celebration && (
            <div
              className="learning-celebration"
              ref={celebrationRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="celebration-title"
            >
              <div>
                <span aria-hidden="true">✦</span>
                <Icon name="award" size={38} />
                <h2 id="celebration-title">{t('milestoneReached')}</h2>
                <p>{t('milestoneReachedHint')}</p>
                <Link className="button button-primary" to="/planner">
                  {t('viewAchievements')}
                </Link>
                <button className="button button-quiet" type="button" onClick={closeCelebration}>
                  {t('continueLearning')}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </article>
  );
}
