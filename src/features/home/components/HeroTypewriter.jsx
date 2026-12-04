import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';

const phraseKeys = [
  'schoolTypingUnderstand',
  'schoolTypingPractice',
  'schoolTypingSolve',
  'schoolTypingBuild',
  'schoolTypingPrepare',
  'schoolTypingProgress',
];

export default function HeroTypewriter() {
  const { t } = useLanguage();
  const phrases = useMemo(() => phraseKeys.map(t), [t]);
  const [frame, setFrame] = useState({ index: 0, length: 1 });

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let timer;
    let index = 0;
    let length = 1;
    const stop = () => window.clearTimeout(timer);
    const tick = () => {
      if (length >= phrases[index].length) {
        index = (index + 1) % phrases.length;
        length = 1;
      } else {
        length += 1;
      }
      setFrame({ index, length });
      timer = window.setTimeout(tick, length === phrases[index].length ? 2800 : 150);
    };
    const restart = () => {
      stop();
      index = 0;
      length = 1;
      if (!preference || preference.matches || document.hidden) {
        setFrame({ index: 0, length: phrases[0].length });
        return;
      }
      setFrame({ index, length });
      timer = window.setTimeout(tick, 150);
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else restart();
    };
    restart();
    preference?.addEventListener?.('change', restart);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      preference?.removeEventListener?.('change', restart);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phrases]);

  return (
    <div className="typewriter">
      <span className="typewriter-static" aria-hidden="true">
        {'>'}
      </span>
      <span className="sr-only">{phrases.join('، ')}</span>
      <span className="typewriter-text" aria-hidden="true">
        {(phrases[frame.index] || phrases[0]).slice(0, frame.length)}
      </span>
    </div>
  );
}
