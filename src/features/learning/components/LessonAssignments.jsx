import { useCallback, useEffect, useState } from 'react';
import Icon from '../../../shared/ui/Icon';
import {
  draftKey,
  readStudentDraft,
  writeStudentDraft,
  removeStudentDraft,
} from '../../../shared/lib/studentDrafts';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import { downloadBlob } from '../../../shared/lib/downloadBlob';
import { intlLocale } from '../../../shared/lib/formatLocale';

const copy = {
  en: {
    title: 'Assignments & tasks',
    subtitle: 'Submit your work and follow your teacher’s feedback.',
    due: 'Due',
    ready: 'Ready',
    submitted: 'Submitted',
    overdue: 'Overdue',
    late: 'Submitted late',
    returned: 'Revision requested',
    resubmitted: 'Resubmitted',
    graded: 'Graded',
    action: 'View assignment',
    close: 'Close',
    submit: 'Submit work',
    update: 'Update submission',
    revise: 'Resubmit work',
    saving: 'Submitting…',
    loading: 'Loading…',
    answer: 'Your answer',
    chooseFile: 'Attach a file',
    fileHelp:
      'PDF, Word, TXT or ZIP · up to 10 MB. Your existing file is kept unless you replace it.',
    empty: 'No assignments are available for this lesson yet.',
    fallback: 'Lesson assignment',
    noDate: 'No deadline',
    saved: 'Your work was submitted.',
    required: 'Write an answer or attach a file.',
    invalidFile: 'Choose a PDF, Word, TXT or ZIP file up to 10 MB.',
    score: 'Grade',
    feedback: 'Teacher feedback',
    submittedAt: 'Submitted on',
    download: 'Download submitted file',
    locked: 'This work has been graded. Your teacher can return it if revisions are needed.',
    lateHelp: 'The deadline has passed. Your submission will be marked late.',
  },
  ar: {
    title: 'المهام والتحديات',
    subtitle: 'سلّم عملك وتابع ملاحظات معلمك.',
    due: 'موعد التسليم',
    ready: 'جاهز',
    submitted: 'مُرسل',
    overdue: 'فات الموعد',
    late: 'تسليم متأخر',
    returned: 'يحتاج تعديل',
    resubmitted: 'تمت إعادة الإرسال',
    graded: 'تم التصحيح',
    action: 'عرض المهمة',
    close: 'إغلاق',
    submit: 'إرسال الحل',
    update: 'تحديث الحل',
    revise: 'إعادة إرسال الحل',
    saving: 'جارٍ الإرسال…',
    loading: 'جارٍ التحميل…',
    answer: 'إجابتك',
    chooseFile: 'إرفاق ملف',
    fileHelp: 'PDF أو Word أو TXT أو ZIP · حتى 10 ميجابايت. يُحتفظ بالملف السابق ما لم تستبدله.',
    empty: 'لا توجد مهام لهذا الدرس بعد.',
    fallback: 'مهمة الدرس',
    noDate: 'بدون موعد',
    saved: 'تم إرسال حلك.',
    required: 'اكتب إجابة أو أرفق ملفًا.',
    invalidFile: 'اختر ملف PDF أو Word أو TXT أو ZIP لا يزيد عن 10 ميجابايت.',
    score: 'الدرجة',
    feedback: 'ملاحظات المعلم',
    submittedAt: 'تاريخ التسليم',
    download: 'تنزيل الملف المُرسل',
    locked: 'تم تصحيح هذا الحل. يمكن لمعلمك إعادته إذا احتاج إلى تعديل.',
    lateHelp: 'انتهى الموعد. سيُسجل حلك كتسليم متأخر.',
  },
};

export default function LessonAssignments({
  assignments = [],
  lessonTitle = '',
  courseId = '',
  lessonId = '',
  initialAssignmentId = null,
  studentId = null,
}) {
  const { language } = useLanguage();
  const labels = copy[language] || copy.en;
  const storageKey = useCallback(
    (assignmentId) => draftKey(studentId, 'assignment', `${courseId}:${lessonId}:${assignmentId}`),
    [studentId, courseId, lessonId],
  );
  const [items, setItems] = useState(assignments);
  const [openId, setOpenId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => setItems(assignments), [assignments]);

  const requestedAssignmentId = assignments.find(
    (item) => String(item.id) === String(initialAssignmentId),
  )?.id;
  useEffect(() => {
    if (!requestedAssignmentId) return undefined;
    let active = true;
    setBusyId(requestedAssignmentId);
    lmsApi
      .assignment(courseId, lessonId, requestedAssignmentId)
      .then((updated) => {
        if (!active) return;
        setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
        setDrafts((current) => ({
          ...current,
          [updated.id]: {
            body: readStudentDraft(storageKey(updated.id))?.text ?? updated.submission?.body ?? '',
          },
        }));
        setOpenId(updated.id);
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError));
      })
      .finally(() => {
        if (active) setBusyId(null);
      });
    return () => {
      active = false;
    };
  }, [requestedAssignmentId, courseId, lessonId, storageKey]);

  const updateItem = (updated) =>
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  const openAssignment = async (assignment) => {
    if (openId === assignment.id) {
      setOpenId(null);
      return;
    }
    setError('');
    setBusyId(assignment.id);
    try {
      const updated = await lmsApi.assignment(courseId, lessonId, assignment.id);
      updateItem(updated);
      removeStudentDraft(storageKey(assignment.id));
      setDrafts((current) => ({
        ...current,
        [assignment.id]: current[assignment.id] || {
          body: readStudentDraft(storageKey(updated.id))?.text ?? updated.submission?.body ?? '',
        },
      }));
      setOpenId(assignment.id);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const submit = async (assignment) => {
    const draft = drafts[assignment.id] || {};
    if (!draft.body?.trim() && !draft.file && !assignment.submission?.fileName) {
      setError(labels.required);
      return;
    }
    if (
      draft.file &&
      (draft.file.size > 10 * 1024 * 1024 || !/\.(pdf|doc|docx|txt|zip)$/i.test(draft.file.name))
    ) {
      setError(labels.invalidFile);
      return;
    }
    setBusyId(assignment.id);
    setError('');
    setMessage('');
    try {
      const updated = await lmsApi.submitAssignment(courseId, lessonId, assignment.id, draft);
      updateItem(updated);
      setDrafts((current) => ({
        ...current,
        [assignment.id]: {
          body: readStudentDraft(storageKey(updated.id))?.text ?? updated.submission?.body ?? '',
        },
      }));
      setOpenId(null);
      setMessage(labels.saved);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const download = async (assignment) => {
    setBusyId(assignment.id);
    setError('');
    try {
      downloadBlob(
        await lmsApi.assignmentFile(courseId, lessonId, assignment.id),
        assignment.submission.fileName,
      );
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (value) => {
    if (!value) return labels.noDate;
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? labels.noDate
      : new Intl.DateTimeFormat(intlLocale(language), {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(date);
  };

  return (
    <section className="lesson-assignments" aria-label={labels.title}>
      <header className="lesson-assignments-header">
        <div>
          <span>{labels.title}</span>
          <h2>{lessonTitle || labels.title}</h2>
        </div>
      </header>
      <p className="lesson-assignments-subtitle">{labels.subtitle}</p>
      {error && (
        <p className="assignment-submit-error" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {!items.length ? (
        <div className="learning-panel-empty">
          <Icon name="check" size={22} />
          <p>{labels.empty}</p>
        </div>
      ) : (
        <div className="assignment-list">
          {items.map((assignment) => {
            const status = assignment.status || 'ready';
            const title =
              (language === 'ar' ? assignment.title : assignment.titleEn || assignment.title) ||
              labels.fallback;
            const submission = assignment.submission;
            const canSubmit = assignment.canSubmit !== false && status !== 'graded';
            const isOpen = openId === assignment.id;
            const draft = drafts[assignment.id] || {};
            return (
              <article key={assignment.id} className="assignment-card">
                <div className="assignment-main">
                  <div className="assignment-heading">
                    <h3>{title}</h3>
                  </div>
                  <p className="assignment-description">
                    {language === 'ar'
                      ? assignment.description
                      : assignment.descriptionEn || assignment.description}
                  </p>
                </div>
                <div className="assignment-meta">
                  <div>
                    <small>{labels.due}</small>
                    <strong>{formatDate(assignment.dueDate)}</strong>
                  </div>
                  <div>
                    <strong className={`status-pill is-${status}`}>
                      {labels[status] || status}
                    </strong>
                  </div>
                  {submission?.score !== null && submission?.score !== undefined && (
                    <div>
                      <small>{labels.score}</small>
                      <strong>{submission.score}%</strong>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="button button-secondary assignment-action"
                  disabled={busyId !== null}
                  aria-expanded={isOpen}
                  aria-controls={`assignment-details-${assignment.id}`}
                  onClick={() => openAssignment(assignment)}
                >
                  {busyId === assignment.id
                    ? labels.loading
                    : isOpen
                      ? labels.close
                      : labels.action}
                </button>
                {isOpen && (
                  <div id={`assignment-details-${assignment.id}`} className="assignment-details">
                    {submission && (
                      <div className="assignment-saved-work">
                        <small>
                          {labels.submittedAt}: {formatDate(submission.submittedAt)}
                        </small>
                        {submission.body && <p>{submission.body}</p>}
                        {submission.fileName && (
                          <button
                            type="button"
                            className="button button-secondary"
                            disabled={busyId !== null}
                            onClick={() => download(assignment)}
                          >
                            {labels.download}: {submission.fileName}
                          </button>
                        )}
                      </div>
                    )}
                    {submission?.feedback && (
                      <div className="assignment-feedback">
                        <strong>{labels.feedback}</strong>
                        <p>{submission.feedback}</p>
                      </div>
                    )}
                    {!canSubmit ? (
                      <p>{labels.locked}</p>
                    ) : (
                      <form
                        className="assignment-submit-form"
                        onSubmit={(event) => {
                          event.preventDefault();
                          submit(assignment);
                        }}
                      >
                        {assignment.dueDate &&
                          new Date(assignment.dueDate).getTime() < Date.now() && (
                            <p>{labels.lateHelp}</p>
                          )}
                        <label>
                          {labels.answer}
                          <textarea
                            value={draft.body || ''}
                            onChange={(event) => {
                              const body = event.target.value;
                              writeStudentDraft(storageKey(assignment.id), { text: body });
                              setDrafts((current) => ({
                                ...current,
                                [assignment.id]: { ...current[assignment.id], body },
                              }));
                            }}
                            maxLength={20000}
                            disabled={busyId !== null}
                          />
                        </label>
                        <p role="status">
                          {language === 'ar'
                            ? 'تُحفظ مسودة النص على هذا الجهاز لمدة 7 أيام. أعد اختيار الملف بعد تحديث الصفحة.'
                            : 'Text drafts are kept on this device for 7 days. Reselect attachments after refreshing.'}
                        </p>
                        <label>
                          {labels.chooseFile}
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt,.zip"
                            disabled={busyId !== null}
                            onChange={(event) =>
                              setDrafts((current) => ({
                                ...current,
                                [assignment.id]: {
                                  ...current[assignment.id],
                                  file: event.target.files?.[0],
                                },
                              }))
                            }
                          />
                        </label>
                        <small>{labels.fileHelp}</small>
                        <button
                          type="submit"
                          className="button button-primary"
                          disabled={busyId !== null}
                        >
                          {busyId === assignment.id
                            ? labels.saving
                            : status === 'returned'
                              ? labels.revise
                              : submission
                                ? labels.update
                                : labels.submit}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
