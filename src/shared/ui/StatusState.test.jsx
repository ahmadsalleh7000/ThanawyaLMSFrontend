import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../i18n/LanguageContext';

import { describe, expect, it } from 'vitest';
import { EmptyState, LoadingState } from './StatusState';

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
