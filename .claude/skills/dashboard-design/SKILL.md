---
name: dashboard-design
description: "Design and implement dashboard layouts, workflows, metrics and charts. Use when building or reviewing a React or Next.js dashboard, reporting workspace, KPI page or admin interface."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Dashboard Design

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Choose open ticket count, overdue count, and median open age. Bucket the trend by UTC day, then show an overdue queue with owner and next action.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Build a support workload view

A team lead needs to see whether the overnight backlog requires reassignment. Choose open ticket count, overdue count, and median open age. Bucket the trend by UTC day, then show an overdue queue with owner and next action.

## Edge cases

Check an empty team, an unassigned ticket, a daylight saving transition, and canceled tickets before promising an SLA metric.

## Quality checklist

- [ ] Paid totals match the detail population.
- [ ] Period boundaries and unavailable values are documented.
- [ ] A table action works with only the keyboard.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) and the [dashboard layout reference](references/design-guidance.md).
