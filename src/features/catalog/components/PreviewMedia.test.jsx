import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PreviewMedia from './PreviewMedia';

const t = (key) => key;

describe('preview media', () => {
  it('provides a keyboard-operable interactive preview', () => {
    render(
      <PreviewMedia lesson={{ previewType: 'interactive' }} title="Python foundations" t={t} />,
    );
    const run = screen.getByRole('button', { name: 'runInteractivePreview' });
    fireEvent.click(run);
    expect(run).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('previewConsoleResult')).toBeInTheDocument();
  });

  it('reports native video playback failure accessibly', () => {
    const { container } = render(
      <PreviewMedia lesson={{ videoUrl: '/missing.mp4' }} title="Preview" t={t} />,
    );
    fireEvent.error(container.querySelector('video'));
    expect(screen.getByRole('alert')).toHaveTextContent('previewPlaybackError');
  });

  it('explains an unavailable media file without presenting a false player', () => {
    render(<PreviewMedia lesson={{}} title="Preview" t={t} />);
    expect(screen.getByRole('status')).toHaveTextContent('previewMediaUnavailable');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
