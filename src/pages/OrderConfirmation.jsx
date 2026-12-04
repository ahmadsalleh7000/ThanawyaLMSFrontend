import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useCommerce } from '../features/commerce';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import { useLearning } from '../features/learning';
import Icon from '../shared/ui/Icon';
import '../styles/commerce-art.css';

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  const { t } = useLanguage();
  const { getCourseById } = useCatalog();
  const { confirmPayment } = useCommerce();
  const { recordConfirmedEnrollment } = useLearning();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const sessionId = params.get('session_id');

  useEffect(() => {
    if (!sessionId) {
      setError(t('missingPaymentSession'));
      setStatus('error');
      return;
    }
    confirmPayment(sessionId)
      .then((result) => {
        setOrder(result);
        recordConfirmedEnrollment(result.courseId || result.course_id);
        setStatus('ready');
      })
      .catch((requestError) => {
        setError(requestError.message);
        setStatus('error');
      });
  }, [confirmPayment, recordConfirmedEnrollment, sessionId, t]);

  if (status === 'loading') return <LoadingState />;
  if (status === 'error')
    return (
      <ErrorState
        message={error}
        action={{ to: '/payment-history', label: t('viewPaymentHistory') }}
      />
    );
  const course = getCourseById(order.courseId || order.course_id);
  return (
    <section className="container page">
      <div className="course-detail-card status-state order-confirmation-card">
        <span className="order-confirmation-badge" aria-hidden="true">
          <Icon name="check" size={30} />
        </span>
        <h1>{t('orderConfirmation')}</h1>
        <p>{t('paymentConfirmed')}</p>
        <p>
          <strong>
            {t('orderId')}: {order.id}
          </strong>
        </p>
        <p>{course?.title}</p>
        <Link to="/my-courses" className="button button-primary">
          {t('continuelearning')}
        </Link>
      </div>
    </section>
  );
}
