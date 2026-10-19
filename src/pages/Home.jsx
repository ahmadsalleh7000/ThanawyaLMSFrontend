import { useAuth } from '../features/auth';
import { lazy, Suspense } from 'react';
import { useCatalog } from '../features/catalog';
import { HomeCatalogState, HomeSkeleton } from '../features/home/components/HomeCatalogStates';

const PublicHome = lazy(() => import('../features/home/components/PublicHome'));
const PersonalizedHome = lazy(() => import('../features/home/components/PersonalizedHome'));

export default function Home() {
  const { user, status: authStatus } = useAuth();
  const { courses, status, error, reload } = useCatalog();

  if (authStatus === 'loading') return <HomeSkeleton />;
  if (user && status === 'loading') return <HomeSkeleton />;
  if (user && status === 'error') {
    return <HomeCatalogState type="error" message={error} onRetry={reload} />;
  }
  if (user && !courses.length) return <HomeCatalogState type="empty" onRetry={reload} />;

  return (
    <Suspense fallback={<HomeSkeleton />}>
      {user ? <PersonalizedHome user={user} /> : <PublicHome />}
    </Suspense>
  );
}
