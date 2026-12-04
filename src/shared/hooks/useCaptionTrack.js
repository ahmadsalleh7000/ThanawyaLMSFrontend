import { useEffect, useState } from 'react';

export default function useCaptionTrack(lesson) {
  const [url, setUrl] = useState(lesson.captionsUrl || '');
  useEffect(() => {
    const cues = (Array.isArray(lesson.captions) ? lesson.captions : []).filter(
      (cue) => cue?.start && cue?.end && cue?.text,
    );
    if (!cues.length) {
      setUrl(lesson.captionsUrl || '');
      return undefined;
    }
    const vtt = `WEBVTT\n\n${cues.map((cue, index) => `${index + 1}\n${cue.start} --> ${cue.end}\n${cue.text}`).join('\n\n')}\n`;
    const objectUrl = globalThis.URL.createObjectURL(
      new globalThis.Blob([vtt], { type: 'text/vtt' }),
    );
    setUrl(objectUrl);
    return () => globalThis.URL.revokeObjectURL(objectUrl);
  }, [lesson.id, lesson.captions, lesson.captionsUrl]);
  const language =
    lesson.captionsLanguage ||
    (/[\u0600-\u06ff]/.test(JSON.stringify(lesson.captions || [])) ? 'ar' : 'en');
  return { url, language, label: language === 'ar' ? 'العربية' : 'English' };
}
