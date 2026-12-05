import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NetworkPreferencesProvider } from '../../settings/model/NetworkPreferencesContext';
import LessonMedia from './LessonMedia';
import { lmsApi } from '../../../shared/api/lmsApi';

vi.mock('../../../shared/api/lmsApi', () => ({ lmsApi: { mediaAccess: vi.fn() } }));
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
  it('renders nothing when a lesson has no video (the overview tab already describes it)', () => {
    const { container } = render(<LessonMedia lesson={{}} title="Variables" t={t} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows a large play button that starts the video and hides while it plays', () => {
    const { container } = render(
      <LanguageProvider>
        <NetworkPreferencesProvider>
          <LessonMedia lesson={{ videoUrl: '/lesson.mp4' }} title="Variables" t={t} />
        </NetworkPreferencesProvider>
      </LanguageProvider>,
    );
    const video = container.querySelector('video');
    const play = vi.spyOn(video, 'play').mockResolvedValue();
    fireEvent.canPlay(video);
    fireEvent.click(screen.getByRole('button', { name: 'playVideo' }));
    expect(play).toHaveBeenCalled();
    fireEvent.play(video);
    expect(screen.queryByRole('button', { name: 'playVideo' })).not.toBeInTheDocument();
    fireEvent.pause(video);
    expect(screen.getByRole('button', { name: 'playVideo' })).toBeInTheDocument();
  });

  it('announces native lesson video errors', () => {
    const { container } = render(
      <LessonMedia lesson={{ videoUrl: '/missing.mp4' }} title="Variables" t={t} />,
    );
    fireEvent.error(container.querySelector('video'));
    expect(screen.getByRole('alert')).toHaveTextContent('lessonMediaError');
  });

  it('fetches a fresh link when the signed video link expires, then continues at the same second', async () => {
    lmsApi.mediaAccess
      .mockResolvedValueOnce({ url: 'https://api.test/stream?signature=first' })
      .mockResolvedValueOnce({ url: 'https://api.test/stream?signature=second' });
    const load = vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    const { container } = render(
      <NetworkPreferencesProvider>
        <LessonMedia lesson={{ id: 9, media: [{ id: 5, kind: 'video' }] }} title="Loops" t={t} />
      </NetworkPreferencesProvider>,
    );
    await waitFor(() =>
      expect(container.querySelector('source')).toHaveAttribute(
        'src',
        expect.stringContaining('first'),
      ),
    );
    const video = container.querySelector('video');
    video.currentTime = 754;
    fireEvent.error(video);

    await waitFor(() =>
      expect(container.querySelector('source')).toHaveAttribute(
        'src',
        expect.stringContaining('second'),
      ),
    );
    expect(load).toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    video.currentTime = 0;
    fireEvent.loadedMetadata(video);
    expect(video.currentTime).toBe(754);

    // A second failure before the new link plays is a real error, not another refresh.
    fireEvent.error(video);
    expect(await screen.findByRole('alert')).toHaveTextContent('lessonMediaError');
    expect(lmsApi.mediaAccess).toHaveBeenCalledTimes(2);
    load.mockRestore();
  });
});
