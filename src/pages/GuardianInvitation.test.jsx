import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from '../i18n/LanguageContext';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../features/auth';
import { lmsApi } from '../shared/api/lmsApi';
import GuardianInvitation from './GuardianInvitation';

vi.mock('../features/auth', () => ({ useAuth: vi.fn() }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { guardianInvitation: vi.fn() },
}));

const token = 'a'.repeat(64);

function renderPage() {
  return render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={[`/guardian-invitation/${token}`]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="guardian-invitation/:token" element={<GuardianInvitation />} />
          <Route path="parent-dashboard" element={<p>Parent dashboard</p>} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('guardian invitation activation', () => {
  const activateGuardian = vi.fn();

  beforeEach(() => {
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
    useAuth.mockReturnValue({ activateGuardian });
  });

  it('activates a new guardian and continues to the parent dashboard', async () => {
    lmsApi.guardianInvitation.mockResolvedValue({
      status: 'pending',
      activationMode: 'create_account',
    });
    activateGuardian.mockResolvedValue({ role: 'parent' });
    renderPage();

    await screen.findByLabelText('Full Name');
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Ahmed Parent' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'parent@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'StrongPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Activate and continue' }));

    await waitFor(() => expect(activateGuardian).toHaveBeenCalledWith(token, expect.any(Object)));
    expect(await screen.findByText('Parent dashboard')).toBeVisible();
  });

  it('directs an existing guardian to sign in without rendering account fields', async () => {
    lmsApi.guardianInvitation.mockResolvedValue({ status: 'pending', activationMode: 'sign_in' });
    renderPage();

    expect(await screen.findByRole('link', { name: 'Login' })).toHaveAttribute(
      'href',
      '/login?redirect=/parent-dashboard',
    );
    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();
  });
});
