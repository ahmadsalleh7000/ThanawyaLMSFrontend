import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { lmsApi } from '../../../shared/api/lmsApi';
import { getApiError, storeAccessToken } from '../../../shared/api/client';
import { isDemoMode } from '../../../shared/api/repository';

const AuthContext = createContext(null);
const DEMO_USER_KEY = 'lms_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [status, setStatus] = useState('loading'),
    [error, setError] = useState('');
  useEffect(() => {
    (async () => {
      try {
        if (isDemoMode) {
          const saved = localStorage.getItem(DEMO_USER_KEY);
          setUser(saved ? JSON.parse(saved) : null);
        } else if (localStorage.getItem('lms_access_token')) setUser(await lmsApi.me());
      } catch (error) {
        if (error.response?.status === 401) storeAccessToken(null);
      } finally {
        setStatus('ready');
      }
    })();
  }, []);
  useEffect(() => {
    const expireSession = () => setUser(null);
    window.addEventListener('lms:session-expired', expireSession);
    return () => window.removeEventListener('lms:session-expired', expireSession);
  }, []);
  const login = useCallback(async ({ email, password, role, name }) => {
    setError('');
    try {
      let result;
      if (isDemoMode) {
        result = {
          user: { name: name || email.split('@')[0], email, role: role || 'student' },
          token: 'demo-token',
        };
      } else result = await lmsApi.login({ email, password });
      storeAccessToken(result.token);
      setUser(result.user);
      if (isDemoMode) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(result.user));
      return result.user;
    } catch (e) {
      const message = getApiError(e);
      setError(message);
      throw new Error(message);
    }
  }, []);
  const register = useCallback(
    async (details) => {
      if (isDemoMode) return login(details);
      const result = await lmsApi.register(details);
      return result;
    },
    [login],
  );
  const activateGuardian = useCallback(async (token, details) => {
    try {
      const result = await lmsApi.activateGuardianInvitation(token, details);
      storeAccessToken(result.token);
      setUser(result.user);
      return result.user;
    } catch (e) {
      const message = getApiError(e);
      setError(message);
      throw new Error(message);
    }
  }, []);
  const logout = useCallback(async () => {
    try {
      if (!isDemoMode) await lmsApi.logout();
    } finally {
      storeAccessToken(null);
      localStorage.removeItem(DEMO_USER_KEY);
      setUser(null);
    }
  }, []);
  const updateProfile = useCallback(
    async (details) => {
      if (isDemoMode) {
        const updated = { ...user, ...details };
        setUser(updated);
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
        return updated;
      }
      const result = await lmsApi.updateProfile(details);
      setUser(result.user);
      return result.user;
    },
    [user],
  );
  const changePassword = useCallback(async (details) => {
    if (isDemoMode) return { message: 'Password changed.' };
    return lmsApi.changePassword(details);
  }, []);
  const setForcedPassword = useCallback(async (details) => {
    const result = await lmsApi.setForcedPassword(details);
    setUser(result.user);
    return result.user;
  }, []);
  const value = useMemo(
    () => ({
      user,
      status,
      error,
      login,
      register,
      activateGuardian,
      logout,
      updateProfile,
      changePassword,
      setForcedPassword,
      isDemoMode,
    }),
    [
      user,
      status,
      error,
      login,
      register,
      activateGuardian,
      logout,
      updateProfile,
      changePassword,
      setForcedPassword,
    ],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
