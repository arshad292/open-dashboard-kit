# Component library

The [component catalog](https://open-dashboard-kit.vercel.app/components) provides 37 interactive previews. Expand **Usage and source** to copy a snippet or the complete module. The module may export several related components.

| Module | Reuse |
|---|---|
| `components/ui/button.tsx`, `components/ui/card.tsx` | Native button variants and reusable surfaces |
| `components/ui/kit.tsx` | Forms, navigation landmarks, disclosures, dialogs, status, and feedback |
| `components/tables/data-table.tsx` | Typed tables for any row model |
| `components/charts/` | Revenue trend, channel share, and zero-baseline comparisons |
| `components/dashboard/` | KPI cards and actionable record queues |

## Source integration

Use the relevant modules and their imports, aliases, and tokens from `app/globals.css`. Use [the checked-in dependency graph](../package-lock.json) as the compatibility reference. This repository distributes source. An installable registry and package are tracked on the [roadmap](roadmap.md).

### DataTable

Supply a stable row key, typed columns, a starting sort, and an export filename:

```tsx
<DataTable
  title="Shipments"
  rows={filteredShipments}
  columns={columns}
  initialSort={{ key: 'id', direction: 'ascending' }}
  filterKey={JSON.stringify([carrier, status])}
  rowKey={shipment => shipment.id}
  filename="shipments.csv"
/>
```

Column definitions can provide a React cell renderer, a CSV value, and numeric alignment. Header controls toggle sort direction. Pass a `filterKey` derived from filters to reset pagination when any filter changes. The default export uses the visible columns and every supplied row in sort order. An optional `fullExport` preserves a legacy format when all columns are visible. Apply authorization and data scoping before passing rows from a live dataset.

### Feedback and keyboard behavior

Wrap application content in `ToastProvider`, then call `useToast()` in interactive descendants. Use `EmptyState` for zero matches, `ErrorState` for recoverable failures, and `LoadingPanel` while a route or report is pending. `ConfirmDialog` exposes a cancel path and restores focus to its trigger when dismissed. Use labeled inputs, status text, and visible focus throughout.
