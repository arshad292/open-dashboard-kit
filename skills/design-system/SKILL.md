---
name: design-system
description: "Create reusable React components and semantic dashboard tokens. Use for component APIs, variants, theming, dark mode, token migrations and design system reviews."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Design System

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Use a StatusIndicator with a label and a semantic tone. Allow neutral, positive, warning, critical, and accent tones. Preserve business labels and export raw status text.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Add an overdue status indicator

Finance needs consistent status text across a queue, table, and export. Use a StatusIndicator with a label and a semantic tone. Allow neutral, positive, warning, critical, and accent tones. Preserve business labels and export raw status text.

## Edge cases

Try long translated labels, forced colors, both themes, and disabled focus behavior.

## Quality checklist

- [ ] Interactive controls have a visible focus indicator.
- [ ] Shared styles stay scoped to the consumer's dashboard.
- [ ] A change to tokens is checked in both themes.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
