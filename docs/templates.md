# Dashboard templates

Analytics remains the original commerce reporting reference. Six additional read-only synthetic workspaces demonstrate distinct domain models and metric definitions. Visit `/templates` to choose one.

| Workspace | Metrics and workflow |
|---|---|
| Logistics | Shipment status, exceptions, delivered on-time rate, actual spend in USD |
| CRM | Open deals, probability-weighted open pipeline, won value, win rate among closed deals |
| E-commerce | Revenue after sample returns, sold units, return rate, low/out-of-stock SKUs |
| Finance | Invoiced, collected, outstanding and overdue balances; snapshot 2026-11-30 |
| Projects | Task count, completion rate, blockers and unfinished estimated effort |
| Admin | Account counts, active users, invitations and active-user MFA coverage |

All six examples share the workspace dashboard, filter logic, sort, paginated table, CSV export and category totals. Filters affect all visible metrics and records. The analytics page retains its existing separate table-local filters. None of these templates perform live transactions or authorize account changes. Use typed adapters, validated API data and appropriate server-side access controls in production.
