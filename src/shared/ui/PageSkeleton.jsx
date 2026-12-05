// Loading placeholders shaped like the page that is about to appear, so nothing jumps when it
// loads. Pages share a handful of layouts; the URL says which one is coming.

const LAYOUTS = [
  ['player', /^\/course-player\//],
  [
    'dashboard',
    /^\/(dashboard|planner|student-progress|parent-dashboard|parent\/|teacher-dashboard|teacher\/|my-assessments|my-assignments|assessment-history)/,
  ],
  [
    'detail',
    /^\/(course-preview|course-reviews|courses\/[^/]+|learning-paths\/[^/]+|bundles\/|certificate\/|checkout\/|subscription-checkout|order-confirmation|assessment-review|course-assessment)/,
  ],
  ['cards', /^\/(my-courses|wishlist|learning-paths|courses|bundles|subscriptions|search)/],
];

export function skeletonLayoutFor(pathname = '') {
  return LAYOUTS.find(([, pattern]) => pattern.test(pathname))?.[0] || 'list';
}

const Line = ({ className = '' }) => <span className={`page-skeleton-block ${className}`.trim()} />;

function Banner({ ring = false }) {
  return (
    <div className="page-skeleton-banner">
      <Line className="page-skeleton-banner-icon" />
      <div className="page-skeleton-stack">
        <Line className="page-skeleton-kicker" />
        <Line className="page-skeleton-title" />
        <Line className="page-skeleton-copy" />
      </div>
      <Line className={ring ? 'page-skeleton-ring' : 'page-skeleton-stat'} />
    </div>
  );
}

const Rows = ({ count }) =>
  Array.from({ length: count }, (_, index) => (
    <div className="page-skeleton-list-row" key={index}>
      <Line className="page-skeleton-avatar" />
      <div className="page-skeleton-stack">
        <Line className="page-skeleton-line-strong" />
        <Line className="page-skeleton-line is-short" />
      </div>
      <Line className="page-skeleton-chip" />
    </div>
  ));

function Panel({ rows = 3, className = '' }) {
  return (
    <div className={`page-skeleton-panel ${className}`.trim()}>
      <Line className="page-skeleton-panel-title" />
      <Rows count={rows} />
    </div>
  );
}

const Card = () => (
  <div className="page-skeleton-card">
    <Line className="page-skeleton-card-visual" />
    <Line className="page-skeleton-line-strong" />
    <Line className="page-skeleton-line" />
    <Line className="page-skeleton-line is-short" />
    <Line className="page-skeleton-button" />
  </div>
);

function Body({ layout }) {
  if (layout === 'player')
    return (
      <div className="page-skeleton-player">
        <div className="page-skeleton-player-bar">
          <Line className="page-skeleton-chip" />
          <Line className="page-skeleton-line-strong" />
        </div>
        <div className="page-skeleton-player-body">
          <div className="page-skeleton-panel page-skeleton-curriculum">
            <Line className="page-skeleton-panel-title" />
            <Rows count={3} />
          </div>
          <div className="page-skeleton-lesson">
            <div className="page-skeleton-lesson-head">
              <Line className="page-skeleton-kicker" />
              <Line className="page-skeleton-title" />
            </div>
            <Line className="page-skeleton-video" />
            <div className="page-skeleton-tabs">
              {[0, 1, 2].map((tab) => (
                <Line key={tab} className="page-skeleton-tab" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  if (layout === 'dashboard')
    return (
      <>
        <Banner ring />
        <div className="page-skeleton-stats">
          {[0, 1, 2, 3].map((stat) => (
            <div className="page-skeleton-panel page-skeleton-stat-tile" key={stat}>
              <Line className="page-skeleton-avatar" />
              <div className="page-skeleton-stack">
                <Line className="page-skeleton-number" />
                <Line className="page-skeleton-line is-short" />
              </div>
            </div>
          ))}
        </div>
        <div className="page-skeleton-split">
          <Panel rows={3} />
          <Panel rows={2} />
        </div>
      </>
    );
  if (layout === 'detail')
    return (
      <>
        <Banner />
        <div className="page-skeleton-split">
          <div className="page-skeleton-panel">
            <Line className="page-skeleton-panel-title" />
            <Line className="page-skeleton-video" />
            <Line className="page-skeleton-line" />
            <Line className="page-skeleton-line is-short" />
          </div>
          <div className="page-skeleton-panel page-skeleton-aside">
            <Line className="page-skeleton-panel-title" />
            <Line className="page-skeleton-line" />
            <Line className="page-skeleton-line" />
            <Line className="page-skeleton-line is-short" />
            <Line className="page-skeleton-button is-wide" />
          </div>
        </div>
      </>
    );
  if (layout === 'cards')
    return (
      <>
        <Banner />
        <div className="page-skeleton-grid">
          {[0, 1, 2].map((card) => (
            <Card key={card} />
          ))}
        </div>
      </>
    );
  return (
    <>
      <Banner />
      <Panel rows={5} />
    </>
  );
}

export default function PageSkeleton({ layout, withHeader = false }) {
  const shape =
    layout || skeletonLayoutFor(typeof window === 'undefined' ? '' : window.location.pathname);
  return (
    <div className={`page-skeleton-shell is-${shape}`} aria-hidden="true">
      {/* Shown before the site layout exists (sign-in check), so the header doesn't flash away. */}
      {withHeader && (
        <div className="page-skeleton-site-header">
          <Line className="page-skeleton-logo" />
          <div className="page-skeleton-nav">
            {[0, 1, 2, 3].map((item) => (
              <Line key={item} className="page-skeleton-nav-item" />
            ))}
          </div>
        </div>
      )}
      <div className="page-skeleton-page">
        <Body layout={shape} />
      </div>
    </div>
  );
}
