import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';

const copy = {
  ar: { title: 'نقاش الدورة', subtitle: 'أسئلة وأفكار عامة حول الدورة.', placeholder: 'شارك سؤالًا أو فكرة عن الدورة…', submit: 'نشر', loading: 'جارٍ التحميل…', empty: 'لا توجد مواضيع عامة بعد.', reply: 'رد', replyPlaceholder: 'اكتب ردك…', save: 'إرسال', added: 'تم نشر موضوعك.' },
  en: { title: 'Course discussion', subtitle: 'General questions and ideas about this course.', placeholder: 'Share a question or idea about the course…', submit: 'Post', loading: 'Loading…', empty: 'No course topics yet.', reply: 'Reply', replyPlaceholder: 'Write a reply…', save: 'Send', added: 'Your topic was posted.' },
};

export default function CourseDiscussion({ courseId }) {
  const { language } = useLanguage();
  const labels = copy[language] || copy.en;
  const [comments, setComments] = useState([]);
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setStatus('loading'); setError(''); const result = await lmsApi.courseDiscussion(courseId); setComments(result.data || []); setStatus('ready'); }
    catch (requestError) { setError(getApiError(requestError)); setStatus('ready'); }
  }, [courseId]);
  useEffect(() => { load(); }, [load]);

  const post = async (event) => {
    event.preventDefault();
    if (draft.trim().length < 2) return;
    try { const item = await lmsApi.createCourseDiscussion(courseId, draft.trim()); setComments((current) => [{ ...item, replies: [] }, ...current]); setDraft(''); toast.success(labels.added, { duration: 3000 }); }
    catch (requestError) { setError(getApiError(requestError)); }
  };

  const postReply = async (event, comment) => {
    event.preventDefault();
    if (!reply?.content.trim()) return;
    try { const item = await lmsApi.replyToCourseDiscussion(courseId, comment.id, reply.content.trim()); setComments((current) => current.map((entry) => entry.id === comment.id ? { ...entry, replies: [...(entry.replies || []), item] } : entry)); setReply(null); }
    catch (requestError) { setError(getApiError(requestError)); }
  };

  return <section className="course-discussion lesson-discussion" aria-labelledby="course-discussion-title" dir="auto">
    <header className="lesson-discussion-header"><div><span><Icon name="users" size={15} /> {labels.title}</span><h2 id="course-discussion-title">{labels.title}</h2><p>{labels.subtitle}</p></div></header>
    <form className="discussion-composer is-expanded" onSubmit={post}><label htmlFor="course-discussion-draft">{labels.placeholder}</label><textarea id="course-discussion-draft" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder={labels.placeholder} /><div className="discussion-form-actions"><button className="button button-primary" type="submit" disabled={draft.trim().length < 2}>{labels.submit}</button></div></form>
    {status === 'loading' && <p role="status">{labels.loading}</p>}
    {error && <p role="alert">{error}</p>}
    {status === 'ready' && !comments.length && <p>{labels.empty}</p>}
    <div className="discussion-list">{comments.map((comment) => <article className="discussion-comment" key={comment.id}><header><span className="discussion-avatar">{(comment.author?.name || '?').charAt(0)}</span><div><strong>{comment.author?.name}</strong></div></header><p>{comment.content}</p><button className="button button-quiet" type="button" onClick={() => setReply({ id: comment.id, content: '' })}>{labels.reply}</button>{reply?.id === comment.id && <form className="discussion-inline-form" onSubmit={(event) => postReply(event, comment)}><textarea aria-label={labels.replyPlaceholder} value={reply.content} onChange={(event) => setReply({ id: comment.id, content: event.target.value })} placeholder={labels.replyPlaceholder} /><button className="button button-secondary" type="submit">{labels.save}</button></form>}{comment.replies?.map((item) => <div className="discussion-reply" key={item.id}><strong>{item.author?.name}</strong><p>{item.content}</p></div>)}</article>)}</div>
  </section>;
}
