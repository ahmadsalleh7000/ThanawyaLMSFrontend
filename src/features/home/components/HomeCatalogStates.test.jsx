import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import { HomeCatalogState, HomeSkeleton } from './HomeCatalogStates';
import FeaturedCoursesSection from './FeaturedCoursesSection';
import SubscriptionInstructionsSection, { yearPlanSaving } from './SubscriptionInstructionsSection';

vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: { registrationOptions: vi.fn() },
}));

function renderState(ui) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LanguageProvider>{ui}</LanguageProvider>
    </MemoryRouter>,
  );
}

describe('home catalog states', () => {
  beforeEach(() => {
    lmsApi.registrationOptions.mockReset();
  });
  it('announces the layout-preserving loading skeleton', () => {
    renderState(<HomeSkeleton />);

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Preparing your home page…')).toBeInTheDocument();
  });

  it('offers retry and support actions when catalog loading fails', () => {
    const retry = vi.fn();
    renderState(<HomeCatalogState type="error" message="Network unavailable" onRetry={retry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable');
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Contact support' })).toHaveAttribute(
      'href',
      '/contact',
    );
  });

  it('explains a valid empty catalog without reporting an error', () => {
    renderState(<HomeCatalogState type="empty" />);

    expect(screen.getByRole('status')).toHaveTextContent('Programs will appear here soon.');
  });

  it('keeps public course discovery visible when the catalog request fails', () => {
    const retry = vi.fn();
    renderState(
      <FeaturedCoursesSection
        courses={[]}
        status="error"
        error="Network unavailable"
        onRetry={retry}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Find the right program.' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('keeps subscription guidance available when registration options fail', () => {
    const retry = vi.fn();
    renderState(<SubscriptionInstructionsSection status="error" onRetry={retry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Check your connection, then try again.');
    expect(
      screen.getByRole('heading', { name: 'One subscription. Every lesson of your term.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Subscriptions' })).toHaveAttribute(
      'href',
      '/subscriptions',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it('lets every plan start sign-up and marks the year plan as the better deal', () => {
    const options = {
      reviewEtaHours: 24,
      plans: [
        { id: 1, period: 'semester', price: 750, currency: 'EGP', nameEn: 'Semester plan' },
        { id: 2, period: 'year', price: 1300, currency: 'EGP', nameEn: 'Year plan' },
      ],
    };
    renderState(<SubscriptionInstructionsSection status="ready" options={options} />);

    const links = screen.getAllByRole('link', { name: 'Subscribe now' });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/register?plan=1',
      '/register?plan=2',
    ]);
    const year = screen.getByRole('heading', { name: 'Year plan' }).closest('article');
    expect(year).toHaveTextContent('Best value');
    expect(year).toHaveTextContent(/Save EGP\s?200 compared with two semesters/);
    expect(
      screen.getByRole('heading', { name: 'Semester plan' }).closest('article'),
    ).not.toHaveTextContent('Best value');

    // How a transfer works, as three titled steps in order, with the review time filled in.
    const steps = within(screen.getByRole('region', { name: 'Subscribe in 3 steps' }));
    expect(
      steps.getAllByRole('listitem').map((step) => step.querySelector('strong').textContent),
    ).toEqual(['Pick your plan', 'Transfer & upload the receipt', 'Start learning']);
    expect(steps.getByText(/usually within 24 hours/)).toBeVisible();
  });

  it('claims no saving when the year plan is not cheaper', () => {
    expect(
      yearPlanSaving([
        { id: 1, period: 'semester', price: 600 },
        { id: 2, period: 'year', price: 1300 },
      ]),
    ).toBeNull();
    expect(yearPlanSaving([{ id: 2, period: 'year', price: 1300 }])).toBeNull();
  });
});
