import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiError } from '../api/client';

export default function useAsyncResource(loader, initialData = null) {
  const requestId = useRef(0);
  const initialDataRef = useRef(initialData);
  const [state, setState] = useState({ status: 'loading', data: initialData, error: '' });

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setState((current) => ({ ...current, status: 'loading', error: '' }));
    try {
      const data = await loader();
      if (currentRequest === requestId.current) setState({ status: 'ready', data, error: '' });
    } catch (error) {
      if (currentRequest === requestId.current) {
        setState({ status: 'error', data: initialDataRef.current, error: getApiError(error) });
      }
    }
  }, [loader]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { ...state, reload: load };
}
