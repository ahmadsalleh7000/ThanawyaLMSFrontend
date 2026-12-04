import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCommerce } from '../features/commerce';
import { useEngagement } from '../features/engagement';
import PaymentEvidenceForm from '../features/commerce/components/PaymentEvidenceForm';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { formatCoursePrice } from '../shared/lib/formatCurrency';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import '../styles/commerce-art.css';

const copy = {
  en: {
    title: 'Learning path checkout',
    secure: 'One payment securely assigns every course in this path.',
    student: 'Choose the student',
    summary: 'Path summary',
    courses: 'courses',
    standalone: 'Bought separately',
    saving: 'Bundle saving',
    total: 'Total',
    method: 'Payment method',
    continue: 'Continue to payment',
    transfer: 'Transfer and upload evidence',
    assigned: 'This complete path will be assigned to',
    safety: 'Access to all courses is activated only after administrator verification.',
    submit: 'Submit for review',
    received: 'Payment evidence received',
    receivedHint: 'The team will verify the transfer, then assign every course in the path.',
    history: 'View purchase history',
    link: 'Link a student before purchasing.',
  },
  ar: {
    title: 'الدفع لمسار التعلم',
    secure: 'دفعة واحدة تُسند كل دورات المسار بأمان.',
    student: 'اختر الطالب',
    summary: 'ملخص المسار',
    courses: 'دورات',
    standalone: 'عند الشراء منفردة',
    saving: 'توفير الباقة',
    total: 'الإجمالي',
    method: 'طريقة الدفع',
    continue: 'المتابعة للدفع',
    transfer: 'حوّل وارفع الإثبات',
    assigned: 'سيتم إسناد المسار كاملاً إلى',
    safety: 'لا تُفعّل أي دورة قبل تحقق الإدارة من الدفع.',
    submit: 'إرسال للمراجعة',
    received: 'تم استلام إثبات الدفع',
    receivedHint: 'ستراجع الإدارة التحويل ثم تُسند كل دورات المسار.',
    history: 'عرض سجل المشتريات',
    link: 'اربط حساب طالب قبل الشراء.',
  },
};
const channels = [
  ['instapay', 'InstaPay', 'IP'],
  ['vodafone_cash', 'Vodafone Cash', 'V'],
  ['orange_cash', 'Orange Cash', 'O'],
  ['etisalat_cash', 'e& Cash', 'e&'],
];
export default function BundleCheckout() {
  const { id } = useParams(),
    { language, t } = useLanguage(),
    text = copy[language] || copy.en,
    { user } = useAuth(),
    { linkedStudents } = useEngagement(),
    { checkoutBundle, submitManualPayment } = useCommerce();
  const [bundle, setBundle] = useState(null),
    [method, setMethod] = useState('instapay'),
    [studentId, setStudentId] = useState(''),
    [order, setOrder] = useState(null),
    [submitted, setSubmitted] = useState(false),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(0),
    [error, setError] = useState('');
  useEffect(() => {
    lmsApi
      .bundle(id)
      .then(setBundle)
      .catch((e) => setError(getApiError(e)));
  }, [id]);
  if (!bundle && !error) return <LoadingState />;
  if (!bundle)
    return (
      <ErrorState
        title={t('unavailableTitle')}
        message={error || t('bundleUnavailable')}
        action={{ to: '/learning-paths', label: t('browseLearningPaths') }}
      />
    );
  const start = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      setOrder(await checkoutBundle(bundle.id, method, user.role === 'parent' ? studentId : null));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const evidence = async (form) => {
    setBusy(true);
    setProgress(0);
    setError('');
    form.set('session_id', order.session_id);
    form.set('channel', order.payment.channel);
    form.set('submitted_amount', order.amount);
    try {
      await submitManualPayment(form, setProgress);
      setSubmitted(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="container page bundle-checkout-page">
      <header className="section-header">
        <h1>{text.title}</h1>
        <p>{text.secure}</p>
      </header>
      {!order && !submitted && (
        <form className="course-detail-card checkout-form" onSubmit={start}>
          <h2>{language === 'ar' ? bundle.name : bundle.nameEn}</h2>
          {user.role === 'parent' && (
            <fieldset>
              <legend>{text.student}</legend>
              {linkedStudents.length ? (
                <div className="beneficiary-options">
                  {linkedStudents.map((student) => (
                    <label
                      className={String(studentId) === String(student.id) ? 'selected' : ''}
                      key={student.id}
                    >
                      <input
                        type="radio"
                        name="student"
                        required
                        value={student.id}
                        checked={String(studentId) === String(student.id)}
                        onChange={(e) => setStudentId(e.target.value)}
                      />
                      <span>{student.name.charAt(0)}</span>
                      <strong>{student.name}</strong>
                    </label>
                  ))}
                </div>
              ) : (
                <p>
                  {text.link} <Link to="/parent-dashboard">{text.student}</Link>
                </p>
              )}
            </fieldset>
          )}
          <section className="bundle-checkout-summary">
            <h3>{text.summary}</h3>
            <span>
              {bundle.courseCount} {text.courses}
            </span>
            <ol>
              {bundle.courses.map((course) => (
                <li key={course.id}>
                  {course.position}. {language === 'ar' ? course.title : course.titleEn}
                </li>
              ))}
            </ol>
            <div>
              <span>
                {text.standalone}
                <del>{formatCoursePrice(bundle.standalonePrice, language)}</del>
              </span>
              <span>
                {text.saving}
                <strong>{formatCoursePrice(bundle.savings, language)}</strong>
              </span>
              <span>
                {text.total}
                <strong>{formatCoursePrice(bundle.price, language)}</strong>
              </span>
            </div>
          </section>
          <fieldset>
            <legend>{text.method}</legend>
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
                  <span className="channel-icon">{icon}</span>
                  <strong>{label}</strong>
                </label>
              ))}
            </div>
          </fieldset>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button button-primary"
            disabled={busy || (user.role === 'parent' && !studentId)}
          >
            {text.continue}
          </button>
        </form>
      )}
      {order && !submitted && (
        <section className="course-detail-card checkout-form receipt-form">
          <div className="payment-instruction">
            <span className="channel-icon">
              {channels.find((c) => c[0] === order.payment.channel)?.[2]}
            </span>
            <div>
              <small>{text.transfer}</small>
              <h2>{order.payment.label}</h2>
              <strong dir="ltr">{order.payment.destination}</strong>
            </div>
          </div>
          {order.beneficiary && (
            <p className="checkout-assignment-summary">
              <Icon name="users" />
              {text.assigned}: <strong>{order.beneficiary.name}</strong>
            </p>
          )}
          <p className="payment-safety-note">{text.safety}</p>
          <PaymentEvidenceForm
            language={language}
            busy={busy}
            progress={progress}
            error={error}
            onSubmit={evidence}
            submitLabel={text.submit}
          />
        </section>
      )}
      {submitted && (
        <section className="course-detail-card checkout-form payment-submitted" role="status">
          <span className="submission-check">✓</span>
          <h2>{text.received}</h2>
          <p>{text.receivedHint}</p>
          <Link className="button button-secondary" to="/payment-history">
            {text.history}
          </Link>
        </section>
      )}
    </main>
  );
}
