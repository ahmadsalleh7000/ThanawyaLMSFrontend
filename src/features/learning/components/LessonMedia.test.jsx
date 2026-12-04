import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { NetworkPreferencesProvider } from '../../settings/model/NetworkPreferencesContext';
import LessonMedia from './LessonMedia';
import { LanguageProvider } from '../../../i18n/LanguageContext';

const t = (key) => key;

describe('lesson media', () => {
  beforeEach(() => localStorage.clear());
  it('preserves the load-video choice for an external source in data saver', async () => {
    localStorage.setItem('ahmed_lms_low_bandwidth', 'true');
    const { container } = render(
      <LanguageProvider>
        <NetworkPreferencesProvider>
          <LessonMedia
            lesson={{ id: 'external', videoUrl: 'https://example.invalid/lesson.mp4' }}
            title="Variables"
            t={t}
          />
        </NetworkPreferencesProvider>
      </LanguageProvider>,
    );
    const load = await screen.findByRole('button', { name: 'loadVideo' });
    expect(container.querySelector('video')).toBeNull();
    fireEvent.click(load);
    await waitFor(() => expect(container.querySelector('video')).not.toBeNull());
  });
  it('shows honest reading guidance when no lesson video exists', () => {
    render(<LessonMedia lesson={{}} title="Variables" t={t} />);
    expect(screen.getByText('lessonOverview')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'runLessonExample' })).not.toBeInTheDocument();
  });

  it('announces native lesson video errors', () => {
    const { container } = render(
      <LessonMedia lesson={{ videoUrl: '/missing.mp4' }} title="Variables" t={t} />,
    );
    fireEvent.error(container.querySelector('video'));
    expect(screen.getByRole('alert')).toHaveTextContent('lessonMediaError');
  });
});
