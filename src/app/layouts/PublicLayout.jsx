import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import SiteLayout from '../../shared/layouts/SiteLayout';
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
      <Outlet />
    </SiteLayout>
  );
}
