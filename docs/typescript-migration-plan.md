# Incremental TypeScript migration plan

Ahmed LMS should not mix ad-hoc `.js`, `.jsx`, `.ts`, and `.tsx` files without a migration boundary. The current JavaScript application is linted and tested, so migration should be feature-driven rather than a repository-wide rewrite.

## Stage 1 — tooling and shared contracts

Add `typescript`, React type packages, and a strict `tsconfig.json` with `allowJs: true`, `checkJs: false`, `noEmit: true`, and modern bundler resolution. Keep the production build unchanged initially. Define shared API/domain contracts for users, courses, lessons, bundles, orders, and paginated responses.

## Stage 2 — pure modules

Convert tested utilities first: currency/content formatting, catalogue filtering, assessment scoring, URL validation, and offline workspace serialization. These modules have small dependency surfaces and provide fast feedback on type design.

## Stage 3 — API boundary

Type the Axios client and split `lmsApi` by domain without changing endpoints. Parse and normalize API responses at this boundary so UI components receive stable domain shapes. Avoid broad `any` or assertions that simply hide uncertain server data.

## Stage 4 — feature models and hooks

Convert auth, catalogue, learning, engagement, commerce, and network providers one feature at a time. Each provider should expose an explicit context value type and keep existing behavioral tests passing.

## Stage 5 — leaf components and pages

Convert reusable leaf components before route pages. Migrate one complete feature slice per pull request, including tests. Route pages are last because they combine the most domain types.

## Quality gates

- `tsc --noEmit`, ESLint, unit tests, production build, and relevant Playwright flows must pass at every stage.
- Do not introduce `as any`, global suppression files, or optional fields merely to silence errors.
- Do not change API contracts, routes, or business rules as part of type-only work.
- Remove `allowJs` only after the final JavaScript feature has migrated.
