import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { repository, isDemoMode } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useAuth } from '../../auth';
import { getApiError } from '../../../shared/api/client';

const EngagementContext = createContext(null);
export function EngagementProvider({ children }) {
  const { user, status: authStatus } = useAuth();
  const [wishlistIds, setWishlistIds] = useState([]),
    [notifications, setNotifications] = useState([]),
    [linkedStudents, setLinkedStudents] = useState([]),
    [status, setStatus] = useState('idle'),
    [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!user) {
      setWishlistIds([]);
      setNotifications([]);
      setLinkedStudents([]);
      setStatus('idle');
      setError('');
      return;
    }
    setStatus('loading');
    setError('');
    const results = await Promise.allSettled([
      repository.wishlist(),
      repository.notifications(),
      user.role === 'parent' ? repository.students() : Promise.resolve([]),
    ]);
    const [wishlist, notices, students] = results;
    setWishlistIds(wishlist.status === 'fulfilled' ? wishlist.value : []);
    setNotifications(notices.status === 'fulfilled' ? notices.value : []);
    setLinkedStudents(students.status === 'fulfilled' ? students.value : []);
    const failure = results.find((result) => result.status === 'rejected');
    setError(failure ? getApiError(failure.reason) : '');
    setStatus(failure ? 'error' : 'ready');
  }, [user]);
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
      setNotifications((previous) =>
        previous.map((item) => (item.id === id ? { ...item, ...updated, isRead: true } : item)),
      );
    },
    [notifications],
  );
  const markAllNotificationsRead = useCallback(async () => {
    if (!isDemoMode) await lmsApi.markAllNotificationsRead();
    setNotifications((previous) => previous.map((item) => ({ ...item, isRead: true })));
  }, []);
  const getStudentReport = useCallback((studentId) => repository.student(studentId), []);
  const value = useMemo(
    () => ({
      wishlistIds,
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
