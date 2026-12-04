import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { repository, isDemoMode } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useAuth } from '../../auth';
import { getApiError } from '../../../shared/api/client';

const EngagementContext = createContext(null);
// One request gives both the list and the unread count.
const fetchNotifications = async () =>
  isDemoMode ? { data: await repository.notifications(), meta: null } : lmsApi.notificationPage();
export function EngagementProvider({ children }) {
  const { user, status: authStatus } = useAuth();
  const [notificationMeta, setNotificationMeta] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]),
    [notifications, setNotifications] = useState([]),
    [linkedStudents, setLinkedStudents] = useState([]),
    [status, setStatus] = useState('idle'),
    [error, setError] = useState('');
  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (!user || user.payment_only) {
        setWishlistIds([]);
        setNotifications([]);
        setLinkedStudents([]);
        setNotificationMeta(null);
        setStatus('idle');
        setError('');
        return;
      }
      if (!quiet) setStatus('loading');
      setError('');
      const results = await Promise.allSettled([
        repository.wishlist(),
        fetchNotifications(),
        user.role === 'parent' ? repository.students() : Promise.resolve([]),
      ]);
      const [wishlist, notices, students] = results;
      if (wishlist.status === 'fulfilled') setWishlistIds(wishlist.value);
      else if (!quiet) setWishlistIds([]);
      if (notices.status === 'fulfilled') {
        setNotifications(notices.value?.data ?? []);
        setNotificationMeta(notices.value?.meta || null);
      } else if (!quiet) setNotifications([]);
      if (students.status === 'fulfilled') setLinkedStudents(students.value);
      else if (!quiet) setLinkedStudents([]);
      const failure = results.find((result) => result.status === 'rejected');
      setError(failure ? getApiError(failure.reason) : '');
      if (!quiet || !failure) setStatus(failure ? 'error' : 'ready');
    },
    [user],
  );
  useEffect(() => {
    if (authStatus !== 'ready') return undefined;
    let active = true;
    load().catch((loadError) => {
      if (active) {
        setError(getApiError(loadError));
        setStatus('error');
      }
    });
    return () => {
      active = false;
    };
  }, [authStatus, load]);
  useEffect(() => {
    if (!user || user.payment_only) return undefined;
    let active = true;
    // Only the bell needs to stay fresh; wishlist and linked students load at sign-in.
    // Coming back to the tab fires visibilitychange (not 'focus' too, which doubled the calls).
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      fetchNotifications()
        .then((page) => {
          if (!active) return;
          setNotifications(page?.data ?? []);
          setNotificationMeta(page?.meta || null);
        })
        .catch(() => {});
    };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user]);
  const toggleWishlist = useCallback(
    async (id) => {
      if (!user) throw new Error('Authentication required');
      const result = isDemoMode ? null : await lmsApi.toggleWishlist(id);
      setWishlistIds((previous) => {
        const saved = result?.data?.saved ?? !previous.includes(id);
        return saved
          ? [...new Set([...previous, id])]
          : previous.filter((courseId) => courseId !== id);
      });
    },
    [user],
  );
  const markNotificationRead = useCallback(
    async (id) => {
      const updated = isDemoMode
        ? notifications.find((notification) => notification.id === id)
        : await lmsApi.markNotificationRead(id);
      setNotificationMeta((meta) =>
        meta
          ? {
              ...meta,
              unreadCount: Math.max(0, meta.unreadCount - 1),
              readCount: meta.readCount + 1,
            }
          : meta,
      );
      setNotifications((previous) =>
        previous.map((item) => (item.id === id ? { ...item, ...updated, isRead: true } : item)),
      );
    },
    [notifications],
  );
  const markAllNotificationsRead = useCallback(async () => {
    if (!isDemoMode) await lmsApi.markAllNotificationsRead();
    setNotifications((previous) => previous.map((item) => ({ ...item, isRead: true })));
    setNotificationMeta((meta) =>
      meta ? { ...meta, unreadCount: 0, readCount: meta.total } : meta,
    );
  }, []);
  const getStudentReport = useCallback((studentId) => repository.student(studentId), []);
  const value = useMemo(
    () => ({
      wishlistIds,
      notificationMeta,
      unreadCount:
        notificationMeta?.unreadCount ?? notifications.filter((item) => !item.isRead).length,
      notifications,
      linkedStudents,
      status,
      error,
      reload: load,
      toggleWishlist,
      markNotificationRead,
      markAllNotificationsRead,
      getStudentReport,
    }),
    [
      wishlistIds,
      notificationMeta,
      notifications,
      linkedStudents,
      status,
      error,
      load,
      toggleWishlist,
      markNotificationRead,
      markAllNotificationsRead,
      getStudentReport,
    ],
  );
  return <EngagementContext.Provider value={value}>{children}</EngagementContext.Provider>;
}
export const useEngagement = () => useContext(EngagementContext);
