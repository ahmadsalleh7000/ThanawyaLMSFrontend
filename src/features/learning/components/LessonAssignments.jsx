import { useEffect, useState } from 'react';
import Icon from '../../../shared/ui/Icon';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';

export default function LessonAssignments({ assignments = [], lessonTitle = '', courseId = '', lessonId = '' }) {
  const { language } = useLanguage();
  const [items, setItems] = useState(assignments);
  const [openId, setOpenId] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const labels =
    language === 'ar'
      ? {
          title: 'المهام والتحديات',
          subtitle: 'تحديات قصيرة لتعزيز الفهم ومتابعة التقدم.',
          due: 'تاريخ الاستحقاق',
          status: 'الحالة',
          ready: 'جاهز',
          submitted: 'مُرسل',
          overdue: 'متأخر',
          review: 'قيد المراجعة',
          returned: 'يحتاج تعديل',
          resubmitted: 'تمت إعادة الإرسال',
          action: 'عرض المهمة',
          submit: 'إرسال الحل',
          saving: 'جارٍ الإرسال...',
          chooseFile: 'اختيار ملف',
          textPlaceholder: 'اكتب إجابتك...',
          noAssignments: 'لا توجد مهام لهذا الدرس بعد.',
          fallbackTitle: 'مهمة قصيرة',
        }
      : {
          title: 'Assignments & tasks',
          subtitle: 'Short exercises to reinforce what you learned and track your progress.',
          due: 'Due',
          status: 'Status',
          ready: 'Ready',
          submitted: 'Submitted',
          overdue: 'Overdue',
          review: 'In review',
          returned: 'Revision requested',
          resubmitted: 'Resubmitted',
          action: 'View task',
          submit: 'Submit work',
          saving: 'Submitting...',
          chooseFile: 'Choose a file',
          textPlaceholder: 'Write your response...',
          noAssignments: 'No assignments are available for this lesson yet.',
          fallbackTitle: 'Short task',
        };

  const safeAssignments = assignments;

  useEffect(() => setItems(assignments), [assignments]);

  const submit = async (assignment) => {
    const draft = drafts[assignment.id] || {};
    if (!draft.body?.trim() && !draft.file) return;
    setBusyId(assignment.id);
    setError('');
    try {
      const updated = await lmsApi.submitAssignment(courseId, lessonId, assignment.id, draft);
      setItems((current) => current.map((item) => item.id === assignment.id ? updated : item));
      setOpenId(null);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (value) => {
    if (!value) return language === 'ar' ? 'بدون تاريخ' : 'No date';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(date);
  };

  const getStatusLabel = (status) => {
    const map = {
      ready: labels.ready,
      submitted: labels.submitted,
      overdue: labels.overdue,
      review: labels.review,
      returned: labels.returned,
      resubmitted: labels.resubmitted,
    };
    return map[status] || labels.ready;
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

      {error && <p className="assignment-submit-error" role="alert">{error}</p>}
      {safeAssignments.length === 0 ? (
        <div className="learning-panel-empty">
          <Icon name="check" size={22} />
          <p>{labels.noAssignments}</p>
        </div>
      ) : (
        <div className="assignment-list">
          {items.map((assignment) => {
            const status = assignment.status || 'ready';
            const type = assignment.type || labels.fallbackTitle;

            return (
              <article key={assignment.id || `${type}-${assignment.dueDate}`} className="assignment-card">
                <div className="assignment-main">
                  <div className="assignment-heading">
                    <span className="assignment-badge">{type}</span>
                    <h3>{language === 'ar' ? assignment.title : assignment.titleEn || assignment.title || labels.fallbackTitle}</h3>
                  </div>
                  <p className="assignment-description">
                    {(language === 'ar' ? assignment.description : assignment.descriptionEn || assignment.description) ||
                      (language === 'ar'
                        ? 'راجع المحتوى ثم أجب عن هذا التحدي القصير.'
                        : 'Review the lesson content and complete this short challenge.')}
                  </p>
                </div>

                <div className="assignment-meta">
                  <div>
                    <small>{labels.due}</small>
                    <strong>{formatDate(assignment.dueDate)}</strong>
                  </div>
                  <div>
                    <small>{labels.status}</small>
                    <strong className={`status-pill is-${status}`}>{getStatusLabel(status)}</strong>
                  </div>
                </div>

                <button type="button" className="button button-secondary assignment-action" onClick={() => setOpenId(openId === assignment.id ? null : assignment.id)}>
                  {labels.submit}
                </button>
                {openId === assignment.id && <form className="assignment-submit-form" onSubmit={(event) => { event.preventDefault(); submit(assignment); }}>
                  <textarea value={drafts[assignment.id]?.body || ''} onChange={(event) => setDrafts((current) => ({ ...current, [assignment.id]: { ...current[assignment.id], body: event.target.value } }))} placeholder={labels.textPlaceholder} maxLength={20000} />
                  <label>{labels.chooseFile}<input type="file" accept=".pdf,.doc,.docx,.txt,.zip" onChange={(event) => setDrafts((current) => ({ ...current, [assignment.id]: { ...current[assignment.id], file: event.target.files?.[0] } }))} /></label>
                  <button type="submit" className="button button-primary" disabled={busyId === assignment.id}>{busyId === assignment.id ? labels.saving : labels.submit}</button>
                </form>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
