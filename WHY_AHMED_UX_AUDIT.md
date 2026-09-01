# Why Ahmed LMS — focused UX audit

## Current strengths

- The section appears immediately after the hero proof rail, which is the right point to answer the visitor's comparison question.
- Its bento layout is more memorable than a row of identical feature cards.
- Outcome labels such as practical work and visible progress translate features into learner benefits.
- Semantic section, heading, and article markup provide a sound accessibility baseline.

## Problems to solve

- **Generic positioning:** “Everything you need to move forward” does not explain why this platform is meaningfully different from another LMS.
- **Competing hierarchy:** four cards, decorative numbers, a code sample, and a chart all compete for attention. The eye does not get one clear argument.
- **Decoration without evidence:** the chart suggests measured improvement but is not connected to real platform data.
- **Disconnected trust:** useful catalog statistics exist in the hero, but the value claims themselves are not supported by nearby evidence.
- **Feature overlap:** self-paced access and certificates are repeated elsewhere on the page without building a coherent learning story.
- **Weak conversion bridge:** there is no direct next step for a visitor who is convinced by the section.
- **Mobile cost:** tall decorative cards create substantial scrolling before the visitor reaches courses.
- **Social proof risk:** the current catalog does not contain enough approved testimonials or partner data to justify a logo wall or testimonial carousel.

## Redesign decision

Lead with one differentiated promise: learners understand a concept, apply it, and leave with visible proof of progress. Use three concise pillars instead of four equally weighted claims, make the learning model visually explicit, and support it with statistics calculated from catalog data. Offer a lesson preview as the lowest-friction conversion action.

No completion rate, satisfaction rate, partnership, AI capability, lifetime-access promise, or fabricated testimonial should appear until the backend provides verified data for it.

## Accessibility and interaction decisions

- Preserve a single labelled section and semantic articles.
- Keep decorative icons hidden from assistive technology while retaining meaningful text labels.
- Use links—not clickable cards—for actions, with visible keyboard focus supplied by the global design system.
- Disable reveal and hover movement when reduced motion is requested.
- Stack the narrative before statistics on small screens and maintain a minimum 44px action target.
