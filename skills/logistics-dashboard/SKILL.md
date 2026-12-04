---
name: logistics-dashboard
description: Build freight and shipment tracking dashboards with delivery KPIs, carrier performance, exception workflows and cost reporting. Use for logistics, transportation, warehouse and freight visibility interfaces.
license: MIT
metadata:
  author: open-dashboard-kit
  version: "0.2.0"
---

# Logistics Dashboard

## Workflow

1. Inspect the existing project, user requirements and data contracts. Preserve existing working behavior.
2. Define shipment identity, origin/destination, carrier, transport mode, planned versus actual milestones, exception state, time zone and currency. Keep event time distinct from ingestion time. Decide which status is authoritative.
3. Calculate on-time rate only from completed deliveries with known promises; show open exceptions separately and reconcile active versus delivered shipments. Distinguish quoted freight from actual cost and separate currencies unless a documented conversion is used. Avoid exposing personal shipment details in fixtures.
4. Implement the smallest complete solution using existing primitives. Add tests that exercise the actual user workflow.
5. Test missing milestones, overdue active shipments, delivered late, cancelled shipments, multiple modes and no completed deliveries. Verify time comparisons, totals, labels, filter/export consistency and responsive exception workflows.

## Example

A dispatcher sees late in-transit shipments, exception reason and route, then filters by carrier. A manager sees spend and delivered on-time rate for the same reporting window. Use clearly labeled fictional fixtures.

## Quality gate

- [ ] Requirements, assumptions and data definitions are explicit.
- [ ] Implemented behavior matches the requested workflow.
- [ ] Relevant edge cases and regression tests are covered.
- [ ] Accessibility and responsive checks are recorded where relevant.
- [ ] Actual test results and unresolved limitations are reported; do not invent evidence.

Use the project's dashboard-design skill for overall page architecture. Do not push, deploy or change permissions without authorization.
