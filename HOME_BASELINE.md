# Public Home Baseline

Baseline date: 2026-08-01

This document records the protected public-home behavior after grade-first discovery was introduced
in Phase 2. It distinguishes intentional future changes from regressions.

## Current section order

1. Hero
2. Grade selection
3. Featured programs
4. How you will learn
5. Why Ahmed Academy
6. Practice that proves progress
7. Student and parent audiences
8. Final call to action

The order is protected by `e2e/home-baseline.spec.js`. Grade and featured-program discovery now
appear before explanatory methodology and trust content.

## Current conversion destinations

- Hero primary CTA: `/#grades`
- Hero preview CTA: derived from the first featured catalog course with a preview lesson
- Final grade CTA: `/#grades`
- Final account CTA: `/register`

Phase 3 removed the Grade 1 and Python assumptions. Grade CTAs now lead to the grade chooser and the
preview destination follows available catalog data.

## Responsive baseline

Horizontal overflow is checked at:

- 1440px
- 1024px
- 768px
- 430px
- 390px

The home page must remain usable in English LTR and Arabic RTL.

## Accessibility baseline

- One public-home `h1` communicates the primary value proposition.
- Major sections use labelled semantic `section` elements.
- The skip link must be the first keyboard stop and move focus to `#main-content`.
- The language switch must update `lang`, `dir`, visible content, and persisted preference.
- Decorative hero content remains hidden from assistive technology.
- Reduced-motion styles remain available for animated elements.

## Data baseline

- Hero rating and lesson totals are derived from the catalog.
- The displayed enrollment total is the sum of course enrollments, not a unique learner count.
- Featured courses support an empty result state.
- Page-level catalog loading, retry, and error states are not yet represented; these belong to Phase 6.

## Phase 1 verification commands

```bash
npm run format:check
npm run lint
npm run test -- --run
npm run build
npm run test:e2e
```
