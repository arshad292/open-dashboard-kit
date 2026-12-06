# Add an overdue status indicator

## Tokens and contracts

Define surface, foreground, muted, border, focus, action, alert, and chart roles in light and dark. Publish a typed component API, accessible defaults, and one integrating example per exported family.

## Migration

Inventory existing tokens and classify intended behavior before changing defaults. Keep consumers' CSS scoped. Ensure body-level portals inherit the same theme and include source installation instructions.

## Worked acceptance test

Finance needs consistent status text across a queue, table, and export. Use a StatusIndicator with a label and a semantic tone. Allow neutral, positive, warning, critical, and accent tones. Preserve business labels and export raw status text.

Exercise the default view, a changed scope, and a recovery path. Try long translated labels, forced colors, both themes, and disabled focus behavior. Save a concise reproduction with the viewport or fixture and the expected result.

## Review

- Interactive controls have a visible focus indicator.
- Shared styles stay scoped to the consumer's dashboard.
- A change to tokens is checked in both themes.
