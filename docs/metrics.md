# Analytics metrics

All orders are fictional, generated deterministically across 180 calendar days ending 2026-11-30 UTC. Amounts are integer USD cents. A period includes its start and end dates. The comparison window immediately precedes it and has the same number of days. No live or actual business statistics are represented.

| Metric | Definition |
|---|---|
| Paid revenue | Sum of amounts for Paid orders only; Pending and Refunded orders are excluded. |
| Total orders | Number of records regardless of status. |
| Unique customers | Distinct synthetic customer names across all orders in the period. |
| Avg. paid order | Paid revenue divided by number of Paid orders, rounded to cents, or zero when no paid orders exist. |
| Change | Relative change versus previous period; N/A when previous value is zero. |
| Channel share | Paid revenue attributed to the channel divided by total paid revenue. |

Daily revenue includes zero-filled dates. The table displays all status types in the selected date window, then applies search/status/sort controls. CSV exports all filtered rows, not just the current page. Currency summary cards are rounded to whole dollars for readability; transactions display cents. These metrics are illustrative and not financial reporting definitions.
