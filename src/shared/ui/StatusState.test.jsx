import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../../i18n/LanguageContext';

import { describe, expect, it, vi } from 'vitest';
import { EmptyState, ErrorState, LoadingState } from './StatusState';
import { skeletonLayoutFor } from './PageSkeleton';

describe('EmptyState', () => {
  it('renders the supplied accessible empty-state message', () => {
    render(<EmptyState message="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});

describe('LoadingState', () => {
  it('announces loading while rendering a skeleton of the coming page', () => {
    const { container } = render(
      <LanguageProvider><LoadingState message="Preparing page" layout="cards" /></LanguageProvider>,
    );

    expect(screen.getByRole('status', { name: 'Preparing page' })).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.page-skeleton-shell')).toHaveClass('is-cards');
    expect(container.querySelectorAll('.page-skeleton-card')).toHaveLength(3);
    expect(container.querySelector('.page-skeleton-site-header')).toBeNull();
  });

  it('draws the site header when shown outside the site layout', () => {
    const { container } = render(
      <LanguageProvider><LoadingState withHeader layout="player" /></LanguageProvider>,
    );
    expect(container.querySelector('.page-skeleton-site-header')).not.toBeNull();
    expect(container.querySelector('.page-skeleton-video')).not.toBeNull();
  });
});

describe('skeletonLayoutFor', () => {
  it.each([
    ['/course-player/python-1', 'player'],
    ['/dashboard', 'dashboard'],
    ['/planner', 'dashboard'],
    ['/course-preview/python-1', 'detail'],
    ['/learning-paths/7', 'detail'],
    ['/learning-paths', 'cards'],
    ['/my-courses', 'cards'],
    ['/notifications', 'list'],
    ['/support/12', 'list'],
  ])('%s looks like a %s page', (path, layout) => {
    expect(skeletonLayoutFor(path)).toBe(layout);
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
