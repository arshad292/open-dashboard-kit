---
name: responsive-layout
description: "Implement and check dashboard layouts across mobile, tablet and desktop. Use for navigation drawers, chart reflow, locally scrollable tables, zoom and narrow screens."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Responsive Layout

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Stack the queue above charts, keep scope filters visible and wrap controls, then confine horizontal scrolling to a labeled table region.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Fit a shipment register on mobile

A dispatcher on a phone needs to reach the exception queue and review a shipment without losing context. Stack the queue above charts, keep scope filters visible and wrap controls, then confine horizontal scrolling to a labeled table region.

## Edge cases

Check 360, 768 and 1440 CSS pixels, 200% zoom, long carrier names, and an open keyboard in the search field.

## Quality checklist

- [ ] No document-level horizontal scrolling at the supported widths.
- [ ] Sticky controls leave anchor destinations visible.
- [ ] Mobile drawer closes with Escape and restores focus.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
