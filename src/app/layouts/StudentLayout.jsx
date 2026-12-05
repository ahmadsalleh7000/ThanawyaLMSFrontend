import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import SiteLayout from '../../shared/layouts/SiteLayout';
import { LoadingState } from '../../shared/ui/StatusState';
export default function StudentLayout() {
  return (
    <SiteLayout>
      <div className="authenticated-area">
        <Suspense fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </div>
    </SiteLayout>
  );
}
