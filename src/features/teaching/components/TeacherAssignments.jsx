import { useEffect, useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import { getApiError } from '../../../shared/api/client';
import { downloadBlob } from '../../../shared/lib/downloadBlob';
import '../../../styles/lesson-assignments.css';
import '../../../styles/pages-art.css';
import { intlLocale } from '../../../shared/lib/formatLocale';

const copy = {
  en: {
    title: 'Lesson assignments',
    add: 'Create assignment',
    edit: 'Edit',
    submissions: 'Review submissions',
    lesson: 'Lesson',
    titleAr: 'Arabic title',
    titleEn: 'English title',
    description: 'Arabic instructions',
    descriptionEn: 'English instructions',
    due: 'Deadline (your local time)',
    position: 'Position',
    published: 'Published',
    draft: 'Draft',
    publish: 'Publish for students',
    save: 'Save assignment',
    cancel: 'Cancel',
    loading: 'Loading…',
    empty: 'No assignments yet.',
    saved: 'Assignment saved.',
    noSubmissions: 'No matching submissions.',
    grade: 'Grade (0–100)',
    feedback: 'Feedback',
    gradeAction: 'Save grade',
    returnAction: 'Return for revision',
    reviewed: 'Review saved and student notified.',
    download: 'Download attachment',
    previous: 'Previous',
    next: 'Next',
    all: 'All statuses',
    submitted: 'Submitted',
    late: 'Submitted late',
    resubmitted: 'Resubmitted',
    returned: 'Revision requested',
    graded: 'Graded',
    requiredScore: 'Enter a whole-number grade between 0 and 100.',
    requiredFeedback: 'Explain what the student needs to revise.',
    refresh: 'Refresh submissions',
    retry: 'Try again',
    noDeadline: 'No deadline',
    count: 'submissions',
  },
  ar: {
    title: 'مهام الدروس',
    add: 'إنشاء مهمة',
    edit: 'تحرير',
    submissions: 'مراجعة الحلول',
    lesson: 'الدرس',
    titleAr: 'العنوان العربي',
    titleEn: 'العنوان الإنجليزي',
    description: 'التعليمات العربية',
    descriptionEn: 'التعليمات الإنجليزية',
    due: 'موعد التسليم (بتوقيتك المحلي)',
    position: 'الترتيب',
    published: 'منشورة',
    draft: 'مسودة',
    publish: 'نشر للطلاب',
    save: 'حفظ المهمة',
    cancel: 'إلغاء',
    loading: 'جارٍ التحميل…',
    empty: 'لا توجد مهام بعد.',
    saved: 'تم حفظ المهمة.',
    noSubmissions: 'لا توجد حلول مطابقة.',
    grade: 'الدرجة (0–100)',
    feedback: 'ملاحظات',
    gradeAction: 'حفظ الدرجة',
    returnAction: 'إعادة للتعديل',
    reviewed: 'تم حفظ المراجعة وإبلاغ الطالب.',
    download: 'تنزيل المرفق',
    previous: 'السابق',
    next: 'التالي',
    all: 'كل الحالات',
    submitted: 'مُرسل',
    late: 'تسليم متأخر',
    resubmitted: 'تمت إعادة الإرسال',
    returned: 'مطلوب تعديل',
    graded: 'تم التصحيح',
    requiredScore: 'أدخل درجة صحيحة بين 0 و100.',
    requiredFeedback: 'وضح للطالب ما يحتاج إلى تعديل.',
    refresh: 'تحديث الحلول',
    retry: 'إعادة المحاولة',
    noDeadline: 'بدون موعد',
    count: 'تسليم',
  },
};

function localDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function SubmissionReview({ submission, courseId, text, onReviewed }) {
  const [score, setScore] = useState(submission.score ?? '');
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const review = async (action) => {
    if (
      action === 'grade' &&
      (score === '' || !Number.isInteger(Number(score)) || Number(score) < 0 || Number(score) > 100)
    ) {
      setError(text.requiredScore);
      return;
    }
    if (action === 'return' && !feedback.trim()) {
      setError(text.requiredFeedback);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const details = {
        score: Number(score),
        feedback: feedback.trim() || null,
        submitted_at: submission.submittedAt,
        review_version: submission.reviewVersion,
      };
      const updated = await (action === 'return'
        ? lmsApi.teacherReturnAssignmentSubmission(courseId, submission.id, details)
        : lmsApi.teacherGradeAssignmentSubmission(courseId, submission.id, details));
      onReviewed(updated);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  };
  const download = async () => {
    setBusy(true);
    setError('');
    try {
      downloadBlob(
        await lmsApi.teacherAssignmentFile(courseId, submission.id),
        submission.fileName,
      );
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="assignment-review-card">
      <header>
        <strong>{submission.student.name}</strong>
        <span className={`status-pill is-${submission.status}`}>
          {text[submission.status] || submission.status}
        </span>
      </header>
      <small>
        {submission.student.email} · {new Date(submission.submittedAt).toLocaleString()}
      </small>
      {submission.body && <p className="assignment-work-body">{submission.body}</p>}
      {submission.fileName && (
        <button
          type="button"
          className="button button-secondary"
          disabled={busy}
          onClick={download}
        >
          {text.download}: {submission.fileName}
        </button>
      )}
      {error && (
        <p role="alert" className="assignment-submit-error">
          {error}
        </p>
      )}
      <form
        className="assignment-editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          review('grade');
        }}
      >
        <label>
          {text.grade}
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            value={score}
            onChange={(event) => setScore(event.target.value)}
            disabled={busy}
          />
        </label>
        <label className="assignment-form-full">
          {text.feedback}
          <textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            maxLength={5000}
            disabled={busy}
          />
        </label>
        <div className="assignment-form-actions">
          <button className="button button-primary" disabled={busy}>
            {text.gradeAction}
          </button>
          <button
            type="button"
            className="button button-secondary"
            disabled={busy}
            onClick={() => review('return')}
          >
            {text.returnAction}
          </button>
        </div>
      </form>
    </article>
  );
}

export default function TeacherAssignments({ course, onReviewed }) {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [records, setRecords] = useState(null);
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [selected, setSelected] = useState(null);
  const [submissions, setSubmissions] = useState(null);
  const [submissionPage, setSubmissionPage] = useState(1);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setRecords(null);
    lmsApi
      .teacherAssignments(course.id, { page })
      .then((data) => {
        if (active) setRecords(data);
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError));
      });
    return () => {
      active = false;
    };
  }, [course.id, page, reload]);
  useEffect(() => {
    if (!selected) return undefined;
    let active = true;
    setSubmissions(null);
    setError('');
    lmsApi
      .teacherAssignmentSubmissionPage(course.id, {
        assignment_id: selected.id,
        status,
        page: submissionPage,
      })
      .then((data) => {
        if (active) setSubmissions(data);
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError));
      });
    return () => {
      active = false;
    };
  }, [course.id, selected, status, submissionPage, reload]);

  const edit = (assignment) => {
    setMessage('');
    setError('');
    setEditor(
      assignment
        ? {
            id: assignment.id,
            lesson: assignment.lesson.slug,
            title: assignment.title,
            title_en: assignment.titleEn || '',
            description: assignment.description || '',
            description_en: assignment.descriptionEn || '',
            due_at: localDateTime(assignment.dueDate),
            position: assignment.position,
            is_published: assignment.isPublished,
          }
        : {
            lesson: course.lessons[0]?.slug || '',
            title: '',
            title_en: '',
            description: '',
            description_en: '',
            due_at: '',
            position: 1,
            is_published: false,
          },
    );
  };
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { id, lesson, ...details } = editor;
      details.due_at = details.due_at ? new Date(details.due_at).toISOString() : null;
      details.position = Number(details.position);
      if (id) await lmsApi.teacherUpdateAssignment(course.id, id, details);
      else await lmsApi.teacherCreateAssignment(course.id, lesson, details);
      setEditor(null);
      setMessage(text.saved);
      setReload((value) => value + 1);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  };
  const field = (key) => ({
    value: editor[key],
    onChange: (event) => setEditor((current) => ({ ...current, [key]: event.target.value })),
  });

  return (
    <section className="teacher-workspace-section teacher-assignments">
      <div className="teacher-workspace-section-heading">
        <h2>{text.title}</h2>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => edit(null)}
          disabled={!course.lessons.length || busy}
        >
          {text.add}
        </button>
      </div>
      {error && (
        <div role="alert">
          <p className="assignment-submit-error">{error}</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              setError('');
              setReload((value) => value + 1);
            }}
          >
            {text.retry}
          </button>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {editor && (
        <form className="assignment-editor-form" onSubmit={save}>
          <label>
            {text.lesson}
            <select {...field('lesson')} required disabled={!!editor.id || busy}>
              {course.lessons.map((lesson) => (
                <option key={lesson.slug} value={lesson.slug}>
                  {language === 'ar' ? lesson.title : lesson.titleEn || lesson.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            {text.titleAr}
            <input {...field('title')} required maxLength={200} disabled={busy} />
          </label>
          <label>
            {text.titleEn}
            <input {...field('title_en')} maxLength={200} disabled={busy} dir="ltr" />
          </label>
          <label>
            {text.position}
            <input
              {...field('position')}
              type="number"
              min="1"
              max="1000"
              required
              disabled={busy}
            />
          </label>
          <label className="assignment-form-full">
            {text.description}
            <textarea {...field('description')} maxLength={5000} disabled={busy} />
          </label>
          <label className="assignment-form-full">
            {text.descriptionEn}
            <textarea {...field('description_en')} maxLength={5000} disabled={busy} dir="ltr" />
          </label>
          <label>
            {text.due}
            <input {...field('due_at')} type="datetime-local" disabled={busy} />
          </label>
          <label>
            <span>
              <input
                type="checkbox"
                checked={editor.is_published}
                onChange={(event) =>
                  setEditor((current) => ({ ...current, is_published: event.target.checked }))
                }
                disabled={busy}
              />{' '}
              {text.publish}
            </span>
          </label>
          <div className="assignment-form-actions">
            <button className="button button-primary" disabled={busy}>
              {text.save}
            </button>
            <button
              type="button"
              className="button button-secondary"
              disabled={busy}
              onClick={() => setEditor(null)}
            >
              {text.cancel}
            </button>
          </div>
        </form>
      )}
      {!records ? (
        !error && <p role="status">{text.loading}</p>
      ) : (
        <>
          {!records.data.length ? (
            <p>{text.empty}</p>
          ) : (
            <div className="assignment-list">
              {records.data.map((assignment) => (
                <article className="assignment-management-card" key={assignment.id}>
                  <div>
                    <h3>
                      {language === 'ar'
                        ? assignment.title
                        : assignment.titleEn || assignment.title}
                    </h3>
                    <small>
                      {language === 'ar'
                        ? assignment.lesson.title
                        : assignment.lesson.titleEn || assignment.lesson.title}
                    </small>
                    <p>
                      {assignment.dueDate
                        ? new Date(assignment.dueDate).toLocaleString(intlLocale(language))
                        : text.noDeadline}{' '}
                      · {assignment.submissionsCount} {text.count}
                    </p>
                  </div>
                  <span className="status-pill">
                    {assignment.isPublished ? text.published : text.draft}
                  </span>
                  <div className="assignment-form-actions">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => edit(assignment)}
                    >
                      {text.edit}
                    </button>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        setSelected(assignment);
                        setSubmissionPage(1);
                        setStatus('');
                        setMessage('');
                      }}
                    >
                      {text.submissions}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <nav className="assignment-pagination" aria-label={text.title}>
            <button
              type="button"
              className="button button-secondary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              {text.previous}
            </button>
            <span>
              {records.current_page} / {records.last_page}
            </span>
            <button
              type="button"
              className="button button-secondary"
              disabled={page >= records.last_page}
              onClick={() => setPage(page + 1)}
            >
              {text.next}
            </button>
          </nav>
        </>
      )}
      {selected && (
        <section className="assignment-review-panel" aria-label={text.submissions}>
          <div className="teacher-workspace-section-heading">
            <h3>
              {text.submissions}:{' '}
              {language === 'ar' ? selected.title : selected.titleEn || selected.title}
            </h3>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setReload((value) => value + 1)}
            >
              {text.refresh}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setSelected(null)}
            >
              {text.cancel}
            </button>
          </div>
          <label>
            {text.all}
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setSubmissionPage(1);
              }}
            >
              <option value="">{text.all}</option>
              {['submitted', 'late', 'resubmitted', 'returned', 'graded'].map((value) => (
                <option key={value} value={value}>
                  {text[value]}
                </option>
              ))}
            </select>
          </label>
          {!submissions ? (
            !error && <p role="status">{text.loading}</p>
          ) : (
            <>
              {!submissions.data.length && <p>{text.noSubmissions}</p>}
              {submissions.data.map((submission) => (
                <SubmissionReview
                  key={`${submission.id}-${submission.reviewVersion || submission.status}-${submission.gradedAt}`}
                  submission={submission}
                  courseId={course.id}
                  text={text}
                  onReviewed={(updated) => {
                    setSubmissions((current) => ({
                      ...current,
                      data: current.data.map((item) => (item.id === updated.id ? updated : item)),
                    }));
                    setMessage(text.reviewed);
                    onReviewed?.();
                  }}
                />
              ))}
              <nav className="assignment-pagination" aria-label={text.submissions}>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={submissionPage <= 1}
                  onClick={() => setSubmissionPage(submissionPage - 1)}
                >
                  {text.previous}
                </button>
                <span>
                  {submissions.current_page} / {submissions.last_page}
                </span>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={submissionPage >= submissions.last_page}
                  onClick={() => setSubmissionPage(submissionPage + 1)}
                >
                  {text.next}
                </button>
              </nav>
            </>
          )}
        </section>
      )}
    </section>
  );
}
