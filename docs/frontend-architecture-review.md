# Frontend architecture review

## Current architecture

The application uses a feature-oriented React structure. Route composition and guards live under `app`, domain state lives under `features`, HTTP infrastructure and reusable primitives live under `shared`, and route screens live under `pages`. This is appropriate for the current application and should be preserved.

Server state is accessed through `shared/api/lmsApi`; catalogue, authentication, learning, engagement, and commerce state are separated into focused providers. Filters use URL state, transient form state remains local, and private routes are protected independently from paid-course enrollment.

## Improvements completed in this review

- Added a reusable async-resource hook with stale-request and unmount protection for simple read-only screens.
- Replaced repeated loading/error implementations in bundle and credential screens.
- Removed redundant nested Suspense boundaries while preserving route-level lazy loading.
- Enabled hook dependency linting and corrected unstable context actions and effect dependencies.
- Sanitized server-provided navigation and verification URLs to HTTP(S) only.
- Prevented raw Axios transport messages from reaching end users.
- Improved shared empty and retry-state semantics.

## Deliberately preserved

- The feature-oriented JavaScript architecture was not replaced with an arbitrary folder template.
- Existing routes, API contracts, roles, enrollment rules, payment flows, and visual system were not changed.
- React Context was retained because the current domain split is understandable and the application does not need another state library.
- JavaScript was not partially migrated to TypeScript. A migration should be separately planned and performed feature by feature.

## Remaining risks and recommended follow-up

1. API bearer tokens are persisted in local storage because the Laravel API currently issues Sanctum personal-access tokens. A future coordinated authentication change should use secure, HTTP-only, same-site cookies; changing only the frontend would break sessions.
2. `CoursePlayer`, `CourseAssessment`, `Dashboard`, `Onboarding`, and `Profile` now delegate their largest view sections to feature components. Their remaining route-level orchestration can move into focused hooks when those workflows next change.
3. The CSS is already split by page and feature, but older home/catalog layers contain overlapping selectors. Consolidate them incrementally with visual comparison, not a bulk rewrite.
4. Dynamic public course pages need server-rendered metadata or an edge prerenderer for crawlers that do not execute JavaScript.
5. Existing desktop visual snapshots have known drift. Review the diffs before approving new baselines; never update snapshots merely to make CI green.
