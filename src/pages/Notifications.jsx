import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import { useEngagement } from '../features/engagement';
import { useAuth } from '../features/auth';
import NotificationPreferences from '../features/engagement/components/NotificationPreferences';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import { formatLocalizedDate, formatLocalizedNumber } from '../shared/lib/formatLocale';
import { getSafeHttpUrl } from '../shared/lib/safeUrl';
import '../styles/student-utility.css';

const PAGE_SIZE = 10;
export default function Notifications() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { notifications, status, error, reload, markNotificationRead, markAllNotificationsRead } =
    useEngagement();
  const [busyId, setBusyId] = useState(null),
    [feedback, setFeedback] = useState(''),
    [filter, setFilter] = useState('all'),
    [page, setPage] = useState(1);
  const [remote, setRemote] = useState(null);
  const [remoteError, setRemoteError] = useState('');
  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    setRemoteError('');
    lmsApi
      .notificationPage({ page, filter })
      .then((data) => {
        if (active) setRemote(data);
      })
      .catch(() => {
        if (active) setRemoteError(t('notificationUpdateFailed'));
      });
    return () => {
      active = false;
    };
  }, [page, filter, notifications, t]);
  const unreadCount =
    remote?.meta?.unreadCount ?? notifications.filter((item) => !item.isRead).length;
  const filtered = useMemo(
    () =>
      notifications.filter(
        (item) => filter === 'all' || (filter === 'unread' ? !item.isRead : item.isRead),
      ),
    [filter, notifications],
  );
  const lastPage = remote?.meta?.lastPage ?? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = remote?.data ?? filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const run = async (action, id = 'all') => {
    setBusyId(id);
    setFeedback('');
    try {
      await action();
      setFeedback(t('notificationUpdated'));
    } catch {
      setFeedback(t('notificationUpdateFailed'));
    } finally {
      setBusyId(null);
    }
  };
  if (status === 'loading') return <LoadingState message={t('loading')} />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const action =
    unreadCount > 0 ? (
      <button
        className="button button-secondary notification-read-all"
        type="button"
        disabled={busyId !== null}
        onClick={() => run(markAllNotificationsRead)}
      >
        {t('markAllAsRead')}
        <span>{unreadCount}</span>
      </button>
    ) : null;
  return (
    <main className="container page student-utility-page">
      <StudentPageHeader
        icon="bell"
        eyebrow={t('updatesCenter')}
        title={t('notifications')}
        description={t('notificationsDescription')}
        stat={{ value: formatLocalizedNumber(unreadCount, language), label: t('unread') }}
        action={action}
      />
      <NotificationPreferences language={language} role={user?.role} />
      {remoteError && (
        <p role="alert" className="field-error">
          {remoteError}
        </p>
      )}
      {feedback && (
        <p className="student-utility-feedback" role="status">
          {feedback}
        </p>
      )}
      <nav className="notification-filters" aria-label={t('notificationFilters')}>
        {[
          ['all', t('all')],
          ['unread', t('unread')],
          ['read', t('read')],
        ].map(([value, label]) => (
          <button
            type="button"
            key={value}
            className={filter === value ? 'active' : ''}
            aria-pressed={filter === value}
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
          >
            {label}
            <span>
              {formatLocalizedNumber(
                remote?.meta
                  ? value === 'all'
                    ? remote.meta.total
                    : value === 'unread'
                      ? remote.meta.unreadCount
                      : remote.meta.readCount
                  : value === 'all'
                    ? notifications.length
                    : notifications.filter((n) => (value === 'unread' ? !n.isRead : n.isRead))
                        .length,
                language,
              )}
            </span>
          </button>
        ))}
      </nav>
      {visible.length ? (
        <ul className="student-notification-list">
          {visible.map((notice) => {
            const title = language === 'ar' ? notice.titleAr || notice.title : notice.title;
            const message = language === 'ar' ? notice.messageAr || notice.message : notice.message;
            const date = new Date(notice.date);
            // In-app paths stay in the app; a safe external link (a live-class meeting) opens
            // in a new tab. Anything else is dropped.
            const raw = typeof notice.actionUrl === 'string' ? notice.actionUrl : '';
            const inApp = /^\/(?!\/)/.test(raw);
            const actionUrl = inApp ? raw : getSafeHttpUrl(raw);
            return (
              <li key={notice.id} className={notice.isRead ? 'is-read' : 'is-unread'}>
                <span className="student-notification-icon">
                  <Icon name={notice.type === 'course' ? 'book' : 'bell'} size={19} />
                </span>
                <div>
                  <header>
                    {title && <h2>{title}</h2>}
                    <time dateTime={notice.date}>
                      {Number.isNaN(date.getTime())
                        ? ''
                        : formatLocalizedDate(notice.date, language)}
                    </time>
                  </header>
                  <p>{message}</p>
                  <footer>
                    {actionUrl &&
                      (inApp ? (
                        <Link to={actionUrl}>
                          {t('openNotification')}
                          <Icon name="arrow" size={14} className="directional-icon" />
                        </Link>
                      ) : (
                        <a href={actionUrl} target="_blank" rel="noreferrer">
                          {t('openNotification')}
                          <Icon name="arrow" size={14} className="directional-icon" />
                        </a>
                      ))}
                    {!notice.isRead && (
                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => run(() => markNotificationRead(notice.id), notice.id)}
                      >
                        {busyId === notice.id ? t('processing') : t('markAsRead')}
                      </button>
                    )}
                  </footer>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <section className="student-empty">
          <span>
            <Icon name="bell" size={28} />
          </span>
          <h2>{t('noNotifications')}</h2>
          <p>{t('noNotificationsHint')}</p>
        </section>
      )}
      {lastPage > 1 && (
        <nav className="student-pagination" aria-label={t('pagination')}>
          <button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
            {t('previous')}
          </button>
          <span>
            {formatLocalizedNumber(page, language)} / {formatLocalizedNumber(lastPage, language)}
          </span>
          <button disabled={page === lastPage} onClick={() => setPage((value) => value + 1)}>
            {t('next')}
          </button>
        </nav>
      )}
    </main>
  );
}
