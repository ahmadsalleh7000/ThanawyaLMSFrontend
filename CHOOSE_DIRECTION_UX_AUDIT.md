# Choose Your Direction — UX audit

## What currently works

- Three paths are a manageable choice set and map to the catalog's core technical areas.
- Consistent cards, recognizable icons, skill chips, and responsive stacking make the section easy to scan.
- The uncertainty prompt acknowledges that beginners may need help.
- Semantic section and article markup create a good accessibility baseline.

## Friction and visual weaknesses

- **The cards describe subjects, not decisions.** They do not say who each path is best for or what the learner can expect to build.
- **Every card has the same weight.** There is no evidence-backed recommendation or comparison anchor.
- **Repeated metadata adds little value.** “Self-paced” appears on every card while course count, time commitment, rating, and learner interest are absent.
- **CTAs lose intent.** Every “Explore path” link opens the same unfiltered catalog, forcing the visitor to make the choice again.
- **Decorative numbering dominates useful information.** Large 01/02/03 labels consume hierarchy without reducing uncertainty.
- **The guidance CTA is high friction.** Contacting support is a heavy next step for a visitor who only needs a starting recommendation.
- **Copy is category-led.** It explains the curriculum but does not clearly state the learner outcome or starting suitability.
- **Mobile comparison is expensive.** Tall cards repeat the same structure and force substantial scrolling.

## Redesign strategy

Create a decision-support section rather than a promotional card grid. Each card should answer, in order: who it is for, what outcome it enables, what skills it covers, how many courses and hours it contains, and where the CTA leads. Derive course count, duration, rating, enrollment, and popularity from the current catalog rather than hardcoding marketing claims.

The most popular path receives a textual “Most explored” label as well as visual emphasis, so meaning never depends on color alone. Each CTA carries its category into the course catalog. The uncertainty panel recommends programming foundations as the low-risk starting point while retaining human guidance as a secondary option.

## Responsive and accessibility decisions

- Use semantic articles, description lists for comparable metadata, and real links for all actions.
- Preserve a visible section heading association and global keyboard focus treatment.
- Keep action targets at least 44px tall on touch devices.
- Switch from three columns to two and then one without horizontal scrolling.
- Disable elevation and icon movement through the existing reduced-motion rule.
