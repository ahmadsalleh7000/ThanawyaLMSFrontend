import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const NetworkPreferencesContext = createContext(null);
const STORAGE_KEY = 'ahmed_lms_low_bandwidth';

const getConnection = () =>
  globalThis.navigator?.connection ||
  globalThis.navigator?.mozConnection ||
  globalThis.navigator?.webkitConnection;

export function NetworkPreferencesProvider({ children }) {
  const connection = getConnection();
  const [online, setOnline] = useState(() => globalThis.navigator?.onLine ?? true);
  const [manualPreference, setManualPreference] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [networkRevision, setNetworkRevision] = useState(0);
  useEffect(() => {
    const update = () => setOnline(globalThis.navigator?.onLine ?? true);
    const updateConnection = () => setNetworkRevision((value) => value + 1);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    connection?.addEventListener?.('change', updateConnection);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      connection?.removeEventListener?.('change', updateConnection);
    };
  }, [connection]);
  const automaticLowBandwidth = Boolean(
    connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType),
  );
  const lowBandwidth =
    manualPreference === null ? automaticLowBandwidth : manualPreference === 'true';
  const setLowBandwidth = (value) => {
    localStorage.setItem(STORAGE_KEY, String(value));
    setManualPreference(String(value));
  };
  const value = useMemo(
    () => ({
      online,
      lowBandwidth,
      automaticLowBandwidth,
      setLowBandwidth,
      effectiveType: connection?.effectiveType,
      networkRevision,
    }),
    [online, lowBandwidth, automaticLowBandwidth, connection?.effectiveType, networkRevision],
  );
  return (
    <NetworkPreferencesContext.Provider value={value}>
      {children}
    </NetworkPreferencesContext.Provider>
  );
}

export const useNetworkPreferences = () =>
  useContext(NetworkPreferencesContext) || {
    online: true,
    lowBandwidth: false,
    automaticLowBandwidth: false,
    setLowBandwidth: () => {},
    effectiveType: undefined,
  };
