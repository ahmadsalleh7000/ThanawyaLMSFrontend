import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../../i18n/LanguageContext';

import { describe, expect, it, vi } from 'vitest';
import { EmptyState, ErrorState, LoadingState } from './StatusState';

describe('EmptyState', () => {
  it('renders the supplied accessible empty-state message', () => {
    render(<EmptyState message="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});

describe('LoadingState', () => {
  it('announces loading while rendering a layout-preserving skeleton', () => {
    const { container } = render(
      <LanguageProvider><LoadingState message="Preparing page" /></LanguageProvider>,
    );

    expect(screen.getByRole('status', { name: 'Preparing page' })).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('.page-skeleton-card')).toHaveLength(4);
  });
});

const renderState = (props) =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <ErrorState {...props} />
      </LanguageProvider>
    </MemoryRouter>,
  );

describe('ErrorState', () => {
  it('stays a plain alert when used inside a page', () => {
    renderState({ message: 'Could not load' });
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('gives a whole-route error a heading, a retry and a way forward', () => {
    const onRetry = vi.fn();
    renderState({
      title: 'Unavailable',
      message: 'Not open for your account',
      onRetry,
      action: { to: '/courses', label: 'Browse' },
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Unavailable' })).toBeInTheDocument();
    screen.getByRole('button', { name: 'Retry' }).click();
    expect(onRetry).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Browse' })).toHaveAttribute('href', '/courses');
  });
});
