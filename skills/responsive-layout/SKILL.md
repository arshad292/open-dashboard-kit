---
name: responsive-layout
description: Build and test responsive dashboard navigation, grids, forms, cards, charts and tables. Use when implementing layouts for mobile, tablet and desktop or fixing overflow.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Responsive Layout

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Inspect the smallest supported viewport and determine content priority. Keep semantic DOM order aligned with reading order. Use intrinsic widths, minmax(0,1fr), wrapping and container-specific breakpoints instead of fixed screen assumptions.
3. Stack complex charts on narrow screens, collapse navigation into a labeled dialog, and put wide tables in a locally scrollable region. Maintain touch target sizes and focus visibility. Ensure sticky headers do not obscure anchored content.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Measure document scroll width at 360, 768 and 1440 pixels, test zoom and long translations, keyboard tab order and modal focus restoration. Verify anchor targets remain visible.

## Example

A desktop four-card grid becomes two columns and then one where labels cannot fit. A table can scroll inside its panel without causing document overflow; keep filters above it and allow wrapping.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
