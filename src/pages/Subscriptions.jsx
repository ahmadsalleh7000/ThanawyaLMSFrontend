import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import SubscriptionPlanCard from '../features/commerce/components/SubscriptionPlanCard';
import '../styles/subscriptions.css';

const copy = {
  en: {
    eyebrow: 'Plans and payment', title: 'A clear subscription. A verified start.',
    intro: 'Choose the period that suits your study plan, transfer securely, and submit one verified receipt.',
    live: 'Current plans', planHeading: 'Choose the right study period', planHint: 'Prices and availability are controlled directly by the academy.',
    semester: 'Semester access', year: 'Full-year access', currency: 'EGP', select: 'Choose this plan',
    recommended: 'Recommended', currentPlan: 'Current plan',
    semesterSummary: 'Focused access for one study term.', yearSummary: 'Continuous access with better overall value.',
    semesterFeatures: ['Access for the selected semester', 'Structured lessons and practice', 'Progress and assessment tracking', 'Guardian learning visibility'],
    yearFeatures: ['Access across the full academic year', 'All included semester content', 'Continuous progress history', 'Better value for long-term learning'],
    methods: 'Available transfer methods', methodsHint: 'Only academy-approved destinations appear here. Verify the destination before transferring.',
    instructions: 'How subscription works', instructionHint: 'Four clear steps protect your account and payment.',
    steps: [
      ['Choose a plan', 'Select semester or full-year access.'],
      ['Make the transfer', 'Use InstaPay or one of the displayed mobile wallets.'],
      ['Submit evidence', 'Enter the transaction ID and upload a clear receipt.'],
      ['Wait for verification', 'An administrator checks the registration and transfer before activation.'],
    ],
    secureTitle: 'Your access starts after verification',
    secureText: 'A receipt image alone is not treated as payment confirmation. The academy verifies the transaction reference, amount, sender, and receiving account before activating the student.',
    eta: 'Expected review time', hours: 'Within {hours} hours in normal conditions',
    receipt: 'Accepted receipt files', receiptTypes: 'JPG, PNG, WebP, or PDF — maximum 5 MB',
    noPlans: 'No subscription plans are currently available.', noMethods: 'Payment destinations are being configured. Please check again shortly.',
    ready: 'Ready to submit your registration?', readyHint: 'Keep the transaction ID and receipt available before starting.',
    register: 'Register and submit payment', contact: 'Ask about subscriptions', important: 'Before you transfer',
    warning: 'Use only the destination displayed on this page or during registration. Never send payment details through unofficial messages.',
    copyNumber: 'Copy number', copiedNumber: 'Copied',
  },
  ar: {
    eyebrow: 'الخطط والدفع', title: 'اشتراك واضح. وبداية موثقة.',
    intro: 'اختر المدة المناسبة لخطة دراستك، وحوّل بأمان، ثم أرسل إيصالاً واحداً واضحاً للمراجعة.',
    live: 'الخطط الحالية', planHeading: 'اختر مدة الدراسة المناسبة', planHint: 'تتحكم الأكاديمية مباشرة في الأسعار والخطط المتاحة.',
    semester: 'اشتراك فصل دراسي', year: 'اشتراك عام كامل', currency: 'ج.م', select: 'اختر هذه الخطة',
    recommended: 'موصى بها', currentPlan: 'الخطة الحالية',
    semesterSummary: 'وصول مركز طوال فصل دراسي واحد.', yearSummary: 'وصول متصل بقيمة إجمالية أفضل.',
    semesterFeatures: ['وصول طوال الفصل الدراسي المختار', 'دروس وتدريبات منظمة', 'متابعة التقدم والتقييمات', 'إتاحة متابعة ولي الأمر'],
    yearFeatures: ['وصول طوال العام الدراسي', 'محتوى الفصول الدراسية المشمولة', 'سجل تقدم متصل طوال العام', 'قيمة أفضل للتعلم طويل المدى'],
    methods: 'طرق التحويل المتاحة', methodsHint: 'نعرض فقط حسابات الاستقبال المعتمدة من الأكاديمية. راجع الحساب قبل التحويل.',
    instructions: 'كيف يتم الاشتراك؟', instructionHint: 'أربع خطوات واضحة لحماية حسابك ومدفوعاتك.',
    steps: [
      ['اختر الخطة', 'حدد اشتراك الفصل الدراسي أو العام الكامل.'],
      ['نفّذ التحويل', 'استخدم InstaPay أو إحدى المحافظ المعروضة.'],
      ['أرسل الإثبات', 'اكتب رقم العملية وارفع صورة إيصال واضحة.'],
      ['انتظر المراجعة', 'تراجع الإدارة التسجيل والتحويل قبل تفعيل الحساب.'],
    ],
    secureTitle: 'يبدأ الوصول بعد التحقق',
    secureText: 'صورة الإيصال وحدها ليست تأكيداً للدفع. تتحقق الأكاديمية من رقم العملية والمبلغ والمرسل وحساب الاستقبال قبل تفعيل الطالب.',
    eta: 'مدة المراجعة المتوقعة', hours: 'خلال {hours} ساعة في الظروف العادية',
    receipt: 'ملفات الإيصال المقبولة', receiptTypes: 'JPG أو PNG أو WebP أو PDF — بحد أقصى 5 MB',
    noPlans: 'لا توجد خطط اشتراك متاحة حالياً.', noMethods: 'يجري إعداد حسابات استقبال المدفوعات. حاول مرة أخرى قريباً.',
    ready: 'جاهز لإرسال طلب التسجيل؟', readyHint: 'جهّز رقم العملية وصورة الإيصال قبل البدء.',
    register: 'سجّل وأرسل إثبات الدفع', contact: 'اسأل عن الاشتراك', important: 'قبل التحويل',
    warning: 'استخدم فقط حساب الاستقبال الظاهر في هذه الصفحة أو أثناء التسجيل. لا ترسل بيانات الدفع عبر رسائل غير رسمية.',
    copyNumber: 'نسخ الرقم', copiedNumber: 'تم النسخ',
  },
};

export default function Subscriptions() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const loadOptions = useCallback(() => lmsApi.registrationOptions(), []);
  const { status, data, error, reload } = useAsyncResource(loadOptions, []);
  const [copiedMethod, setCopiedMethod] = useState('');
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  const plans = data?.plans || [];
  const methods = data?.paymentMethods || [];
  const copyPaymentDestination = async (method) => {
    await window.navigator.clipboard?.writeText(method.destination);
    setCopiedMethod(method.code);
    window.setTimeout(() => setCopiedMethod((current) => (current === method.code ? '' : current)), 1800);
  };

  return (
    <main className="subscriptions-page">
      <header className="subscriptions-hero">
        <div className="subscriptions-hero-code" aria-hidden="true">{'{ plan: "learn", payment: "verified" }'}</div>
        <div className="container subscriptions-hero-inner">
          <span className="subscriptions-kicker"><Icon name="wallet" size={15} />{text.eyebrow}</span>
          <h1>{text.title}</h1><p>{text.intro}</p>
          <div className="subscriptions-hero-trust">
            <span><Icon name="lock" size={16} />{text.secureTitle}</span>
            <span><Icon name="clock" size={16} />{text.hours.replace('{hours}', data.reviewEtaHours)}</span>
          </div>
        </div>
      </header>

      <div className="container subscriptions-content">
        <section id="plans" className="subscriptions-section" aria-labelledby="plans-title">
          <header className="subscriptions-section-heading"><div><span>{text.live}</span><h2 id="plans-title">{text.planHeading}</h2><p>{text.planHint}</p></div><Icon name="book" size={24} /></header>
          {plans.length ? <div className={`subscription-page-plans plan-count-${Math.min(plans.length, 4)}`}>{plans.map((plan) => {
            const featured = plan.period === 'year' && plans.length > 1;
            const features = plan.period === 'year' ? text.yearFeatures : text.semesterFeatures;
            return (
              <SubscriptionPlanCard key={plan.id} plan={plan} language={language}
                description={plan.period === 'year' ? text.yearSummary : text.semesterSummary}
                features={features} recommended={featured} recommendedLabel={text.recommended}
                actionLabel={text.select} currentLabel={text.currentPlan} />
          );})}</div> : <div className="subscriptions-empty" role="status">{text.noPlans}</div>}
          <footer id="subscription-start" className="subscription-plans-cta">
            <div>
              <h3>{text.ready}</h3>
              <p>{text.readyHint}</p>
            </div>
            <div className="subscription-plans-actions">
              <Link className="button button-primary" to="/register">{text.register}<Icon name="arrow" className="directional-icon" size={17} /></Link>
              <Link className="button button-secondary" to="/contact">{text.contact}</Link>
            </div>
          </footer>
        </section>

        <div className="subscriptions-detail-grid">
        <section id="payment-methods" className="subscriptions-section payment-methods-section" aria-labelledby="methods-title">
          <header className="subscriptions-section-heading"><div><span>{text.eyebrow}</span><h2 id="methods-title">{text.methods}</h2><p>{text.methodsHint}</p></div><Icon name="wallet" size={24} /></header>
          {methods.length ? <div className="payment-method-grid">{methods.map((method) => {
            const copied = copiedMethod === method.code;
            return (
              <article key={method.code}>
                <span className="payment-method-icon"><Icon name="wallet" size={20} /></span>
                <div><strong>{method.label}</strong><small>{text.secureTitle}</small></div>
                <span className="payment-method-destination">
                  <code dir="ltr">{method.destination}</code>
                  <button type="button" className="payment-method-copy" onClick={() => copyPaymentDestination(method)} aria-label={`${text.copyNumber}: ${method.label}`}>
                    <Icon name={copied ? 'check' : 'bookmark'} size={14} />
                    <span>{copied ? text.copiedNumber : text.copyNumber}</span>
                  </button>
                </span>
              </article>
            );
          })}</div> : <div className="subscriptions-empty" role="status">{text.noMethods}</div>}
          <aside className="subscription-warning"><Icon name="lock" size={18} /><div><strong>{text.important}</strong><p>{text.warning}</p></div></aside>
        </section>

        <section id="subscription-steps" className="subscriptions-section" aria-labelledby="instructions-title">
          <header className="subscriptions-section-heading"><div><span>{text.instructions}</span><h2 id="instructions-title">{text.instructions}</h2><p>{text.instructionHint}</p></div><Icon name="receipt" size={24} /></header>
          <ol className="subscription-process">{text.steps.map(([title, description], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{title}</strong><p>{description}</p></div></li>)}</ol>
          <div className="subscription-policy-grid"><article><Icon name="clock" size={20} /><div><strong>{text.eta}</strong><p>{text.hours.replace('{hours}', data.reviewEtaHours)}</p></div></article><article><Icon name="upload" size={20} /><div><strong>{text.receipt}</strong><p>{text.receiptTypes}</p></div></article></div>
        </section>
        </div>

      </div>
    </main>
  );
}
