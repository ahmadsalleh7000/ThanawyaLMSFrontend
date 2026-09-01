# Featured Courses — UX audit

## What works

- The section appears after learning-path selection, so visitors arrive with useful context.
- Three cards limit choice overload and expose real rating, enrollment, instructor, level, duration, and price data.
- Course titles link to details, and the global grid already responds across common breakpoints.
- The catalog selects featured courses using an existing rating threshold rather than a separate hardcoded list.

## Problems and opportunities

- **No explicit card CTA:** visitors must infer that the title is clickable, reducing discoverability and touch usability.
- **Weak comparison order:** rating, learners, level, duration, instructor, and price are separated rather than grouped around a decision.
- **No lesson count:** the available catalog contains this useful scope signal, but the card does not show it.
- **No discovery control:** visitors cannot narrow the featured selection by category.
- **Abstract covers:** gradients and large icons create color but communicate little about the course topic or format.
- **Trust ambiguity:** ratings are shown without explaining that they are course ratings; review counts cannot be reliably claimed from current fixtures.
- **Certificate value is hidden:** the product supports completion certificates, but cards do not surface that outcome.
- **Missing focus-within treatment:** keyboard focus on a card link does not provide the same contextual elevation as pointer hover.
- **Tablet behavior hides a course:** one card disappears at medium widths, reducing discoverability for no product reason.
- **No public wishlist contract:** adding a favorite action here would call protected engagement behavior for an anonymous visitor.

## Redesign decision

Build a dedicated, reusable FeaturedCoursesSection with internal category filtering and a reusable FeaturedCourseCard. Keep the existing featured-course selection supplied by CatalogContext. Reorder card information around selection confidence and provide a full-width primary action. Use catalog-derived values only: category, title, summary, instructor, rating, enrollments, level, duration, lesson count, preview availability, and price.

Use a code-native thumbnail treatment because the catalog has no image asset field. This avoids decorative network requests and layout shift while preserving a premium visual identity. A real media component can replace it later when the API supplies optimized image URLs and alt text.

## Accessibility and responsive decisions

- Category filters use actual buttons with pressed state and a labelled group.
- Cards remain semantic articles with a heading and explicit link labels.
- The certificate indicator includes text and never relies on color alone.
- Focus-within mirrors hover elevation, and global focus-visible styling remains active.
- Actions meet touch-target guidance; filters wrap rather than scroll horizontally.
- The grid moves from three columns to two and one without hiding courses.
