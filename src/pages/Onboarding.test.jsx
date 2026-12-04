import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import Onboarding from './Onboarding';
import { lmsApi } from '../shared/api/lmsApi';

vi.mock('../i18n/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (key) => key }) }));
vi.mock('../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { onboarding: vi.fn(), skipOnboarding: vi.fn() },
}));

function mount() {
  render(
    <MemoryRouter initialEntries={['/onboarding']}>
      <Routes>
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="dashboard" element={<p>Learning dashboard and tour</p>} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  lmsApi.onboarding.mockResolvedValue({
    data: { completed: false, skipped: false },
    questions: [],
  });
  lmsApi.skipOnboarding.mockResolvedValue({ skipped: true });
});

it('takes students who skip placement to the dashboard where the quick tour lives', async () => {
  const user = userEvent.setup();
  mount();
  await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
  expect(await screen.findByText('Learning dashboard and tour')).toBeVisible();
  expect(lmsApi.skipOnboarding).toHaveBeenCalledOnce();
  expect(screen.queryByText('Home page')).not.toBeInTheDocument();
});

it('lets students already on setup explore their dashboard without marking setup as skipped', async () => {
  const user = userEvent.setup();
  mount();
  await user.click(await screen.findByRole('link', { name: 'Explore my dashboard' }));
  expect(await screen.findByText('Learning dashboard and tour')).toBeVisible();
  expect(lmsApi.skipOnboarding).not.toHaveBeenCalled();
});
