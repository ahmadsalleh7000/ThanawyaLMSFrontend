import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Subscriptions from './Subscriptions';
import { lmsApi } from '../shared/api/lmsApi';

const auth = vi.hoisted(() => ({ user: null }));

vi.mock('../features/auth', () => ({ useAuth: () => auth }));
vi.mock('../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (key) => key }),
}));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { registrationOptions: vi.fn(), subscription: vi.fn() },
}));

const options = {
  plans: [
    {
      id: 1,
      code: 'semester',
      nameAr: 'فصل',
      nameEn: 'Semester',
      period: 'semester',
      price: 700,
      currency: 'EGP',
    },
    {
      id: 2,
      code: 'year',
      nameAr: 'عام',
      nameEn: 'Full year',
      period: 'year',
      price: 1300,
      currency: 'EGP',
    },
  ],
  paymentMethods: [],
  reviewEtaHours: 24,
};

function renderPage() {
  return render(
    <MemoryRouter>
      <Subscriptions />
    </MemoryRouter>,
  );
}

describe('subscription management page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = null;
    lmsApi.registrationOptions.mockResolvedValue(options);
  });

  it('keeps the guest pricing and registration experience', async () => {
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'Choose the right study period' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /choose this plan/i })).toHaveLength(2);
    expect(lmsApi.subscription).not.toHaveBeenCalled();
  });

  it('shows an active plan first and removes its purchase action', async () => {
    auth.user = { id: 7, role: 'student', name: 'Maya' };
    lmsApi.subscription.mockResolvedValue({
      state: 'active',
      current: {
        plan: { id: 2, nameAr: 'عام', nameEn: 'Full year' },
        grade: { nameAr: 'الثاني', nameEn: 'Second Secondary' },
        academicYear: { nameAr: '2026 / 2027', nameEn: '2026 / 2027' },
        semesters: [
          { code: 's1', nameAr: 'الأول', nameEn: 'First semester' },
          { code: 's2', nameAr: 'الثاني', nameEn: 'Second semester' },
        ],
        startsAt: '2026-09-01T00:00:00Z',
        endsAt: '2027-06-30T00:00:00Z',
      },
      pendingOrder: null,
      history: [],
      availableActions: { canViewCourses: true, canViewPaymentHistory: false },
    });
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Full year', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Current plan' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: /choose this plan/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to my courses' })).toHaveAttribute(
      'href',
      '/my-courses',
    );
  });

  it('shows pending review without another subscription purchase action', async () => {
    auth.user = { id: 8, role: 'student', name: 'Omar' };
    lmsApi.subscription.mockResolvedValue({
      state: 'pending_review',
      current: null,
      pendingOrder: { plan: { nameEn: 'Semester' }, amount: 700, currency: 'EGP' },
      history: [{}],
      availableActions: { canViewCourses: false, canViewPaymentHistory: true },
    });
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'Payment under review', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText('No action is required right now.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /choose this plan/i })).not.toBeInTheDocument();
  });

  it('shows an error instead of stale public pricing when management loading fails', async () => {
    auth.user = { id: 9, role: 'student', name: 'Nour' };
    lmsApi.subscription.mockRejectedValue(new Error('Subscription unavailable'));

    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Check your internet connection and try again.',
    );
    expect(screen.queryByRole('link', { name: /choose this plan/i })).not.toBeInTheDocument();
  });
});
