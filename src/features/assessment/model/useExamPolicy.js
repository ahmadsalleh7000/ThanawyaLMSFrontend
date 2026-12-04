import { useEffect, useState } from 'react';

export default function useExamPolicy(policy) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (policy?.blockedReason !== 'retry_delay') return undefined;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [policy?.blockedReason, policy?.retryAvailableAt]);
  if (
    policy?.blockedReason === 'retry_delay' &&
    new Date(policy.retryAvailableAt).getTime() <= now
  ) {
    return { ...policy, canAttempt: true, blockedReason: null, retryAvailableAt: null };
  }
  return policy;
}

export const hasAnswer = (value) =>
  value !== undefined &&
  value !== null &&
  (Array.isArray(value) ? value.length > 0 : typeof value !== 'string' || value.trim().length > 0);
