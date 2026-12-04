const KEY = 'lms_stale_build_reload_at';

/**
 * After a deploy, page files of the old build are gone, so an open tab fails to load the next
 * page and React keeps the failed load. Vite reports it as `vite:preloadError`: reload once to
 * get the new build. Not again within a minute, so a real outage cannot cause a reload loop.
 */
export function reloadOnStaleBuild(win = window) {
  win.addEventListener('vite:preloadError', (event) => {
    const last = Number(win.sessionStorage.getItem(KEY)) || 0;
    if (Date.now() - last < 60000) return;
    event.preventDefault();
    win.sessionStorage.setItem(KEY, String(Date.now()));
    win.location.reload();
  });
}
