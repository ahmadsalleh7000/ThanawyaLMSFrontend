import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import Icon from '../shared/ui/Icon';
import { LoadingState } from '../shared/ui/StatusState';
import '../styles/teacher-dashboard.css';

const copy = {
  en: {
    back: 'Back to teacher workspace',
    eyebrow: 'Course workspace',
    lessons: 'Lessons',
    units: 'Units',
    questions: 'Learner questions',
    noQuestions: 'No learner questions need a response yet.',
    replyPlaceholder: 'Write a helpful reply...',
    reply: 'Reply',
    replying: 'Replying...',
    replyRequired: 'Write a reply before sending.',
    outcomes: 'Assessment outcomes',
    learners: 'learners',
    attempts: 'attempts',
    passRate: 'Pass rate',
    atRisk: 'Needs attention',
    noAttempt: 'Not started',
    onTrack: 'On track',
    needsAttention: 'Needs attention',
    escalationPlaceholder: 'Explain what the guardian should follow up on...',
    escalate: 'Notify linked guardians',
    escalating: 'Sending...',
    escalationRequired: 'Add a short reason before notifying guardians.',
    escalationSent: 'Linked guardians were notified.',
    analytics: 'Question analytics',
    missRate: 'miss rate',
    commonWrong: 'Common wrong choices',
    gradebook: 'Gradebook',
    exportGradebook: 'Export CSV',
    exportingGradebook: 'Exporting...',
    reviewScore: 'Reviewed score',
    feedback: 'Feedback',
    assignmentSummary: 'Assignments',
    assignmentAverage: 'Assignment avg.',
    saveReview: 'Save review',
    savingReview: 'Saving...',
    submissions: 'Assignment submissions',
    noSubmissions: 'No submissions yet.',
    grade: 'Grade',
    saveGrade: 'Save grade',
    grading: 'Saving...',
    draft: 'Draft',
    published: 'Published',
    noLessons: 'No lessons have been added yet.',
    errorTitle: 'This course workspace is unavailable',
    retry: 'Try again',
  },
  ar: {
    back: 'العودة إلى مساحة المعلم',
    eyebrow: 'مساحة الدورة',
    lessons: 'الدروس',
    units: 'الوحدات',
    questions: 'أسئلة الطلاب',
    noQuestions: 'لا توجد أسئلة من الطلاب تحتاج إلى رد حالياً.',
    replyPlaceholder: 'اكتب رداً مفيداً...',
    reply: 'رد',
    replying: 'جارٍ الرد...',
    replyRequired: 'اكتب الرد قبل الإرسال.',
    outcomes: 'نتائج التقييم',
    learners: 'طلاب',
    attempts: 'محاولات',
    passRate: 'نسبة النجاح',
    atRisk: 'يحتاجون إلى متابعة',
    noAttempt: 'لم يبدأ',
    onTrack: 'منتظم',
    needsAttention: 'يحتاج إلى متابعة',
    escalationPlaceholder: 'اكتب ما ينبغي على ولي الأمر متابعته...',
    escalate: 'إخطار أولياء الأمور المرتبطين',
    escalating: 'جارٍ الإرسال...',
    escalationRequired: 'أضف سبباً مختصراً قبل إخطار أولياء الأمور.',
    escalationSent: 'تم إخطار أولياء الأمور المرتبطين.',
    analytics: 'تحليلات الأسئلة',
    missRate: 'نسبة الخطأ',
    commonWrong: 'الإجابات الخاطئة الأكثر شيوعاً',
    gradebook: 'سجل الدرجات',
    exportGradebook: 'تصدير CSV',
    exportingGradebook: 'جارٍ التصدير...',
    reviewScore: 'الدرجة المصححة',
    feedback: 'ملاحظات',
    assignmentSummary: 'المهام',
    assignmentAverage: 'متوسط المهام',
    saveReview: 'حفظ المراجعة',
    savingReview: 'جارٍ الحفظ...',
    submissions: 'تسليمات المهام',
    noSubmissions: 'لا توجد تسليمات بعد.',
    grade: 'الدرجة',
    saveGrade: 'حفظ الدرجة',
    grading: 'جارٍ الحفظ...',
    draft: 'مسودة',
    published: 'منشورة',
    noLessons: 'لم تتم إضافة دروس بعد.',
    errorTitle: 'مساحة هذه الدورة غير متاحة',
    retry: 'حاول مرة أخرى',
  },
};

export default function TeacherCourseWorkspace() {
  const { id } = useParams();
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [state, setState] = useState({ status: 'loading', course: null, questions: [], outcomes: null, analytics: null, gradebook: null, submissions: [], error: '' });
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [replyError, setReplyError] = useState('');
  const [escalationDrafts, setEscalationDrafts] = useState({});
  const [escalatingId, setEscalatingId] = useState(null);
  const [escalationMessage, setEscalationMessage] = useState('');
  const [exportingGradebook, setExportingGradebook] = useState(false);
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [reviewingAttemptId, setReviewingAttemptId] = useState(null);
  const [submissionDrafts, setSubmissionDrafts] = useState({});
  const [gradingSubmissionId, setGradingSubmissionId] = useState(null);
  const loadCourse = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading', error: '' }));
    Promise.all([lmsApi.teacherCourse(id), lmsApi.teacherQuestions(), lmsApi.teacherCourseOutcomes(id), lmsApi.teacherCourseAnalytics(id), lmsApi.teacherCourseGradebook(id), lmsApi.teacherAssignmentSubmissions(id)])
      .then(([course, questions, outcomes, analytics, gradebook, submissions]) =>
        setState({
          status: 'ready',
          course,
          questions: questions.filter((item) => String(item.course.id) === String(id)),
          outcomes,
          analytics,
          gradebook,
          submissions,
          error: '',
        }),
      )
      .catch((error) =>
        setState({ status: 'error', course: null, questions: [], outcomes: null, analytics: null, gradebook: null, submissions: [], error: getApiError(error) || text.errorTitle }),
      );
  }, [id, text.errorTitle]);

  const exportGradebook = async () => {
    setExportingGradebook(true);
    try {
      const response = await lmsApi.teacherCourseGradebookExport(id);
      const url = globalThis.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${id}-gradebook.csv`;
      link.click();
      globalThis.URL.revokeObjectURL(url);
    } catch (error) {
      setEscalationMessage(getApiError(error) || text.errorTitle);
    } finally {
      setExportingGradebook(false);
    }
  };

  const reviewAttempt = async (row) => {
    const draft = reviewDrafts[row.attemptId] || {};
    if (draft.score === '' || draft.score === undefined) return;
    setReviewingAttemptId(row.attemptId);
    try {
      const review = await lmsApi.teacherReviewAssessmentAttempt(id, row.attemptId, {
        score: Number(draft.score),
        feedback: draft.feedback || null,
      });
      setState((current) => ({
        ...current,
        gradebook: {
          ...current.gradebook,
          rows: current.gradebook.rows.map((item) => item.attemptId === row.attemptId
            ? { ...item, score: review.score, passed: review.passed, feedback: review.feedback, manuallyReviewed: true }
            : item),
        },
      }));
    } catch (error) {
      setEscalationMessage(getApiError(error) || text.errorTitle);
    } finally {
      setReviewingAttemptId(null);
    }
  };

  const gradeSubmission = async (submission) => {
    const draft = submissionDrafts[submission.id] || {};
    if (draft.score === '' || draft.score === undefined) return;
    setGradingSubmissionId(submission.id);
    try {
      const updated = await lmsApi.teacherGradeAssignmentSubmission(id, submission.id, { score: Number(draft.score), feedback: draft.feedback || null });
      setState((current) => ({ ...current, submissions: current.submissions.map((item) => item.id === submission.id ? updated : item) }));
    } catch (error) {
      setEscalationMessage(getApiError(error) || text.errorTitle);
    } finally {
      setGradingSubmissionId(null);
    }
  };

  const submitReply = async (item) => {
    const content = (replyDrafts[item.question.id] || '').trim();
    if (!content) {
      setReplyError(text.replyRequired);
      return;
    }
    setReplyError('');
    setReplyingId(item.question.id);
    try {
      const reply = await lmsApi.teacherReplyToQuestion(
        item.course.id,
        item.lesson.slug,
        item.question.id,
        content,
      );
      setState((current) => ({
        ...current,
        questions: current.questions.map((question) =>
          question.question.id === item.question.id
            ? { ...question, question: { ...question.question, replies: [...(question.question.replies || []), reply] } }
            : question,
        ),
      }));
      setReplyDrafts((current) => ({ ...current, [item.question.id]: '' }));
    } catch (error) {
      setReplyError(getApiError(error) || text.errorTitle);
    } finally {
      setReplyingId(null);
    }
  };

  const submitEscalation = async (learner) => {
    const reason = (escalationDrafts[learner.id] || '').trim();
    if (reason.length < 10) {
      setEscalationMessage(text.escalationRequired);
      return;
    }
    setEscalationMessage('');
    setEscalatingId(learner.id);
    try {
      await lmsApi.teacherEscalateToGuardians(id, learner.id, reason);
      setEscalationDrafts((current) => ({ ...current, [learner.id]: '' }));
      setEscalationMessage(text.escalationSent);
    } catch (error) {
      setEscalationMessage(getApiError(error) || text.errorTitle);
    } finally {
      setEscalatingId(null);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  if (state.status === 'loading') return <LoadingState />;
  if (state.status === 'error') {
    return (
      <main className="container page teacher-dashboard">
        <Link className="teacher-dashboard-back" to="/teacher-dashboard">{text.back}</Link>
        <section className="teacher-dashboard-state is-error" role="alert">
          <h1>{text.errorTitle}</h1>
          <p>{state.error}</p>
          <button type="button" className="button button-primary" onClick={loadCourse}>{text.retry}</button>
        </section>
      </main>
    );
  }

  const course = state.course;
  return (
    <main className="container page teacher-dashboard">
      <Link className="teacher-dashboard-back" to="/teacher-dashboard">{text.back}</Link>
      <header className="teacher-dashboard-header">
        <div>
          <span className="eyebrow">{text.eyebrow}</span>
          <h1>{language === 'ar' ? course.title : course.titleEn || course.title}</h1>
          <p>{language === 'ar' ? course.summary : course.summaryEn || course.summary}</p>
        </div>
        <span className="teacher-course-status">
          {course.isPublished ? text.published : text.draft}
        </span>
      </header>
      <section className="teacher-workspace-section">
        <div className="teacher-workspace-section-heading">
          <h2>{text.lessons}</h2>
          <span>{course.lessons.length}</span>
        </div>
        {course.lessons.length ? (
          <div className="teacher-lesson-list">
            {course.lessons.map((lesson) => (
              <article className="teacher-lesson-row" key={lesson.id}>
                <Icon name="book" size={18} aria-hidden="true" />
                <div>
                  <h3>{language === 'ar' ? lesson.title : lesson.titleEn || lesson.title}</h3>
                  <p>{lesson.status}{lesson.commentsEnabled ? ` · ${text.units}: ${lesson.unitId || '-'}` : ''}</p>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="teacher-dashboard-muted">{text.noLessons}</p>}
      </section>
      {state.analytics?.questions?.length > 0 && (
        <section className="teacher-workspace-section">
          <div className="teacher-workspace-section-heading"><h2>{text.analytics}</h2></div>
          <div className="teacher-analytics-list">
            {state.analytics.questions.slice(0, 5).map((question) => (
              <div className="teacher-analytics-row" key={question.id}>
                <div><strong>{language === 'ar' ? question.promptAr : question.prompt}</strong>
                  {!!question.commonWrongOptions?.length && <small>{text.commonWrong}: {question.commonWrongOptions.map((wrong) => `${String.fromCharCode(65 + wrong.option)} (${wrong.count})`).join(', ')}</small>}
                </div>
                <span>{question.missRate}% {text.missRate}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="teacher-workspace-section">
        <div className="teacher-workspace-section-heading"><h2>{text.submissions}</h2><span>{state.submissions.length}</span></div>
        {state.submissions.length === 0 ? <p className="teacher-dashboard-muted">{text.noSubmissions}</p> : <div className="teacher-submission-list">{state.submissions.map((submission) => {
          const draft = submissionDrafts[submission.id] || { score: submission.score ?? '', feedback: submission.feedback || '' };
          return <article className="teacher-submission-row" key={submission.id}><div><strong>{submission.student.name}</strong><span>{submission.assignment.title}</span><p>{submission.body || submission.fileName || '-'}</p></div><input type="number" min="0" max="100" value={draft.score} onChange={(event) => setSubmissionDrafts((current) => ({ ...current, [submission.id]: { ...draft, score: event.target.value } }))} aria-label={`${text.grade}: ${submission.student.name}`} /><input type="text" value={draft.feedback} onChange={(event) => setSubmissionDrafts((current) => ({ ...current, [submission.id]: { ...draft, feedback: event.target.value } }))} aria-label={`${text.feedback}: ${submission.student.name}`} maxLength={5000} /><button type="button" className="button button-secondary" onClick={() => gradeSubmission(submission)} disabled={gradingSubmissionId === submission.id}>{gradingSubmissionId === submission.id ? text.grading : text.saveGrade}</button></article>;
        })}</div>}
      </section>
      <section className="teacher-workspace-section">
        <div className="teacher-workspace-section-heading">
          <h2>{text.outcomes}</h2>
          <span>{state.outcomes.summary.learners} {text.learners}</span>
        </div>
        <div className="teacher-gradebook-heading">
          <h3>{text.gradebook}</h3>
          <button type="button" className="button button-secondary" onClick={exportGradebook} disabled={exportingGradebook}>
            {exportingGradebook ? text.exportingGradebook : text.exportGradebook}
          </button>
        </div>
        {state.gradebook?.rows?.length > 0 && (
          <div className="teacher-gradebook-table-wrap">
            <table className="teacher-gradebook-table">
              <thead><tr><th>{language === 'ar' ? 'الطالب' : 'Student'}</th><th>{language === 'ar' ? 'المحاولات' : 'Attempts'}</th><th>{language === 'ar' ? 'آخر درجة' : 'Latest score'}</th><th>{text.assignmentSummary}</th><th>{text.assignmentAverage}</th><th>{text.reviewScore}</th><th>{text.feedback}</th><th /></tr></thead>
              <tbody>{state.gradebook.rows.map((row) => {
                const draft = reviewDrafts[row.attemptId] || { score: row.score ?? '', feedback: row.feedback || '' };
                return <tr key={row.student.id}>
                  <th scope="row">{row.student.name}</th><td>{row.attempts}</td><td>{row.score === null ? text.noAttempt : `${row.score}%`}</td><td>{row.assignmentsSubmitted || 0}/{state.gradebook.assignments?.length || 0} ({row.assignmentsGraded || 0} {language === 'ar' ? 'مصححة' : 'graded'})</td><td>{row.assignmentAverage === null || row.assignmentAverage === undefined ? text.noAttempt : `${row.assignmentAverage}%`}</td>
                  <td><input className="teacher-gradebook-score" type="number" min="0" max="100" value={draft.score} disabled={!row.attemptId} onChange={(event) => setReviewDrafts((current) => ({ ...current, [row.attemptId]: { ...draft, score: event.target.value } }))} aria-label={`${text.reviewScore}: ${row.student.name}`} /></td>
                  <td><input type="text" value={draft.feedback} disabled={!row.attemptId} onChange={(event) => setReviewDrafts((current) => ({ ...current, [row.attemptId]: { ...draft, feedback: event.target.value } }))} aria-label={`${text.feedback}: ${row.student.name}`} maxLength={2000} /></td>
                  <td><button type="button" className="button button-secondary" disabled={!row.attemptId || reviewingAttemptId === row.attemptId} onClick={() => reviewAttempt(row)}>{reviewingAttemptId === row.attemptId ? text.savingReview : text.saveReview}</button></td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        )}
        <div className="teacher-outcome-metrics">
          <div><strong>{state.outcomes.summary.attempts}</strong><span>{text.attempts}</span></div>
          <div><strong>{state.outcomes.summary.passRate}%</strong><span>{text.passRate}</span></div>
          <div><strong>{state.outcomes.summary.atRisk}</strong><span>{text.atRisk}</span></div>
        </div>
        {state.outcomes.learners.length > 0 && (
          <div className="teacher-learner-list">
            {state.outcomes.learners.map((learner) => (
              <div className="teacher-learner-row" key={learner.id}>
                <strong>{learner.name}</strong>
                <span>{learner.score === null ? text.noAttempt : `${learner.score}%`}</span>
                <span className={`teacher-learner-status is-${learner.status}`}>
                  {learner.status === 'on_track' ? text.onTrack : learner.status === 'not_started' ? text.noAttempt : text.needsAttention}
                </span>
                {learner.status !== 'on_track' && (
                  <div className="teacher-escalation-form">
                    <textarea
                      rows={2}
                      value={escalationDrafts[learner.id] || ''}
                      onChange={(event) => setEscalationDrafts((current) => ({ ...current, [learner.id]: event.target.value }))}
                      placeholder={text.escalationPlaceholder}
                      maxLength={2000}
                    />
                    <button type="button" className="button button-secondary" onClick={() => submitEscalation(learner)} disabled={escalatingId === learner.id}>
                      {escalatingId === learner.id ? text.escalating : text.escalate}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {escalationMessage && <p className="teacher-workspace-error" role="status">{escalationMessage}</p>}
      </section>
      <section className="teacher-workspace-section">
        <div className="teacher-workspace-section-heading">
          <h2>{text.questions}</h2>
          <span>{state.questions.length}</span>
        </div>
        {replyError && <p className="teacher-workspace-error" role="alert">{replyError}</p>}
        {state.questions.length ? (
          <div className="teacher-question-list">
            {state.questions.map((item) => (
              <article className="teacher-question" key={item.question.id}>
                <div className="teacher-question-meta">
                  <strong>{item.question.author.name}</strong>
                  <span>{language === 'ar' ? item.lesson.title : item.lesson.titleEn || item.lesson.title}</span>
                </div>
                <p>{item.question.content}</p>
                {!!item.question.replies?.length && (
                  <div className="teacher-question-replies">
                    {item.question.replies.map((reply) => <p key={reply.id}><strong>{reply.author.name}:</strong> {reply.content}</p>)}
                  </div>
                )}
                <textarea
                  value={replyDrafts[item.question.id] || ''}
                  onChange={(event) => setReplyDrafts((current) => ({ ...current, [item.question.id]: event.target.value }))}
                  placeholder={text.replyPlaceholder}
                  maxLength={2000}
                  rows={3}
                />
                <button type="button" className="button button-primary" onClick={() => submitReply(item)} disabled={replyingId === item.question.id}>
                  {replyingId === item.question.id ? text.replying : text.reply}
                </button>
              </article>
            ))}
          </div>
        ) : <p className="teacher-dashboard-muted">{text.noQuestions}</p>}
      </section>
    </main>
  );
}
