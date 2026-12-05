import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useLearning } from '../features/learning';
import { useCommerce } from '../features/commerce';
import { useEngagement } from '../features/engagement';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState } from '../shared/ui/StatusState';
import { formatCoursePrice } from '../shared/lib/formatCurrency';
import PaymentEvidenceForm from '../features/commerce/components/PaymentEvidenceForm';
import PaymentTimeline from '../features/commerce/components/PaymentTimeline';
import Icon from '../shared/ui/Icon';
import '../styles/payment-timeline.css';
import '../styles/commerce-art.css';
import '../styles/work-page-header.css';
export default function Checkout() {
  const { id } = useParams(),
    { t, language } = useLanguage(),
    { getCourseById } = useCatalog(),
    { enrolledIds, enrollCourse } = useLearning(),
    { user } = useAuth(),
    { linkedStudents, status: familyStatus } = useEngagement(),
    { checkout, submitManualPayment } = useCommerce(),
    course = getCourseById(id);
  const [method, setMethod] = useState('instapay'),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [manualOrder, setManualOrder] = useState(null),
    [submitted, setSubmitted] = useState(false),
    [uploadProgress, setUploadProgress] = useState(0),
    [copied, setCopied] = useState(false),
    [studentId, setStudentId] = useState('');
  if (!course)
    return (
      <ErrorState
        title={t('unavailableTitle')}
        message={t('checkoutUnavailable')}
        action={{ to: '/courses', label: t('browseCourses') }}
      />
    );
  if (enrolledIds.includes(course.id)) return <Navigate to={`/course-player/${id}`} replace />;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (course.isFree) {
        await enrollCourse(course.id);
        window.location.assign(`/course-player/${id}`);
      } else {
        const session = await checkout(
          course.id,
          method,
          user.role === 'parent' ? studentId : null,
        );
        if (session) setManualOrder(session);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const submitReceipt = async (form) => {
    setBusy(true);
    setError('');
    setUploadProgress(0);
    form.set('session_id', manualOrder.session_id);
    form.set('channel', manualOrder.payment.channel);
    form.set('submitted_amount', manualOrder.amount);
    try {
      await submitManualPayment(form, setUploadProgress);
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const copyDestination = async () => {
    await window.navigator.clipboard?.writeText(manualOrder.payment.destination);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  const channels = [
    ['instapay', 'InstaPay', 'IP'],
    ['vodafone_cash', 'Vodafone Cash', 'V'],
    ['orange_cash', 'Orange Cash', 'O'],
    ['etisalat_cash', 'e& Cash', 'e&'],
  ];
  return (
    <section className="container page">
      <header className="section-header">
        <h1>{t('checkout')}</h1>
        <p>{t('secureCheckoutNotice')}</p>
      </header>
      {!manualOrder && (
        <form className="course-detail-card checkout-form" onSubmit={submit}>
          <h2>{course.title}</h2>
          {user.role === 'parent' && (
            <fieldset className="checkout-beneficiary">
              <legend>{t('chooseStudentForPurchase')}</legend>
              {familyStatus === 'loading' ? (
                <p>{t('loading')}</p>
              ) : linkedStudents.length ? (
                <div className="beneficiary-options">
                  {linkedStudents.map((student) => (
                    <label
                      className={String(studentId) === String(student.id) ? 'selected' : ''}
                      key={student.id}
                    >
                      <input
                        type="radio"
                        name="student"
                        value={student.id}
                        checked={String(studentId) === String(student.id)}
                        onChange={(event) => setStudentId(event.target.value)}
                        required
                      />
                      <span aria-hidden="true">{student.name?.charAt(0)}</span>
                      <div>
                        <strong>{student.name}</strong>
                        <small>{t('courseWillBeAssignedAfterApproval')}</small>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="checkout-family-empty">
                  <p>{t('linkStudentBeforePurchase')}</p>
                  <Link to="/parent-dashboard" className="button button-secondary">
                    {t('familyLinking')}
                  </Link>
                </div>
              )}
            </fieldset>
          )}
          <div className="order-summary-row">
            <span>{t('total')}</span>
            <strong>{course.isFree ? t('free') : formatCoursePrice(course.price, language)}</strong>
          </div>
          {!course.isFree && (
            <fieldset>
              <legend>{t('paymentMethod')}</legend>
              <div className="manual-channel-grid">
                {channels.map(([value, label, icon]) => (
                  <label className={method === value ? 'selected' : ''} key={value}>
                    <input
                      type="radio"
                      name="payment"
                      value={value}
                      checked={method === value}
                      onChange={(e) => setMethod(e.target.value)}
                    />
                    <span className="channel-icon" aria-hidden="true">
                      {icon}
                    </span>
                    <strong>{label}</strong>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button
            disabled={busy || (user.role === 'parent' && !studentId)}
            className="button button-primary"
          >
            {busy
              ? t('processing')
              : course.isFree
                ? t('enrollFree')
                : t('continueToSecurePayment')}
          </button>
        </form>
      )}
      {manualOrder && !submitted && (
        <div className="course-detail-card checkout-form receipt-form">
          <PaymentTimeline
            currentStep="submit-proof"
            paymentMethod={manualOrder.payment.channel}
            submissionTime={null}
            isApproved={false}
          />
          <div className="payment-instruction">
            <span className="channel-icon" aria-hidden="true">
              {channels.find(([value]) => value === manualOrder.payment.channel)?.[2]}
            </span>
            <div>
              <small>{language === 'ar' ? 'حوّل المبلغ إلى' : 'Transfer the amount to'}</small>
              <h2>{manualOrder.payment.label}</h2>
              <button className="copy-destination" type="button" onClick={copyDestination}>
                {manualOrder.payment.destination}
                <Icon name={copied ? 'check' : 'bookmark'} size={15} />
              </button>
              {copied && <small role="status">{language === 'ar' ? 'تم النسخ' : 'Copied'}</small>}
            </div>
          </div>
          <div className="order-summary-row">
            <span>{t('total')}</span>
            <strong>{formatCoursePrice(manualOrder.amount, language)}</strong>
          </div>
          {manualOrder.beneficiary && (
            <div className="checkout-assignment-summary">
              <Icon name="users" size={18} />
              <span>{t('assignedToStudent')}</span>
              <strong>{manualOrder.beneficiary.name}</strong>
            </div>
          )}
          <p className="payment-safety-note">
            {language === 'ar'
              ? 'بعد التحويل، ارفع الإيصال ورقم العملية. لن يتم تفعيل الدورة قبل مراجعة الإدارة للتحويل الفعلي.'
              : 'After transferring, upload the receipt and transaction reference. Access activates only after admin verification.'}
          </p>
          <PaymentEvidenceForm
            language={language}
            busy={busy}
            progress={uploadProgress}
            error={error}
            onSubmit={submitReceipt}
            submitLabel={language === 'ar' ? 'إرسال للمراجعة' : 'Submit for review'}
          />
        </div>
      )}
      {submitted && (
        <div className="course-detail-card checkout-form payment-submitted" role="status">
          <PaymentTimeline
            currentStep="admin-review"
            paymentMethod={manualOrder.payment.channel}
            submissionTime={new Date().toISOString()}
            isApproved={false}
          />
          <div className="payment-submitted-message">
            <p>
              {language === 'ar'
                ? 'ستراجع الإدارة التحويل، وسيصلك إشعار فور الموافقة أو عند الحاجة إلى بيانات إضافية.'
                : 'The team will verify the transfer. You will be notified after approval or if more information is required.'}
            </p>
            <Link className="button button-secondary" to="/payment-history">
              {t('paymentHistory')}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
