# Home hero refinement audit

## What already works

- The academy eyebrow identifies Egyptian secondary students immediately.
- The short two-part slogan is memorable and uses one controlled accent treatment.
- The layout has a clear text/visual balance and a strong dark educational palette.
- Grade cues, lesson progress, practical reassurance, and catalog-derived statistics support trust.
- Primary and secondary actions are real links with global focus-visible treatment.
- The typewriter element gives the academy a distinctive programming identity.

## What weakens the hierarchy

- Course search appears before the CTA group, making the visitor choose between typing, grade selection, and preview before the primary action is clear.
- “Choose your grade” describes a classification step rather than the motivating action of beginning to learn.
- The visual's large play button reads as a generic video platform; programming is represented mostly by a decorative `</>` mark.
- The floating `4.9` rating duplicates nearby trust statistics and is not tied to the visible lesson.
- Multiple CSS layers define the same preview dimensions, creating avoidable cascade complexity.
- At laptop heights, a 570px minimum plus surrounding spacing pushes the next-section cue too far below the fold.
- The typewriter is useful brand identity but visually competes with the eyebrow when both appear before the headline.

## Refinement decisions

- Keep the eyebrow first, then make the headline the immediate dominant message. Move the typewriter below the reassurance line as a supporting programming signature.
- Place CTAs before search and rename the primary action “Start learning now.”
- Transform the visual into an integrated lesson/code-editor preview with syntax styling, an LTR code surface, and a progress-oriented floating card.
- Calculate the hero rating from catalog data rather than hardcoding it.
- Reduce minimum height and decorative motion amplitude while retaining existing reduced-motion behavior.
- Keep search available, but style it as a lower-priority quick discovery tool after the main action.
