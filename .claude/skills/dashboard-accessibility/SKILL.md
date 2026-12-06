---
name: dashboard-accessibility
description: "Evaluate and improve keyboard access, visible focus, contrast, dialog semantics, status announcements, data tables and chart alternatives. Use for dashboard accessibility reviews and fixes."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Dashboard Accessibility

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Focus the search input when the dialog opens, use Arrow Up/Down to move across matching destinations, and return focus after Escape.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Repair a dashboard command palette

A keyboard user opens search and must be able to type and navigate immediately. Focus the search input when the dialog opens, use Arrow Up/Down to move across matching destinations, and return focus after Escape.

## Edge cases

Verify empty query results, long labels, dark theme contrast, reduced motion, and a target route loaded using Enter.

## Quality checklist

- [ ] Focus never disappears after opening or closing a dialog.
- [ ] Charts and status values can be understood without color.
- [ ] Browser smoke checks and manual assistive-technology checks are recorded separately.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
