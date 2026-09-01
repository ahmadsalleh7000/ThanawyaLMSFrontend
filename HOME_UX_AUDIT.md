# Home UX audit

## Executive assessment

The current home is visually polished and communicates the LMS category well to anonymous visitors.
Its largest product weakness is state awareness: authenticated students and parents receive nearly
the same acquisition page as new visitors. That makes the page attractive but weak for retention.

The redesign should preserve the public marketing journey while introducing a compact personalized
home experience for signed-in users. It should also reduce duplication and split the 419-line route
component into focused, testable home components.

## Navigation and application shell

### What works

- Sticky navigation keeps primary destinations available.
- Active states, keyboard focus, skip navigation, language switching, and mobile disclosure exist.
- Student and parent routes appear conditionally.

### Problems and opportunities

- Course search is absent from the highest-discovery area.
- Notifications use a decorative dot that does not communicate count or state.
- The profile and logout actions compete visually with primary navigation.
- There is no quick access to saved courses.

### Decision

Add course search to the home hero and keep account utilities visually secondary. Avoid adding more
top-level links; use personalized widgets for saved and active learning destinations.

## Hero

### What works

- Strong value proposition, clear primary and secondary actions, good contrast, and responsive layout.
- The terminal identity, course-player preview, and restrained motion reinforce the platform purpose.
- Motion respects `prefers-reduced-motion` and directional icons support RTL.

### Problems and opportunities

- It always speaks to a prospective learner, even when the learner is signed in.
- There is no search, personalized greeting, next lesson, current progress, or learning streak/goal.
- Statistics combine dynamic learner totals with a hard-coded course count.
- The decorative course preview consumes substantial attention after it has already established value.

### Decision

Keep the acquisition hero for anonymous visitors. Show a focused learner welcome panel for signed-in
students and a child-progress overview for parents. Derive all visible counts from current data.

## Technology credibility panel

### What works

- It provides immediate context about the skills taught without inventing partner logos.
- Labels remain readable and responsive.

### Problems and opportunities

- It is useful for acquisition but repetitive for returning learners.
- Abbreviated marks are decorative and do not add information beyond the visible names.

### Decision

Retain it only for anonymous visitors. Keep technology names as the accessible content.

## Benefits bento grid

### What works

- Benefits connect platform capabilities to practical outcomes.
- The bento hierarchy creates visual interest and avoids four identical cards.

### Problems and opportunities

- Four large cards immediately after a large hero create a long acquisition preamble before courses.
- Decorative code and charts increase density without being actionable.
- Returning learners do not need repeated platform persuasion.

### Decision

Retain and slightly compress this section for anonymous visitors. Do not show it in the personalized
learner experience.

## Learning paths

### What works

- It reduces choice anxiety by organizing courses around goals rather than catalog categories.
- Skills and self-paced expectations improve information scent.

### Problems and opportunities

- Every path currently links to the same unfiltered catalog.
- Skill names are not localized.
- There is no indication of which courses belong to a path.

### Decision

Connect path actions to query-backed catalog filtering. Keep path cards focused on outcome, skills,
and level rather than adding more metrics.

## Featured courses

### What works

- Cards include category, title, instructor, rating, learner count, level, duration, and price.
- Card hierarchy and hover feedback are strong.

### Problems and opportunities

- There is no empty-state handling at the section level.
- Returning learners see discovery instead of active enrollment first.
- Recommendations are based only on rating, not learning history.
- Cover art is generated decoration rather than course media.

### Decision

Keep featured courses for prospects. For students, show active courses first and a smaller discovery
row second. Preserve a graceful empty state and avoid claiming personalization until the backend
provides recommendation signals.

## How learning works

### What works

- Three steps are easy to scan and set a clear expectation.
- Ordered-list semantics communicate sequence correctly.

### Problems and opportunities

- The section is redundant for experienced signed-in users.
- It provides no direct action at the end.

### Decision

Keep it for anonymous users and connect its final stage visually to course discovery.

## Student and parent value cards

### What works

- They distinguish the two supported audiences.
- Benefits are concise and role-oriented.

### Problems and opportunities

- Both CTAs lead to the same registration flow without passing an intended role.
- Showing both cards after login is unnecessary.

### Decision

Keep them in the public journey and pass role intent into registration later when backend contracts
support it. Replace them with role-specific widgets after authentication.

## Final CTA and footer

### What works

- The final CTA provides a clear close to the acquisition narrative.
- Footer information architecture is simple and predictable.

### Problems and opportunities

- The final CTA repeats the hero actions without addressing remaining hesitation.
- Legal and support links are adequate, but there is no system/status or help context.

### Decision

Keep one decisive closing CTA for anonymous visitors. Signed-in users should receive a next-action
panel instead of another registration prompt.

## Accessibility review

### Existing strengths

- Semantic sections and headings, keyboard focus, skip link, reduced-motion behavior, RTL support,
  accessible route navigation, and screen-reader text for the typewriter.

### Risks to address

- Search needs a visible label or accessible name, keyboard submission, and clear button text.
- Progress widgets need `progressbar` roles and numeric values.
- Color cannot be the only indicator of course or progress state.
- Personalized empty states must remain actionable.
- Touch targets should remain at least 44 by 44 CSS pixels.

## Performance and architecture

- `Home.jsx` is 419 lines and mixes data selection, personalization, content configuration, and UI.
- Home styling is fragmented across multiple large files, making cascade behavior difficult to reason
  about even though the download size remains modest.
- Scroll reveal uses one shared observer, which is appropriate.
- No large image assets or animation libraries are loaded, which should be preserved.

## Implementation priorities

1. Add anonymous versus authenticated home states.
2. Add accessible query-backed course search.
3. Add student continue-learning, progress summary, weekly goal, saved-course access, and discovery.
4. Add parent child-progress overview and direct monitoring actions.
5. Refactor home into focused components with shared course-card presentation.
6. Add skeleton/empty/error-safe widgets and role-aware E2E coverage.
7. Consolidate home CSS after behavior is stable.
