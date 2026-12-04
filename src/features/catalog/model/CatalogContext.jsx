import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { repository } from '../../../shared/api/repository';
import { getApiError } from '../../../shared/api/client';
import { ErrorState, LoadingState } from '../../../shared/ui/StatusState';
import { buildCatalogEvidence } from './catalogEvidence';
import CatalogSkeleton from '../components/CatalogSkeleton';
import { useAuth } from '../../auth';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const { user, status: authStatus } = useAuth();
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [evidence, setEvidence] = useState(() => buildCatalogEvidence([]));
  const load = useCallback(async () => {
    try {
      setStatus('loading');
      setError('');
      const result = await repository.catalog();
      const nextCourses = Array.isArray(result?.courses) ? result.courses : [];
      setCourses(nextCourses);
      setEvidence(buildCatalogEvidence(nextCourses, result?.evidence));
      setStatus('ready');
    } catch (e) {
      setError(getApiError(e));
      setStatus('error');
    }
  }, []);
  useEffect(() => {
    if (authStatus === 'ready') load();
  }, [authStatus, load, user?.id, user?.role]);
  const value = useMemo(
    () => ({
      courses,
      status,
      error,
      reload: load,
      evidence,
      featuredCourses: courses.filter((course) => course.rating >= 4.7).length
        ? courses.filter((course) => course.rating >= 4.7)
        : courses.slice(0, 6),
      getCourseById: (id) => courses.find((course) => String(course.id) === String(id)),
    }),
    [courses, error, evidence, load, status],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function CatalogBoundary({ children }) {
  const { status, error, reload } = useCatalog();
  const location = useLocation();
  if (status === 'loading') {
    return location.pathname === '/courses' ? <CatalogSkeleton /> : <LoadingState />;
  }
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  return children || <Outlet />;
}

export const useCatalog = () => {
  const value = useContext(CatalogContext);
  if (!value) throw new Error('useCatalog must be used within CatalogProvider');
  return value;
};
