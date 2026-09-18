import { useEffect, useRef, useState } from 'react';
import Icon from '../../../shared/ui/Icon';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useNetworkPreferences } from '../../settings/model/NetworkPreferencesContext';
import AppSelect from '../../../shared/ui/AppSelect';
import { resolveLessonVideoSource } from '../../../shared/lib/videoUrls';

const captionsToVtt = (captions) => {
  const cues = (Array.isArray(captions) ? captions : []).filter(
    (cue) => cue?.start && cue?.end && cue?.text,
  );
  if (!cues.length) return '';
  return `WEBVTT\n\n${cues
    .map((cue, index) => `${index + 1}\n${cue.start} --> ${cue.end}\n${cue.text}`)
    .join('\n\n')}\n`;
};

export default function LessonMedia({
  lesson,
  title,
  t,
  resumeSeconds = 0,
  playbackRate = 1,
  onProgress,
  onRateChange,
}) {
  const { online, lowBandwidth } = useNetworkPreferences();
  const privateVideo = lesson.media?.find((item) => item.kind === 'video');
  const privateVideoId = privateVideo?.id;
  const privateVideoMimeType = privateVideo?.mimeType;
  const [videoUrl, setVideoUrl] = useState(lesson.videoUrl || '');
  const [captionsUrl, setCaptionsUrl] = useState(lesson.captionsUrl || '');
  const videoSource = resolveLessonVideoSource(videoUrl);
  const [mediaState, setMediaState] = useState(
    lesson.videoUrl || privateVideo ? 'loading' : 'ready',
  );
  const [exampleRan, setExampleRan] = useState(false);
  const [mediaRequested, setMediaRequested] = useState(false);
  const videoRef = useRef(null);
  const lastSavedSecond = useRef(resumeSeconds);
  const [selectedPlaybackRate, setSelectedPlaybackRate] = useState(Number(playbackRate) || 1);

  useEffect(() => {
    const vtt = captionsToVtt(lesson.captions);
    if (!vtt) {
      setCaptionsUrl(lesson.captionsUrl || '');
      return undefined;
    }
    const url = globalThis.URL.createObjectURL(new globalThis.Blob([vtt], { type: 'text/vtt' }));
    setCaptionsUrl(url);
    return () => globalThis.URL.revokeObjectURL(url);
  }, [lesson.id, lesson.captions, lesson.captionsUrl]);

  useEffect(() => {
    const rate = Number(playbackRate) || 1;
    setSelectedPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [playbackRate, lesson.id]);

  useEffect(() => {
    let active = true;
    setVideoUrl(lowBandwidth ? '' : lesson.videoUrl || '');
    setMediaRequested(false);
    if (lowBandwidth) {
      setMediaState('ready');
      return () => {
        active = false;
      };
    }
    if (!lesson.videoUrl && privateVideoId) {
      setMediaState('loading');
      lmsApi
        .mediaAccess(privateVideoId)
        .then((media) => {
          if (active) setVideoUrl(media.url);
        })
        .catch(() => {
          if (active) setMediaState('error');
        });
    }
    return () => {
      active = false;
    };
  }, [lesson.id, lesson.videoUrl, privateVideoId, lowBandwidth]);

  const loadMedia = async () => {
    if (!online) return;
    setMediaRequested(true);
    setMediaState('loading');
    try {
      setVideoUrl(lesson.videoUrl || (await lmsApi.mediaAccess(privateVideoId)).url);
    } catch {
      setMediaState('error');
    }
  };

  if (videoUrl || privateVideo) {
    if (lowBandwidth && !mediaRequested) {
      return (
        <div className="learning-media-status is-data-saver" role="status">
          <Icon name="play" size={28} />
          <strong>{t('dataSaverMediaTitle')}</strong>
          <p>{t(online ? 'dataSaverMediaDescription' : 'offlineMediaDescription')}</p>
          <button
            type="button"
            className="button button-secondary"
            disabled={!online}
            onClick={loadMedia}
          >
            {t('loadVideo')}
          </button>
        </div>
      );
    }
    return (
      <div className="learning-media-video" aria-busy={mediaState === 'loading'}>
        {mediaState === 'loading' && (
          <div className="learning-media-status" role="status">
            {t('loadingLessonMedia')}
          </div>
        )}
        {mediaState === 'error' ? (
          <div className="learning-media-status is-error" role="alert">
            <Icon name="play" size={30} />
            <strong>{t('lessonMediaError')}</strong>
            <p>{t('lessonMediaErrorDescription')}</p>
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
            ref={videoRef}
            controls
            preload={lowBandwidth ? 'none' : 'metadata'}
            poster={lesson.posterUrl}
            aria-label={`${t('currentLessonLabel')}: ${title}`}
            onLoadStart={() => setMediaState('loading')}
            onCanPlay={() => setMediaState('ready')}
            onError={() => setMediaState('error')}
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              video.playbackRate = selectedPlaybackRate;
              if (resumeSeconds > 0 && resumeSeconds < video.duration - 5)
                video.currentTime = resumeSeconds;
            }}
            onTimeUpdate={(event) => {
              const second = Math.floor(event.currentTarget.currentTime);
              if (Math.abs(second - lastSavedSecond.current) >= 10) {
                lastSavedSecond.current = second;
                onProgress?.(second);
              }
            }}
            onPause={(event) => onProgress?.(Math.floor(event.currentTarget.currentTime))}
          >
            <source src={videoSource.url} type={privateVideoMimeType || lesson.videoType || 'video/mp4'} />
            {captionsUrl && (
              <track kind="captions" src={captionsUrl} srcLang="en" label="English" />
            )}
          </video>
        )}
        {mediaState === 'ready' && videoSource.type === 'direct' && (
          <div className="learning-playback-tools">
            <label htmlFor={`playback-rate-${lesson.id}`}>{t('playbackSpeed')}</label>
            <AppSelect
              id={`playback-rate-${lesson.id}`}
              className="learning-playback-select"
              value={selectedPlaybackRate}
              menuPlacement="top"
              onChange={(value) => {
                const rate = Number(value);
                setSelectedPlaybackRate(rate);
                if (videoRef.current) videoRef.current.playbackRate = rate;
                onRateChange?.(rate);
              }}
              options={[0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => ({ value: rate, label: `${rate}×` }))}
            />
            {resumeSeconds > 5 && (
              <span>
                {t('resumedAt', {
                  time: `${Math.floor(resumeSeconds / 60)}:${String(resumeSeconds % 60).padStart(2, '0')}`,
                })}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`learning-code-lab ${exampleRan ? 'is-complete' : ''}`}>
      <div className="learning-code-toolbar" aria-hidden="true">
        <span />
        <span />
        <span />
        <code>lesson.py</code>
      </div>
      <div className="learning-code-content">
        <span className="learning-code-label">{t('interactiveLesson')}</span>
        <pre aria-label={`${t('interactiveLesson')}: ${title}`}>
          <code>
            <span>
              topic = <b>&quot;{title}&quot;</b>
            </span>
            {'\n'}
            <span>
              practice = <b>True</b>
            </span>
            {'\n'}
            <span>
              print(
              <b>
                f&quot;Learn {'{'}topic{'}'}&quot;
              </b>
              )
            </span>
          </code>
        </pre>
      </div>
      <div className="learning-code-console" aria-live="polite">
        <code>&gt; {t(exampleRan ? 'lessonConsoleResult' : 'lessonConsoleReady')}</code>
        <button
          type="button"
          aria-pressed={exampleRan}
          onClick={() => setExampleRan((value) => !value)}
        >
          <Icon name={exampleRan ? 'check' : 'play'} size={17} />
          {t(exampleRan ? 'exampleComplete' : 'runLessonExample')}
        </button>
      </div>
    </div>
  );
}
