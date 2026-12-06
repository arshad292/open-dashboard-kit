---
name: data-visualization
description: "Select and verify accessible dashboard charts, metrics and aggregations. Use for trends, comparisons, distributions, reporting periods and chart accessibility."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Data Visualization

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Bucket paid revenue by day, compare equal windows, display orders and paid revenue with separate units, and provide daily exact values as a table.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Explain a falling paid-revenue chart

A merchant needs to know whether volume fell or refunds rose. Bucket paid revenue by day, compare equal windows, display orders and paid revenue with separate units, and provide daily exact values as a table.

## Edge cases

Handle zero prior revenue, missing calendar days, returns, late events, and totals that differ from rounded labels.

## Quality checklist

- [ ] Bar lengths start at zero.
- [ ] Accessible text uses the same source values as the chart.
- [ ] Summed buckets reconcile to the overall total using unrounded units.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
