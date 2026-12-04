import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { lmsApi } from '../../shared/api/lmsApi';
import { isDemoMode } from '../../shared/api/repository';
import { ErrorState, LoadingState } from '../../shared/ui/StatusState';

export default function OnboardingGate() {
  const { user } = useAuth();
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user?.role !== 'student' || isDemoMode) return setState('complete');
    let active = true;
    lmsApi
      .onboarding()
      .then(({ data }) => {
        if (!active) return;
        setProfile(data);
        setState('complete');
      })
      .catch(() => {
        if (active) setState('error');
      });
    return () => {
      active = false;
    };
  }, [user, attempt]);

  if (state === 'loading') return <LoadingState />;
  if (state === 'error') {
    return (
      <ErrorState
        onRetry={() => {
          setState('loading');
          setAttempt((value) => value + 1);
        }}
      />
    );
  }
  return <Outlet context={{ studentOnboarding: profile }} />;
}
