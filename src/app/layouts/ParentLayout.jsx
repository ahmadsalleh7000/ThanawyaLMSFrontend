import { Outlet } from 'react-router-dom';
import SiteLayout from '../../shared/layouts/SiteLayout';
export default function ParentLayout() {
  return (
    <SiteLayout>
      <div className="parent-area">
        <Outlet />
      </div>
    </SiteLayout>
  );
}
