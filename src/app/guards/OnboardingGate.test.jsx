import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useOutletContext } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lmsApi } from '../../shared/api/lmsApi';
import OnboardingGate from './OnboardingGate';
import { LanguageProvider } from '../../i18n/LanguageContext';

vi.mock('../../features/auth', () => ({ useAuth: () => ({ user: { role: 'student' } }) }));
vi.mock('../../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../../shared/api/lmsApi', () => ({ lmsApi: { onboarding: vi.fn() } }));

function DashboardFixture() {
  const { studentOnboarding } = useOutletContext();
  return <p>Dashboard content: {studentOnboarding?.tourStatus ?? 'new tour'}</p>;
}

const renderGate = () =>
  render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={['/dashboard']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route element={<OnboardingGate />}>
            <Route path="dashboard" element={<DashboardFixture />} />
          </Route>
          <Route path="onboarding" element={<p>Onboarding content</p>} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );

describe('onboarding gate', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens the dashboard before optional placement so a new student can see the tour', async () => {
    lmsApi.onboarding.mockResolvedValue({
      data: { completed: false, skipped: false, tourStatus: null },
    });
    renderGate();
    expect(await screen.findByText('Dashboard content: new tour')).toBeVisible();
    expect(screen.queryByText('Onboarding content')).not.toBeInTheDocument();
  });

  it('opens the dashboard after onboarding is complete', async () => {
    lmsApi.onboarding.mockResolvedValue({ data: { completed: true } });
    renderGate();
    expect(await screen.findByText(/Dashboard content/)).toBeVisible();
  });

  it('opens the dashboard after onboarding has been skipped', async () => {
    lmsApi.onboarding.mockResolvedValue({ data: { completed: false, skipped: true } });
    renderGate();
    expect(await screen.findByText(/Dashboard content/)).toBeVisible();
  });

  it('fails closed and offers retry when onboarding status cannot be loaded', async () => {
    lmsApi.onboarding.mockRejectedValue(new Error('Network error'));
    renderGate();

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard content')).not.toBeInTheDocument();
  });
});
