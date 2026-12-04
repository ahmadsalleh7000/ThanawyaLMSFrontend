import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import { isDemoMode } from '../../../shared/api/repository';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';
import Icon from '../../../shared/ui/Icon';
import { guidedTourCopy } from '../i18n/guidedTourCopy';
import '../../../styles/student-guided-tour.css';

function demoKey(user) {
  return `lms_guided_tour:${user.id ?? user.email}`;
}

function TourDialog({ text, language, name, onDismiss }) {
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [geometry, setGeometry] = useState(null);
  const panel = useRef(null);
  const heading = useRef(null);
  const busy = useRef(false);
  const lastDismissal = useRef('skipped');
  const step = text.steps[index];
  const last = index === text.steps.length - 1;
  const intro = index === 0;
  const stepLabel = text.step
    .replace('{current}', formatLocalizedNumber(index + 1, language))
    .replace('{total}', formatLocalizedNumber(text.steps.length, language));

  function goTo(nextIndex) {
    if (busy.current || nextIndex < 0 || nextIndex >= text.steps.length) return;
    setError(false);
    setVisited((previous) => Math.max(previous, nextIndex));
    setIndex(nextIndex);
  }

  async function dismiss(status) {
    if (busy.current) return;
    busy.current = true;
    lastDismissal.current = status;
    setSaving(true);
    setError(false);
    try {
      await onDismiss(status);
    } catch {
      setError(true);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  useLayoutEffect(() => {
    const previousFocus = document.activeElement;
    const previousScroll = window.scrollY;
    const shells = [...document.querySelectorAll('.app-shell')];
    const priorInert = shells.map((shell) => shell.inert);
    shells.forEach((shell) => {
      shell.inert = true;
    });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      shells.forEach((shell, i) => {
        shell.inert = priorInert[i];
      });
      document.body.style.overflow = overflow;
      window.scrollTo({ top: previousScroll, behavior: 'instant' });
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
    const target = document.querySelector(`[data-tour="${step.id}"]`);
    let frame;
    const measure = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const panelHeight = Math.min((panel.current?.scrollHeight ?? 348) + 2, height - 32);
      // Short screens retain a scrollable card rather than covering the entire target.
      if (!target || target.getClientRects().length === 0 || height - panelHeight < 120) {
        setGeometry(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      const left = Math.max(8, rect.left - 8);
      const top = Math.max(12, rect.top - 8);
      const bottom = Math.min(rect.bottom + 8, height - 12);
      const below = bottom + 16;
      const above = top - panelHeight - 16;
      const panelWidth = panel.current?.offsetWidth ?? 408;
      const sideLeft =
        rect.right + panelWidth + 32 <= width
          ? rect.right + 16
          : rect.left - panelWidth - 16 >= 16
            ? rect.left - panelWidth - 16
            : null;
      const panelTop =
        sideLeft !== null
          ? Math.max(16, Math.min(top, height - panelHeight - 16))
          : below + panelHeight <= height - 16
            ? below
            : above >= 16
              ? above
              : Math.max(16, height - panelHeight - 16);
      const panelLeft =
        sideLeft ?? (language === 'ar' ? 16 : Math.max(16, width - panelWidth - 24));
      const pointer =
        sideLeft !== null
          ? {
              left: sideLeft > rect.right ? panelLeft - 5 : panelLeft + panelWidth - 5,
              top: Math.max(
                panelTop + 28,
                Math.min((top + bottom) / 2, panelTop + panelHeight - 28),
              ),
            }
          : {
              left: Math.max(
                panelLeft + 28,
                Math.min((left + rect.right) / 2, panelLeft + panelWidth - 28),
              ),
              top: panelTop > top ? panelTop - 5 : panelTop + panelHeight - 5,
            };
      setGeometry({
        pointer,
        highlight: {
          top,
          left,
          width: Math.max(0, Math.min(width - 8, rect.right + 8) - left),
          height: Math.max(
            0,
            Math.min(bottom, sideLeft === null && panelTop > top ? panelTop - 16 : bottom) - top,
          ),
        },
        panel: {
          top: panelTop,
          left: panelLeft,
          maxHeight: height - panelTop - 16,
        },
      });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    if (target) {
      const rect = target.getBoundingClientRect();
      const headerHeight = document.querySelector('.header')?.getBoundingClientRect().height ?? 0;
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - headerHeight - 24),
        behavior: 'instant',
      });
    }
    measure();
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    const observer =
      typeof window.ResizeObserver === 'undefined' ? null : new window.ResizeObserver(schedule);
    if (target) observer?.observe(target);
    if (panel.current) observer?.observe(panel.current);
    if (panel.current?.querySelector('.student-tour-content')) {
      observer?.observe(panel.current.querySelector('.student-tour-content'));
    }
    if (panel.current?.querySelector('.student-tour-bottom')) {
      observer?.observe(panel.current.querySelector('.student-tour-bottom'));
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
    };
  }, [step.id, language]);

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss('skipped');
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const forward = (event.key === 'ArrowRight') === (language !== 'ar');
      goTo(index + (forward ? 1 : -1));
    }
    if (event.key !== 'Tab') return;
    const controls = [...panel.current.querySelectorAll('button:not(:disabled)')];
    const first = controls[0];
    const end = controls.at(-1);
    if (!controls.length) {
      event.preventDefault();
      return;
    }
    if (
      event.shiftKey &&
      (document.activeElement === first || document.activeElement === heading.current)
    ) {
      event.preventDefault();
      end.focus();
    } else if (!event.shiftKey && document.activeElement === end) {
      event.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div
      className={`student-tour ${geometry ? 'has-spotlight' : 'is-centered'} ${intro ? 'is-intro' : ''} ${last ? 'is-finish' : ''}`}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      onKeyDown={onKeyDown}
    >
      <div className="student-tour-scrim" aria-hidden="true" />
      {geometry && (
        <>
          <div className="student-tour-spotlight" style={geometry.highlight} aria-hidden="true" />
          <div className="student-tour-pointer" style={geometry.pointer} aria-hidden="true" />
        </>
      )}
      <section
        ref={panel}
        className="student-tour-panel"
        style={geometry?.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-tour-title"
        aria-describedby="student-tour-description"
        aria-busy={saving}
      >
        <header className="student-tour-topline">
          <div className="student-tour-brand">
            <span>
              <Icon name="layout" size={19} />
            </span>
            <div>
              <strong>{text.brand}</strong>
              <small>{text.label}</small>
            </div>
          </div>
          <span className="student-tour-count">
            <span aria-hidden="true" dir="ltr">
              {formatLocalizedNumber(language === 'ar' ? text.steps.length : index + 1, language, {
                minimumIntegerDigits: 2,
              })}
              <i>/</i>
              {formatLocalizedNumber(language === 'ar' ? index + 1 : text.steps.length, language, {
                minimumIntegerDigits: 2,
              })}
            </span>
            <span className="sr-only">{stepLabel}</span>
          </span>
          <button
            type="button"
            className="student-tour-close"
            aria-label={text.skip}
            disabled={saving}
            onClick={() => dismiss('skipped')}
          >
            <Icon name="x" size={19} />
          </button>
        </header>
        <div className="student-tour-content" key={step.id}>
          <div className="student-tour-chapter">
            <span className={`student-tour-emblem ${last ? 'is-complete' : ''}`} aria-hidden="true">
              <Icon name={step.icon} size={intro || last ? 28 : 21} />
            </span>
            <p className="student-tour-counter">
              {intro ? text.introduction : text.chapters[step.id]}
            </p>
          </div>
          <h2 id="student-tour-title" ref={heading} tabIndex={-1}>
            {step.title.replace('{name}', name)}
          </h2>
          <p id="student-tour-description">{step.description}</p>
          {intro && (
            <div className="student-tour-overview" role="group" aria-label={text.overview}>
              {['courses', 'assessments', 'support'].map((id) => (
                <div key={id}>
                  <Icon name={text.steps.find((item) => item.id === id).icon} size={19} />
                  <span>{text.chapters[id]}</span>
                </div>
              ))}
            </div>
          )}
          <div className="student-tour-tip">
            <Icon name={last ? 'check' : 'help'} size={17} />
            <div>
              <strong>{text.tip}</strong>
              <p>{step.tip}</p>
            </div>
          </div>
        </div>
        <div className="student-tour-bottom">
          {error && (
            <div className="student-tour-error" role="alert">
              <Icon name="help" size={18} />
              <div>
                <p>{text.error}</p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => dismiss(lastDismissal.current)}
                >
                  {text.retry}
                </button>
                <button type="button" onClick={() => onDismiss(null)}>
                  {text.close}
                </button>
              </div>
            </div>
          )}
          <nav className="student-tour-progress" aria-label={text.navigation}>
            {text.steps.map((item, i) => (
              <button
                key={item.id}
                type="button"
                disabled={saving || i > visited}
                className={`${i < index ? 'is-done' : ''} ${i === index ? 'is-current' : ''}`}
                aria-current={i === index ? 'step' : undefined}
                aria-label={(i === index
                  ? text.currentStep
                  : i <= visited
                    ? text.revisitStep
                    : text.upcomingStep
                ).replace('{label}', text.chapters[item.id])}
                title={text.chapters[item.id]}
                onClick={() => goTo(i)}
              >
                <span />
              </button>
            ))}
          </nav>
          <p className="student-tour-next-up">
            {last ? (
              <>
                <Icon name="check" size={14} />
                {text.ready}
              </>
            ) : (
              <>
                <span>{text.upNext}</span>
                <strong>{text.chapters[text.steps[index + 1].id]}</strong>
              </>
            )}
          </p>
          <footer className="student-tour-actions">
            <button
              type="button"
              className="student-tour-secondary"
              disabled={saving}
              onClick={() => (index ? goTo(index - 1) : dismiss('skipped'))}
            >
              {index > 0 && (
                <Icon name="arrow" size={16} className="student-tour-back-arrow directional-icon" />
              )}
              {index ? text.back : text.skip}
            </button>
            <button
              type="button"
              className="student-tour-primary"
              disabled={saving}
              onClick={() => (last ? dismiss('completed') : goTo(index + 1))}
            >
              {saving ? text.saving : last ? text.finish : index === 0 ? text.start : text.next}
              <Icon
                name={saving ? 'refresh' : last ? 'check' : 'arrow'}
                size={17}
                className={saving ? 'student-tour-spinner' : last ? '' : 'directional-icon'}
              />
            </button>
          </footer>
          <p className="student-tour-footnote">
            <span className="student-tour-desktop-hint">
              {intro ? text.duration : text.keyboard}
            </span>
            <span className="student-tour-touch-hint">
              {intro ? text.duration : text.replayHint}
            </span>
          </p>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export default function StudentGuidedTour({ onboarding }) {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const interacted = useRef(false);
  const text = guidedTourCopy[language] || guidedTourCopy.en;

  useEffect(() => {
    if (user?.role !== 'student') return;
    let active = true;
    const applyProfile = (data) => {
      if (!active) return;
      setNeedsSetup(!data.completed && !data.skipped);
      if (!interacted.current && data.tourStatus === null) setOpen(true);
    };
    if (!isDemoMode) {
      if (onboarding) applyProfile(onboarding);
      else
        lmsApi
          .onboarding()
          .then(({ data }) => applyProfile(data))
          .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [onboarding, user?.id, user?.role]);

  async function dismiss(status) {
    interacted.current = true;
    if (status) {
      if (isDemoMode) {
        try {
          localStorage.setItem(demoKey(user), status);
        } catch {
          /* Demo can run without storage. */
        }
      } else await lmsApi.dismissGuidedTour(status);
    }
    setOpen(false);
  }

  if (user?.role !== 'student') return null;
  return (
    <>
      <div className="student-tour-entry">
        <button
          type="button"
          onClick={() => {
            interacted.current = true;
            setOpen(true);
          }}
        >
          <Icon name="help" size={17} />
          {text.replay}
          <Icon name="arrow" size={15} className="directional-icon" />
        </button>
      </div>
      {needsSetup && (
        <section className="student-tour-setup" aria-label={text.setupTitle}>
          <span className="student-tour-setup-icon">
            <Icon name="target" size={22} />
          </span>
          <div>
            <strong>{text.setupTitle}</strong>
            <p>{text.setupDescription}</p>
          </div>
          <Link to="/onboarding">
            {text.setupAction}
            <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
        </section>
      )}
      {open && (
        <TourDialog
          text={text}
          language={language}
          name={user.name?.split(' ')[0] || (language === 'ar' ? 'صديقنا' : 'learner')}
          onDismiss={dismiss}
        />
      )}
    </>
  );
}
