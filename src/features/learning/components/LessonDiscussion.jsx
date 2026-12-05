import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../../auth';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';
import { intlLocale } from '../../../shared/lib/formatLocale';

const MAX_LENGTH = 2000;
const copy = {
  ar: {
    title: 'مناقشة الدرس',
    subtitle: 'شارك سؤالك أو فكرتك مع زملائك حول محتوى الدرس.',
    count: 'تعليق',
    placeholder: 'اكتب تعليقًا أو اطرح سؤالًا…',
    submit: 'نشر التعليق',
    posting: 'جارٍ النشر…',
    emptyTitle: 'لا توجد تعليقات بعد',
    emptyBody: 'كن أول من يبدأ مناقشة هذا الدرس.',
    loadError: 'تعذّر تحميل المناقشة.',
    retry: 'إعادة المحاولة',
    loadMore: 'عرض المزيد',
    loading: 'جارٍ تحميل التعليقات…',
    disabled: 'أوقف فريق المحتوى التعليقات الجديدة لهذا الدرس.',
    validation: 'اكتب حرفين على الأقل قبل النشر.',
    added: 'تم نشر تعليقك.',
    menu: 'خيارات التعليق',
    showReplies: (count) => `عرض ${count} ردود`,
    hideReplies: 'إخفاء الردود',
    edited: 'معدّل',
    edit: 'تعديل',
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    deleteQuestion: 'هل تريد حذف هذا التعليق؟',
    report: 'إبلاغ',
    reportTitle: 'أبلغ عن هذا التعليق',
    reportReason: 'سبب الإبلاغ',
    reportDetails: 'تفاصيل إضافية (اختياري)',
    reportSubmit: 'إرسال البلاغ',
    reportSent: 'تم إرسال البلاغ للمراجعة.',
    reportCancel: 'إلغاء',
    confirmDelete: 'نعم، احذف',
    reply: 'رد',
    replyPlaceholder: 'اكتب ردك…',
    admin: 'فريق المنصة',
    student: 'طالب',
    justNow: 'الآن',
    showAll: 'عرض كل أسئلة الدرس',
  },
  en: {
    title: 'Lesson discussion',
    subtitle: 'Share a question or idea with your classmates about this lesson.',
    count: 'comments',
    placeholder: 'Write a comment or ask a question…',
    submit: 'Post comment',
    posting: 'Posting…',
    emptyTitle: 'No comments yet',
    emptyBody: 'Be the first to start this lesson discussion.',
    loadError: 'The discussion could not be loaded.',
    retry: 'Try again',
    loadMore: 'Load more',
    loading: 'Loading comments…',
    disabled: 'The content team has paused new comments for this lesson.',
    validation: 'Enter at least two characters before posting.',
    added: 'Your comment was posted.',
    menu: 'Comment options',
    showReplies: (count) => `Show ${count} replies`,
    hideReplies: 'Hide replies',
    edited: 'Edited',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteQuestion: 'Delete this comment?',
    report: 'Report',
    reportTitle: 'Report this comment',
    reportReason: 'Reason',
    reportDetails: 'Additional details (optional)',
    reportSubmit: 'Send report',
    reportSent: 'The report was sent for review.',
    reportCancel: 'Cancel',
    confirmDelete: 'Yes, delete',
    reply: 'Reply',
    replyPlaceholder: 'Write your reply…',
    admin: 'LMS team',
    student: 'Student',
    justNow: 'Just now',
    showAll: 'Show all lesson questions',
  },
};

function relativeTime(value, language, fallback) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  if (!value || !Number.isFinite(seconds)) return fallback;
  const ranges = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.345, 'week'],
    [12, 'month'],
    [Infinity, 'year'],
  ];
  let duration = seconds;
  for (const [limit, unit] of ranges) {
    if (Math.abs(duration) < limit)
      return new Intl.RelativeTimeFormat(intlLocale(language), { numeric: 'auto' }).format(
        Math.round(duration),
        unit,
      );
    duration /= limit;
  }
  return fallback;
}

export default function LessonDiscussion({ courseId, lessonId, lessonTitle = '', initialCommentId = null }) {
  const { language } = useLanguage();
  const { user } = useAuth();
  const labels = copy[language] || copy.en;
  const [comments, setComments] = useState([]);
  const [meta, setMeta] = useState({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    commentCount: 0,
    commentsEnabled: true,
  });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [edit, setEdit] = useState(null);
  const [reply, setReply] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [report, setReport] = useState(null);
  const [menuId, setMenuId] = useState(null);
  const [expandedReplies, setExpandedReplies] = useState({});
  const [showAll, setShowAll] = useState(false);
  const focusedCommentId = showAll ? null : initialCommentId;

  const loadComments = useCallback(
    async (page = 1) => {
      setStatus(page === 1 ? 'loading' : 'loading-more');
      setError('');
      try {
        const result = focusedCommentId
          ? await lmsApi.lessonComments(courseId, lessonId, page, { comment_id: focusedCommentId })
          : await lmsApi.lessonComments(courseId, lessonId, page);
        // A comment posted since page 1 pushes older ones down: skip any already shown.
        setComments((current) =>
          page === 1
            ? result.data
            : [
                ...current,
                ...result.data.filter((item) => !current.some((shown) => shown.id === item.id)),
              ],
        );
        setMeta(result.meta);
        if (focusedCommentId) setExpandedReplies((current) => ({ ...current, [focusedCommentId]: true }));
        setStatus('ready');
      } catch (requestError) {
        setError(getApiError(requestError));
        setStatus(page === 1 ? 'error' : 'ready');
      }
    },
    [courseId, lessonId, focusedCommentId],
  );

  useEffect(() => {
    setComments([]);
    setDraft('');
    setComposerExpanded(false);
    setEdit(null);
    setReply(null);
    loadComments();
  }, [loadComments]);

  const replaceComment = (updated) =>
    setComments((current) =>
      current.map((comment) =>
        comment.id === updated.id
          ? { ...comment, ...updated }
          : {
              ...comment,
              replies: comment.replies.map((item) =>
                item.id === updated.id ? { ...item, ...updated } : item,
              ),
            },
      ),
    );

  const submitComment = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (content.length < 2) return setError(labels.validation);
    if (busyId) return;
    setBusyId('new');
    setError('');
    try {
      const comment = await lmsApi.createLessonComment(courseId, lessonId, content);
      setComments((current) => [{ ...comment, replies: comment.replies || [] }, ...current]);
      setMeta((current) => ({
        ...current,
        total: current.total + 1,
        commentCount: current.commentCount + 1,
      }));
      setDraft('');
      setComposerExpanded(false);
      toast.success(labels.added, { duration: 3000 });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId('');
    }
  };

  const saveEdit = async (comment) => {
    const content = edit.content.trim();
    if (content.length < 2) return setError(labels.validation);
    setBusyId(`edit-${comment.id}`);
    setError('');
    try {
      replaceComment(await lmsApi.updateLessonComment(courseId, lessonId, comment.id, content));
      setEdit(null);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId('');
    }
  };

  const submitReply = async (comment) => {
    const content = reply.content.trim();
    if (content.length < 2) return setError(labels.validation);
    setBusyId(`reply-${comment.id}`);
    setError('');
    try {
      const created = await lmsApi.replyToLessonComment(courseId, lessonId, comment.id, content);
      setComments((current) =>
        current.map((item) =>
          item.id === comment.id ? { ...item, replies: [...item.replies, created] } : item,
        ),
      );
      setMeta((current) => ({ ...current, commentCount: current.commentCount + 1 }));
      setReply(null);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId('');
    }
  };

  const removeComment = async (comment, parentId = null) => {
    setBusyId(`delete-${comment.id}`);
    setError('');
    try {
      await lmsApi.deleteLessonComment(courseId, lessonId, comment.id);
      setComments((current) =>
        parentId
          ? current.map((item) =>
              item.id === parentId
                ? { ...item, replies: item.replies.filter((entry) => entry.id !== comment.id) }
                : item,
            )
          : current.filter((entry) => entry.id !== comment.id),
      );
      const removedCount = parentId ? 1 : 1 + (comment.replies?.length || 0);
      setMeta((current) => ({
        ...current,
        total: parentId ? current.total : Math.max(0, current.total - 1),
        commentCount: Math.max(0, current.commentCount - removedCount),
      }));
      setDeleteId(null);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId('');
    }
  };

  const submitReport = async (event) => {
    event.preventDefault();
    if (!report) return;
    setBusyId(`report-${report.id}`);
    setError('');
    try {
      await lmsApi.reportLessonComment(courseId, lessonId, report.id, {
        reason: report.reason,
        details: report.details.trim() || undefined,
      });
      setReport(null);
      toast.success(labels.reportSent, { duration: 3000 });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusyId('');
    }
  };

  const renderComment = (comment, parentId = null) => {
    const isReply = parentId !== null;
    const editing = edit?.id === comment.id;
    const date = comment.createdAt ? new Date(comment.createdAt) : null;
    const repliesVisible = comment.replies?.length === 1 || expandedReplies[comment.id];
    return (
      <article
        key={comment.id}
        className={`discussion-comment ${isReply ? 'is-reply' : ''} ${comment.author.role === 'admin' ? 'is-staff' : ''}`}
      >
        <div className="discussion-comment-row">
          <span className="discussion-avatar" aria-hidden="true">
            {(comment.author.name || labels.student).charAt(0)}
          </span>
          <div className="discussion-comment-main">
            {editing ? (
              <div className="discussion-inline-form">
                <label className="sr-only" htmlFor={`edit-comment-${comment.id}`}>
                  {labels.edit}
                </label>
                <textarea
                  id={`edit-comment-${comment.id}`}
                  value={edit.content}
                  maxLength={MAX_LENGTH}
                  onChange={(event) => setEdit({ ...edit, content: event.target.value })}
                  autoFocus
                />
                <div className="discussion-form-actions">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={Boolean(busyId)}
                    onClick={() => saveEdit(comment)}
                  >
                    {labels.save}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => setEdit(null)}
                  >
                    {labels.cancel}
                  </button>
                </div>
              </div>
            ) : (
              <div className="discussion-bubble">
                <div className="discussion-author">
                  <strong dir="auto">{comment.author.name}</strong>
                  <span className={`discussion-role is-${comment.author.role}`}>
                    {comment.author.role === 'admin' ? labels.admin : labels.student}
                  </span>
                </div>
                <p dir="auto">{comment.content}</p>
              </div>
            )}
            {!editing && (
              <footer>
                {!isReply && comment.canReply && meta.commentsEnabled && (
                  <button type="button" onClick={() => setReply({ id: comment.id, content: '' })}>
                    {labels.reply}
                  </button>
                )}
                <time dateTime={comment.createdAt} title={date?.toLocaleString(intlLocale(language))}>
                  {relativeTime(comment.createdAt, language, labels.justNow)}
                </time>
                {comment.edited && <span className="discussion-edited">{labels.edited}</span>}
              </footer>
            )}
          </div>
          {(comment.canEdit || comment.canDelete) && !editing && (
            <div className="discussion-menu-wrap">
              <button
                type="button"
                className="discussion-menu-trigger"
                aria-label={labels.menu}
                aria-expanded={menuId === comment.id}
                aria-haspopup="menu"
                onClick={() => setMenuId(menuId === comment.id ? null : comment.id)}
              >
                <Icon name="more" size={18} />
              </button>
              {menuId === comment.id && (
                <div className="discussion-menu" role="menu">
                  {comment.canEdit && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setEdit({ id: comment.id, content: comment.content });
                        setMenuId(null);
                      }}
                    >
                      <Icon name="edit" size={15} /> {labels.edit}
                    </button>
                  )}
                  {comment.canDelete && (
                    <button
                      type="button"
                      role="menuitem"
                      className="is-danger"
                      onClick={() => {
                        setDeleteId(comment.id);
                        setMenuId(null);
                      }}
                    >
                      <Icon name="trash" size={15} /> {labels.delete}
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setReport({ id: comment.id, reason: 'inappropriate', details: '' });
                      setMenuId(null);
                    }}
                  >
                    <Icon name="flag" size={15} /> {labels.report}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {deleteId === comment.id && (
          <div
            className="discussion-delete-confirm"
            role="group"
            aria-label={labels.deleteQuestion}
          >
            <span>{labels.deleteQuestion}</span>
            <button
              type="button"
              className="button button-danger"
              disabled={Boolean(busyId)}
              onClick={() => removeComment(comment, parentId)}
            >
              {labels.confirmDelete}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setDeleteId(null)}
            >
              {labels.cancel}
            </button>
          </div>
        )}
        {report?.id === comment.id && (
          <form className="discussion-report-form" onSubmit={submitReport}>
            <strong>{labels.reportTitle}</strong>
            <label>
              {labels.reportReason}
              <select
                value={report.reason}
                onChange={(event) => setReport({ ...report, reason: event.target.value })}
              >
                <option value="inappropriate">
                  {language === 'ar' ? 'محتوى غير مناسب' : 'Inappropriate content'}
                </option>
                <option value="harassment">
                  {language === 'ar' ? 'تنمر أو إساءة' : 'Harassment'}
                </option>
                <option value="spam">{language === 'ar' ? 'رسائل مزعجة' : 'Spam'}</option>
                <option value="privacy">
                  {language === 'ar' ? 'كشف بيانات خاصة' : 'Privacy concern'}
                </option>
                <option value="other">{language === 'ar' ? 'سبب آخر' : 'Other'}</option>
              </select>
            </label>
            <label>
              {labels.reportDetails}
              <textarea
                value={report.details}
                maxLength={1000}
                onChange={(event) => setReport({ ...report, details: event.target.value })}
              />
            </label>
            <div className="discussion-form-actions">
              <button type="submit" className="button button-primary" disabled={Boolean(busyId)}>
                {labels.reportSubmit}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setReport(null)}
              >
                {labels.reportCancel}
              </button>
            </div>
          </form>
        )}
        {!isReply && reply?.id === comment.id && (
          <div className="discussion-inline-form is-reply-form">
            <label className="sr-only" htmlFor={`reply-comment-${comment.id}`}>
              {labels.reply}
            </label>
            <textarea
              id={`reply-comment-${comment.id}`}
              value={reply.content}
              maxLength={MAX_LENGTH}
              placeholder={labels.replyPlaceholder}
              onChange={(event) => setReply({ ...reply, content: event.target.value })}
              autoFocus
            />
            <div className="discussion-form-actions">
              <span>
                {reply.content.length.toLocaleString(intlLocale(language))} /{' '}
                {MAX_LENGTH.toLocaleString(intlLocale(language))}
              </span>
              <button
                type="button"
                className="button button-primary"
                disabled={Boolean(busyId)}
                onClick={() => submitReply(comment)}
              >
                {labels.reply}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setReply(null)}
              >
                {labels.cancel}
              </button>
            </div>
          </div>
        )}
        {!isReply && comment.replies?.length > 1 && (
          <button
            type="button"
            className="discussion-replies-toggle"
            onClick={() =>
              setExpandedReplies((current) => ({ ...current, [comment.id]: !current[comment.id] }))
            }
          >
            <Icon name="reply" size={15} />
            {repliesVisible ? labels.hideReplies : labels.showReplies(comment.replies.length)}
          </button>
        )}
        {!isReply && comment.replies?.length > 0 && repliesVisible && (
          <div className="discussion-replies">
            {comment.replies.map((item) => renderComment(item, comment.id))}
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="lesson-discussion" aria-labelledby="lesson-discussion-title">
      <header className="lesson-discussion-header">
        <div>
          <h2 id="lesson-discussion-title">
            <Icon name="comment" size={20} /> {labels.title}
          </h2>
          <p>{labels.subtitle}</p>
        </div>
        <strong className="discussion-count" aria-label={`${meta.commentCount} ${labels.count}`}>
          {meta.commentCount.toLocaleString(intlLocale(language))} {labels.count}
        </strong>
      </header>
      {focusedCommentId && <button type="button" className="button button-secondary" onClick={() => setShowAll(true)}>{labels.showAll}</button>}
      {meta.commentsEnabled && status !== 'error' && (
        <form
          className={`discussion-composer ${composerExpanded || draft ? 'is-expanded' : ''}`}
          onSubmit={submitComment}
        >
          <span className="discussion-avatar discussion-composer-avatar" aria-hidden="true">
            {(user?.name || labels.student).charAt(0)}
          </span>
          <div className="discussion-composer-main">
            <label className="sr-only" htmlFor={`lesson-comment-${lessonId}`}>
              {labels.placeholder}
            </label>
            <textarea
              id={`lesson-comment-${lessonId}`}
              value={draft}
              maxLength={MAX_LENGTH}
              placeholder={labels.placeholder}
              onChange={(event) => setDraft(event.target.value)}
              onFocus={() => setComposerExpanded(true)}
              disabled={busyId === 'new'}
            />
            {(composerExpanded || draft) && (
              <div className="discussion-form-actions">
                {(draft.length >= MAX_LENGTH * 0.75 || composerExpanded) && (
                  <span>
                    {draft.length.toLocaleString(intlLocale(language))} / {MAX_LENGTH.toLocaleString(intlLocale(language))}
                  </span>
                )}
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setDraft('');
                    setComposerExpanded(false);
                  }}
                >
                  {labels.cancel}
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={Boolean(busyId) || draft.trim().length < 2}
                >
                  {busyId === 'new' ? labels.posting : labels.submit}
                </button>
              </div>
            )}
          </div>
        </form>
      )}
      {!meta.commentsEnabled && status === 'ready' && (
        <p className="discussion-notice">{labels.disabled}</p>
      )}
      {error && (
        <p className="discussion-error" role="alert">
          {error}
        </p>
      )}
      {status === 'loading' ? (
        <div className="discussion-loading" role="status" aria-label={labels.loading}>
          {[1, 2].map((item) => (
            <div className="discussion-skeleton" key={item}>
              <i />
              <span>
                <b />
                <b />
              </span>
            </div>
          ))}
        </div>
      ) : status === 'error' ? (
        <div className="discussion-empty">
          <Icon name="comment" size={24} />
          <strong>{labels.loadError}</strong>
          <button type="button" className="button button-secondary" onClick={() => loadComments()}>
            {labels.retry}
          </button>
        </div>
      ) : comments.length === 0 ? (
        <div className="discussion-empty">
          <Icon name="comment" size={24} />
          <strong>{labels.emptyTitle}</strong>
          <p>{labels.emptyBody}</p>
        </div>
      ) : (
        <div className="discussion-list">{comments.map((comment) => renderComment(comment))}</div>
      )}
      {status !== 'loading' && meta.currentPage < meta.lastPage && (
        <button
          type="button"
          className="button button-secondary discussion-load-more"
          disabled={status === 'loading-more'}
          onClick={() => loadComments(meta.currentPage + 1)}
        >
          {status === 'loading-more' ? labels.loading : labels.loadMore}
        </button>
      )}
    </section>
  );
}
