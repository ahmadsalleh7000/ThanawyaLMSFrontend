# LMS UI/UX, Design System, and Localization Audit

Review date: 2026-09-18

## Scope Reviewed

- Public navigation, homepage shell, catalog/course entry points, subscription entry points, authentication shell, dashboard-oriented styles, course/player styles, comments/discussion styles, assessment/progress styles, profile/support surfaces, and shared layout/UI primitives.
- Arabic/English direction handling, persisted language choice, light/dark theme handling, shared CSS token coverage, and localization source structure.

## High-Impact Findings

1. Design tokens existed, but typography, radius, spacing, focus, and elevated surfaces were not fully codified as reusable primitives.
2. Theme was persisted only as a resolved light/dark value, so System preference was not represented and initial paint could briefly render with the wrong scheme before React mounted.
3. Language direction was applied by React after mount, leaving a short first-paint risk for RTL/LTR and no early `html` direction guarantee.
4. Shared buttons used hard-coded hover colors and 12px radii while other cards/components used larger one-off radii, creating inconsistent density.
5. Several feature styles still carry hard-coded colors, shadows, and page-specific radii. The highest concentration appears in `progress-page.css`, `student-dashboard.css`, and broad dark-mode overrides.
6. RTL foundations are present through logical properties and `documentElement.dir`, but component-level icon intent still needs a route-by-route pass for previous/next arrows, breadcrumbs, pagination, and lesson navigation.
7. Localization is centralized in `translations.js`, but ad hoc strings remain in component props, accessibility labels, and backend-sourced error paths. A string extraction audit is still needed before calling localization complete.

## Changes Applied In This Pass

- Added early language and theme bootstrapping in `index.html` to set `lang`, `dir`, `data-theme`, `data-theme-preference`, and `color-scheme` before React loads.
- Added explicit System theme support in `ThemeContext`, including live updates when the OS theme changes.
- Made `LanguageContext` persist language changes from the provider effect and normalize unsupported saved values.
- Extended `tokens.css` with semantic typography, font, spacing, radius, and focus-ring tokens.
- Standardized base heading letter spacing to `0`, codified H1-H4/body sizing, and improved Arabic line-height.
- Updated shared button styles to use semantic control, border, hover, radius, and typography tokens.
- Converted the student progress page's ordinary surfaces, panels, text, markers, and action states to semantic tokens.
- Added `npm run check:style-drift` as a non-blocking inventory for hard-coded CSS colors, large one-off radii, and negative tracking.
- Converted high-traffic student dashboard metrics, course cards, lower panels, recommendations, quick links, achievements, and dark-mode overrides toward semantic dashboard/global tokens.
- Current style-drift inventory after the first Sprint 11 cleanup pass: 4,350 findings, down from the initial 4,456 scanner findings. Remaining findings are concentrated in older public-page styles and intentional hero/media treatments.
- Updated the global header theme control to expose the current Light, Dark, or System preference in Arabic and English labels/titles, including the next toggle target.
- Converted subscription summary, plan cards, payment method blocks, warnings, process cards, policy cards, empty states, and key button states toward the existing subscription token contract. Current style-drift inventory: 4,258 findings.
- Converted course-player shell, topbar controls, curriculum rail/list, lesson states, main media/lesson panels, header badges, lesson meta controls, and study cards toward semantic player/global tokens. Current style-drift inventory: 4,191 findings.
- Refined `npm run check:style-drift` to skip CSS custom-property declarations and print top files plus sample findings, making the inventory more actionable. New refined baseline: 3,936 findings.
- Converted the login/forgot-password card, form, input, focus, dark-mode autofill, and forgot-card surfaces toward shared semantic tokens while leaving intentional intro artwork treatments intact.
- Converted core registration shell, form labels, inputs, grade/relationship selectors, summary cards, consent/review blocks, and review confirmation states toward shared semantic tokens. Current refined style-drift inventory: 3,916 findings.
- Converted bundle catalog cards, benefit strip, course sequence panel, card metadata/action chips, advice list, and empty-state shell toward shared semantic tokens while preserving intentional hero/art treatments. Current refined style-drift inventory: 3,845 findings.
- Converted catalog discovery/search/select controls, active filters, results toolbar, course group headings, and course card shells toward shared semantic tokens while preserving hero/course-cover media treatments. Current refined style-drift inventory: 3,812 findings.
- Replaced repeated dark-mode palette literals in `theme.css` with shared semantic page, surface, border, text, primary, and secondary tokens across the broad route override layer. Current refined style-drift inventory: 3,595 findings, with `theme.css` reduced from 638 to 421 findings.
- Converted registration success, payment option, promo, price summary, zero-payment, receipt upload, and registration-specific dark override surfaces toward shared semantic tokens. Current refined style-drift inventory: 3,453 findings, with `registration.css` reduced from 339 to 197 findings.
- Converted course-player study steps/actions, workspace summaries, lesson tabs, practice panels, PDF/transcript/notes/resources, lesson callouts, and dark override surfaces toward shared semantic tokens while preserving video/code-lab media treatments. Current refined style-drift inventory: 3,280 findings, with `course-player.css` reduced from 336 to 163 findings.
- Converted bundle detail roadmap, progress, checkout summary, and common dark override surfaces toward shared semantic tokens while preserving catalog hero/art treatments. Current refined style-drift inventory: 3,212 findings, with `bundles.css` reduced from 244 to 176 findings.
- Converted the final subscription theme contract, active/rejected/current plan states, disabled actions, and shared subscription surfaces toward global semantic tokens. Current refined style-drift inventory: 3,188 findings, with `subscriptions.css` reduced from 182 to 158 findings.
- Converted course-detail local surface/text/accent contract, ordinary section/enrollment states, success/progress surfaces, and dark override values toward global semantic tokens; removed negative hero heading tracking. Current refined style-drift inventory: 3,149 findings.
- Converted assessment workspace, question states, modal, results/review, attempts, and progress surfaces toward global semantic tokens while preserving intentional hero/results treatments through local assessment tokens. Current refined style-drift inventory: 3,066 findings, with `assessment.css` reduced from 94 to 11 findings.
- Converted onboarding page shell, header states, option cards, placement questions, validation alert, dark option states, result summary, and recommended next-step surfaces toward global semantic tokens plus a local onboarding visual contract. Current refined style-drift inventory: 2,976 findings, with `onboarding.css` reduced from 90 to 0 findings.
- Converted course-preview page background, hero text/accent contract, player/transcript/curriculum/decision panels, media/code-demo states, missing/unavailable states, and mobile sticky CTA toward global semantic tokens plus local preview media tokens. Current refined style-drift inventory: 2,892 findings, with `course-preview.css` reduced from 84 to 0 findings.
- Converted featured-course proof strip, category filters, course cards, covers, badges, outcome blocks, metadata, and CTA states toward global semantic tokens plus a local featured-course visual contract. Current refined style-drift inventory: 2,809 findings, with `featured-courses.css` reduced from 83 to 0 findings.
- Converted student goal tracker shell, form, inputs, goal cards, progress bars, deadline/completion chips, increment action, empty state, and dark handling from legacy fallback/media styles to global semantic tokens. Current refined style-drift inventory: 2,743 findings, with `goal-tracker.css` reduced from 66 to 0 findings.
- Converted shared page hero/code-window, feature cards, video placeholder, auth card, checkout/payment assignment/evidence states, payment statuses, certificate shell, details panels, and mobile nav menu values toward semantic tokens plus a local page visual contract. Current refined style-drift inventory: 2,679 findings, with `pages.css` reduced from 64 to 0 findings.
- Converted shared chrome/header, footer, buttons, badges, cards, filters, form controls, lesson rows, notifications, and active states toward semantic tokens plus a local chrome visual contract. Current refined style-drift inventory: 2,609 findings, with `components.css` reduced from 70 to 0 findings.
- Converted remaining course-detail hero/background, labels, highlights, visual card, sections, enrollment/mobile CTA, semi-flat pass, and dark-mode course-detail overrides into semantic tokens plus a local course-detail visual contract. Current refined style-drift inventory: 2,552 findings, with `course-detail.css` reduced from 57 to 0 findings.
- Converted planner hero, goal ring, panels, task/deadline cards, progress tracks, streak calendar, achievements, and leaderboard states toward semantic tokens plus a local planner visual contract. Current refined style-drift inventory: 2,499 findings, with `planner.css` reduced from 53 to 0 findings.
- Converted payment timeline shell, step markers/connectors, current/completed states, guidance panel, success panel, and dark handling from legacy fallback/media styles to semantic tokens. Current refined style-drift inventory: 2,448 findings, with `payment-timeline.css` reduced from 51 to 0 findings.
- Removed unused `react-select` and `react-datepicker` dependencies and their obsolete registration stylesheet overrides. Final refined style-drift inventory: 2,412 findings.
- Stabilized visual capture timing and tolerances, constrained Playwright to three workers for reliable local-server execution, and refreshed the English/Arabic desktop/mobile baselines.
- Verified the final UI production gate on 2026-09-18: 112 unit tests, production build and prerender, all JavaScript/CSS/image budgets, and all 103 Playwright tests pass.

## Accepted Follow-Up Inventory

- The 2,412 style-drift findings are a documented legacy/intentional visual baseline, not a release blocker. The regression check prevents new shared or feature-style drift while future route work can reduce this inventory incrementally.
- Screen-reader spot checks and production-device acceptance remain deployment checklist activities; automated semantics, focus, dialog, contrast, direction, overflow, and visual checks pass.
- New or changed user-facing copy must continue using the centralized localization contract and include Arabic/English test coverage.
