import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { HomeCatalogState, HomeSkeleton } from './HomeCatalogStates';

function renderState(ui) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LanguageProvider>{ui}</LanguageProvider>
    </MemoryRouter>,
  );
}

describe('home catalog states', () => {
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
});
