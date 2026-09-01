# Popular Now — UX audit

## Current strengths

- The section already offers category filters, explicit actions, strong course metadata, responsive cards, and visible enrollment and rating proof.
- Featured-course eligibility remains controlled by CatalogContext, keeping presentation separate from catalog business logic.
- Cards expose only data the catalog actually supplies and retain accessible keyboard and touch interactions.

## Core problem

“Popular now” implies time-bounded momentum, but the current API provides cumulative enrollment totals and ratings only. It does not provide enrollment timestamps, weekly growth, recent activity, content publication dates, or a trending score. Calling a course “fast growing,” “popular this week,” or “trending now” would be fabricated urgency.

## Remaining discovery weaknesses

- Courses are not explicitly ranked, so the popularity story depends on users comparing enrollment numbers themselves.
- The existing “Learner favorite” badge identifies only the enrollment leader and does not explain why the other courses are included.
- Aggregate momentum is missing; visitors cannot see the combined scale or quality of the recommended set.
- The section badge and headline emphasize general quality more than community choice.
- There is no explanation of the ranking method, weakening transparency.

## Redesign strategy

Position the module as “Popular with learners,” an evidence-backed popularity snapshot rather than a real-time trend feed. Sort eligible courses by enrollment, show a visible rank, label the enrollment leader “Most chosen,” label the highest-rated course “Top rated,” and call remaining eligible courses “Popular pick.” Add aggregate enrollments, average rating, and course count with a note that these figures come from current catalog data.

This creates momentum and social proof without claiming weekly behavior the product cannot measure. True Today / Week / Month filters should only be added after the API exposes timestamped enrollment events or a server-generated trending score.

## Accessibility and motion

- Ranking and popularity meanings use visible text, not color alone.
- Aggregate proof uses a semantic description list.
- Existing filter buttons retain pressed state and keyboard behavior.
- A subtle pulse is limited to the popularity status dot and is disabled by the global reduced-motion rule.
