# Triage a morning freight exception desk

## Milestone contract

Use stable shipment IDs, event time and UTC snapshots. Preserve promised and actual timestamps independently. A shipment without an actual delivery is excluded from delivered on-time rate. A delivered record with no promise also stays out of that denominator.

## Spend and triage

Aggregate actual charges separately by currency; keep quotes distinct from actuals. Include in-transit delay only if it is active and its promise is past the as-of time. Use explicit reasons and distinguish operational exception status from time-based lateness.

## Worked acceptance test

A dispatcher needs to find delayed or blocked shipments and decide whom to contact. Separate delivered, active, and exception records. Sort actionable exceptions by promise time and display lane, carrier, reason, owner if available, and the next required action.

Exercise the default view, a changed scope, and a recovery path. Check delivered late, an overdue active shipment, an open exception that is not due yet, canceled shipments, unknown promises, and mixed currencies. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- On-time rate counts eligible delivered shipments only.
- Exception queue selection agrees with the shipment register and export.
- Currency and time assumptions are explicit.
