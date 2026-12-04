---
name: dashboard-accessibility
description: Audit and improve dashboard accessibility, keyboard controls, semantic tables, charts, contrast and focus behavior. Use for accessibility fixes or WCAG-oriented review.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Dashboard Accessibility

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Identify landmarks, headings, accessible names, keyboard paths and dynamic status announcements. Prefer native elements and established accessible primitives. Inspect real interactions, not just markup.
3. Ensure visible focus, logical tab order, labeled controls, semantic table headers, contrast in each theme, no color-only status, reduced-motion support and textual chart alternatives. For dialogs, handle Escape, focus containment and restoration. Avoid claiming conformance from automated tests alone.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Run automated accessibility checks where available, then manual keyboard and screen-reader review. Record specific failures, affected components, fixes and remaining gaps.

## Example

An empty transaction search announces the result count politely; an icon-only export control has an accessible name. A chart has a nearby data table or summary that communicates equivalent values.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
