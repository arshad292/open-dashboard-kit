# Triage overdue invoices

## Workflow map

Describe the user's trigger, decision, primary action, and successful result. Treat result counts, scope labels, and clear filters as part of the task. Keep global navigation separate from report filters.

## Feedback design

Provide next actions for genuine empty and error conditions. Show a real change after confirming. Leave an irreversible action behind authorization and confirmation controlled by the host app.

## Worked acceptance test

A collector needs to find the next customer to contact and verify the balance. Lead with outstanding balance, aging buckets, and a queue sorted by overdue balance. A queue click should reveal the invoice row and move focus to the record search.

Exercise the default view, a changed scope, and a recovery path. Handle zero overdue invoices, a selected department without matches, and a pending confirmation canceled with Escape. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- The first actionable item is visible at a narrow viewport.
- Focus returns to the initiating control when the dialog closes.
- Filtering and reset have distinct, visible outcomes.
