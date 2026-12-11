# Public API and compatibility

The package supports Node.js 22+, React 19, ESM, and TypeScript. Import `open-dashboard-kit/styles.css` once and put the `odk` class on your document body. Interactive components belong inside a React client boundary in Next.js. Props and return types are defined in the archive's .d.ts declarations.

| Entry | Stable exports |
| --- | --- |
| `open-dashboard-kit` | Button, Card, Badge, StatusIndicator, Avatar, IconButton, PageHeading, PanelHeader, Breadcrumbs, Input, SearchField, SelectField, Checkbox, Toggle, SegmentedControl, Progress, Divider, EmptyState, ErrorState, Skeleton, LoadingPanel, Spinner, Notice, Disclosure, KeyHint, DefinitionList, Pagination, Modal, ConfirmDialog, ToastProvider, useToast, Popup, KpiCard, WorkflowQueue, DataTable |
| Core types | Tone, TableColumn, TableSort, TableProps |
| `open-dashboard-kit/charts` | BreakdownChart, RevenueChart, ChannelChart, BreakdownPoint |
| `open-dashboard-kit/templates` | AnalyticsDashboard, DomainDashboard, Domain |
| `open-dashboard-kit/extensions` | createDashboardRegistry, EXTENSION_API_VERSION, createJsonAdapter, normalizeData, DataResource, MAX_RESPONSE_BYTES, MAX_DATA_ROWS, AdapterKind, AdapterOptions, DataAdapter, DataCell, DataRow, DashboardPlugin, ExtensionEntries, ExtensionViewProps |
| `open-dashboard-kit/agent` | planDashboard, profileDataset, recommendWidgets, reviewDashboard, parseDashboard, parseDataset, validateDashboard, validateDataset, dashboardSource and associated types |
| `open-dashboard-kit/styles.css` | Container styling and documented semantic design tokens |

Use native HTML props for Button, Card, Input, SearchField, SelectField, and Checkbox. Supply accessible names via component labels, use numeric values with Progress and the charts, and keep fetching and user permissions in the host application. The [component API](https://open-dashboard-kit.vercel.app/docs/api) describes table, chart, dialog, and client-boundary contracts. The [playground](https://open-dashboard-kit.vercel.app/playground) generates six worked JSX examples.

The builder accepts and exports [dashboard schema v1](../public/schemas/dashboard-v1.json). This JSON contract has its own version independent of either package or plugin API. Validate imports without running or evaluating values. Widget types, responsive widths, field bindings, appearance tokens, dataset limits, and export behavior are documented in the [builder guide](builder.md). Release 0.4 leaves schema v1 unchanged. Use the builder to reject unknown versions and report the reason. Preserve a copy of the original export before upgrading.

Plugin API v1 uses registration and lookup with explicit, namespaced IDs. Read the [integration guide](integrations.md) for code and supported response formats. Published exports and the documented schema are supported. Internal source paths and CSS implementation classes may change.

## Upgrades

Patch releases retain public behavior except for documented defect fixes. During the 0.x series, a minor version may introduce a documented breaking change with a migration guide. Schema and extension contracts require a new contract version for incompatible changes. Keep release tarballs and shadcn installations pinned in your own lockfile. Review source changes when refreshing a local shadcn install.

To update from 0.3.x to 0.4.0, install the new archive and retain existing imports. Use the additive extensions entry when you need a registry or data adapter. Existing dashboard exports and CLI commands work as before. Treat source installed by shadcn as your application code.
