import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import Planner from './Planner';

vi.mock('../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { planner: vi.fn(), setLeaderboardPreference: vi.fn() },
}));

const plan = {
  todayTasks: [
    {
      id: 'lesson-2',
      courseId: 'js',
      title: 'تطبيق',
      titleEn: 'Practice',
      course: 'جافاسكريبت',
      courseEn: 'JavaScript',
      durationMinutes: 20,
      url: '/course-player/js',
    },
  ],
  deadlines: [],
  weeklyGoal: { targetMinutes: 120, completedMinutes: 60, percent: 50 },
  streak: { current: 2, history: [{ date: '2026-08-11', active: true, count: 1 }] },
  achievements: [{ key: 'first_lesson', progress: 1, target: 1, earned: true }],
  leaderboard: { enabled: false, entries: [] },
};

describe('Planner', () => {
  beforeEach(() => {
    lmsApi.planner.mockResolvedValue(plan);
    lmsApi.setLeaderboardPreference.mockResolvedValue({ enabled: true });
  });

  it('presents the actionable weekly learning plan', async () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <Planner />
        </LanguageProvider>
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Your learning planner' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Practice' })).toBeInTheDocument();
    expect(screen.getByText('60 / 120 minutes')).toBeInTheDocument();
    expect(screen.getByText('First step')).toBeInTheDocument();
  });

  it('lets a student explicitly opt in to the leaderboard', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LanguageProvider>
          <Planner />
        </LanguageProvider>
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole('button', { name: 'Join leaderboard' }));
    await waitFor(() => expect(lmsApi.setLeaderboardPreference).toHaveBeenCalledWith(true));
  });
});
