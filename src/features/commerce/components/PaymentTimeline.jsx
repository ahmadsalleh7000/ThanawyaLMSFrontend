import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';

/**
 * PaymentTimeline
 * Enhanced payment flow visualization showing current step and progress.
 *
 * @param {string} currentStep - One of: 'choose-method', 'submit-proof', 'admin-review', 'completed'
 * @param {string} paymentMethod - Payment method selected (e.g., 'instapay', 'vodafone_cash')
 * @param {number} submissionTime - Timestamp when proof was submitted (for waiting time)
 * @param {boolean} isApproved - Whether payment has been approved
 * @returns {ReactNode}
 */
export default function PaymentTimeline({
  currentStep = 'submit-proof',
  paymentMethod = '',
  submissionTime = null,
  isApproved = false,
}) {
  const { language } = useLanguage();

  const labels =
    language === 'ar'
      ? {
          chooseMethod: 'اختر الطريقة',
          submitProof: 'ارفع الإثبات',
          adminReview: 'مراجعة الإدارة',
          courseActive: 'الدورة مفعّلة',
          waitingApproval: 'في انتظار الموافقة...',
          estimatedTime: 'الوقت المتوقع: 1-24 ساعة',
          approvalComplete: 'تمت الموافقة!',
          accessNow: 'يمكنك الوصول للدورة الآن',
          submitted: 'تم الإرسال',
        }
      : {
          chooseMethod: 'Choose method',
          submitProof: 'Upload proof',
          adminReview: 'Admin review',
          courseActive: 'Course active',
          waitingApproval: 'Waiting for approval...',
          estimatedTime: 'Estimated time: 1-24 hours',
          approvalComplete: 'Approved!',
          accessNow: 'You can access the course now',
          submitted: 'Submitted',
        };

  const steps = [
    {
      id: 'choose-method',
      label: labels.chooseMethod,
      icon: 'check',
      status: ['choose-method', 'submit-proof', 'admin-review', 'completed'].includes(
        currentStep,
      )
        ? 'complete'
        : 'pending',
    },
    {
      id: 'submit-proof',
      label: labels.submitProof,
      icon: 'upload',
      status: currentStep === 'choose-method' ? 'pending' : 'complete',
      subtitle: currentStep === 'submit-proof' ? labels.submitted : null,
    },
    {
      id: 'admin-review',
      label: labels.adminReview,
      icon: 'shield',
      status: currentStep === 'admin-review' ? 'current' : currentStep === 'completed' ? 'complete' : 'pending',
      subtitle:
        currentStep === 'admin-review'
          ? isApproved
            ? labels.approvalComplete
            : labels.waitingApproval
          : null,
    },
    {
      id: 'completed',
      label: labels.courseActive,
      icon: 'check',
      status: isApproved ? 'complete' : 'pending',
      subtitle: isApproved ? labels.accessNow : null,
    },
  ];

  // Calculate waiting time if in admin review
  const getWaitingTime = () => {
    if (!submissionTime || currentStep !== 'admin-review') return null;
    const now = new Date();
    const submitted = new Date(submissionTime);
    const hours = Math.floor((now - submitted) / (1000 * 60 * 60));
    return hours > 0 ? `${hours}h` : `${Math.floor((now - submitted) / 60000)}m`;
  };

  const waitingTime = getWaitingTime();

  return (
    <div className="payment-timeline">
      <ol className="timeline-steps" role="list">
        {steps.map((step, index) => (
          <li
            key={step.id}
            className={`timeline-step is-${step.status}`}
            role="listitem"
            aria-current={step.status === 'current' ? 'step' : false}
          >
            {/* Step indicator */}
            <div className="step-indicator">
              <span className="step-marker">
                {step.status === 'complete' ? (
                  <Icon name={step.icon} size={16} />
                ) : (
                  index + 1
                )}
              </span>
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`step-connector is-${
                    ['complete'].includes(step.status) ? 'active' : 'inactive'
                  }`}
                />
              )}
            </div>

            {/* Step label and metadata */}
            <div className="step-content">
              <h4 className="step-label">{step.label}</h4>
              {step.subtitle && (
                <p className="step-subtitle">
                  {step.subtitle}
                  {waitingTime && currentStep === 'admin-review' && ` (${waitingTime})`}
                </p>
              )}
              {step.id === 'admin-review' && currentStep === 'admin-review' && !isApproved && (
                <p className="step-hint">{labels.estimatedTime}</p>
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* Additional guidance based on current step */}
      {currentStep === 'admin-review' && !isApproved && (
        <div className="timeline-guidance">
          <Icon name="info" size={18} />
          <div>
            <p>{language === 'ar' ? 'ما الذي ننتظره؟' : "What we're doing:"}</p>
            <ul>
              <li>{language === 'ar' ? 'التحقق من صحة التحويل البنكي' : 'Verifying the bank transfer'}</li>
              <li>
                {language === 'ar'
                  ? 'مطابقة البيانات مع نظام البيانات'
                  : 'Matching details with payment systems'}
              </li>
              <li>
                {language === 'ar' ? 'تفعيل الدورة تلقائياً' : 'Auto-activating your course'}
              </li>
            </ul>
            <p className="guidance-note">
              {language === 'ar'
                ? 'ستصل إشعارات تحديث عبر البريد والرسائل.'
                : 'Updates will be sent via email and in-app notifications.'}
            </p>
          </div>
        </div>
      )}

      {isApproved && (
        <div className="timeline-success">
          <Icon name="check-circle" size={24} />
          <h3>{labels.approvalComplete}</h3>
          <p>{labels.accessNow}</p>
        </div>
      )}
    </div>
  );
}
