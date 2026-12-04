import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../features/auth';
import { LanguageProvider } from '../i18n/LanguageContext';
import Register from './Register';
import { lmsApi } from '../shared/api/lmsApi';

vi.mock('../features/auth', () => ({ useAuth: vi.fn() }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: {
    validateRegistrationField: vi.fn().mockResolvedValue({ valid: true }),
    registrationOptions: vi.fn().mockResolvedValue({
      plans: [
        {
          id: 1,
          nameAr: 'اشتراك فصل',
          nameEn: 'Semester subscription',
          price: 750,
          currency: 'EGP',
        },
      ],
      paymentMethods: [{ code: 'instapay', label: 'InstaPay', destination: 'payments@instapay' }],
      reviewEtaHours: 24,
    }),
  },
}));

async function completePaymentStep() {
  expect(await screen.findByRole('heading', { level: 2, name: 'Payment method' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
  expect(await screen.findByRole('heading', { level: 2, name: 'Payment details' })).toBeVisible();
  fireEvent.change(screen.getByLabelText(/Transaction ID/), { target: { value: 'TX-123456' } });
  fireEvent.change(screen.getByLabelText(/Sender number or account/), {
    target: { value: '01012345678' },
  });
  fireEvent.change(screen.getByLabelText(/Transfer time/), {
    target: { value: '2026-08-12T20:00' },
  });
  fireEvent.change(screen.getByLabelText(/Transfer receipt/), {
    target: { files: [new globalThis.File(['receipt'], 'receipt.png', { type: 'image/png' })] },
  });
  fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
}

function renderPage() {
  return render(
    <LanguageProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Register />
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('student registration journey', () => {
  const register = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
    useAuth.mockReturnValue({ register });
  });

  it('removes credentials from legacy drafts and never saves newly entered passwords', async () => {
    localStorage.setItem(
      'ahmed-lms-registration-draft-v1',
      JSON.stringify({
        savedAt: Date.now(),
        step: 2,
        form: {
          name: 'Synthetic Learner',
          password: 'UnsafeOldPassword!',
          password_confirmation: 'UnsafeOldPassword!',
          transaction_id: 'PRIVATE-TRANSFER',
        },
      }),
    );
    renderPage();
    const password = await screen.findByLabelText('Password', { exact: true });
    expect(password).toHaveValue('');
    fireEvent.change(password, { target: { value: 'NewPrivatePassword!' } });
    const saved = localStorage.getItem('ahmed-lms-registration-draft-v1');
    expect(saved).not.toContain('Password!');
    expect(saved).not.toContain('PRIVATE-TRANSFER');
  });

  it('validates each stage and submits normalized student and guardian data', async () => {
    register.mockResolvedValue({ role: 'student' });
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(await screen.findByText('Name is required.')).toBeVisible();
    expect(screen.getByText('Choose your school grade.')).toBeVisible();

    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Ahmed Student' } });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'student@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/Student WhatsApp number/), {
      target: { value: '٠١٠١٢٣٤٥٦٧٨' },
    });
    fireEvent.click(screen.getByRole('radio', { name: 'First Secondary' }));
    fireEvent.click(screen.getByRole('radio', { name: 'First semester' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

    expect(await screen.findByLabelText(/Guardian WhatsApp number/)).toBeVisible();
    fireEvent.change(screen.getByLabelText(/Guardian WhatsApp number/), {
      target: { value: '01112345678' },
    });
    fireEvent.click(screen.getByLabelText(/I confirm this is my guardian's number/));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

    fireEvent.change(await screen.findByLabelText(/^Password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    await completePaymentStep();
    expect(await screen.findByRole('heading', { name: 'Review account' })).toBeVisible();
    const createButton = screen.getByRole('button', { name: 'Create my account' });
    expect(createButton).toBeDisabled();
    expect(register).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText(/reviewed the details/));
    fireEvent.click(createButton);

    await waitFor(() => expect(register).toHaveBeenCalled());
    const payload = register.mock.calls[0][0];
    expect(payload.get('name')).toBe('Ahmed Student');
    expect(payload.get('student_phone')).toBe('+201012345678');
    expect(payload.get('parent_phone')).toBe('+201112345678');
    expect(
      await screen.findByRole('heading', { name: 'Registration application received' }),
    ).toBeVisible();
    expect(screen.getByText(/review your registration and payment/)).toBeVisible();
  });

  it('checks only changed fields and does not block on a rate-limited check', async () => {
    lmsApi.validateRegistrationField.mockImplementation(({ field }) =>
      field === 'email'
        ? Promise.reject({ response: { status: 429, data: { message: 'Too many attempts.' } } })
        : Promise.resolve({ valid: true }),
    );
    renderPage();
    fireEvent.change(await screen.findByLabelText(/Full Name/), {
      target: { value: 'Ahmed Student' },
    });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'student@example.test' } });
    await waitFor(() => expect(lmsApi.validateRegistrationField).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByLabelText(/Student WhatsApp number/), {
      target: { value: '01012345678' },
    });
    await waitFor(() => expect(lmsApi.validateRegistrationField).toHaveBeenCalledTimes(2));
    // The phone change re-checked only the phone, not the email again.
    expect(lmsApi.validateRegistrationField.mock.calls.map(([call]) => call.field)).toEqual([
      'email',
      'student_phone',
    ]);

    // A rate limit is not a wrong email: no error, and the student can continue.
    expect(screen.queryByText('Enter a valid email address.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'First Secondary' }));
    fireEvent.click(screen.getByRole('radio', { name: 'First semester' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(await screen.findByLabelText(/Guardian WhatsApp number/)).toBeVisible();
  });

  it('preselects the plan chosen on the home page, even over a saved draft', async () => {
    lmsApi.registrationOptions.mockResolvedValueOnce({
      plans: [
        { id: 1, nameEn: 'Semester subscription', nameAr: 'فصل', price: 750, currency: 'EGP' },
        { id: 2, nameEn: 'Full-year subscription', nameAr: 'عام', price: 1300, currency: 'EGP' },
      ],
      paymentMethods: [{ code: 'instapay', label: 'InstaPay', destination: 'payments@instapay' }],
      reviewEtaHours: 24,
    });
    localStorage.setItem(
      'ahmed-lms-registration-draft-v1',
      JSON.stringify({ savedAt: Date.now(), step: 2, form: { subscription_plan_id: '1' } }),
    );
    render(
      <LanguageProvider>
        <MemoryRouter
          initialEntries={['/register?plan=2']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Register />
        </MemoryRouter>
      </LanguageProvider>,
    );

    await waitFor(() =>
      expect(screen.getByRole('radio', { name: /Full-year subscription/ })).toBeChecked(),
    );
    expect(screen.getByRole('radio', { name: /Semester subscription/ })).not.toBeChecked();
  });

  it('returns Laravel validation errors to the correct field without erasing form state', async () => {
    register.mockRejectedValue({
      response: {
        status: 422,
        data: {
          message: 'The email has already been taken.',
          errors: { email: ['The email has already been taken.'] },
        },
      },
    });
    renderPage();

    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Ahmed Student' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'used@example.test' } });
    fireEvent.change(screen.getByLabelText(/Student WhatsApp number/), {
      target: { value: '01012345678' },
    });
    fireEvent.click(screen.getByRole('radio', { name: 'First Secondary' }));
    fireEvent.click(screen.getByRole('radio', { name: 'First semester' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(await screen.findByLabelText(/Guardian WhatsApp number/), {
      target: { value: '01112345678' },
    });
    fireEvent.click(screen.getByLabelText(/I confirm this is my guardian's number/));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(await screen.findByLabelText(/^Password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    await completePaymentStep();
    fireEvent.click(screen.getByLabelText(/reviewed the details/));
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }));

    expect(await screen.findByText(/This email is already registered/)).toBeVisible();
    expect(screen.getByLabelText(/Full Name/)).toHaveValue('Ahmed Student');
    expect(screen.getByLabelText(/Email/)).toHaveValue('used@example.test');
  });

  it('prevents using the same normalized phone for student and guardian', async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Ahmed Student' } });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'student@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/Student WhatsApp number/), {
      target: { value: '01012345678' },
    });
    fireEvent.click(screen.getByRole('radio', { name: 'First Secondary' }));
    fireEvent.click(screen.getByRole('radio', { name: 'First semester' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(await screen.findByLabelText(/Guardian WhatsApp number/), {
      target: { value: '+20 10 1234 5678' },
    });
    fireEvent.click(screen.getByLabelText(/I confirm this is my guardian's number/));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

    expect(
      await screen.findByText("The student and guardian numbers can't be the same."),
    ).toBeVisible();
    expect(register).not.toHaveBeenCalled();
  });

  it('collects and submits a custom relationship when Other is selected', async () => {
    register.mockResolvedValue({ role: 'student' });
    renderPage();
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Ahmed Student' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'student@example.test' } });
    fireEvent.change(screen.getByLabelText(/Student WhatsApp number/), {
      target: { value: '01012345678' },
    });
    fireEvent.click(screen.getByRole('radio', { name: 'First Secondary' }));
    fireEvent.click(screen.getByRole('radio', { name: 'First semester' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

    fireEvent.click(await screen.findByRole('radio', { name: 'Other' }));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(
      await screen.findByText(/Enter a relationship of at least two characters/),
    ).toBeVisible();

    fireEvent.change(screen.getByLabelText(/Relationship to student/), {
      target: { value: 'Grandmother' },
    });
    fireEvent.change(screen.getByLabelText(/Guardian WhatsApp number/), {
      target: { value: '01112345678' },
    });
    fireEvent.click(screen.getByLabelText(/I confirm this is my guardian's number/));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(await screen.findByLabelText(/^Password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm password/), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    await completePaymentStep();
    expect(await screen.findByText('Grandmother')).toBeVisible();
    fireEvent.click(screen.getByLabelText(/reviewed the details/));
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }));

    await waitFor(() => expect(register).toHaveBeenCalled());
    expect(register.mock.calls[0][0].get('relationship_type')).toBe('other');
    expect(register.mock.calls[0][0].get('relationship_details')).toBe('Grandmother');
  });
});
