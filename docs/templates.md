# Dashboard templates

The seven templates use deterministic fictional records and a fixed sample date of November 30, 2026.

| Workspace | Scope and diagnostic views | Actionable details |
|---|---|---|
| Analytics | 7, 30, or 90 days, paid revenue trend, channel share, order outcomes | Filter and export transactions without changing period-level KPIs |
| Logistics | All shipments, needs attention, or delivered; carrier spend and shipment status | Exception desk shows affected lanes, promise dates, and exception reasons |
| CRM | All, open, or closed deals; pipeline stages and opportunity values by owner | Follow-ups are sorted by date; closed deals retain conversion context |
| E-commerce | All products, replenishment, or returns; inventory and item performance | Reorder list prioritizes lowest stock below 24 units |
| Finance | All invoices, overdue, or with balances; receivables aging and department exposure | Collections queue prioritizes larger overdue balances |
| Projects | All tasks, blocked, or unfinished; workflow stages and effort by team | Blocked queue identifies tasks, owners, and dependencies |
| Admin | All accounts, review access, or suspended; role counts and active MFA coverage | Access review highlights invitations and active accounts without MFA |

Each of the six domain workspaces derives headline metrics, its diagnostic chart, the queue, and exported records from the active filters. Category comparison bars keep sibling categories in view while applying a selected category to the rest of the workspace. The analytics date range drives its summary metrics; order filters apply locally to transactions. In every table CSV covers the full filtered result set, with visible columns.

See [metric definitions](metrics.md) and [architecture](architecture.md) before attaching provider data. Real mutations and account authorization belong in a separately configured server integration.
