import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { useCatalog } from '../../features/catalog';
import { useLearning } from '../../features/learning';
import { ErrorState, LoadingState } from '../../shared/ui/StatusState';

export function ProtectedRoute({ roles }) {
  const { user, status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <LoadingState withHeader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.must_change_password && location.pathname !== '/create-password') {
    return <Navigate to="/create-password" replace />;
  }
  if (
    user.payment_only &&
    !/^\/(payment-history|support(?:\/|$)|subscriptions|create-password)/.test(location.pathname)
  ) {
    return <Navigate to="/payment-history" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    const destination =
      user.role === 'parent'
        ? '/parent-dashboard'
        : user.role === 'teacher'
          ? '/teacher-dashboard'
          : '/dashboard';
    return <Navigate to={destination} replace />;
  }
  return <Outlet />;
}

export function EnrollmentRoute() {
  const { id } = useParams();
  const { getCourseById, status } = useCatalog();
  const { enrolledIds, status: learningStatus, error, reload } = useLearning();
  if (status === 'loading' || learningStatus === 'loading') return <LoadingState />;
  // An empty list after a failed load is not "not enrolled": never send a paying student to checkout.
  if (learningStatus === 'error') return <ErrorState message={error} onRetry={() => reload()} />;
  const course = getCourseById(id);
  if (!course) return <Navigate to="/courses" replace />;
  if (!enrolledIds.includes(course.id))
    return <Navigate to={course.isFree ? `/courses/${id}` : `/checkout/${id}`} replace />;
  return <Outlet />;
}
