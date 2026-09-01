import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { lmsApi } from '../../shared/api/lmsApi';
import { isDemoMode } from '../../shared/api/repository';
import { ErrorState, LoadingState } from '../../shared/ui/StatusState';

export default function OnboardingGate() {
  const { user } = useAuth();
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (user?.role !== 'student' || isDemoMode) return setState('complete');
    lmsApi
      .onboarding()
      .then(({ data }) => setState(data.completed || data.skipped ? 'complete' : 'required'))
      .catch(() => setState('error'));
  }, [user, attempt]);

  if (state === 'loading') return <LoadingState />;
  if (state === 'error') {
    return <ErrorState onRetry={() => { setState('loading'); setAttempt((value) => value + 1); }} />;
  }
  if (state === 'required') return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}
