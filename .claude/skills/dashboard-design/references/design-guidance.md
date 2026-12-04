# Dashboard design reference

## Layout and tokens

Start with an 8px spacing rhythm, 16–24px card padding and a single restrained accent. Use a semantic palette (`background`, `foreground`, `card`, `border`, `muted-foreground`, `primary`, `chart-1`…). Change the token definitions in dark mode rather than overriding individual components. Use tabular numerals for financial metrics. Use 1–4 columns for metric cards as space allows; stack charts on narrow viewports.

## Data example

If the user asks for revenue, clarify whether it means booked, invoiced, paid or net of refunds. For the reference template, paid revenue is the sum of paid order amounts, and the period comparison is `(current - prior) / prior * 100`; return unavailable for a zero prior denominator. Display both units and time context. Compare equivalent date windows. Keep currency in integer cents until presentation.

## Interaction example

A status filter must narrow the table rows, pagination and export consistently. When the dashboard period changes, reset table pagination. An empty filtered result should say why it is empty and how to recover. Do not silently change chart totals when users expect table-local filtering.

## Review procedure

Test at 360px, 768px and 1440px. Check that focus is visible, dialogs close with Escape, and inputs have programmatic labels. Verify data tables provide headings and scroll within their container. Test a zero denominator, no rows, one row, invalid API data, large numbers, long labels and different time zones. Use an automated accessibility audit as an additional check, not a substitute for manual review. Record which checks ran.
