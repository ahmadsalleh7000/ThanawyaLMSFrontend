import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import SiteLayout from '../../shared/layouts/SiteLayout';
import { LoadingState } from '../../shared/ui/StatusState';
export default function PublicLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const usesFullFooter =
    pathname === '/' ||
    pathname === '/about' ||
    pathname === '/subscriptions' ||
    pathname === '/courses' ||
    pathname.startsWith('/courses/') ||
    pathname.startsWith('/course-preview/') ||
    pathname.startsWith('/course-reviews/') ||
    pathname === '/learning-paths' ||
    pathname.startsWith('/learning-paths/') ||
    pathname === '/bundles' ||
    pathname.startsWith('/bundles/');

  return (
    <SiteLayout footerVariant={usesFullFooter || user ? 'full' : 'compact'}>
      <Suspense fallback={<LoadingState />}>
        <Outlet />
      </Suspense>
    </SiteLayout>
  );
}
