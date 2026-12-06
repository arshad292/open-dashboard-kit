# Fit a shipment register on mobile

## Responsive contract

Keep semantic reading order consistent with visual order. Use minmax(0, 1fr), wrap action groups, and give labels room to expand. Keep data-table scrolling local and labeled.

## Manual walkthrough

Check navigation with keyboard first. Verify focus restoration, sticky header anchor padding, readable chart legends, and action target sizes. Measure document scroll width against viewport width.

## Worked acceptance test

A dispatcher on a phone needs to reach the exception queue and review a shipment without losing context. Stack the queue above charts, keep scope filters visible and wrap controls, then confine horizontal scrolling to a labeled table region.

Exercise the default view, a changed scope, and a recovery path. Check 360, 768 and 1440 CSS pixels, 200% zoom, long carrier names, and an open keyboard in the search field. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- No document-level horizontal scrolling at the supported widths.
- Sticky controls leave anchor destinations visible.
- Mobile drawer closes with Escape and restores focus.
