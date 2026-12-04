import { useEffect, useState } from 'react';
import Icon from '../../../shared/ui/Icon';
import { lmsApi } from '../../../shared/api/lmsApi';
import useCaptionTrack from '../../../shared/hooks/useCaptionTrack';
import { resolveLessonVideoSource } from '../../../shared/lib/videoUrls';

export default function PreviewMedia({ lesson, title, t }) {
  const captions = useCaptionTrack(lesson);
  const [retryRevision, setRetryRevision] = useState(0);
  const privateVideo = lesson.media?.find((item) => item.kind === 'video');
  const privateVideoId = privateVideo?.id;
  const [videoUrl, setVideoUrl] = useState(lesson.videoUrl || '');
  const videoSource = resolveLessonVideoSource(videoUrl);
  const [mediaState, setMediaState] = useState(
    lesson.videoUrl || privateVideo ? 'loading' : 'ready',
  );
  const [demoPlaying, setDemoPlaying] = useState(false);

  useEffect(() => {
    let active = true;
    setMediaState(lesson.videoUrl || privateVideoId ? 'loading' : 'ready');
    setVideoUrl(lesson.videoUrl || '');
    if (!lesson.videoUrl && privateVideoId)
      lmsApi
        .mediaAccess(privateVideoId, true)
        .then((media) => {
          if (active) setVideoUrl(media.url);
        })
        .catch(() => {
          if (active) setMediaState('error');
        });
    return () => {
      active = false;
    };
  }, [lesson.id, lesson.videoUrl, privateVideoId, retryRevision]);

  if (videoUrl || privateVideo) {
    return (
      <div className="course-preview-media-shell" aria-busy={mediaState === 'loading'}>
        {mediaState === 'loading' && (
          <div className="course-preview-media-state" role="status">
            <span className="spinner" aria-hidden="true" /> {t('loadingPreview')}
          </div>
        )}
        {mediaState === 'error' ? (
          <div className="course-preview-media-state is-error" role="alert">
            <Icon name="play" size={28} />
            <strong>{t('previewPlaybackError')}</strong>
            <p>{t('previewPlaybackErrorDescription')}</p>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setRetryRevision((value) => value + 1)}
            >
              {t('retry')}
            </button>
          </div>
        ) : videoSource.type === 'embed' ? (
          <iframe
            key={videoSource.url}
            title={title}
            src={videoSource.url}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            onLoad={() => setMediaState('ready')}
          />
        ) : (
          <video
            key={retryRevision}
            controls
            preload="metadata"
            poster={lesson.posterUrl}
            aria-label={`${t('previewVideo')}: ${title}`}
            onLoadStart={() => setMediaState('loading')}
            onCanPlay={() => setMediaState('ready')}
            onError={() => setMediaState('error')}
          >
            <source
              src={videoSource.url}
              type={privateVideo?.mimeType || lesson.videoType || 'video/mp4'}
            />
            {captions.url && (
              <track
                kind="captions"
                src={captions.url}
                srcLang={captions.language}
                label={captions.label}
              />
            )}
            {t('videoNotSupported')}
          </video>
        )}
      </div>
    );
  }

  if (lesson.previewType === 'interactive') {
    return (
      <div className={`course-preview-code-demo ${demoPlaying ? 'is-playing' : ''}`}>
        <div className="course-preview-editor-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <code>lesson.py</code>
        </div>
        <pre aria-label={t('interactiveCodePreview')}>
          <code>
            <span>
              student = <b>&quot;Ahmed&quot;</b>
            </span>
            {'\n'}
            <span>
              lesson = <b>&quot;{title}&quot;</b>
            </span>
            {'\n'}
            <span>
              print(
              <b>
                f&quot;Ready, {'{'}student{'}'}!&quot;
              </b>
              )
            </span>
          </code>
        </pre>
        <div className="course-preview-console" aria-live="polite">
          <span>&gt;</span> {demoPlaying ? t('previewConsoleResult') : t('previewConsoleReady')}
        </div>
        <button
          type="button"
          className="course-preview-play"
          aria-pressed={demoPlaying}
          onClick={() => setDemoPlaying((playing) => !playing)}
        >
          <Icon name={demoPlaying ? 'check' : 'play'} size={19} />
          {t(demoPlaying ? 'previewRunning' : 'runInteractivePreview')}
        </button>
      </div>
    );
  }

  return (
    <div className="course-preview-media-state" role="status">
      <Icon name="play" size={28} />
      <strong>{t('previewMediaUnavailable')}</strong>
      <p>{t('previewMediaUnavailableDescription')}</p>
    </div>
  );
}
