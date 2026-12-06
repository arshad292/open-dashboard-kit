# Repair a dashboard command palette

## Review landmarks and name

Check one main landmark, a heading hierarchy, programmatic input names, semantic table headers, aria-sort only on the sorted header, and labelled chart alternatives. Expose text for status plus color.

## Review behavior

Use Tab and Shift+Tab across the interface. Confirm focus stays within a modal, Escape closes it, and the initiating action regains focus. Check a live status for empty filters and a visible toast for export.

## Worked acceptance test

A keyboard user opens search and must be able to type and navigate immediately. Focus the search input when the dialog opens, use Arrow Up/Down to move across matching destinations, and return focus after Escape.

Exercise the default view, a changed scope, and a recovery path. Verify empty query results, long labels, dark theme contrast, reduced motion, and a target route loaded using Enter. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- Focus never disappears after opening or closing a dialog.
- Charts and status values can be understood without color.
- Browser smoke checks and manual assistive-technology checks are recorded separately.
