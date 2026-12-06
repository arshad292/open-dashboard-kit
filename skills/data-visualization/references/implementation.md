# Explain a falling paid-revenue chart

## Choose the encoding

Use a line or area chart for ordered time, bars with a zero baseline for magnitude ranks, and a small part-to-whole chart for mutually exclusive categories. State units in titles or axes and provide textual values.

## Verify the calculations

Group amounts as integer minor units. Show unavailable for a zero denominator. Preserve null observations when data is missing and distinguish them from a known zero.

## Worked acceptance test

A merchant needs to know whether volume fell or refunds rose. Bucket paid revenue by day, compare equal windows, display orders and paid revenue with separate units, and provide daily exact values as a table.

Exercise the default view, a changed scope, and a recovery path. Handle zero prior revenue, missing calendar days, returns, late events, and totals that differ from rounded labels. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- Bar lengths start at zero.
- Accessible text uses the same source values as the chart.
- Summed buckets reconcile to the overall total using unrounded units.
