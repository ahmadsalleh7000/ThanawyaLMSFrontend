# Home and catalogue CSS consolidation review

The home experience is intentionally layered: base home layout, section-specific files, motion/effects, and late visual polish. Identical selector names across these files are usually responsive variants or deliberate cascade overrides, not dead duplication.

This review removed the verified duplicate `position: relative` declaration for catalogue radio labels. The home divider rules were retained: `home-effects.css` owns geometry while `home-polish.css` adds the final shadow treatment. Combining them would increase coupling between structure and polish without reducing emitted CSS meaningfully.

Future consolidation should use a before/after desktop and mobile screenshot for both languages. Candidate work should move ownership one component at a time; it must not merge selectors based only on similar names.
