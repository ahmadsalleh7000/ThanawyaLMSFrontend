import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import { HomeCatalogState, HomeSkeleton } from './HomeCatalogStates';
import FeaturedCoursesSection from './FeaturedCoursesSection';
import SubscriptionInstructionsSection from './SubscriptionInstructionsSection';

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

  it('keeps subscription guidance available when registration options fail', async () => {
    lmsApi.registrationOptions.mockRejectedValue(new Error('Network unavailable'));
    renderState(<SubscriptionInstructionsSection />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Check your connection, then try again.');
    expect(
      screen.getByRole('heading', { name: 'Subscribe with a secure transfer and clear steps.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Subscriptions' })).toHaveAttribute(
      'href',
      '/subscriptions',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(lmsApi.registrationOptions).toHaveBeenCalledTimes(2));
  });
});
