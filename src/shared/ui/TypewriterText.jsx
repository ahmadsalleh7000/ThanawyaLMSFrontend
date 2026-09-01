import { useEffect, useState } from 'react';

export default function TypewriterText({ phrases, prompt = '>' }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [visibleText, setVisibleText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setVisibleText(phrases[0]);
      return undefined;
    }

    const phrase = phrases[phraseIndex];
    const complete = visibleText === phrase;
    const empty = visibleText.length === 0;
    const delay = complete && !deleting ? 1800 : empty && deleting ? 350 : deleting ? 34 : 68;
    const timer = window.setTimeout(() => {
      if (complete && !deleting) {
        setDeleting(true);
        return;
      }
      if (empty && deleting) {
        setDeleting(false);
        setPhraseIndex((current) => (current + 1) % phrases.length);
        return;
      }
      setVisibleText((current) =>
        deleting ? current.slice(0, -1) : phrase.slice(0, current.length + 1),
      );
    }, delay);
    return () => window.clearTimeout(timer);
  }, [deleting, phraseIndex, phrases, visibleText]);

  return (
    <div className="typewriter" aria-label={phrases.join('. ')}>
      <span className="typewriter-static" aria-hidden="true">
        {prompt}
      </span>
      <span className="typewriter-text" aria-hidden="true">
        {visibleText}
      </span>
      <span className="typewriter-caret" aria-hidden="true">
        _
      </span>
    </div>
  );
}
