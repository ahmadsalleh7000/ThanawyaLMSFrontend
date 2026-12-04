import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { repository, isDemoMode } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';
import { getApiError } from '../../../shared/api/client';
import { useAuth } from '../../auth';
import { useLearning } from '../../learning';
import { navigateToSafeUrl } from '../../../shared/lib/safeUrl';

const CommerceContext = createContext(null);
export function CommerceProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const { user, status: authStatus } = useAuth();
  const { reload: reloadLearning } = useLearning();
  // Orders seen as not yet paid: when one completes (admin approval, card payment) the
  // student's course access changed, so the learning data must be fetched again.
  const unpaidIds = useRef(new Set());
  const trackOrders = useCallback(
    (list) => {
      const completedNow = list.some(
        (order) => order.status === 'completed' && unpaidIds.current.has(order.id),
      );
      unpaidIds.current = new Set(
        list.filter((order) => order.status !== 'completed').map((order) => order.id),
      );
      if (completedNow) reloadLearning({ quiet: true });
    },
    [reloadLearning],
  );
  const loadOrders = useCallback(
    async ({ quiet = false } = {}) => {
      if (!user) return;
      if (!quiet) setStatus('loading');
      setError('');
      try {
        const list = await repository.orders();
        setOrders(list);
        trackOrders(list);
        setStatus('ready');
      } catch (requestError) {
        setError(getApiError(requestError));
        setStatus('error');
      }
    },
    [user, trackOrders],
  );
  useEffect(() => {
    if (authStatus !== 'ready') return;
    if (!user) {
      setOrders([]);
      setStatus('idle');
      return;
    }
    loadOrders();
  }, [authStatus, user, loadOrders]);
  useEffect(() => {
    const awaitingReview = orders.some((order) =>
      ['submitted', 'needs_information'].includes(order.status),
    );
    if (!user || !awaitingReview) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadOrders({ quiet: true });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [orders, user, loadOrders]);
  const checkout = useCallback(async (courseId, paymentMethod, studentId) => {
    if (isDemoMode)
      return {
        session_id: 'demo-session',
        order_id: 'demo-order',
        amount: 350,
        currency: 'EGP',
        payment: {
          channel: paymentMethod,
          label: {
            instapay: 'InstaPay',
            vodafone_cash: 'Vodafone Cash',
            orange_cash: 'Orange Cash',
            etisalat_cash: 'e& Cash',
          }[paymentMethod],
          destination: paymentMethod === 'instapay' ? 'academy@instapay' : '0100 000 0000',
        },
        beneficiary: studentId ? { id: studentId, name: 'Demo student' } : null,
      };
    let session;
    try {
      session = await lmsApi.createCheckout(courseId, paymentMethod, studentId);
    } catch (requestError) {
      throw new Error(getApiError(requestError));
    }
    if (session.redirect_url) {
      navigateToSafeUrl(session.redirect_url);
      return null;
    }
    return session;
  }, []);
  const confirmPayment = useCallback(
    async (sessionId) => {
      let order;
      try {
        order = await lmsApi.confirmPayment(sessionId);
      } catch (requestError) {
        throw new Error(getApiError(requestError));
      }
      setOrders((p) => [order, ...p.filter((x) => x.id !== order.id)]);
      if (order.status === 'completed') reloadLearning({ quiet: true });
      return order;
    },
    [reloadLearning],
  );
  const checkoutBundle = useCallback(async (bundleId, paymentMethod, studentId) => {
    if (isDemoMode)
      return {
        session_id: 'demo-bundle-session',
        order_id: 'demo-bundle-order',
        amount: 600,
        currency: 'EGP',
        payment: {
          channel: paymentMethod,
          label: paymentMethod,
          destination: paymentMethod === 'instapay' ? 'academy@instapay' : '0100 000 0000',
        },
        beneficiary: studentId ? { id: studentId, name: 'Demo student' } : null,
      };
    try {
      const session = await lmsApi.createBundleCheckout(bundleId, paymentMethod, studentId);
      if (session.redirect_url) {
        navigateToSafeUrl(session.redirect_url);
        return null;
      }
      return session;
    } catch (requestError) {
      throw new Error(getApiError(requestError));
    }
  }, []);
  const submitManualPayment = useCallback(async (formData, onProgress) => {
    try {
      if (isDemoMode) return { id: 'demo-submission', status: 'submitted' };
      const result = await lmsApi.submitManualPayment(formData, (event) => {
        if (event.total && onProgress) onProgress(Math.round((event.loaded * 100) / event.total));
      });
      const orderId = result.orderId || formData.get('order_id');
      if (orderId)
        setOrders((current) =>
          current.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  status: 'submitted',
                  submissionStatus: 'submitted',
                  submittedAt: result.submittedAt,
                  reviewNote: null,
                  resubmissionAllowed: false,
                }
              : order,
          ),
        );
      return result;
    } catch (requestError) {
      throw new Error(getApiError(requestError));
    }
  }, []);
  const downloadInvoice = useCallback(async (order) => {
    try {
      const file = await lmsApi.downloadInvoice(order.id);
      const url = window.URL.createObjectURL(file);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = `${order.invoiceNumber || 'invoice'}.html`;
      anchor.click();
      window.URL.revokeObjectURL(url);
    } catch (requestError) {
      throw new Error(getApiError(requestError));
    }
  }, []);
  const value = useMemo(
    () => ({
      orders,
      status,
      error,
      reload: loadOrders,
      checkout,
      checkoutBundle,
      confirmPayment,
      submitManualPayment,
      downloadInvoice,
    }),
    [
      orders,
      status,
      error,
      loadOrders,
      checkout,
      checkoutBundle,
      confirmPayment,
      submitManualPayment,
      downloadInvoice,
    ],
  );
  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
}
export const useCommerce = () => useContext(CommerceContext);
