import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { lmsApi } from '../shared/api/lmsApi';
import { getApiError } from '../shared/api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import AppSelect from '../shared/ui/AppSelect';
import '../styles/support.css';
import '../styles/work-page-header.css';
import { intlLocale } from '../shared/lib/formatLocale';

const copy = {
  en: {
    title: 'Student support',
    subtitle: 'Get help and keep every reply in one place.',
    new: 'New request',
    empty: 'No support requests yet.',
    emptyHint: 'Describe what is blocking you and our team will follow up.',
    subject: 'Subject',
    category: 'Category',
    priority: 'Priority',
    message: 'How can we help?',
    attachment: 'Optional screenshot',
    send: 'Send request',
    reply: 'Add reply',
    technical: 'Technical issue',
    payment: 'Payment',
    course: 'Course content',
    account: 'Account',
    other: 'Other',
    normal: 'Normal',
    urgent: 'Urgent',
    open: 'New',
    in_progress: 'In progress',
    waiting_student: 'Waiting for you',
    resolved: 'Resolved',
    closed: 'Closed',
    back: 'All requests',
    download: 'Open attachment',
    closedHint: 'This request is closed. Create a new request if you need more help.',
  },
  ar: {
    title: 'دعم الطلاب',
    subtitle: 'اطلب المساعدة واحتفظ بكل الردود في مكان واحد.',
    new: 'طلب جديد',
    empty: 'لا توجد طلبات دعم بعد.',
    emptyHint: 'اشرح ما يعطلك وسيتابع معك فريق الدعم.',
    subject: 'الموضوع',
    category: 'التصنيف',
    priority: 'الأولوية',
    message: 'كيف يمكننا مساعدتك؟',
    attachment: 'صورة شاشة اختيارية',
    send: 'إرسال الطلب',
    reply: 'إضافة رد',
    technical: 'مشكلة تقنية',
    payment: 'الدفع',
    course: 'محتوى الدورة',
    account: 'الحساب',
    other: 'أخرى',
    normal: 'عادية',
    urgent: 'عاجلة',
    open: 'جديد',
    in_progress: 'قيد المعالجة',
    waiting_student: 'بانتظار ردك',
    resolved: 'تم الحل',
    closed: 'مغلق',
    back: 'كل الطلبات',
    download: 'فتح المرفق',
    closedHint: 'هذا الطلب مغلق. افتح طلباً جديداً إذا احتجت مساعدة أخرى.',
  },
};

export default function Support() {
  const { language } = useLanguage();
  const text = copy[language];
  const { ticketId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ lastPage: 1 });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(searchParams.get('new') === '1');

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      if (ticketId) {
        const result = await lmsApi.supportTicket(ticketId);
        setTicket(result.data);
        setMessages(result.messages || []);
      } else {
        const result = await lmsApi.supportTickets({ page });
        setTickets(result.data || []);
        setMeta(result.meta || { lastPage: 1 });
      }
      setStatus('ready');
    } catch (requestError) {
      setError(getApiError(requestError));
      setStatus('error');
    }
  }, [ticketId, page]);
  useEffect(() => {
    load();
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const form = new window.FormData(formElement);
      const result = ticketId
        ? await lmsApi.replySupportTicket(ticketId, form)
        : await lmsApi.createSupportTicket(form);
      if (ticketId) {
        setMessages((current) => [...current, result.message]);
        setTicket(result.data);
        formElement.reset();
      } else navigate(`/support/${result.data.id}`);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  };

  const download = async (message) => {
    try {
      const blob = await lmsApi.supportAttachment(message.id);
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => window.URL.revokeObjectURL(url), 30000);
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  };

  if (status === 'loading') return <LoadingState />;
  if (status === 'error' && !ticket && !tickets.length)
    return <ErrorState message={error} onRetry={load} />;

  if (ticketId && ticket) {
    return (
      <main className="container page support-page">
        <Link className="support-back" to="/support">
          <Icon name="arrow" size={15} />
          {text.back}
        </Link>
        <header className="support-detail-header">
          <div>
            <span>{text[ticket.category] || ticket.category}</span>
            <h1>{ticket.subject}</h1>
          </div>
          <strong className={`support-status is-${ticket.status}`}>
            {text[ticket.status] || ticket.status}
          </strong>
        </header>
        <section className="support-conversation" aria-label={text.title}>
          {messages.map((message) => (
            <article
              className={message.authorRole === 'admin' ? 'is-support' : 'is-user'}
              key={message.id}
            >
              <header>
                <strong>{message.author}</strong>
                <time>
                  {new Intl.DateTimeFormat(intlLocale(language), {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(message.createdAt))}
                </time>
              </header>
              <p>{message.body}</p>
              {message.attachment && (
                <button
                  className="support-attachment"
                  type="button"
                  onClick={() => download(message)}
                >
                  <Icon name="bookmark" size={15} />
                  {text.download} · {message.attachment.name}
                </button>
              )}
            </article>
          ))}
        </section>
        {ticket.status === 'closed' ? (
          <div className="support-closed">{text.closedHint}</div>
        ) : (
          <form className="support-reply" onSubmit={submit}>
            <label>
              {text.reply}
              <textarea name="message" required minLength="10" maxLength="5000" />
            </label>
            <label className="support-file">
              {text.attachment}
              <input type="file" name="attachment" accept="image/jpeg,image/png,image/webp" />
            </label>
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <button className="button button-primary" disabled={busy}>
              {busy ? '…' : text.reply}
            </button>
          </form>
        )}
      </main>
    );
  }

  return (
    <main className="container page support-page">
      <header className="support-hero">
        <span>
          <Icon name="users" size={24} />
        </span>
        <div>
          <small>{text.title}</small>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
        <button className="button button-primary" onClick={() => setCreating((value) => !value)}>
          <Icon name="arrow" size={16} />
          {text.new}
        </button>
      </header>
      {creating && (
        <form className="support-create" onSubmit={submit}>
          <div className="support-form-grid">
            <label>
              {text.subject}
              <input
                name="subject"
                required
                minLength="5"
                maxLength="160"
                defaultValue={
                  searchParams.get('subject') ||
                  (searchParams.get('order')
                    ? `${text.payment} · ${searchParams.get('order')}`
                    : '')
                }
              />
            </label>
            <label>
              {text.category}
              <AppSelect
                id="support-category"
                name="category"
                defaultValue={searchParams.get('category') || 'technical'}
                options={['technical', 'payment', 'course', 'account', 'other'].map((value) => ({
                  value,
                  label: text[value],
                }))}
              />
            </label>
            <label>
              {text.priority}
              <AppSelect
                id="support-priority"
                name="priority"
                defaultValue="normal"
                options={[
                  { value: 'normal', label: text.normal },
                  { value: 'urgent', label: text.urgent },
                ]}
              />
            </label>
            <label className="support-file">
              {text.attachment}
              <input type="file" name="attachment" accept="image/jpeg,image/png,image/webp" />
            </label>
          </div>
          <label>
            {text.message}
            <textarea name="message" required minLength="10" maxLength="5000" rows="5" />
          </label>
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <button className="button button-primary" disabled={busy}>
            {busy ? '…' : text.send}
          </button>
        </form>
      )}
      {meta.lastPage > 1 && (
        <nav
          className="pagination"
          aria-label={language === 'ar' ? 'صفحات طلبات الدعم' : 'Support request pages'}
        >
          <button
            className="button button-secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            {language === 'ar' ? 'السابق' : 'Previous'}
          </button>
          <span>
            {page} / {meta.lastPage}
          </span>
          <button
            className="button button-secondary"
            disabled={page >= meta.lastPage}
            onClick={() => setPage(page + 1)}
          >
            {language === 'ar' ? 'التالي' : 'Next'}
          </button>
        </nav>
      )}
      {tickets.length ? (
        <section className="support-ticket-list">
          {tickets.map((item) => (
            <Link to={`/support/${item.id}`} key={item.id}>
              <span className={`support-priority is-${item.priority}`}>
                <Icon name={item.priority === 'urgent' ? 'bell' : 'users'} size={18} />
              </span>
              <div>
                <small>{text[item.category] || item.category}</small>
                <h2>{item.subject}</h2>
                <p>
                  {item.messageCount} ·{' '}
                  {new Intl.DateTimeFormat(intlLocale(language), { dateStyle: 'medium' }).format(
                    new Date(item.lastMessageAt),
                  )}
                </p>
              </div>
              <strong className={`support-status is-${item.status}`}>
                {text[item.status] || item.status}
              </strong>
            </Link>
          ))}
        </section>
      ) : (
        !creating && (
          <section className="support-empty">
            <Icon name="users" size={30} />
            <h2>{text.empty}</h2>
            <p>{text.emptyHint}</p>
            <button className="button button-primary" onClick={() => setCreating(true)}>
              {text.new}
            </button>
          </section>
        )
      )}
    </main>
  );
}
