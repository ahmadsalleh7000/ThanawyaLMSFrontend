import { Outlet } from 'react-router-dom';
import SiteLayout from '../../shared/layouts/SiteLayout';
export default function StudentLayout() {
  return (
    <SiteLayout>
      <div className="authenticated-area">
        <Outlet />
      </div>
    </SiteLayout>
  );
}
