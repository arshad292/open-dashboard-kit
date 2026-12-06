---
name: logistics-dashboard
description: "Build freight dashboards and shipment exception workflows. Use for carriers, lanes, on-time delivery, freight spend, milestones and delivery SLA reports."
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.3.0"
---

# Logistics Dashboard

## Workflow

1. Inspect the existing routes, data model, UI primitives, and tests. Identify the user decision and preserve current working behavior.
2. Separate delivered, active, and exception records. Sort actionable exceptions by promise time and display lane, carrier, reason, owner if available, and the next required action.
3. Validate the edge cases below in the existing setup. Run the appropriate unit and browser checks and record the evidence.
4. Use the [implementation reference](references/implementation.md) when writing or reviewing the workflow. Keep permissions, mutations, deployment, and secrets in the host application's authorized boundaries.

## Example · Triage a morning freight exception desk

A dispatcher needs to find delayed or blocked shipments and decide whom to contact. Separate delivered, active, and exception records. Sort actionable exceptions by promise time and display lane, carrier, reason, owner if available, and the next required action.

## Edge cases

Check delivered late, an overdue active shipment, an open exception that is not due yet, canceled shipments, unknown promises, and mixed currencies.

## Quality checklist

- [ ] On-time rate counts eligible delivered shipments only.
- [ ] Exception queue selection agrees with the shipment register and export.
- [ ] Currency and time assumptions are explicit.
- [ ] Report exact checks and any uncovered paths.

See the [worked example](references/implementation.md) for implementation decisions and acceptance criteria.
