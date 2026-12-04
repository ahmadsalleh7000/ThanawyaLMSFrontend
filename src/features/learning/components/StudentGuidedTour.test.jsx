import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentGuidedTour from './StudentGuidedTour';
import { lmsApi } from '../../../shared/api/lmsApi';

const context = vi.hoisted(() => ({
  language: 'en',
  user: { id: 7, name: 'Nour Ahmed', role: 'student' },
}));
vi.mock('../../auth', () => ({ useAuth: () => ({ user: context.user }) }));
vi.mock('../../../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: context.language }),
}));
vi.mock('../../../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: { onboarding: vi.fn(), dismissGuidedTour: vi.fn() },
}));

function mount(props = {}) {
  return render(
    <MemoryRouter>
      <div className="app-shell">
        <StudentGuidedTour {...props} />
      </div>
    </MemoryRouter>,
  );
}

describe('student guided tour', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    context.language = 'en';
    context.user = { id: 7, name: 'Nour Ahmed', role: 'student' };
    lmsApi.onboarding.mockResolvedValue({ data: { tourStatus: null } });
    lmsApi.dismissGuidedTour.mockResolvedValue({ tourStatus: 'completed' });
  });

  it('welcomes a first-time student and persists completion after all steps', async () => {
    const user = userEvent.setup();
    mount();
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('A confident start, Nour.');
    expect(document.querySelector('.app-shell').inert).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Show me around' }));
    expect(screen.getByRole('heading', { name: 'Your next lesson starts here' })).toHaveFocus();
    for (let i = 0; i < 6; i++) await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName('You’re ready for your first step');
    await user.click(screen.getByRole('button', { name: 'Start learning' }));
    expect(lmsApi.dismissGuidedTour).toHaveBeenCalledWith('completed');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('.app-shell').inert).not.toBe(true);
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it('uses the route profile to open the tour before optional learning setup', async () => {
    const user = userEvent.setup();
    mount({ onboarding: { completed: false, skipped: false, tourStatus: null } });
    expect(await screen.findByRole('dialog')).toBeVisible();
    expect(lmsApi.onboarding).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('link', { name: 'Set up my learning path' })).toHaveAttribute(
      'href',
      '/onboarding',
    );
  });

  it.each(['completed', 'skipped'])(
    'does not interrupt a returning student with status %s, but permits replay',
    async (tourStatus) => {
      lmsApi.onboarding.mockResolvedValue({ data: { tourStatus } });
      const user = userEvent.setup();
      mount();
      await waitFor(() => expect(lmsApi.onboarding).toHaveBeenCalled());
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      const replay = screen.getByRole('button', { name: 'Take a quick tour' });
      await user.click(replay);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await user.keyboard('{Escape}');
      expect(lmsApi.dismissGuidedTour).toHaveBeenCalledWith('skipped');
      expect(replay).toHaveFocus();
    },
  );

  it('traps focus, allows going back, and persists a skip', async () => {
    const user = userEvent.setup();
    mount();
    await screen.findByRole('dialog');
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Show me around' })).toHaveFocus();
    await user.tab();
    expect(screen.getAllByRole('button', { name: 'Skip tour' })[0]).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Show me around' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName('A confident start, Nour.');
    await user.click(screen.getAllByRole('button', { name: 'Skip tour' })[1]);
    expect(lmsApi.dismissGuidedTour).toHaveBeenCalledWith('skipped');
  });

  it('offers retry and a local escape when the save fails', async () => {
    const user = userEvent.setup();
    lmsApi.dismissGuidedTour.mockRejectedValue(new Error('Offline'));
    mount();
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t save your choice.');
    await user.keyboard('{Escape}');
    expect(lmsApi.dismissGuidedTour).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('button', { name: 'Close for now' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders Arabic direction and localized steps', async () => {
    context.language = 'ar';
    const user = userEvent.setup();
    mount();
    expect(await screen.findByRole('dialog')).toHaveAccessibleName('بداية واثقة يا Nour.');
    expect(document.querySelector('.student-tour')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('الخطوة ١ من ٨')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'ابدأ الجولة' }));
    expect(screen.getByRole('heading', { name: 'درسك القادم يبدأ من هنا' })).toHaveFocus();
  });

  it('keeps replay available if the initial status request fails', async () => {
    lmsApi.onboarding.mockRejectedValue(new Error('Offline'));
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Take a quick tour' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it.each(['en', 'ar'])(
    'supports directional keyboard navigation and revisiting viewed steps in %s',
    async (language) => {
      context.language = language;
      const ar = language === 'ar';
      const user = userEvent.setup();
      mount();
      await screen.findByRole('dialog');
      expect(
        screen.getByRole('button', { name: ar ? 'قريباً: دوراتك' : 'Coming up: Your courses' }),
      ).toBeDisabled();
      await user.keyboard(ar ? '{ArrowLeft}' : '{ArrowRight}');
      expect(
        screen.getByRole('heading', {
          name: ar ? 'درسك القادم يبدأ من هنا' : 'Your next lesson starts here',
        }),
      ).toHaveFocus();
      expect(
        screen.getByRole('button', {
          name: ar ? 'الخطوة الحالية: دوراتك' : 'Current step: Your courses',
        }),
      ).toHaveAttribute('aria-current', 'step');
      await user.keyboard(ar ? '{ArrowRight}' : '{ArrowLeft}');
      expect(screen.getByRole('dialog')).toHaveAccessibleName(
        ar ? 'بداية واثقة يا Nour.' : 'A confident start, Nour.',
      );
      await user.click(
        screen.getByRole('button', { name: ar ? 'العودة إلى: دوراتك' : 'Revisit: Your courses' }),
      );
      expect(
        screen.getByRole('heading', {
          name: ar ? 'درسك القادم يبدأ من هنا' : 'Your next lesson starts here',
        }),
      ).toHaveFocus();
      expect(lmsApi.dismissGuidedTour).not.toHaveBeenCalled();
    },
  );

  it('retries a failed completion with the same saved choice', async () => {
    lmsApi.dismissGuidedTour
      .mockRejectedValueOnce(new Error('Offline'))
      .mockResolvedValue({ tourStatus: 'completed' });
    const user = userEvent.setup();
    mount();
    await screen.findByRole('dialog');
    for (let i = 0; i < 7; i++) await user.keyboard('{ArrowRight}');
    await user.click(screen.getByRole('button', { name: 'Start learning' }));
    await user.click(await screen.findByRole('button', { name: 'Try saving again' }));
    expect(lmsApi.dismissGuidedTour).toHaveBeenNthCalledWith(1, 'completed');
    expect(lmsApi.dismissGuidedTour).toHaveBeenNthCalledWith(2, 'completed');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('ignores a late status response after a student has already closed a replay', async () => {
    let resolve;
    lmsApi.onboarding.mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole('button', { name: 'Take a quick tour' }));
    await user.keyboard('{Escape}');
    await act(async () => {
      resolve({ data: { tourStatus: null } });
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not offer a student tour to a parent', () => {
    context.user = { id: 8, name: 'Guardian', role: 'parent' };
    mount();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(lmsApi.onboarding).not.toHaveBeenCalled();
  });
});
