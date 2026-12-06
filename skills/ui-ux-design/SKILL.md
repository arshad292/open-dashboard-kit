---
name: ui-ux-design
description: "Design dashboard experiences around a user's decisions and recurring workflows. Use for navigation, information architecture, user journeys, usability review or interaction design."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Ui Ux Design

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Lead with outstanding balance, aging buckets, and a queue sorted by overdue balance. A queue click should reveal the invoice row and move focus to the record search.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Triage overdue invoices

A collector needs to find the next customer to contact and verify the balance. Lead with outstanding balance, aging buckets, and a queue sorted by overdue balance. A queue click should reveal the invoice row and move focus to the record search.

## Edge cases

Handle zero overdue invoices, a selected department without matches, and a pending confirmation canceled with Escape.

## Quality checklist

- [ ] The first actionable item is visible at a narrow viewport.
- [ ] Focus returns to the initiating control when the dialog closes.
- [ ] Filtering and reset have distinct, visible outcomes.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
