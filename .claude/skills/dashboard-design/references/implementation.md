# Build a support workload view

## Metric contract

Capture the question, audience, reporting timezone, interval, source, exclusion rules, denominator, and display unit for each metric. Return unavailable for an undefined rate. Keep totals and diagnostic comparisons tied to an explicit scope.

## Design handoff

Define overview, diagnostic slice, and actionable records in that order. Create a task for each visible control and test that its effect appears somewhere. Document whether a category click filters the entire view or just the table.

## Worked acceptance test

A team lead needs to see whether the overnight backlog requires reassignment. Choose open ticket count, overdue count, and median open age. Bucket the trend by UTC day, then show an overdue queue with owner and next action.

Exercise the default view, a changed scope, and a recovery path. Check an empty team, an unassigned ticket, a daylight saving transition, and canceled tickets before promising an SLA metric. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- Paid totals match the detail population.
- Period boundaries and unavailable values are documented.
- A table action works with only the keyboard.
