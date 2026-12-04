import { afterEach, expect, it, vi } from 'vitest';
import { reloadOnStaleBuild } from './reloadOnStaleBuild';

afterEach(() => window.sessionStorage.clear());

it('reloads once when an old build file fails to load, and never loops', () => {
  const target = new window.EventTarget();
  const reload = vi.fn();
  const win = {
    addEventListener: target.addEventListener.bind(target),
    sessionStorage: window.sessionStorage,
    location: { reload },
  };
  reloadOnStaleBuild(win);

  const failed = new window.Event('vite:preloadError', { cancelable: true });
  target.dispatchEvent(failed);
  expect(reload).toHaveBeenCalledTimes(1);
  expect(failed.defaultPrevented).toBe(true);

  // The reloaded page fails again straight away (a real outage): show the error instead.
  target.dispatchEvent(new window.Event('vite:preloadError', { cancelable: true }));
  expect(reload).toHaveBeenCalledTimes(1);
});
