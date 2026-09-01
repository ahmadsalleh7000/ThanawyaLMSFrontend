export function isNavigationTargetActive(target, location) {
  const [pathname, searchHash = ''] = target.split(/(?=[?#])/);
  return (
    location.pathname === pathname &&
    (!searchHash || `${location.search}${location.hash}` === searchHash)
  );
}
