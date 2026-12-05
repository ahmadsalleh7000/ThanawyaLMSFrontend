import { Fragment, useState } from 'react';
import { useCatalog } from '../features/catalog';
import { useCommerce } from '../features/commerce';
import { useLanguage } from '../i18n/LanguageContext';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import { formatPaymentAmount } from '../shared/lib/formatCurrency';
import { formatLocalizedDate } from '../shared/lib/formatLocale';
import PaymentEvidenceForm from '../features/commerce/components/PaymentEvidenceForm';
import Icon from '../shared/ui/Icon';
import '../styles/commerce-art.css';
import '../styles/work-page-header.css';
import { getSafeHttpUrl } from '../shared/lib/safeUrl';

export default function PaymentHistory() {
  const { t, language } = useLanguage();
  const { getCourseById } = useCatalog();
  const { orders, status, error, reload, submitManualPayment, downloadInvoice } = useCommerce();
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const statusLabels =
    language === 'ar'
      ? {
          pending: 'بانتظار التحويل',
          submitted: 'بانتظار المراجعة',
          needs_information: 'مطلوب بيانات',
          rejected: 'مرفوض',
          expired: 'منتهي',
          completed: 'مقبول',
          refunded: 'مسترد',
        }
      : {
          pending: 'Awaiting transfer',
          submitted: 'Under review',
          needs_information: 'More information required',
          rejected: 'Rejected',
          expired: 'Expired',
          completed: 'Approved',
          refunded: 'Refunded',
        };
  const resubmit = async (form, payment) => {
    setBusy(true);
    setActionError('');
    setUploadProgress(0);
    form.set('order_id', payment.id);
    form.set('channel', payment.paymentMethod);
    form.set('submitted_amount', payment.amount);
    try {
      await submitManualPayment(form, setUploadProgress);
      setEditing(null);
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (status === 'loading') return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <section className="container page">
      <header className="section-header">
        <h1>{t('paymentHistory')}</h1>
        <p>{t('receipts')}</p>
        <button
          className="button button-quiet payment-refresh"
          type="button"
          onClick={() => reload()}
        >
          <Icon name="refresh" size={16} />
          {language === 'ar' ? 'تحديث الحالات' : 'Refresh statuses'}
        </button>
      </header>

      {actionError && !editing && (
        <p role="alert" className="field-error">
          {actionError}
        </p>
      )}
      {orders.length === 0 ? (
        <EmptyState message={t('noPaymentHistory')} />
      ) : (
        <div className="course-detail-card payment-history-table-wrap">
          <table className="payment-history-table">
            <thead>
              <tr>
                <th>{t('date')}</th>
                <th>{t('courseTitle')}</th>
                <th>{t('amount')}</th>
                <th>{t('status')}</th>
                <th>{language === 'ar' ? 'الإجراء' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((payment) => {
                const course = getCourseById(payment.courseId);
                return (
                  <Fragment key={payment.id}>
                    <tr>
                      <td>{formatLocalizedDate(payment.date, language)}</td>
                      <td>
                        <strong>{payment.productTitle || course?.title || payment.courseId}</strong>
                        {payment.beneficiary && (
                          <small className="payment-beneficiary">
                            <Icon name="users" size={14} />
                            {t('assignedToStudent')}: {payment.beneficiary.name}
                          </small>
                        )}
                      </td>
                      <td>
                        <bdi>
                          {formatPaymentAmount(payment.amount, language, payment.currency || 'EGP')}
                        </bdi>
                      </td>
                      <td>
                        <span className={`badge payment-status payment-status-${payment.status}`}>
                          {statusLabels[payment.status] || payment.status}
                        </span>
                        {payment.reviewNote && (
                          <small className="payment-review-note">{payment.reviewNote}</small>
                        )}
                        {payment.estimatedReviewAt && (
                          <small className="payment-review-eta">
                            <Icon name="clock" size={13} />
                            {language === 'ar'
                              ? 'المراجعة المتوقعة قبل'
                              : 'Expected review by'}{' '}
                            {formatLocalizedDate(payment.estimatedReviewAt, language, {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </small>
                        )}
                        <div
                          className="payment-timeline"
                          aria-label={language === 'ar' ? 'حالة الطلب' : 'Order status'}
                        >
                          <span className="is-done">
                            <i>✓</i>
                            {language === 'ar' ? 'تم إنشاء الطلب' : 'Order created'}
                          </span>
                          <span
                            className={
                              ['submitted', 'needs_information', 'completed', 'rejected'].includes(
                                payment.status,
                              )
                                ? 'is-done'
                                : ''
                            }
                          >
                            <i>2</i>
                            {language === 'ar' ? 'تم إرسال الإيصال' : 'Receipt sent'}
                          </span>
                          <span
                            className={
                              payment.status === 'completed'
                                ? 'is-done'
                                : payment.status === 'needs_information' ||
                                    payment.status === 'rejected'
                                  ? 'is-attention'
                                  : ''
                            }
                          >
                            <i>3</i>
                            {payment.status === 'completed'
                              ? language === 'ar'
                                ? 'تمت الموافقة'
                                : 'Approved'
                              : payment.status === 'needs_information'
                                ? language === 'ar'
                                  ? 'بانتظار بياناتك'
                                  : 'Waiting for you'
                                : payment.status === 'rejected'
                                  ? language === 'ar'
                                    ? 'لم تتم الموافقة'
                                    : 'Not approved'
                                  : language === 'ar'
                                    ? 'مراجعة الإدارة'
                                    : 'Admin review'}
                          </span>
                          <span
                            className={
                              payment.assignmentStatus === 'assigned'
                                ? 'is-done'
                                : ['not_assigned', 'revoked'].includes(payment.assignmentStatus)
                                  ? 'is-attention'
                                  : ''
                            }
                          >
                            <i>{payment.assignmentStatus === 'assigned' ? '✓' : '4'}</i>
                            {t(
                              payment.assignmentStatus === 'assigned'
                                ? 'courseAssigned'
                                : payment.assignmentStatus === 'not_assigned'
                                  ? 'assignmentNotApproved'
                                  : payment.assignmentStatus === 'revoked'
                                    ? 'assignmentRevoked'
                                    : 'assignmentPending',
                            )}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="payment-actions">
                          {payment.invoiceNumber && (
                            <button
                              className="button button-quiet"
                              type="button"
                              onClick={async () => {
                                setActionError('');
                                try {
                                  await downloadInvoice(payment);
                                } catch (failure) {
                                  setActionError(failure.message);
                                }
                              }}
                            >
                              {language === 'ar' ? 'الفاتورة' : 'Invoice'}
                            </button>
                          )}
                          {payment.resubmissionAllowed && (
                            <button
                              className="button button-secondary"
                              type="button"
                              onClick={() => setEditing(editing === payment.id ? null : payment.id)}
                            >
                              {language === 'ar' ? 'استكمال البيانات' : 'Resubmit'}
                            </button>
                          )}
                          {payment.supportUrl &&
                            ['submitted', 'needs_information', 'rejected'].includes(
                              payment.status,
                            ) && (
                              <a
                                className="button button-quiet"
                                href={getSafeHttpUrl(payment.supportUrl) || undefined}
                              >
                                <Icon name="bell" size={15} />
                                {language === 'ar' ? 'مساعدة الدفع' : 'Payment support'}
                              </a>
                            )}
                        </div>
                      </td>
                    </tr>
                    {editing === payment.id && (
                      <tr className="payment-resubmit-row">
                        <td colSpan="5">
                          <div className="payment-resubmit-panel">
                            <header>
                              <Icon name="refresh" size={19} />
                              <div>
                                <strong>
                                  {language === 'ar'
                                    ? 'أرسل بيانات مصححة'
                                    : 'Send corrected evidence'}
                                </strong>
                                <p>
                                  {payment.reviewNote ||
                                    (language === 'ar'
                                      ? 'راجع البيانات وأرفق إيصالاً واضحاً.'
                                      : 'Review the details and attach a clear receipt.')}
                                </p>
                              </div>
                            </header>
                            <PaymentEvidenceForm
                              language={language}
                              busy={busy}
                              progress={uploadProgress}
                              error={actionError}
                              onSubmit={(form) => resubmit(form, payment)}
                              submitLabel={language === 'ar' ? 'إعادة الإرسال' : 'Submit again'}
                            />
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
