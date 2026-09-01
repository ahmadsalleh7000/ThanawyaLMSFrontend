const fieldSteps = {
  name: 1,
  email: 1,
  student_phone: 1,
  grade: 1,
  semester: 1,
  parent_phone: 1,
  relationship_type: 1,
  relationship_details: 1,
  password: 2,
  password_confirmation: 2,
  subscription_plan_id: 2,
  payment_channel: 3,
  transaction_id: 4,
  sender_identifier: 4,
  transferred_at: 4,
  receipt: 4,
};

const knownFields = new Set(Object.keys(fieldSteps));

function localizedValidationMessage(field, message, t) {
  const text = String(message || '');
  if (/required/i.test(text)) return t(`${field}RequiredServer`);
  if (/already been taken|already exists|unique/i.test(text)) {
    if (field === 'email') return t('emailAlreadyRegistered');
    if (field === 'student_phone') return t('studentPhoneAlreadyRegistered');
  }
  if (field === 'parent_phone' && /different/i.test(text)) return t('phoneNumbersMustDiffer');
  if (field === 'parent_phone' && /cannot be used|guardian number/i.test(text))
    return t('guardianPhoneUnavailable');
  if (field === 'student_phone') return t('validStudentPhoneRequired');
  if (field === 'parent_phone') return t('validGuardianPhoneRequired');
  if (field === 'email') return t('validEmailRequired');
  if (field === 'name') return t('validNameRequired');
  if (field === 'grade') return t('gradeRequired');
  if (field === 'semester') return t('semesterRequired');
  if (field === 'relationship_type') return t('relationshipRequired');
  if (field === 'relationship_details') return t('relationshipDetailsRequired');
  if (field === 'password_confirmation' || /confirm/i.test(text)) return t('passwordMismatch');
  if (field === 'password') return t('passwordMin');
  if (field === 'receipt') return t('receiptError');
  if (field === 'transaction_id')
    return /taken|unique/i.test(text) ? t('transactionAlreadyUsed') : t('transactionRequired');
  if (field === 'subscription_plan_id') return t('subscriptionPlanRequired');
  if (field === 'payment_channel') return t('paymentMethodRequired');
  return t('registrationGenericError');
}

export function parseRegistrationError(error, t) {
  const response = error?.response;
  if (error?.code === 'ECONNABORTED')
    return { fields: {}, step: null, form: t('registrationTimeoutError') };
  if (!response) return { fields: {}, step: null, form: t('registrationNetworkError') };
  if (response?.status === 422 && response.data?.errors) {
    const entries = Object.entries(response.data.errors);
    const fields = Object.fromEntries(
      entries
        .filter(([field]) => knownFields.has(field))
        .map(([field, messages]) => [
          field,
          localizedValidationMessage(field, Array.isArray(messages) ? messages[0] : messages, t),
        ]),
    );
    const firstField = Object.keys(fields)[0];
    return {
      fields,
      step: firstField ? fieldSteps[firstField] : null,
      form: firstField ? '' : t('registrationInvalidDataError'),
    };
  }

  if (response.status === 403)
    return { fields: {}, step: null, form: t('registrationDisabledError') };
  if (response.status === 409)
    return { fields: {}, step: null, form: t('registrationConflictError') };
  if (response.status === 419)
    return { fields: {}, step: null, form: t('registrationSessionError') };
  if (response.status === 429)
    return { fields: {}, step: null, form: t('registrationRateLimitError') };
  if (response.status >= 500)
    return { fields: {}, step: null, form: t('registrationServiceError') };
  if (response.status === 413)
    return { fields: {}, step: null, form: t('registrationPayloadError') };
  if (response.status >= 400)
    return { fields: {}, step: null, form: t('registrationInvalidDataError') };

  return { fields: {}, step: null, form: t('registrationGenericError') };
}

export { fieldSteps };
