import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RegistrationField from '../features/auth/components/RegistrationField';
import RegistrationProgress from '../features/auth/components/RegistrationProgress';
import GradeLottie from '../features/home/components/GradeLottie';
import { parseRegistrationError } from '../features/auth/model/registrationErrors';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { normalizeEgyptianPhone } from '../shared/lib/egyptianPhone';
import Icon from '../shared/ui/Icon';
import AppAlert from '../shared/ui/AppAlert';
import { lmsApi } from '../shared/api/lmsApi';
import '../styles/registration.css';
import '../styles/credential-art.css';

const initialForm = {
  name: '',
  email: '',
  student_phone: '',
  parent_phone: '',
  grade: '',
  semester: '',
  relationship_type: 'father',
  relationship_details: '',
  password: '',
  password_confirmation: '',
  guardian_consent: false,
  subscription_plan_id: '',
  promo_code: '',
  payment_channel: '',
  transaction_id: '',
  sender_identifier: '',
  transferred_at: '',
  receipt: null,
};

const registrationStepIcons = ['users', 'lock', 'wallet', 'receipt', 'check'];
const REGISTRATION_DRAFT_KEY = 'ahmed-lms-registration-draft-v1';
const RECOVERABLE_FIELDS = [
  'name',
  'email',
  'student_phone',
  'parent_phone',
  'grade',
  'semester',
  'relationship_type',
  'relationship_details',
  'subscription_plan_id',
  'promo_code',
];
const registrationDraft = (form) =>
  Object.fromEntries(RECOVERABLE_FIELDS.map((key) => [key, form[key] ?? initialForm[key]]));
const realtimeValidationFields = ['email', 'student_phone', 'parent_phone', 'transaction_id'];

function loadRegistrationDraft() {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(REGISTRATION_DRAFT_KEY) || 'null');
    if (!saved || typeof saved !== 'object') return { form: initialForm, step: 1 };
    if (!saved.savedAt || Date.now() - saved.savedAt > 86400000) {
      clearRegistrationDraft();
      return { form: initialForm, step: 1 };
    }
    // Rewrite legacy drafts immediately: never retain passwords or transfer identifiers.
    const safeForm = registrationDraft(saved.form || {});
    globalThis.localStorage?.setItem(
      REGISTRATION_DRAFT_KEY,
      JSON.stringify({
        form: safeForm,
        step: Math.min(saved.step || 1, 2),
        savedAt: saved.savedAt,
      }),
    );
    const savedStep = Number.isInteger(saved.step) ? Math.min(5, Math.max(1, saved.step)) : 1;
    return {
      form: {
        ...initialForm,
        ...safeForm,
        receipt: null,
      },
      step: Math.min(savedStep, 2),
    };
  } catch {
    return { form: initialForm, step: 1 };
  }
}

function saveRegistrationDraft(form, step) {
  try {
    globalThis.localStorage?.setItem(
      REGISTRATION_DRAFT_KEY,
      JSON.stringify({
        form: registrationDraft(form),
        step: Math.min(step, 2),
        savedAt: Date.now(),
      }),
    );
  } catch {
    // Ignore storage errors so registration remains usable in private or restricted contexts.
  }
}

function clearRegistrationDraft() {
  try {
    globalThis.localStorage?.removeItem(REGISTRATION_DRAFT_KEY);
  } catch {
    // Storage cleanup is best-effort only.
  }
}

export default function Register() {
  const { t, language } = useLanguage();
  const { register } = useAuth();
  const draft = useRef(loadRegistrationDraft());
  const [searchParams] = useSearchParams();
  const requestedPlan = searchParams.get('plan');
  const [form, setForm] = useState(draft.current.form);
  const [step, setStep] = useState(draft.current.step);
  const [errors, setErrors] = useState({});
  const [fieldStatus, setFieldStatus] = useState({});
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [paymentOptions, setPaymentOptions] = useState({
    plans: [],
    paymentMethods: [],
    reviewEtaHours: 24,
  });
  const [optionsError, setOptionsError] = useState('');
  const [promoQuote, setPromoQuote] = useState(null);
  const [promoBusy, setPromoBusy] = useState(false);
  const [hasPromoCode, setHasPromoCode] = useState(Boolean(draft.current.form.promo_code));
  const shouldRestorePromoRef = useRef(Boolean(draft.current.form.promo_code));
  const restoringPromoRef = useRef(false);
  const stepHeadingRef = useRef(null);
  // Per field: the value last sent for checking, and a counter that discards stale answers.
  const checkedValues = useRef({});
  const validationRun = useRef({});
  const selectedPlan = useMemo(
    () =>
      paymentOptions.plans.find((plan) => String(plan.id) === String(form.subscription_plan_id)),
    [form.subscription_plan_id, paymentOptions.plans],
  );
  const formatMoney = (amount, currency = selectedPlan?.currency || 'EGP') =>
    `${Number(amount || 0).toLocaleString(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-EG')} ${
      language === 'ar' ? 'ج.م' : currency
    }`;
  const isZeroDue = Boolean(promoQuote && Number(promoQuote.total) <= 0);

  useEffect(() => {
    lmsApi
      .registrationOptions()
      .then((data) => {
        setPaymentOptions(data);
        // A plan chosen on the home page (?plan=) wins over a saved draft's choice.
        const linkedPlan = data.plans?.find((plan) => String(plan.id) === requestedPlan);
        setForm((current) => ({
          ...current,
          subscription_plan_id: linkedPlan
            ? String(linkedPlan.id)
            : current.subscription_plan_id || String(data.plans?.[0]?.id || ''),
          payment_channel: current.payment_channel || data.paymentMethods?.[0]?.code || '',
        }));
      })
      .catch(() => setOptionsError(t('paymentOptionsUnavailable')));
  }, [t, requestedPlan]);

  useEffect(() => {
    if (complete) {
      clearRegistrationDraft();
      return;
    }
    saveRegistrationDraft(form, step);
  }, [complete, form, step]);

  useEffect(() => {
    const code = form.promo_code.trim();
    if (
      !shouldRestorePromoRef.current ||
      restoringPromoRef.current ||
      promoQuote ||
      !code ||
      !form.subscription_plan_id
    ) {
      return;
    }

    let active = true;
    restoringPromoRef.current = true;
    shouldRestorePromoRef.current = false;
    setPromoBusy(true);

    lmsApi
      .quoteRegistrationPromo({
        subscription_plan_id: form.subscription_plan_id,
        promo_code: code,
      })
      .then((quote) => {
        if (!active) return;
        setPromoQuote(quote);
        setHasPromoCode(true);
        setForm((current) => ({
          ...current,
          promo_code: quote.code,
          receipt: Number(quote.total) <= 0 ? null : current.receipt,
        }));
        setErrors((current) => ({ ...current, promo_code: '', form: '' }));
      })
      .catch(() => {
        if (!active) return;
        setPromoQuote(null);
        setHasPromoCode(true);
        setErrors((current) => ({ ...current, promo_code: t('promoCodeInvalid'), form: '' }));
      })
      .finally(() => {
        if (active) setPromoBusy(false);
        restoringPromoRef.current = false;
      });

    return () => {
      active = false;
    };
  }, [form.promo_code, form.subscription_plan_id, promoQuote, t]);

  useEffect(() => {
    stepHeadingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    const firstError = document.querySelector(
      '.registration-field.has-error input, .registration-field.has-error select',
    );
    firstError?.focus();
  }, [errors, step]);

  const realtimeValidationError = useCallback(
    (key, error) => {
      const message = String(error?.response?.data?.message || '');
      const fieldMessages = error?.response?.data?.errors?.value;
      const first = Array.isArray(fieldMessages) ? fieldMessages[0] : fieldMessages || message;
      if (/required/i.test(first)) return '';
      if (/taken|unique|already/i.test(first)) {
        if (key === 'email') return t('emailAlreadyRegistered');
        if (key === 'student_phone') return t('studentPhoneAlreadyRegistered');
        if (key === 'transaction_id') return t('transactionAlreadyUsed');
      }
      if (key === 'parent_phone' && /different/i.test(first)) return t('phoneNumbersMustDiffer');
      if (key === 'email') return t('validEmailRequired');
      if (key === 'student_phone') return t('validStudentPhoneRequired');
      if (key === 'parent_phone') return t('validGuardianPhoneRequired');
      if (key === 'transaction_id') return t('transactionRequired');
      return t('registrationInvalidDataError');
    },
    [t],
  );

  useEffect(() => {
    const values = {
      email: form.email.trim(),
      student_phone: form.student_phone,
      parent_phone: form.parent_phone,
      transaction_id: form.transaction_id.trim(),
    };
    // Check only what changed: re-checking every field on each keystroke used up the
    // server's limit (30 checks a minute). The guardian phone must differ from the student's.
    const changed = (key) => values[key] !== checkedValues.current[key];
    const studentPhoneChanged = changed('student_phone');
    const wellFormed = (key) => {
      if (key === 'email') return /^\S+@\S+\.\S+$/.test(values.email);
      if (key === 'student_phone' || key === 'parent_phone')
        return Boolean(normalizeEgyptianPhone(values[key]));
      if (key === 'transaction_id') return values.transaction_id.length >= 4;
      return false;
    };
    const touched = realtimeValidationFields.filter(
      (key) => changed(key) || (key === 'parent_phone' && studentPhoneChanged),
    );
    if (!touched.length) return undefined;
    const candidates = touched.filter((key) => values[key] && wellFormed(key));
    const runIds = {};
    touched.forEach((key) => {
      runIds[key] = (validationRun.current[key] || 0) + 1;
      validationRun.current[key] = runIds[key];
    });
    setFieldStatus((current) => {
      const next = { ...current };
      touched.forEach((key) => {
        if (candidates.includes(key)) next[key] = 'checking';
        else delete next[key];
      });
      return next;
    });
    if (!candidates.length) return undefined;

    const timer = globalThis.setTimeout(() => {
      candidates.forEach((key) => {
        checkedValues.current[key] = values[key];
        if (key === 'parent_phone') checkedValues.current.student_phone = values.student_phone;
        const current = () => validationRun.current[key] === runIds[key];
        lmsApi
          .validateRegistrationField({
            field: key,
            value:
              key === 'student_phone' || key === 'parent_phone'
                ? normalizeEgyptianPhone(values[key])
                : values[key],
            ...(key === 'parent_phone'
              ? { student_phone: normalizeEgyptianPhone(form.student_phone) }
              : {}),
          })
          .then(() => {
            if (!current()) return;
            setFieldStatus((status) => ({ ...status, [key]: 'valid' }));
            setErrors((errors) => (errors[key] ? { ...errors, [key]: '' } : errors));
          })
          .catch((error) => {
            if (!current()) return;
            // Only a validation answer (422) means the value is wrong. A rate limit, timeout or
            // lost connection says nothing about it: drop the mark, the server checks on submit.
            if (error?.response?.status !== 422) {
              setFieldStatus((status) => {
                const next = { ...status };
                delete next[key];
                return next;
              });
              return;
            }
            setFieldStatus((status) => ({ ...status, [key]: 'invalid' }));
            setErrors((errors) => ({
              ...errors,
              [key]: realtimeValidationError(key, error),
              form: '',
            }));
          });
      });
    }, 550);

    return () => globalThis.clearTimeout(timer);
  }, [
    form.email,
    form.parent_phone,
    form.student_phone,
    form.transaction_id,
    realtimeValidationError,
    t,
  ]);

  const field = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setReviewConfirmed(false);
    setErrors((current) => ({ ...current, [key]: '', form: '' }));
    if (key === 'subscription_plan_id') {
      setPromoQuote(null);
      setErrors((current) => ({ ...current, promo_code: '', form: '' }));
    }
  };

  const applyPromoCode = async () => {
    const code = form.promo_code.trim();
    if (!code) {
      setErrors((current) => ({ ...current, promo_code: t('promoCodeRequired') }));
      setPromoQuote(null);
      return;
    }
    if (!form.subscription_plan_id) {
      setErrors((current) => ({ ...current, subscription_plan_id: t('subscriptionPlanRequired') }));
      return;
    }
    setPromoBusy(true);
    try {
      const quote = await lmsApi.quoteRegistrationPromo({
        subscription_plan_id: form.subscription_plan_id,
        promo_code: code,
      });
      setPromoQuote(quote);
      setForm((current) => ({ ...current, promo_code: quote.code }));
      setErrors((current) => ({ ...current, promo_code: '', form: '' }));
    } catch {
      setPromoQuote(null);
      setErrors((current) => ({ ...current, promo_code: t('promoCodeInvalid'), form: '' }));
    } finally {
      setPromoBusy(false);
    }
  };

  const removePromoCode = () => {
    setPromoQuote(null);
    setForm((current) => ({ ...current, promo_code: '' }));
    setErrors((current) => ({ ...current, promo_code: '', form: '' }));
  };

  const setPromoCodeVisibility = (visible) => {
    setHasPromoCode(visible);
    if (!visible) removePromoCode();
  };
  const validateStep = (targetStep) => {
    const next = {};
    if (targetStep === 1) {
      if (form.name.trim().length < 2) next.name = t('nameRequired');
      else if (form.name.trim().length > 120) next.name = t('validNameRequired');
      if (!/^\S+@\S+\.\S+$/.test(form.email) || form.email.trim().length > 255)
        next.email = t('validEmailRequired');
      if (!normalizeEgyptianPhone(form.student_phone))
        next.student_phone = t('validStudentPhoneRequired');
      if (!['grade-1', 'grade-2'].includes(form.grade)) next.grade = t('gradeRequired');
      if (!['semester-1', 'semester-2'].includes(form.semester))
        next.semester = t('semesterRequired');
    }
    if (targetStep === 1) {
      const studentPhone = normalizeEgyptianPhone(form.student_phone);
      const parentPhone = normalizeEgyptianPhone(form.parent_phone);
      if (!parentPhone) next.parent_phone = t('validGuardianPhoneRequired');
      if (studentPhone && studentPhone === parentPhone)
        next.parent_phone = t('phoneNumbersMustDiffer');
      if (!form.guardian_consent) next.guardian_consent = t('guardianConsentRequired');
      if (!['father', 'mother', 'other'].includes(form.relationship_type))
        next.relationship_type = t('relationshipRequired');
      if (form.relationship_type === 'other' && form.relationship_details.trim().length < 2)
        next.relationship_details = t('relationshipDetailsRequired');
    }
    if (targetStep === 2) {
      if (form.password.length < 8) next.password = t('passwordMin');
      if (form.password !== form.password_confirmation)
        next.password_confirmation = t('passwordMismatch');
      if (!form.subscription_plan_id) next.subscription_plan_id = t('subscriptionPlanRequired');
    }
    if (targetStep === 3 && !isZeroDue) {
      if (!form.payment_channel) next.payment_channel = t('paymentMethodRequired');
    }
    if (targetStep === 4 && !isZeroDue) {
      if (form.transaction_id.trim().length < 4) next.transaction_id = t('transactionRequired');
      if (form.sender_identifier.trim().length < 4) next.sender_identifier = t('senderRequired');
      if (!form.transferred_at) next.transferred_at = t('transferDateRequired');
      if (!form.receipt) next.receipt = t('receiptRequired');
      else if (form.receipt.size > 5 * 1024 * 1024) next.receipt = t('receiptTooLarge');
    }
    Object.entries(fieldStatus).forEach(([key, status]) => {
      if (status === 'invalid' && errors[key]) next[key] = errors[key];
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const nextStep = () => {
    if (validateStep(step)) {
      if (step === 4) setReviewConfirmed(false);
      setStep((current) => Math.min(5, current + 1));
    }
  };
  const submit = async (event) => {
    event.preventDefault();
    if (step < 5) {
      nextStep();
      return;
    }
    if (!reviewConfirmed) {
      setErrors({ review: t('reviewConfirmationRequired') });
      return;
    }
    for (const target of isZeroDue ? [1, 2] : [1, 2, 3, 4])
      if (!validateStep(target)) {
        setStep(target);
        return;
      }
    setBusy(true);
    try {
      const {
        guardian_consent: consent,
        payment_channel: paymentChannel,
        transaction_id: transactionId,
        sender_identifier: senderIdentifier,
        transferred_at: transferredAt,
        receipt,
        ...details
      } = form;
      void consent;
      void paymentChannel;
      void transactionId;
      void senderIdentifier;
      void transferredAt;
      void receipt;
      const payload = new globalThis.FormData();
      const paymentFields = isZeroDue
        ? {}
        : {
            payment_channel: form.payment_channel,
            transaction_id: form.transaction_id,
            sender_identifier: form.sender_identifier,
            transferred_at: form.transferred_at,
            receipt: form.receipt,
          };
      Object.entries({
        ...details,
        ...paymentFields,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        student_phone: normalizeEgyptianPhone(form.student_phone),
        parent_phone: normalizeEgyptianPhone(form.parent_phone),
      }).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') payload.append(key, value);
      });
      const result = await register(payload);
      setRegistrationResult(result);
      setComplete(true);
    } catch (error) {
      const parsed = parseRegistrationError(error, t);
      setErrors({ ...parsed.fields, form: parsed.form });
      if (parsed.step) setStep(parsed.step);
    } finally {
      setBusy(false);
    }
  };

  if (complete) {
    const isApprovedRegistration = registrationResult?.application?.status === 'approved';
    const successItems = isApprovedRegistration
      ? [
          {
            icon: 'check',
            title: t('successSubscriptionActive'),
            hint: t('successSubscriptionActiveHint'),
            trailing: <Icon name="check" size={17} />,
          },
          {
            icon: 'wallet',
            title: t('successPaymentSkipped'),
            hint: t('successPaymentSkippedHint'),
            trailing: <small className="registration-status-badge">{t('approved')}</small>,
          },
          {
            icon: 'users',
            title: t('successGuardianInviteQueued'),
            hint: t('successGuardianInviteQueuedHint'),
            trailing: <Icon name="arrow" size={17} />,
          },
        ]
      : [
          {
            icon: 'receipt',
            title: t('successReceiptSubmitted'),
            hint: t('successReceiptSubmittedHint'),
            trailing: <Icon name="clock" size={17} />,
          },
          {
            icon: 'bell',
            title: t('successAdminReview'),
            hint: t('successAdminReviewHint'),
            trailing: <small className="registration-status-badge">{t('pending')}</small>,
          },
        ];

    return (
      <main className="container page registration-page">
        <section
          className={`registration-success${isApprovedRegistration ? ' is-approved' : ' is-pending'}`}
          aria-labelledby="registration-success-title"
        >
          <div className="registration-success-heading">
            <span className="registration-success-icon" aria-hidden="true">
              <Icon name={isApprovedRegistration ? 'check' : 'clock'} size={25} />
            </span>
            <div>
              <p className="eyebrow">
                {t(
                  isApprovedRegistration ? 'registrationApprovedEyebrow' : 'registrationSubmitted',
                )}
              </p>
              <h1 id="registration-success-title">
                {t(isApprovedRegistration ? 'registrationActivated' : 'registrationComplete')}
              </h1>
              <p>
                {t(
                  isApprovedRegistration
                    ? 'registrationApprovedMessage'
                    : 'registrationPendingMessage',
                ).replace('{name}', form.name.trim().split(' ')[0])}
              </p>
            </div>
          </div>
          <div className="registration-success-status" aria-label={t('registrationStatusSummary')}>
            {successItems.map((item) => (
              <article key={item.title}>
                <span aria-hidden="true">
                  <Icon name={item.icon} size={18} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.hint}</small>
                </div>
                {item.trailing}
              </article>
            ))}
          </div>
          <div className="registration-success-next">
            <span>{t('successNextStep')}</span>
            <strong>
              {t(isApprovedRegistration ? 'successLoginNextStep' : 'successApprovalNextStep')}
            </strong>
          </div>
          <div className="registration-success-actions">
            <Link className="button button-primary" to={isApprovedRegistration ? '/login' : '/'}>
              {t(isApprovedRegistration ? 'login' : 'returnHome')}{' '}
              <Icon name={isApprovedRegistration ? 'lock' : 'arrow'} size={16} />
            </Link>
            <Link className="button button-secondary" to={isApprovedRegistration ? '/' : '/login'}>
              {t(isApprovedRegistration ? 'returnHome' : 'loginAfterApproval')}{' '}
              <Icon name={isApprovedRegistration ? 'arrow' : 'lock'} size={17} />
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const progressLabels = {
    progressLabel: t('registrationProgress'),
    stepLabel: t('stepNumber'),
    steps: [
      t('studentGuardianStep'),
      t('securityPlanStep'),
      t('paymentMethodSection'),
      t('paymentDetailsSection'),
      t('reviewAccountStep'),
    ],
  };

  return (
    <main className="container page registration-page">
      <div className="registration-page-lottie-background" aria-hidden="true">
        <GradeLottie tone="violet" className="is-code-one" />
        <GradeLottie tone="violet" className="is-code-two" />
        <GradeLottie tone="section" className="is-tech-one" />
        <GradeLottie tone="violet" className="is-code-three" />
        <GradeLottie tone="blue" className="is-book-one" />
        <GradeLottie tone="section" className="is-tech-two" />
      </div>
      <div className={`registration-shell${step >= 4 ? ' is-expanded-step' : ''}`}>
        <aside className="registration-intro">
          <div className="registration-intro-art" aria-hidden="true">
            <GradeLottie tone="section" />
          </div>
          <header className="registration-intro-header">
            <span className="eyebrow registration-intro-badge">
              <span aria-hidden="true">
                <Icon name="users" size={15} />
              </span>
              {t('studentRegistration')}
            </span>
            <h1>{t('createLearningAccount')}</h1>
            <p>{t('registrationIntro')}</p>
            <RegistrationProgress currentStep={step} labels={progressLabels} variant="compact" />
          </header>
          <div className="registration-intro-body">
            <RegistrationProgress currentStep={step} labels={progressLabels} variant="list" />
          </div>
          <div className="registration-intro-footer">
            <div className="registration-trust-note">
              <Icon name="lock" size={18} />
              <span>{t('registrationPrivacyNote')}</span>
            </div>
          </div>
        </aside>

        <section
          className={`registration-card registration-card-step-${step}${step === 3 || step === 4 ? ' is-payment-step' : ''}${step === 5 ? ' is-review-step' : ''}`}
          aria-labelledby="registration-form-title"
        >
          <header>
            <GradeLottie
              tone="section"
              className="registration-zone-lottie registration-header-lottie"
            />
            <span className="registration-header-step">
              {t('stepNumber').replace('{number}', step)}
              <small aria-hidden="true">/ {progressLabels.steps.length}</small>
            </span>
            <div className="registration-header-main">
              <span className="registration-header-icon" aria-hidden="true">
                <Icon name={registrationStepIcons[step - 1]} size={20} />
              </span>
              <div>
                <h2 id="registration-form-title" ref={stepHeadingRef} tabIndex="-1">
                  {progressLabels.steps[step - 1]}
                </h2>
                <p>{t(`registrationStep${step}Hint`)}</p>
              </div>
            </div>
          </header>
          <form onSubmit={submit} noValidate>
            <div className="registration-form-body">
              <GradeLottie
                tone="journey"
                className="registration-zone-lottie registration-body-lottie"
              />
              {errors.form && (
                <AppAlert type="error" title={t('unableToCreateAccount')}>
                  {errors.form}
                </AppAlert>
              )}

              {step === 1 && (
                <div className="registration-fields">
                  <RegistrationField label={t('fullName')} error={errors.name}>
                    <input
                      value={form.name}
                      onChange={field('name')}
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      required
                    />
                  </RegistrationField>
                  <RegistrationField
                    label={t('email')}
                    error={errors.email}
                    hint={
                      fieldStatus.email === 'checking'
                        ? t('checkingAvailability')
                        : fieldStatus.email === 'valid'
                          ? t('emailAvailable')
                          : undefined
                    }
                  >
                    <input
                      type="email"
                      value={form.email}
                      onChange={field('email')}
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      required
                    />
                  </RegistrationField>
                  <RegistrationField
                    label={t('yourWhatsappNumber')}
                    error={errors.student_phone}
                    hint={
                      fieldStatus.student_phone === 'checking'
                        ? t('checkingAvailability')
                        : fieldStatus.student_phone === 'valid'
                          ? t('studentPhoneAvailable')
                          : t('egyptianPhoneHint')
                    }
                  >
                    <input
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={form.student_phone}
                      onChange={field('student_phone')}
                      autoComplete="tel"
                      placeholder="01xxxxxxxxx"
                      aria-invalid={Boolean(errors.student_phone)}
                      required
                    />
                  </RegistrationField>
                  <RegistrationField label={t('grade')} error={errors.grade}>
                    <div className="registration-grade-options">
                      {[
                        ['grade-1', t('firstSecondary')],
                        ['grade-2', t('secondSecondary')],
                      ].map(([value, label]) => (
                        <label key={value} className={form.grade === value ? 'is-selected' : ''}>
                          <input
                            type="radio"
                            name="grade"
                            value={value}
                            checked={form.grade === value}
                            onChange={field('grade')}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </RegistrationField>
                  <RegistrationField label={t('semester')} error={errors.semester}>
                    <div className="registration-grade-options">
                      {[
                        ['semester-1', t('firstSemester')],
                        ['semester-2', t('secondSemester')],
                      ].map(([value, label]) => (
                        <label key={value} className={form.semester === value ? 'is-selected' : ''}>
                          <input
                            type="radio"
                            name="semester"
                            value={value}
                            checked={form.semester === value}
                            onChange={field('semester')}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </RegistrationField>
                </div>
              )}

              {step === 1 && (
                <div className="registration-fields">
                  <RegistrationField label={t('relationshipType')} error={errors.relationship_type}>
                    <div className="registration-relationship-options">
                      {[
                        ['father', t('father')],
                        ['mother', t('mother')],
                        ['other', t('otherRelationship')],
                      ].map(([value, label]) => (
                        <label
                          key={value}
                          className={form.relationship_type === value ? 'is-selected' : ''}
                        >
                          <input
                            type="radio"
                            name="relationship_type"
                            value={value}
                            checked={form.relationship_type === value}
                            onChange={(event) => {
                              const value = event.target.value;
                              setForm((current) => ({
                                ...current,
                                relationship_type: value,
                                relationship_details:
                                  value === 'other' ? current.relationship_details : '',
                              }));
                              setReviewConfirmed(false);
                              setErrors((current) => ({
                                ...current,
                                relationship_type: '',
                                relationship_details: '',
                                form: '',
                              }));
                            }}
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </RegistrationField>
                  {form.relationship_type === 'other' && (
                    <RegistrationField
                      label={t('relationshipDetails')}
                      error={errors.relationship_details}
                      hint={t('relationshipDetailsHint')}
                    >
                      <input
                        value={form.relationship_details}
                        onChange={field('relationship_details')}
                        autoComplete="off"
                        maxLength={80}
                        aria-invalid={Boolean(errors.relationship_details)}
                        required
                      />
                    </RegistrationField>
                  )}
                  <RegistrationField
                    label={t('guardianWhatsappNumber')}
                    error={errors.parent_phone}
                    hint={
                      fieldStatus.parent_phone === 'checking'
                        ? t('checkingAvailability')
                        : fieldStatus.parent_phone === 'valid'
                          ? t('guardianPhoneAvailable')
                          : t('guardianPhonePrivacyHint')
                    }
                  >
                    <input
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={form.parent_phone}
                      onChange={field('parent_phone')}
                      placeholder="01xxxxxxxxx"
                      aria-invalid={Boolean(errors.parent_phone)}
                      required
                    />
                  </RegistrationField>
                  <label className="registration-consent">
                    <input
                      type="checkbox"
                      checked={form.guardian_consent}
                      onChange={field('guardian_consent')}
                      aria-invalid={Boolean(errors.guardian_consent)}
                    />
                    <span>{t('guardianInvitationConsent')}</span>
                  </label>
                  {errors.guardian_consent && (
                    <small className="field-error" role="alert">
                      {errors.guardian_consent}
                    </small>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="registration-fields registration-security-step">
                  <RegistrationField
                    label={t('password')}
                    error={errors.password}
                    hint={t('passwordStrengthHint')}
                  >
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={form.password}
                      onChange={field('password')}
                      autoComplete="new-password"
                      aria-invalid={Boolean(errors.password)}
                      required
                    />
                  </RegistrationField>
                  <RegistrationField
                    label={t('confirmPassword')}
                    error={errors.password_confirmation}
                  >
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={form.password_confirmation}
                      onChange={field('password_confirmation')}
                      autoComplete="new-password"
                      aria-invalid={Boolean(errors.password_confirmation)}
                      required
                    />
                  </RegistrationField>
                  <label className="registration-password-toggle">
                    <input
                      type="checkbox"
                      checked={showPasswords}
                      onChange={(event) => setShowPasswords(event.target.checked)}
                    />
                    <span>{t('showPasswords')}</span>
                  </label>
                </div>
              )}

              {(step === 2 || step === 3 || step === 4) && (
                <div className="registration-fields registration-payment-step">
                  {optionsError && (
                    <AppAlert type="error" title={t('paymentOptionsUnavailable')}>
                      {optionsError}
                    </AppAlert>
                  )}
                  {step === 2 && (
                    <section
                      className="registration-payment-group"
                      aria-labelledby="registration-plan-group-title"
                    >
                      <header className="registration-payment-group-heading">
                        <span>
                          <Icon name="book" size={18} />
                        </span>
                        <div>
                          <h3 id="registration-plan-group-title">{t('subscriptionPlanSection')}</h3>
                          <p>{t('subscriptionPlanSectionHint')}</p>
                        </div>
                      </header>
                      <RegistrationField
                        label={t('chooseSubscriptionPlan')}
                        error={errors.subscription_plan_id}
                      >
                        <div className="registration-plan-options">
                          {paymentOptions.plans.map((plan) => (
                            <label
                              key={plan.id}
                              className={
                                String(form.subscription_plan_id) === String(plan.id)
                                  ? 'is-selected'
                                  : ''
                              }
                            >
                              <input
                                type="radio"
                                name="subscription_plan_id"
                                value={plan.id}
                                checked={String(form.subscription_plan_id) === String(plan.id)}
                                onChange={field('subscription_plan_id')}
                              />
                              <span className="registration-option-icon" aria-hidden="true">
                                <Icon name="book" size={18} />
                              </span>
                              <span className="registration-option-copy">
                                <strong>{language === 'ar' ? plan.nameAr : plan.nameEn}</strong>
                                <small>{formatMoney(plan.price, plan.currency)}</small>
                              </span>
                              <span className="registration-option-check" aria-hidden="true">
                                <Icon name="check" size={13} />
                              </span>
                            </label>
                          ))}
                        </div>
                      </RegistrationField>
                      <div className="registration-promo-box">
                        <div className="registration-promo-question">
                          <div>
                            <strong>{t('hasPromoCodeQuestion')}</strong>
                            <small>{t('hasPromoCodeHint')}</small>
                          </div>
                          <button
                            type="button"
                            className={`registration-promo-toggle ${hasPromoCode ? 'is-active' : ''}`}
                            onClick={() => setPromoCodeVisibility(!hasPromoCode)}
                            aria-expanded={hasPromoCode}
                          >
                            {hasPromoCode ? t('hidePromoCode') : t('hasPromoCodeAction')}
                          </button>
                        </div>
                        {hasPromoCode && (
                          <RegistrationField label={t('promoCode')} error={errors.promo_code}>
                            <div className="registration-promo-control">
                              <input
                                className="latin"
                                value={form.promo_code}
                                onChange={(event) => {
                                  setPromoQuote(null);
                                  field('promo_code')(event);
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter') {
                                    event.preventDefault();
                                    applyPromoCode();
                                  }
                                }}
                                placeholder={t('promoCodePlaceholder')}
                                dir="ltr"
                              />
                              {promoQuote ? (
                                <button
                                  type="button"
                                  className="button button-secondary registration-promo-action is-remove"
                                  onClick={removePromoCode}
                                >
                                  {t('removePromoCode')}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="button registration-promo-action"
                                  onClick={applyPromoCode}
                                  disabled={promoBusy}
                                >
                                  {promoBusy ? t('checking') : t('applyPromoCode')}
                                </button>
                              )}
                            </div>
                          </RegistrationField>
                        )}
                        {promoQuote && (
                          <div className="registration-price-summary" aria-live="polite">
                            <span>
                              <small>{t('subscriptionSubtotal')}</small>
                              <strong>
                                {formatMoney(selectedPlan?.price, selectedPlan?.currency)}
                              </strong>
                            </span>
                            <span className="has-discount">
                              <small>{t('promoDiscount')}</small>
                              <strong>
                                - {formatMoney(promoQuote.discount, promoQuote.currency)}
                              </strong>
                            </span>
                            <span>
                              <small>{t('amountToTransfer')}</small>
                              <strong>{formatMoney(promoQuote.total, promoQuote.currency)}</strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                  {step === 3 && (
                    <section
                      className="registration-payment-group"
                      aria-labelledby="registration-method-group-title"
                    >
                      <header className="registration-payment-group-heading">
                        <span>
                          <Icon name="wallet" size={18} />
                        </span>
                        <div>
                          <h3 id="registration-method-group-title">{t('paymentMethodSection')}</h3>
                          <p>{t('paymentMethodSectionHint')}</p>
                        </div>
                      </header>
                      {isZeroDue && (
                        <div className="registration-zero-payment-card">
                          <span aria-hidden="true">
                            <Icon name="check" size={20} />
                          </span>
                          <div>
                            <strong>{t('promoCoversPaymentTitle')}</strong>
                            <p>{t('promoCoversPaymentMethodHint')}</p>
                          </div>
                        </div>
                      )}
                      <RegistrationField
                        label={t('choosePaymentMethod')}
                        error={errors.payment_channel}
                        hint={
                          isZeroDue
                            ? t('promoCoversPaymentMethodHint')
                            : t('paymentDestinationHint')
                        }
                      >
                        {!isZeroDue && !paymentOptions.paymentMethods.length && (
                          <p className="field-error" role="alert">
                            {t('paymentChannelsUnavailable')}{' '}
                            <Link to="/support?new=1&category=payment">{t('support')}</Link>
                          </p>
                        )}
                        <div
                          className={`registration-payment-methods${isZeroDue ? ' is-disabled' : ''}`}
                        >
                          {paymentOptions.paymentMethods.map((method) => (
                            <label
                              key={method.code}
                              className={form.payment_channel === method.code ? 'is-selected' : ''}
                            >
                              <input
                                type="radio"
                                name="payment_channel"
                                value={method.code}
                                checked={form.payment_channel === method.code}
                                onChange={field('payment_channel')}
                                disabled={isZeroDue}
                              />
                              <span className="registration-option-icon" aria-hidden="true">
                                <Icon name="wallet" size={18} />
                              </span>
                              <span className="registration-option-copy">
                                <strong>{method.label}</strong>
                                <small dir="ltr">{method.destination}</small>
                              </span>
                              <span className="registration-option-check" aria-hidden="true">
                                <Icon name="check" size={13} />
                              </span>
                            </label>
                          ))}
                        </div>
                      </RegistrationField>
                    </section>
                  )}
                  {step === 4 && (
                    <section
                      className="registration-payment-group"
                      aria-labelledby="registration-payment-group-title"
                    >
                      <header className="registration-payment-group-heading">
                        <span>
                          <Icon name="receipt" size={18} />
                        </span>
                        <div>
                          <h3 id="registration-payment-group-title">
                            {t('paymentDetailsSection')}
                          </h3>
                          <p>{t('paymentDetailsSectionHint')}</p>
                        </div>
                      </header>
                      {isZeroDue && (
                        <div className="registration-zero-payment-card">
                          <span aria-hidden="true">
                            <Icon name="check" size={20} />
                          </span>
                          <div>
                            <strong>{t('promoCoversPaymentTitle')}</strong>
                            <p>{t('promoCoversPaymentDetailsHint')}</p>
                          </div>
                        </div>
                      )}
                      <div
                        className={`registration-transfer-grid${isZeroDue ? ' is-disabled' : ''}`}
                      >
                        <RegistrationField
                          label={t('transactionId')}
                          error={errors.transaction_id}
                          hint={
                            fieldStatus.transaction_id === 'checking'
                              ? t('checkingAvailability')
                              : fieldStatus.transaction_id === 'valid'
                                ? t('transactionAvailable')
                                : undefined
                          }
                        >
                          <input
                            value={form.transaction_id}
                            onChange={field('transaction_id')}
                            dir="ltr"
                            required={!isZeroDue}
                            disabled={isZeroDue}
                            placeholder={isZeroDue ? t('promoCoveredNoPayment') : undefined}
                          />
                        </RegistrationField>
                        <RegistrationField
                          label={t('senderIdentifier')}
                          error={errors.sender_identifier}
                          hint={t('senderIdentifierHint')}
                        >
                          <input
                            value={form.sender_identifier}
                            onChange={field('sender_identifier')}
                            dir="ltr"
                            required={!isZeroDue}
                            disabled={isZeroDue}
                            placeholder={isZeroDue ? t('promoCoveredNoPayment') : undefined}
                          />
                        </RegistrationField>
                        <RegistrationField label={t('transferDate')} error={errors.transferred_at}>
                          <input
                            type="datetime-local"
                            value={form.transferred_at}
                            onChange={field('transferred_at')}
                            className="registration-date-picker-input"
                            dir="ltr"
                            required={!isZeroDue}
                            disabled={isZeroDue}
                          />
                        </RegistrationField>
                        <RegistrationField
                          label={t('receiptScreenshot')}
                          error={errors.receipt}
                          hint={isZeroDue ? t('promoCoversPaymentDetailsHint') : t('receiptHint')}
                          controlId={isZeroDue ? undefined : 'registration-receipt'}
                        >
                          {isZeroDue ? (
                            <div
                              className="registration-receipt-upload is-disabled"
                              role="status"
                              aria-live="polite"
                            >
                              <Icon name="check" size={18} />
                              <span>{t('promoCoveredNoPayment')}</span>
                            </div>
                          ) : (
                            <label
                              className="registration-receipt-upload"
                              htmlFor="registration-receipt"
                            >
                              <Icon name="upload" size={20} />
                              <span>{form.receipt?.name || t('chooseReceiptFile')}</span>
                              <input
                                id="registration-receipt"
                                type="file"
                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                onChange={(event) => {
                                  setForm((current) => ({
                                    ...current,
                                    receipt: event.target.files?.[0] || null,
                                  }));
                                  setErrors((current) => ({ ...current, receipt: '' }));
                                }}
                                required
                              />
                            </label>
                          )}
                        </RegistrationField>
                      </div>
                      {!isZeroDue && (
                        <p className="registration-review-eta">
                          <Icon name="clock" size={16} />{' '}
                          {t('paymentReviewEta').replace('{hours}', paymentOptions.reviewEtaHours)}
                        </p>
                      )}
                    </section>
                  )}
                </div>
              )}

              {step === 5 && (
                <div className="registration-summary">
                  <section>
                    <header>
                      <h3>
                        <span>
                          <Icon name="users" size={16} />
                        </span>
                        {t('studentDetailsStep')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewConfirmed(false);
                          setStep(1);
                        }}
                      >
                        <Icon name="edit" size={14} /> {t('edit')}
                      </button>
                    </header>
                    <dl>
                      <div>
                        <dt>{t('fullName')}</dt>
                        <dd>{form.name}</dd>
                      </div>
                      <div>
                        <dt>{t('email')}</dt>
                        <dd dir="ltr">{form.email}</dd>
                      </div>
                      <div>
                        <dt>{t('yourWhatsappNumber')}</dt>
                        <dd dir="ltr">{form.student_phone}</dd>
                      </div>
                      <div>
                        <dt>{t('grade')}</dt>
                        <dd>
                          {t(form.grade === 'grade-1' ? 'firstSecondary' : 'secondSecondary')}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('semester')}</dt>
                        <dd>
                          {t(form.semester === 'semester-1' ? 'firstSemester' : 'secondSemester')}
                        </dd>
                      </div>
                    </dl>
                  </section>
                  <section>
                    <header>
                      <h3>
                        <span>
                          <Icon name="receipt" size={16} />
                        </span>
                        {t('subscriptionPaymentStep')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewConfirmed(false);
                          setStep(2);
                        }}
                      >
                        <Icon name="edit" size={14} /> {t('edit')}
                      </button>
                    </header>
                    <dl>
                      <div>
                        <dt>{t('chooseSubscriptionPlan')}</dt>
                        <dd>{language === 'ar' ? selectedPlan?.nameAr : selectedPlan?.nameEn}</dd>
                      </div>
                      <div>
                        <dt>{t('amountToTransfer')}</dt>
                        <dd>
                          {formatMoney(
                            promoQuote?.total ?? selectedPlan?.price,
                            selectedPlan?.currency,
                          )}
                        </dd>
                      </div>
                      {promoQuote && (
                        <div>
                          <dt>{t('promoCode')}</dt>
                          <dd dir="ltr">
                            {promoQuote.code} · -
                            {formatMoney(promoQuote.discount, promoQuote.currency)}
                          </dd>
                        </div>
                      )}
                      {isZeroDue ? (
                        <div>
                          <dt>{t('paymentStatus')}</dt>
                          <dd>{t('promoCoveredNoPayment')}</dd>
                        </div>
                      ) : (
                        <>
                          <div>
                            <dt>{t('choosePaymentMethod')}</dt>
                            <dd>
                              {
                                paymentOptions.paymentMethods.find(
                                  (method) => method.code === form.payment_channel,
                                )?.label
                              }
                            </dd>
                          </div>
                          <div>
                            <dt>{t('transactionId')}</dt>
                            <dd dir="ltr">{form.transaction_id}</dd>
                          </div>
                          <div>
                            <dt>{t('receiptScreenshot')}</dt>
                            <dd>{form.receipt?.name}</dd>
                          </div>
                        </>
                      )}
                    </dl>
                  </section>
                  <section>
                    <header>
                      <h3>
                        <span>
                          <Icon name="users" size={16} />
                        </span>
                        {t('learningGuardianStep')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewConfirmed(false);
                          setStep(1);
                        }}
                      >
                        <Icon name="edit" size={14} /> {t('edit')}
                      </button>
                    </header>
                    <dl>
                      <div>
                        <dt>{t('relationshipType')}</dt>
                        <dd>
                          {form.relationship_type === 'other'
                            ? form.relationship_details
                            : t(form.relationship_type)}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('guardianWhatsappNumber')}</dt>
                        <dd dir="ltr">{form.parent_phone}</dd>
                      </div>
                    </dl>
                    <p className="registration-summary-note">
                      <Icon name="bell" size={14} /> {t('reviewGuardianHint')}
                    </p>
                  </section>
                  <section>
                    <header>
                      <h3>
                        <span>
                          <Icon name="lock" size={16} />
                        </span>
                        {t('secureAccountStep')}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewConfirmed(false);
                          setStep(2);
                        }}
                      >
                        <Icon name="edit" size={14} /> {t('edit')}
                      </button>
                    </header>
                    <div className="registration-password-ready">
                      <Icon name="check" size={16} />
                      <div>
                        <strong>{t('passwordConfigured')}</strong>
                        <small>{t('passwordConfiguredHint')}</small>
                      </div>
                    </div>
                  </section>
                  <div className="registration-review">
                    <Icon name="lock" size={18} />
                    <div>
                      <strong>{t('readyToCreate')}</strong>
                      <p>{t('readyToCreateHint')}</p>
                    </div>
                  </div>
                  <label className="registration-review-confirmation">
                    <input
                      type="checkbox"
                      checked={reviewConfirmed}
                      onChange={(event) => {
                        setReviewConfirmed(event.target.checked);
                        setErrors((current) => ({ ...current, review: '' }));
                      }}
                    />
                    <span>{t('reviewConfirmation')}</span>
                    <small>{language === 'ar' ? 'مطلوب' : 'Required'}</small>
                  </label>
                  {errors.review && (
                    <small className="field-error" role="alert">
                      {errors.review}
                    </small>
                  )}
                </div>
              )}
            </div>
            <div className="registration-form-footer">
              <GradeLottie
                tone="violet"
                className="registration-zone-lottie registration-footer-lottie"
              />
              <footer className="registration-actions">
                {step > 1 && (
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setReviewConfirmed(false);
                      setStep((current) => current - 1);
                    }}
                    disabled={busy}
                  >
                    <Icon name="arrow" size={16} className="registration-back-icon" /> {t('back')}
                  </button>
                )}
                {step < 5 ? (
                  <button type="button" className="button button-primary" onClick={nextStep}>
                    {t('continue')} <Icon name="arrow" size={17} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="button button-primary"
                    disabled={busy || !reviewConfirmed}
                  >
                    {!busy && <Icon name="check" size={17} />}
                    {busy ? t('creatingAccount') : t('createMyAccount')}
                  </button>
                )}
              </footer>
              <p className="registration-draft-note">
                <Icon name="check" size={14} /> {t('registrationDraftSaved')}
              </p>
              <p className="registration-login-link">
                {t('alreadyHaveAccount')} <Link to="/login">{t('login')}</Link>
              </p>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
