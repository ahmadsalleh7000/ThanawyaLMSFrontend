import { useEffect, useRef, useState } from 'react';
import Icon from '../../../shared/ui/Icon';
import { lmsApi } from '../../../shared/api/lmsApi';
import { useNetworkPreferences } from '../../settings/model/NetworkPreferencesContext';
import AppSelect from '../../../shared/ui/AppSelect';
import useCaptionTrack from '../../../shared/hooks/useCaptionTrack';
import { resolveLessonVideoSource } from '../../../shared/lib/videoUrls';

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
  const captions = useCaptionTrack(lesson);
  const videoSource = resolveLessonVideoSource(videoUrl);
  const [mediaState, setMediaState] = useState(
    lesson.videoUrl || privateVideo ? 'loading' : 'ready',
  );
  const [mediaRequested, setMediaRequested] = useState(false);
  const videoRef = useRef(null);
  const lastSavedSecond = useRef(resumeSeconds);
  // Set while a fresh signed link is loading: where to continue and whether it was playing.
  const linkRefresh = useRef(null);
  const [selectedPlaybackRate, setSelectedPlaybackRate] = useState(Number(playbackRate) || 1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const rate = Number(playbackRate) || 1;
    setSelectedPlaybackRate(rate);
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [playbackRate, lesson.id]);

  useEffect(() => {
    let active = true;
    setVideoUrl(lowBandwidth ? '' : lesson.videoUrl || '');
    setMediaRequested(false);
    setPlaying(false);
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
          if (active) {
            setVideoUrl(media.url);
            setMediaState('loading');
          }
        })
        .catch(() => {
          if (active) setMediaState('error');
        });
    }
    return () => {
      active = false;
    };
  }, [lesson.id, lesson.videoUrl, privateVideoId, lowBandwidth]);

  useEffect(() => {
    if (linkRefresh.current) videoRef.current?.load();
  }, [videoUrl]);

  // Private videos use a signed link that expires after 10 minutes and is checked on every
  // chunk the player fetches, so a long lesson or a long pause ends in an error. Fetch a new
  // link once and continue from the same second; a second failure in a row is a real error.
  const handleVideoError = async () => {
    const video = videoRef.current;
    if (lesson.videoUrl || !privateVideoId || !online || linkRefresh.current) {
      linkRefresh.current = null;
      setMediaState('error');
      return;
    }
    linkRefresh.current = { time: video?.currentTime || 0, playing: video ? !video.paused : false };
    try {
      setVideoUrl((await lmsApi.mediaAccess(privateVideoId)).url);
    } catch {
      linkRefresh.current = null;
      setMediaState('error');
    }
  };

  const loadMedia = async () => {
    if (!online) return;
    setMediaRequested(true);
    setMediaState('loading');
    try {
      const source = lesson.videoUrl || (await lmsApi.mediaAccess(privateVideoId)).url;
      setVideoUrl(source);
      setMediaState('ready');
      if (videoRef.current) {
        videoRef.current.load();
      }
    } catch {
      setMediaState('error');
    }
  };

  if (lesson.videoUrl || videoUrl || privateVideo) {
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
            <button type="button" className="button button-secondary" onClick={loadMedia}>
              {t('loadVideo')}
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
          <div className="learning-video-frame">
            <video
              ref={videoRef}
              controls
              preload={lowBandwidth ? 'none' : 'metadata'}
              poster={lesson.posterUrl}
              aria-label={`${t('currentLessonLabel')}: ${title}`}
              onLoadStart={() => setMediaState('loading')}
              onCanPlay={() => {
                linkRefresh.current = null;
                setMediaState('ready');
              }}
              onError={handleVideoError}
              onLoadedMetadata={(event) => {
                const video = event.currentTarget;
                video.playbackRate = selectedPlaybackRate;
                const refresh = linkRefresh.current;
                if (refresh) {
                  video.currentTime = refresh.time;
                  if (refresh.playing) video.play()?.catch(() => {});
                } else if (resumeSeconds > 0 && resumeSeconds < video.duration - 5)
                  video.currentTime = resumeSeconds;
              }}
              onTimeUpdate={(event) => {
                const second = Math.floor(event.currentTarget.currentTime);
                if (Math.abs(second - lastSavedSecond.current) >= 10) {
                  lastSavedSecond.current = second;
                  onProgress?.(second);
                }
              }}
              onPlay={() => setPlaying(true)}
              onPause={(event) => {
                setPlaying(false);
                onProgress?.(Math.floor(event.currentTarget.currentTime));
              }}
              onEnded={() => setPlaying(false)}
            >
              <source
                onError={handleVideoError}
                src={videoSource.url}
                type={privateVideoMimeType || lesson.videoType || 'video/mp4'}
              />
              {captions.url && (
                <track
                  kind="captions"
                  src={captions.url}
                  srcLang={captions.language}
                  label={captions.label}
                />
              )}
            </video>
            {/* The browser's own play control is small and easy to miss; this one is obvious. */}
            {mediaState === 'ready' && !playing && (
              <button
                type="button"
                className="learning-video-play"
                aria-label={t('playVideo')}
                onClick={() => videoRef.current?.play()?.catch(() => {})}
              >
                <Icon name="play" size={30} />
              </button>
            )}
          </div>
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
              options={[0.75, 1, 1.25, 1.5, 1.75, 2].map((rate) => ({
                value: rate,
                label: `${rate}×`,
              }))}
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

  // No video: show nothing. The Overview tab right below already says what the lesson covers,
  // and a large placeholder repeating it pushed the real content down.
  return null;
}
