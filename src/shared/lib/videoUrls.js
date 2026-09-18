import { resolveApiUrl } from '../api/client';

const directVideoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.m4v'];

export function resolveLessonVideoSource(value) {
  const url = resolveApiUrl(value);
  if (!url) return { type: 'none', url: '' };

  try {
    const parsed = new globalThis.URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname;

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      const videoId =
        host === 'youtu.be' ? path.split('/').filter(Boolean)[0] : parsed.searchParams.get('v');
      return videoId
        ? { type: 'embed', url: `https://www.youtube.com/embed/${videoId}` }
        : { type: 'direct', url };
    }

    if (host === 'vimeo.com') {
      const videoId = path.split('/').filter(Boolean)[0];
      return videoId
        ? { type: 'embed', url: `https://player.vimeo.com/video/${videoId}` }
        : { type: 'direct', url };
    }

    if (host === 'drive.google.com' && path.includes('/file/d/')) {
      return { type: 'embed', url: url.replace(/\/view(?:\?.*)?$/, '/preview') };
    }

    if (directVideoExtensions.some((extension) => path.toLowerCase().endsWith(extension))) {
      return { type: 'direct', url };
    }

    return { type: 'direct', url };
  } catch {
    return { type: 'none', url: '' };
  }
}
