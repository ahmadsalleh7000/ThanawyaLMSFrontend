import Icon from '../../../shared/ui/Icon';
import { useLanguage } from '../../../i18n/LanguageContext';

const defaultThreads = [
  {
    id: 'discussion-1',
    author: 'Maya',
    title: 'What is the best way to apply this concept?',
    excerpt:
      'I want to practice this in a real project. Do you have a suggestion for a simple scenario?',
    replies: 3,
    timeAgo: '2d ago',
    tag: 'practical',
  },
  {
    id: 'discussion-2',
    author: 'Hassan',
    title: 'Need clarification on the final step',
    excerpt:
      'The example is clear, but I am not sure which output should be expected in the final challenge.',
    replies: 5,
    timeAgo: '1d ago',
    tag: 'question',
  },
];

export default function LessonDiscussion({ threads = [], lessonTitle = '' }) {
  const { language } = useLanguage();

  const labels =
    language === 'ar'
      ? {
          title: 'أسئلة الدرس ومناقشاته',
          subtitle: 'أسئلة الطلاب والأفكار التي تساعدك على التقدم.',
          ask: 'طرح سؤال',
          replies: 'ردود',
          noThreads: 'لا توجد مناقشات في هذا الدرس بعد.',
          tagQuestion: 'سؤال',
          tagPractice: 'تطبيق',
        }
      : {
          title: 'Lesson discussion',
          subtitle: 'Questions and ideas from the learning community.',
          ask: 'Ask a question',
          replies: 'replies',
          noThreads: 'There are no discussion threads for this lesson yet.',
          tagQuestion: 'question',
          tagPractice: 'practice',
        };

  const safeThreads = threads.length ? threads : defaultThreads;

  return (
    <section className="lesson-discussion" aria-label={labels.title}>
      <header className="lesson-discussion-header">
        <div>
          <span>{labels.title}</span>
          <h2>{lessonTitle || labels.title}</h2>
        </div>
        <button type="button" className="button button-secondary">
          <Icon name="users" size={15} />
          {labels.ask}
        </button>
      </header>
      <p className="lesson-discussion-subtitle">{labels.subtitle}</p>

      {safeThreads.length === 0 ? (
        <div className="learning-panel-empty">
          <Icon name="users" size={22} />
          <p>{labels.noThreads}</p>
        </div>
      ) : (
        <div className="discussion-list">
          {safeThreads.map((thread) => (
            <article key={thread.id || thread.title} className="discussion-card">
              <div className="discussion-topline">
                <span className="discussion-avatar">{(thread.author || 'S').charAt(0)}</span>
                <div>
                  <strong>{thread.author || 'Student'}</strong>
                  <small>{thread.timeAgo || 'Just now'}</small>
                </div>
                <span className="discussion-tag">
                  {thread.tag === 'practice' ? labels.tagPractice : labels.tagQuestion}
                </span>
              </div>

              <h3>{thread.title}</h3>
              <p>{thread.excerpt || 'No description yet.'}</p>

              <div className="discussion-footer">
                <span>
                  <Icon name="comment" size={14} />
                  {thread.replies ?? 0} {labels.replies}
                </span>
                <button type="button" className="button button-quiet">
                  View thread
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
