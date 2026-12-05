import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import { useCommerce } from '../features/commerce';
import { useLearning } from '../features/learning';
import { getApiError } from '../shared/api/client';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import PaymentEvidenceForm from '../features/commerce/components/PaymentEvidenceForm';
import { formatPaymentAmount } from '../shared/lib/formatCurrency';
import { formatLocalizedDate } from '../shared/lib/formatLocale';
import '../styles/commerce-art.css';
import '../styles/work-page-header.css';

export default function SubscriptionCheckout() {
  const { planId } = useParams();
  const { language, t } = useLanguage();
  // Track the renewal like any order: payment history, the approval check, and course access.
  const { reload: reloadOrders } = useCommerce();
  const { reload: reloadLearning } = useLearning();
  const ar = language === 'ar';
  const loader = useCallback(() => lmsApi.registrationOptions(), []);
  const { status, data, error, reload } = useAsyncResource(loader);
  const [term, setTerm] = useState('');
  const [channel, setChannel] = useState('');
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [progress, setProgress] = useState(0);
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const plan = data.plans.find((item) => String(item.id) === planId);
  if (!plan)
    return (
      <ErrorState
        title={t('unavailableTitle')}
        message={t('planUnavailable')}
        action={{ to: '/subscriptions', label: t('viewPlans') }}
      />
    );
  const noPaymentMethods = !data.paymentMethods?.length;
  const start = async (event) => {
    event.preventDefault();
    setBusy(true);
    setActionError('');
    try {
      const result = await lmsApi.subscriptionCheckout({
        subscription_plan_id: plan.id,
        academic_term_id: Number(term),
        payment_method: channel,
      });
      setSession(result);
      if (result.status === 'completed') {
        setSubmitted(true);
        reloadLearning({ quiet: true });
        reloadOrders({ quiet: true });
      }
    } catch (failure) {
      setActionError(getApiError(failure));
    } finally {
      setBusy(false);
    }
  };
  const send = async (form) => {
    setBusy(true);
    setActionError('');
    form.set('session_id', session.session_id);
    form.set('channel', session.payment.channel);
    form.set('submitted_amount', String(session.amount));
    try {
      await lmsApi.submitManualPayment(form, (event) => {
        if (event.total) setProgress(Math.round((event.loaded / event.total) * 100));
      });
      setSubmitted(true);
      reloadOrders({ quiet: true });
    } catch (failure) {
      setActionError(getApiError(failure));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="container page subscription-checkout-page">
      <header className="section-header">
        <Link className="checkout-back" to="/subscriptions">
          {ar ? 'العودة للاشتراكات' : 'Back to subscriptions'}
        </Link>
        <h1>{ar ? 'تجديد الاشتراك' : 'Renew subscription'}</h1>
        <p>
          {ar
            ? 'يُفعّل الاشتراك بعد التحقق من التحويل. تحتفظ بتقدمك ونتائجك وشهاداتك. لا تدفع مجدداً لفترة مشمولة بالفعل.'
            : 'Access activates after transfer verification. Your progress, results and certificates are retained. Do not pay again for a period you already have.'}
        </p>
      </header>
      {!session && (
        <form className="course-detail-card checkout-form" onSubmit={start}>
          <h2>{ar ? plan.nameAr : plan.nameEn}</h2>
          <div className="order-summary-row">
            <span>{ar ? 'السعر' : 'Price'}</span>
            <strong>{formatPaymentAmount(plan.price, language, plan.currency)}</strong>
          </div>
          <label className="checkout-field">
            {ar ? 'الفترة الدراسية' : 'Study period'}
            <select required value={term} onChange={(event) => setTerm(event.target.value)}>
              <option value="">{ar ? 'اختر الفترة' : 'Choose a period'}</option>
              {(plan.terms || []).map((item) => (
                <option key={item.id} value={item.id}>
                  {ar ? item.nameAr : item.nameEn}
                </option>
              ))}
            </select>
          </label>
          <p className="checkout-note">
            {ar
              ? 'اشتراك العام يغطي الفصول المتبقية المرتبطة بالخطة لنفس الصف والعام الدراسي. ستظهر التغطية النهائية قبل رفع الإيصال.'
              : 'A year plan covers its remaining linked semesters for the selected grade and academic year. Exact coverage is shown before you submit evidence.'}
          </p>
          {/* No channel has a transfer destination configured: say so instead of an empty list. */}
          {noPaymentMethods ? (
            <p className="field-error" role="alert">
              {t('paymentChannelsUnavailable')}{' '}
              <Link to="/support?new=1&category=payment">{t('support')}</Link>
            </p>
          ) : (
            <label className="checkout-field">
              {ar ? 'طريقة الدفع' : 'Payment method'}
              <select required value={channel} onChange={(event) => setChannel(event.target.value)}>
                <option value="">{ar ? 'اختر الطريقة' : 'Choose a method'}</option>
                {data.paymentMethods.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {actionError && (
            <p className="field-error" role="alert">
              {actionError}
            </p>
          )}
          <div className="checkout-actions">
            <button
              className="button button-primary"
              disabled={busy || !plan.terms?.length || noPaymentMethods}
            >
              {ar ? 'عرض تعليمات الدفع' : 'Show payment instructions'}
            </button>
            <Link to="/payment-history">
              {ar ? 'راجع الطلبات الحالية أولاً' : 'Check existing payment orders first'}
            </Link>
          </div>
        </form>
      )}
      {session && !submitted && (
        <section className="course-detail-card checkout-form">
          <h2>{ar ? 'حوّل إلى الحساب التالي فقط' : 'Transfer only to this destination'}</h2>
          <p>
            {session.payment.label}: <bdi>{session.payment.destination}</bdi>
          </p>
          <div className="order-summary-row">
            <span>{ar ? 'الإجمالي' : 'Total'}</span>
            <strong>{formatPaymentAmount(session.amount, language, session.currency)}</strong>
          </div>
          <ul className="checkout-coverage">
            {session.coverage.map((item) => (
              <li key={item.id}>
                {ar ? item.nameAr : item.nameEn} ·{' '}
                {item.startsAt ? formatLocalizedDate(item.startsAt, language) : '—'} –{' '}
                {item.endsAt
                  ? formatLocalizedDate(item.endsAt, language)
                  : ar
                    ? 'حسب فترة الدراسة'
                    : 'Study-period access'}
              </li>
            ))}
          </ul>
          <PaymentEvidenceForm
            language={language}
            busy={busy}
            error={actionError}
            progress={progress}
            onSubmit={send}
            submitLabel={ar ? 'إرسال للمراجعة' : 'Submit for review'}
          />
        </section>
      )}
      {submitted && (
        <section role="status" className="course-detail-card checkout-form payment-submitted">
          <h2>
            {session?.status === 'completed'
              ? ar
                ? 'تم تفعيل الاشتراك'
                : 'Subscription activated'
              : ar
                ? 'تم استلام الإيصال للمراجعة'
                : 'Receipt received for review'}
          </h2>
          <Link className="button button-primary" to="/payment-history">
            {ar ? 'متابعة حالة الدفع' : 'Follow payment status'}
          </Link>
        </section>
      )}
    </main>
  );
}
