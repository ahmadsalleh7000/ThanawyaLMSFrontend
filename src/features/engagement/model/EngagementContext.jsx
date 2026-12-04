import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { repository, isDemoMode } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useAuth } from '../../auth';
import { getApiError } from '../../../shared/api/client';

const EngagementContext = createContext(null);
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
        repository.notifications(),
        user.role === 'parent' ? repository.students() : Promise.resolve([]),
        isDemoMode ? Promise.resolve(null) : lmsApi.notificationPage(),
      ]);
      const [wishlist, notices, students, noticePage] = results;
      if (noticePage.status === 'fulfilled') setNotificationMeta(noticePage.value?.meta || null);
      if (wishlist.status === 'fulfilled') setWishlistIds(wishlist.value);
      else if (!quiet) setWishlistIds([]);
      if (notices.status === 'fulfilled') setNotifications(notices.value);
      else if (!quiet) setNotifications([]);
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
    const refresh = () => {
      if (document.visibilityState === 'visible') load({ quiet: true });
    };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user, load]);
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
