import { useEffect, useRef } from 'react';
import { hover, inView, press } from 'motion';
import { animate } from 'motion/mini';

const CARDS = '.grade-card, .featured-course-card, .technology-pill, .why-pillar, .audience-card';
const REVEALS = `${CARDS}, .home-section-intro, .why-trust-bar, .subscription-plan-list article,
  .subscription-steps li, .home-cta-content, .home-cta > .hero-actions, .home-hero-discovery`;
const EASE_OUT = [0.22, 1, 0.36, 1];
const MANAGED_STYLES = ['opacity', 'transform', 'translate', 'scale'];

/** Homepage-only Motion effects. Content remains visible before enhancement and in older browsers. */
export function useHomeMotion() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

    const enhance = (playEntrance) => {
      const sections = () => root.querySelectorAll(':scope > section');
      if (
        preference.matches ||
        typeof window.Element.prototype.animate !== 'function' ||
        typeof window.IntersectionObserver !== 'function'
      ) {
        root.dataset.homeMotion = preference.matches ? 'reduced' : 'static';
        sections().forEach((section) => section.classList.add('is-visible', 'is-in-viewport'));
        return () => delete root.dataset.homeMotion;
      }

      root.dataset.homeMotion = 'enabled';
      const animations = new Map();
      const originals = new Map();
      const cleanups = [];
      const observed = new WeakSet();
      const interactive = new WeakSet();
      const observedSections = new WeakSet();

      const remember = (element) => {
        if (!originals.has(element)) {
          originals.set(
            element,
            MANAGED_STYLES.map((property) => [property, element.style.getPropertyValue(property)]),
          );
        }
      };

      const play = (element, keyframes, options = {}) => {
        remember(element);
        const properties = Object.keys(keyframes);
        // Interrupted hover/press effects don't resolve; release their controls explicitly.
        animations.forEach((previous, control) => {
          if (
            previous.element === element &&
            properties.some((property) => previous.properties.includes(property))
          ) {
            control.stop();
            animations.delete(control);
          }
        });
        const animation = animate(element, keyframes, {
          duration: 0.5,
          ease: EASE_OUT,
          ...options,
        });
        animations.set(animation, { element, properties });
        animation.finished.then(() => animations.delete(animation));
        if (document.hidden) animation.pause();
        return animation;
      };

      const reveal = (element, delay = 0) => {
        // Keyboard navigation must never focus a transparent or moving control.
        if (element.contains(document.activeElement)) return;
        play(element, { opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { delay });
      };

      if (playEntrance) {
        root.querySelectorAll('.home-hero-copy > *').forEach((element, index) => {
          reveal(element, index * 0.055);
        });
        const artwork = root.querySelector('.home-hero-artwork');
        const illustration = root.querySelector('.learning-hero-illustration');
        const caption = root.querySelector('.home-hero-caption');
        if (illustration) {
          play(illustration, {
            opacity: [0, 1],
            transform: ['translateY(18px) scale(0.98)', 'none'],
          });
        }
        // One gentle float, then settle: no perpetual foreground movement.
        if (artwork) {
          play(
            artwork,
            { transform: ['translateY(0px)', 'translateY(-6px)', 'translateY(0px)'] },
            { duration: 4, delay: 0.5, ease: 'easeInOut' },
          );
        }
        if (caption) {
          play(
            caption,
            { opacity: [0, 1], transform: ['translateY(6px)', 'none'] },
            { delay: 0.2 },
          );
        }
      }

      const register = () => {
        sections().forEach((section) => {
          if (observedSections.has(section)) return;
          observedSections.add(section);
          cleanups.push(
            inView(
              section,
              () => {
                section.classList.add('is-visible', 'is-in-viewport');
                return () => section.classList.remove('is-in-viewport');
              },
              { amount: 0.08 },
            ),
          );
        });

        root.querySelectorAll(REVEALS).forEach((element) => {
          if (observed.has(element)) return;
          observed.add(element);
          element.dataset.homeReveal = '';
          const siblings = [...element.parentElement.children].filter((child) =>
            child.matches(REVEALS),
          );
          const delay = Math.min(siblings.indexOf(element) * 0.065, 0.195);
          cleanups.push(
            inView(element, () => reveal(element, delay), {
              amount: 0.15,
              margin: '0px 0px -24px 0px',
            }),
          );
        });

        root.querySelectorAll(`${CARDS}, .button`).forEach((element) => {
          if (interactive.has(element)) return;
          interactive.add(element);
          element.dataset.homeHover = '';
          cleanups.push(
            hover(element, () => {
              const distance = element.matches('.button') ? -2 : -5;
              play(element, { translate: `0px ${distance}px` }, { duration: 0.22 });
              return () => play(element, { translate: '0px 0px' }, { duration: 0.22 });
            }),
          );
          if (element.matches('.button')) {
            cleanups.push(
              press(element, () => {
                play(element, { scale: 0.98 }, { duration: 0.12 });
                return () => play(element, { scale: 1 }, { duration: 0.18 });
              }),
            );
          }
        });
      };

      register();
      // Catalog loading, grade filters, and subscription options can add cards after mount.
      const mutations = new window.MutationObserver(register);
      mutations.observe(root, { childList: true, subtree: true });

      const onVisibility = () => {
        animations.forEach((_, animation) => {
          if (document.hidden) animation.pause();
          else animation.play();
        });
      };
      const onFocus = (event) => {
        animations.forEach(({ element }, animation) => {
          if (element.contains(event.target)) animation.complete();
        });
      };
      document.addEventListener('visibilitychange', onVisibility);
      root.addEventListener('focusin', onFocus);

      return () => {
        mutations.disconnect();
        cleanups.forEach((cleanup) => cleanup());
        animations.forEach((_, animation) => animation.cancel());
        originals.forEach((styles, element) => {
          styles.forEach(([property, value]) => {
            if (value) element.style.setProperty(property, value);
            else element.style.removeProperty(property);
          });
        });
        root.querySelectorAll('[data-home-reveal], [data-home-hover]').forEach((element) => {
          delete element.dataset.homeReveal;
          delete element.dataset.homeHover;
        });
        document.removeEventListener('visibilitychange', onVisibility);
        root.removeEventListener('focusin', onFocus);
        delete root.dataset.homeMotion;
      };
    };

    let cleanup = enhance(true);
    const onPreferenceChange = () => {
      cleanup();
      cleanup = enhance(false);
    };
    preference.addEventListener('change', onPreferenceChange);
    return () => {
      preference.removeEventListener('change', onPreferenceChange);
      cleanup();
    };
  }, []);

  return rootRef;
}
