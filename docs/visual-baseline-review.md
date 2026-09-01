# Visual baseline review

Representative English desktop diffs were generated for the home page, course details, and student dashboard. English/Arabic desktop and mobile dashboard renders were then inspected at full-page scale.

## Approved

The four student-dashboard baselines were updated. Their previous dimensions predated the family-linking panel and expanded quick actions. The new English and Arabic desktop/mobile renders preserve hierarchy, RTL behavior, responsive stacking, and footer separation; the increased page height is intentional.

## Not approved

Home and course-detail desktop snapshots remain unchanged. Their reported differences are approximately 0.01% and are concentrated around navigation text rasterization rather than reviewed layout or product changes. Updating these images would hide environmental font-rendering noise without documenting a design decision.

Future snapshot changes should include the expected image, actual image, diff image, and a short explanation of the intended product change.
