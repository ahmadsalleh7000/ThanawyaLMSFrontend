import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { repository, isDemoMode } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useCatalog } from '../../catalog';
import { useAuth } from '../../auth';
import { getApiError } from '../../../shared/api/client';
import {
  mergeWorkspace,
  readOfflineWorkspace,
  toApiWorkspaceDetails,
  writeOfflineWorkspace,
} from './offlineWorkspace';

const LearningContext = createContext(null);

export function LearningProvider({ children }) {
  const { getCourseById } = useCatalog();
  const { user, status: authStatus } = useAuth();
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [completedLessons, setCompletedLessons] = useState({});
  const [lessonWorkspace, setLessonWorkspace] = useState({});
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!user) {
      setEnrolledIds([]);
      setCompletedLessons({});
      setLessonWorkspace({});
      setStatus('ready');
      setError('');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      const data = await repository.learning();
      setEnrolledIds(data.enrolledIds || []);
      setCompletedLessons(data.completedLessons || {});
      const mergedWorkspace = mergeWorkspace(
        data.lessonWorkspace || {},
        readOfflineWorkspace(user.id),
      );
      setLessonWorkspace(mergedWorkspace);
      writeOfflineWorkspace(user.id, mergedWorkspace);
      setStatus('ready');
    } catch (loadError) {
      setError(getApiError(loadError));
      setStatus('error');
    }
  }, [user]);
  useEffect(() => {
    if (authStatus === 'ready') load();
  }, [authStatus, load]);
  useEffect(() => {
    if (!user || isDemoMode) return undefined;
    const sync = async () => {
      const local = readOfflineWorkspace(user.id);
      const pending = Object.entries(local).filter(([, item]) => item.pendingSync);
      for (const [key, item] of pending) {
        const separator = key.indexOf('.');
        if (separator < 1) continue;
        try {
          const saved = await lmsApi.updateLessonWorkspace(
            key.slice(0, separator),
            key.slice(separator + 1),
            toApiWorkspaceDetails(item),
          );
          local[key] = { ...saved, pendingSync: false };
        } catch {
          return;
        }
      }
      writeOfflineWorkspace(user.id, local);
      setLessonWorkspace((previous) => mergeWorkspace(previous, local));
    };
    window.addEventListener('online', sync);
    if (globalThis.navigator?.onLine ?? true) sync();
    return () => window.removeEventListener('online', sync);
  }, [user]);
  const enrollCourse = useCallback(async (id) => {
    if (!isDemoMode) await lmsApi.enrollFree(id);
    setEnrolledIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);
  const recordConfirmedEnrollment = useCallback((id) => {
    setEnrolledIds((previous) => (previous.includes(id) ? previous : [...previous, id]));
  }, []);
  const markLessonComplete = useCallback(
    async (courseId, lessonId) => {
      if (!enrolledIds.includes(courseId)) throw new Error('Enrollment required');
      const result = isDemoMode
        ? { celebration: null }
        : await lmsApi.completeLesson(courseId, lessonId);
      setCompletedLessons((prev) => ({
        ...prev,
        [courseId]: [...new Set([...(prev[courseId] || []), lessonId])],
      }));
      return result;
    },
    [enrolledIds],
  );
  const saveLessonWorkspace = useCallback(
    async (courseId, lessonId, details) => {
      if (!enrolledIds.includes(courseId)) throw new Error('Enrollment required');
      const key = `${courseId}.${lessonId}`;
      const normalizedDetails = {
        ...details,
        ...(Object.hasOwn(details, 'is_bookmarked') ? { isBookmarked: details.is_bookmarked } : {}),
        ...(Object.hasOwn(details, 'playback_seconds')
          ? { playbackSeconds: details.playback_seconds }
          : {}),
        ...(Object.hasOwn(details, 'playback_rate') ? { playbackRate: details.playback_rate } : {}),
        ...(Object.hasOwn(details, 'content_opened') ? { contentOpened: details.content_opened } : {}),
      };
      let saved;
      try {
        saved = isDemoMode
          ? {
              ...(lessonWorkspace[key] || {}),
              ...normalizedDetails,
              updatedAt: new Date().toISOString(),
            }
          : await lmsApi.updateLessonWorkspace(courseId, lessonId, details);
      } catch (error) {
        if (globalThis.navigator?.onLine ?? true) throw error;
        saved = {
          ...(lessonWorkspace[key] || {}),
          ...normalizedDetails,
          updatedAt: new Date().toISOString(),
          pendingSync: true,
        };
      }
      setLessonWorkspace((previous) => ({ ...previous, [key]: saved }));
      writeOfflineWorkspace(user?.id, { ...readOfflineWorkspace(user?.id), [key]: saved });
      return saved;
    },
    [enrolledIds, lessonWorkspace, user],
  );
  const getCourseProgress = useCallback(
    (id) => {
      const course = getCourseById(id);
      return course?.lessons?.length
        ? Math.round(((completedLessons[id]?.length || 0) / course.lessons.length) * 100)
        : 0;
    },
    [completedLessons, getCourseById],
  );
  const value = useMemo(
    () => ({
      enrolledIds,
      completedLessons,
      lessonWorkspace,
      status,
      error,
      reload: load,
      enrollCourse,
      recordConfirmedEnrollment,
      markLessonComplete,
      saveLessonWorkspace,
      getCourseProgress,
    }),
    [
      enrolledIds,
      completedLessons,
      lessonWorkspace,
      status,
      error,
      load,
      enrollCourse,
      recordConfirmedEnrollment,
      markLessonComplete,
      saveLessonWorkspace,
      getCourseProgress,
    ],
  );
  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}
export const useLearning = () => useContext(LearningContext);
