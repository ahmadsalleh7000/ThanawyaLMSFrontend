import { useEffect, useRef } from 'react';

export function useScrollReveal() {
  const rootRef = useRef(null);
  useEffect(() => {
    const elements = rootRef.current?.querySelectorAll('[data-reveal]');
    if (!elements?.length) return undefined;
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible', 'is-in-viewport'));
      return undefined;
    }
    const observer = new window.IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-in-viewport', entry.isIntersecting);
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -40px' },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return rootRef;
}
