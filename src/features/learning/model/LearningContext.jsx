import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  const workspaceRef = useRef(lessonWorkspace);
  const workspaceQueues = useRef(new Map());
  workspaceRef.current = lessonWorkspace;
  const queueWorkspaceSave = useCallback((studentId, key, send) => {
    const queueKey = `${studentId}:${key}`;
    const request = (workspaceQueues.current.get(queueKey) || Promise.resolve())
      .catch(() => {})
      .then(send);
    workspaceQueues.current.set(queueKey, request);
    return request;
  }, []);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!user || user.payment_only) {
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
    if (!user || user.payment_only || isDemoMode) return undefined;
    let active = true;
    const sync = async () => {
      if (!globalThis.navigator?.onLine) return;
      const pending = Object.entries(readOfflineWorkspace(user.id)).filter(
        ([, item]) => item.pendingSync,
      );
      for (const [key] of pending) {
        const separator = key.indexOf('.');
        if (separator < 1 || !active) continue;
        try {
          let sent;
          const saved = await queueWorkspaceSave(user.id, key, () => {
            sent = readOfflineWorkspace(user.id)[key];
            if (!sent?.pendingSync) return null;
            return lmsApi.updateLessonWorkspace(
              key.slice(0, separator),
              key.slice(separator + 1),
              toApiWorkspaceDetails(sent),
            );
          });
          if (!saved) continue;
          const latest = readOfflineWorkspace(user.id);
          if (latest[key]?.updatedAt !== sent.updatedAt) continue;
          latest[key] = { ...saved, pendingSync: false };
          writeOfflineWorkspace(user.id, latest);
          if (active) setLessonWorkspace((previous) => ({ ...previous, [key]: latest[key] }));
        } catch (error) {
          if (!error.response || error.response.status >= 500) return;
        }
      }
    };
    window.addEventListener('online', sync);
    const timer = window.setInterval(sync, 15000);
    sync();
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('online', sync);
    };
  }, [user, queueWorkspaceSave]);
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
        ...(Object.hasOwn(details, 'content_opened')
          ? { contentOpened: details.content_opened }
          : {}),
        ...(details.visited ? { lastOpenedAt: new Date().toISOString() } : {}),
        ...(details.video_confirmed ? { videoConfirmed: true } : {}),
      };
      let saved;
      try {
        saved = isDemoMode
          ? {
              ...(workspaceRef.current[key] || {}),
              ...normalizedDetails,
              updatedAt: new Date().toISOString(),
            }
          : await queueWorkspaceSave(user?.id, key, () => {
              const pending = readOfflineWorkspace(user?.id)[key];
              return lmsApi.updateLessonWorkspace(courseId, lessonId, {
                ...(pending?.pendingSync ? toApiWorkspaceDetails(pending) : {}),
                ...details,
              });
            });
      } catch (error) {
        if (error.response && error.response.status < 500) throw error;
        saved = {
          ...(workspaceRef.current[key] || {}),
          ...normalizedDetails,
          updatedAt: new Date().toISOString(),
          pendingSync: true,
        };
      }
      setLessonWorkspace((previous) => ({ ...previous, [key]: saved }));
      writeOfflineWorkspace(user?.id, { ...readOfflineWorkspace(user?.id), [key]: saved });
      return saved;
    },
    [enrolledIds, user, queueWorkspaceSave],
  );
  const getCourseProgress = useCallback(
    (id) => {
      const course = getCourseById(id);
      return course?.lessons?.length
        ? Math.min(
            100,
            Math.round(
              (course.lessons.filter((lesson) => (completedLessons[id] || []).includes(lesson.id))
                .length /
                course.lessons.length) *
                100,
            ),
          )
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
