import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lmsApi } from '../../shared/api/lmsApi';
import OnboardingGate from './OnboardingGate';
import { LanguageProvider } from '../../i18n/LanguageContext';

vi.mock('../../features/auth', () => ({ useAuth: () => ({ user: { role: 'student' } }) }));
vi.mock('../../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../../shared/api/lmsApi', () => ({ lmsApi: { onboarding: vi.fn() } }));

const renderGate = () =>
  render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={['/dashboard']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route element={<OnboardingGate />}>
            <Route path="dashboard" element={<p>Dashboard content</p>} />
          </Route>
          <Route path="onboarding" element={<p>Onboarding content</p>} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );

describe('onboarding gate', () => {
  beforeEach(() => vi.clearAllMocks());

  it('guides a new student to onboarding', async () => {
    lmsApi.onboarding.mockResolvedValue({ data: { completed: false } });
    renderGate();
    expect(await screen.findByText('Onboarding content')).toBeVisible();
  });

  it('opens the dashboard after onboarding is complete', async () => {
    lmsApi.onboarding.mockResolvedValue({ data: { completed: true } });
    renderGate();
    expect(await screen.findByText('Dashboard content')).toBeVisible();
  });

  it('opens the dashboard after onboarding has been skipped', async () => {
    lmsApi.onboarding.mockResolvedValue({ data: { completed: false, skipped: true } });
    renderGate();
    expect(await screen.findByText('Dashboard content')).toBeVisible();
  });

  it('fails closed and offers retry when onboarding status cannot be loaded', async () => {
    lmsApi.onboarding.mockRejectedValue(new Error('Network error'));
    renderGate();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard content')).not.toBeInTheDocument();
  });
});
