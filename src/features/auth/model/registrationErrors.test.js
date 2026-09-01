import { describe, expect, it } from 'vitest';
import { parseRegistrationError } from './registrationErrors';

const t = (key) => key;
const failure = (status, data = {}, code) => ({ response: { status, data }, code });

describe('registration error contract', () => {
  it('maps every backend field to its owning step and a localized message', () => {
    const cases = [
      ['name', 'The name field must be at least 2 characters.', 1, 'validNameRequired'],
      ['email', 'The email has already been taken.', 1, 'emailAlreadyRegistered'],
      ['student_phone', 'The student phone must be valid.', 1, 'validStudentPhoneRequired'],
      ['grade', 'The selected grade is invalid.', 1, 'gradeRequired'],
      [
        'parent_phone',
        'The parent phone and student phone must be different.',
        1,
        'phoneNumbersMustDiffer',
      ],
      [
        'relationship_type',
        'The selected relationship type is invalid.',
        1,
        'relationshipRequired',
      ],
      ['password', 'The password field confirmation does not match.', 2, 'passwordMismatch'],
      [
        'password_confirmation',
        'The password confirmation field is required.',
        2,
        'password_confirmationRequiredServer',
      ],
    ];

    cases.forEach(([field, message, step, expected]) => {
      const result = parseRegistrationError(failure(422, { errors: { [field]: [message] } }), t);
      expect(result.step).toBe(step);
      expect(result.fields[field]).toBe(expected);
    });
  });

  it('maps operational failures without exposing backend internals', () => {
    expect(parseRegistrationError({ code: 'ECONNABORTED' }, t).form).toBe(
      'registrationTimeoutError',
    );
    expect(parseRegistrationError({}, t).form).toBe('registrationNetworkError');
    expect(parseRegistrationError(failure(403), t).form).toBe('registrationDisabledError');
    expect(parseRegistrationError(failure(409), t).form).toBe('registrationConflictError');
    expect(parseRegistrationError(failure(419), t).form).toBe('registrationSessionError');
    expect(parseRegistrationError(failure(429), t).form).toBe('registrationRateLimitError');
    expect(parseRegistrationError(failure(503), t).form).toBe('registrationServiceError');
    expect(parseRegistrationError(failure(413), t).form).toBe('registrationPayloadError');
    expect(parseRegistrationError(failure(400), t).form).toBe('registrationInvalidDataError');
  });

  it('turns unexpected validation keys into a safe form error', () => {
    const result = parseRegistrationError(
      failure(422, { errors: { role: ['The role field is prohibited.'] } }),
      t,
    );
    expect(result.fields).toEqual({});
    expect(result.step).toBeNull();
    expect(result.form).toBe('registrationInvalidDataError');
  });
});
