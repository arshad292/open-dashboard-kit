export const components = {
  'odk-button': ['Button', 'registry:ui', ['components/ui/button.tsx', 'lib/utils.ts']],
  'odk-card': ['Card', 'registry:ui', ['components/ui/card.tsx', 'lib/utils.ts']],
  'odk-feedback': ['Feedback and forms', 'registry:component', ['components/ui/kit.tsx']],
  'odk-data-table': ['Data table', 'registry:component', ['components/tables/data-table.tsx']],
  'odk-breakdown-chart': ['Breakdown chart', 'registry:component', ['components/charts/breakdown-chart.tsx']],
  'odk-revenue-chart': ['Revenue chart', 'registry:component', ['components/charts/revenue-chart.tsx']],
  'odk-channel-chart': ['Channel chart', 'registry:component', ['components/charts/channel-chart.tsx']],
  'odk-kpi-card': ['KPI card', 'registry:component', ['components/dashboard/kpi-card.tsx']],
  'odk-analytics': ['Commerce analytics', 'registry:block', ['templates/analytics/analytics-dashboard.tsx']],
  'odk-logistics': ['Logistics and freight', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
  'odk-crm': ['CRM and sales', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
  'odk-ecommerce': ['E-commerce', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
  'odk-finance': ['Finance and accounting', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
  'odk-projects': ['Project management', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
  'odk-admin': ['Admin management', 'registry:block', ['components/dashboard/workspace-dashboard.tsx']],
};

export const entrypoints = {
  agent: [
    "export * from './lib/agent/planner.mjs';",
    "export { parseDashboard, parseDataset, validateDashboard, validateDataset } from './lib/builder/model.mjs';",
    "export { dashboardSource } from './lib/builder/output.mjs';",
    "export type { Dashboard, Dataset, Widget } from './lib/builder/model.mjs';",
  ],
  extensions: [
    "export * from './lib/extensions/adapters.mjs';",
    "export * from './lib/extensions/registry.mjs';",
    "export { DataResource } from './components/extensions/data-resource.js';",
  ],
  index: [
    "export { Button } from './components/ui/button.js';",
    "export { Card } from './components/ui/card.js';",
    "export * from './components/ui/kit.js';",
    "export { KpiCard } from './components/dashboard/kpi-card.js';",
    "export { WorkflowQueue } from './components/dashboard/workflow-queue.js';",
    "export { DataTable } from './components/tables/data-table.js';",
    "export type { TableProps } from './components/tables/data-table.js';",
    "export type { TableColumn, TableSort } from './lib/table.mjs';",
  ],
  charts: [
    "export { RevenueChart } from './components/charts/revenue-chart.js';",
    "export { ChannelChart } from './components/charts/channel-chart.js';",
    "export { BreakdownChart } from './components/charts/breakdown-chart.js';",
    "export type { BreakdownPoint } from './components/charts/breakdown-chart.js';",
  ],
  templates: [
    "export { AnalyticsDashboard } from './templates/analytics/analytics-dashboard.js';",
    "import { WorkspaceDashboard } from './components/dashboard/workspace-dashboard.js';",
    "export type Domain = 'logistics' | 'crm' | 'ecommerce' | 'finance' | 'projects' | 'admin';",
    "export function DomainDashboard({ domain }: { domain: Domain }) { return <WorkspaceDashboard slug={domain}/>; }",
  ],
};
