import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LessonMedia from './LessonMedia';

const t = (key) => key;

describe('lesson media', () => {
  it('offers a keyboard-compatible interactive lesson fallback', () => {
    render(<LessonMedia lesson={{}} title="Variables" t={t} />);
    const action = screen.getByRole('button', { name: 'runLessonExample' });
    fireEvent.click(action);
    expect(action).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/lessonConsoleResult/)).toBeInTheDocument();
  });

  it('announces native lesson video errors', () => {
    const { container } = render(
      <LessonMedia lesson={{ videoUrl: '/missing.mp4' }} title="Variables" t={t} />,
    );
    fireEvent.error(container.querySelector('video'));
    expect(screen.getByRole('alert')).toHaveTextContent('lessonMediaError');
  });
});
