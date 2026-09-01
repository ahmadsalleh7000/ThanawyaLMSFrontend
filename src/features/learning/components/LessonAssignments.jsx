import Icon from '../../../shared/ui/Icon';
import { useLanguage } from '../../../i18n/LanguageContext';

const defaultAssignments = [
  {
    id: 'assignment-1',
    title: 'Mini reflection',
    type: 'reflection',
    dueDate: '2026-09-03',
    status: 'ready',
    description:
      'Write 150-200 words explaining the concept you found most useful in this lesson and how you plan to apply it.',
  },
  {
    id: 'assignment-2',
    title: 'Practice task',
    type: 'task',
    dueDate: '2026-09-07',
    status: 'submitted',
    description:
      'Complete the guided exercise and upload a short result summary or screenshot before the deadline.',
  },
];

export default function LessonAssignments({ assignments = [], lessonTitle = '' }) {
  const { language } = useLanguage();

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
          action: 'عرض المهمة',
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
          action: 'View task',
          noAssignments: 'No assignments are available for this lesson yet.',
          fallbackTitle: 'Short task',
        };

  const safeAssignments = assignments.length ? assignments : defaultAssignments;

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

      {safeAssignments.length === 0 ? (
        <div className="learning-panel-empty">
          <Icon name="check" size={22} />
          <p>{labels.noAssignments}</p>
        </div>
      ) : (
        <div className="assignment-list">
          {safeAssignments.map((assignment) => {
            const status = assignment.status || 'ready';
            const type = assignment.type || labels.fallbackTitle;

            return (
              <article key={assignment.id || `${type}-${assignment.dueDate}`} className="assignment-card">
                <div className="assignment-main">
                  <div className="assignment-heading">
                    <span className="assignment-badge">{type}</span>
                    <h3>{assignment.title || labels.fallbackTitle}</h3>
                  </div>
                  <p className="assignment-description">
                    {assignment.description ||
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

                <button type="button" className="button button-secondary assignment-action">
                  {labels.action}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
