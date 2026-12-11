type Section = { title: string; text: string; code?: string };
type Guide = { title: string; intro: string; sections: Section[] };
const entries = {
  installation: {
    title: 'Install Open Dashboard Kit',
    intro: 'Choose a versioned npm tarball for imports or install source files with shadcn.',
    sections: [
      { title: 'Install the release asset', text: 'Download the .tgz from the GitHub release and install it from the root of your React 19 project. The npm package is awaiting registry publication.', code: 'npm install ./open-dashboard-kit-0.5.0.tgz\nnpm exec -- odk list' },
      { title: 'Build the archive from source', text: 'Use Node.js 22 or later. Run these commands in the toolkit checkout, then install the resulting tarball in your existing application.', code: 'npm ci\nnpm run build:distribution\nnpm pack ./packages/dashboard-kit' },
      { title: 'Install source with shadcn', text: 'Use shadcn 4.24.1 in your project. The registry writes into odk/ and declares the minimum runtime dependencies for each item.', code: 'npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/odk-data-table.json' },
      { title: 'Add a full dashboard', text: 'Import the installed default component from odk/templates/logistics. Replace logistics with another template name to install a different domain example.', code: 'npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/odk-logistics.json' },
    ],
  },
  quickstart: {
    title: 'Build a support queue',
    intro: 'Start with a typed table and synthetic data. Add filters and confirm that the CSV follows the selected scope.',
    sections: [
      { title: 'Import components and styles', text: 'Import the stylesheet once in your application entry. Apply the odk class to your document body so portals also receive the styles. In Next.js, wrap interactive imports in a client component when passing callbacks.', code: "import { DataTable, ToastProvider } from 'open-dashboard-kit';\nimport type { TableColumn } from 'open-dashboard-kit';\nimport 'open-dashboard-kit/styles.css';" },
      { title: 'Define records and columns', text: 'Use stable row keys, pass visible and authorized input rows, and keep internal numeric values separate from cell formatters.', code: "type Ticket = { id: string; subject: string };\nconst rows: Ticket[] = [{ id: 'SUP-10', subject: 'Confirm invoice' }];\nconst columns: TableColumn<Ticket>[] = [\n  { key: 'id', label: 'Ticket' },\n  { key: 'subject', label: 'Subject' },\n];\n\n<ToastProvider>\n  <DataTable title=\"Open tickets\" rows={rows} columns={columns}\n    initialSort={{ key: 'id', direction: 'ascending' }}\n    rowKey={row => row.id} filename=\"tickets.csv\" />\n</ToastProvider>" },
      { title: 'Connect filters', text: 'Keep query and status in parent state. Pass the filtered records and a filterKey that changes when filters change. Verify empty results, pagination reset, and CSV content.' },
      { title: 'Start from a template', text: 'Use the packaged analytics template or select one of six domain workspaces. The fixtures are included and require no credentials.', code: "import { AnalyticsDashboard, DomainDashboard } from 'open-dashboard-kit/templates';\n\n<AnalyticsDashboard />\n<DomainDashboard domain=\"finance\" />" },
    ],
  },
  api: {
    title: 'Component APIs',
    intro: 'Public import paths, types, and common patterns. Browse the interactive component catalog to inspect exact source.',
    sections: [
      { title: 'Core entry', text: 'Use open-dashboard-kit for Button, Card, Input, SelectField, SearchField, Checkbox, Badge, StatusIndicator, PageHeading, DataTable, dialogs, and feedback. TypeScript derives HTML input and button props from native elements.', code: "import { Button, DataTable, StatusIndicator } from 'open-dashboard-kit';\nimport type { TableColumn, TableSort, TableProps, Tone } from 'open-dashboard-kit';" },
      { title: 'DataTable<Row>', text: 'Required inputs are rows, columns, rowKey, title, filename, and initialSort. Pass sort with onSortChange for controlled sorting, filterKey to reset pagination, tools for filters, and pageSize to set a fixed page size. A column can provide cell and csv formatters. The export includes all supplied rows in sort order for the visible columns.' },
      { title: 'Chart entry', text: 'Use BreakdownChart for named groups and numeric values. The optional onSelect and selected values connect it to your filter. RevenueChart takes chronological ISO dates, daily USD revenue values, and order counts. ChannelChart takes channel names and USD values.', code: "import { BreakdownChart, RevenueChart, ChannelChart } from 'open-dashboard-kit/charts';\nimport type { BreakdownPoint } from 'open-dashboard-kit/charts';" },
      { title: 'Templates and React boundaries', text: 'DomainDashboard supports logistics, crm, ecommerce, finance, projects, and admin. Dashboard components are client entries. Keep confidential data retrieval in the server and pass display-safe records to the client.' },
      { title: 'Dialogs and toast', text: 'Modal accepts controlled open state, a title, a description, and an optional trigger and initial focus ref. ConfirmDialog runs onConfirm only after confirmation. Add ToastProvider before calling useToast. Host applications own permissions, asynchronous operations, and recovery.' },
    ],
  },
  customization: {
    title: 'Customize the toolkit',
    intro: 'Keep installation paths, dashboard data contracts, and visual tokens independent.',
    sections: [
      { title: 'Override tokens', text: 'Import the kit stylesheet before your overrides. A dark class on the body or a parent switches theme tokens. Use the same domain statuses and labels in both themes.', code: '.odk {\n  --primary: #195a78;\n  --primary-foreground: #fff;\n  --radius: 12px;\n}\n.dark .odk, .odk.dark {\n  --primary: #8bd4f0;\n  --primary-foreground: #14212a;\n}' },
      { title: 'Semantic token roles', text: 'Use --background and --foreground for the page, --card and --border for surfaces, --muted-foreground for secondary text, --ring for focus, and --chart-1 through --chart-4 for data. Use --good, --warning, and --bad with a visible status label.' },
      { title: 'Bring your own data', text: 'Validate incoming records, limit them to the authorized scope, and pass sanitized display fields. Keep money in integer minor units and dates in an explicit timezone. Compare chart totals and the CSV to the same underlying scope.' },
      { title: 'Customize source installs', text: 'Install into a clean branch, review the resulting files, and commit customizations. Source files live under odk/. The bundled CLI refuses to overwrite local edits.' },
    ],
  },
  agents: {
    title: 'Install Agent Skills',
    intro: 'The fourteen skills pair short instructions with worked references and release checklists.',
    sections: [
      { title: 'Claude Code', text: 'Run the installer from your project root. It copies the full directory, including references, into .claude/skills/. Start Claude Code in the project and invoke a skill by name.', code: 'npm exec -- odk skills dashboard-design logistics-dashboard\n# In Claude Code: /dashboard-design' },
      { title: 'Other compatible agents', text: 'The portable installer stages skills in .agents/skills/. Use your own client’s documented search path and copy entire directories if it expects a different location.', code: 'npm exec -- odk skills all --agent portable' },
      { title: 'Manual installation', text: 'Copy a complete skills/<name>/ directory from the repository. Keep SKILL.md and its relative references together. Start with dashboard-design and add a domain or QA skill when the task calls for it.' },
      { title: 'Verify the skill set', text: 'Run npm test to validate YAML, folder names, reference paths, and the Claude mirrors. The Agent Skills specification recommends skills-ref validate for independent structural validation.', code: 'skills-ref validate ./skills/dashboard-design' },
    ],
  },
  builder: {
    title: 'Build a dashboard visually',
    intro: 'Arrange widgets, map a dataset, preview the layout and keep the result as JSON or React source.',
    sections: [
      { title: 'Start with a sample', text: 'Open the Builder from the workspace navigation. Choose Commerce, Freight, or Support, or choose New for an empty canvas. Add a widget from the library, drag its grip to rearrange it, and resize it with its pointer handle or inspector controls.' },
      { title: 'Bind a dataset', text: 'Import CSV with unique headers or JSON containing a record array or explicit columns and rows. Select a label and value column in the widget inspector. Files can contain up to 2,500 rows, 20 columns and 512 KiB.', code: '{"columns":["Team","Hours"],"rows":[["Operations",18],["Product",7]]}' },
      { title: 'Customize and save', text: 'Change tokens in Appearance, preview desktop, tablet and mobile, and save a named copy in this browser. JSON exports use schema version 1 and include the attached dataset.' },
      { title: 'Generate React and agent prompts', text: 'Choose Export for TSX and JSON or AI prompt for the selected coding agent. Prompts contain layout and bindings, with relevant Skill links. TSX uses Open Dashboard Kit 0.3.0 or newer.' },
      { title: 'Optional generation', text: 'The repository includes a local provider adapter using process environment credentials. The hosted builder works without a key and does not send your dataset anywhere.' },
    ],
  },
  integrations: {
    title: 'Data adapters and extensions',
    intro: 'Connect static JSON, REST, Django REST Framework, FastAPI, and Supabase PostgREST responses to reusable React views.',
    sections: [
      { title: 'Select an adapter', text: 'Static, REST and Supabase accept flat record arrays. Django REST Framework uses results and FastAPI uses items. Create an adapter with a trusted URL. DataResource provides loading, retry and empty states.' },
      { title: 'Register view extensions', text: 'Create a registry and register a plugin with apiVersion 1. Widget, chart and template renderers accept rows and scalar options. Themes supply CSS custom-property tokens, and adapters supply load.' },
      { title: 'Handle permissions', text: 'Serve data behind your application authorization. Keep private credentials server-side. Browser Supabase integrations use a public key and Row Level Security.' },
      { title: 'Keep contracts compatible', text: 'Your application selects and renders registry entries. The public JSON dashboard remains schema v1. Use a host adapter for paging or nested responses and keep sizing limits explicit.' },
    ],
  },
  mcp: {
    title: 'Connect a coding agent via MCP',
    intro: 'Discover React components, inspect tokens, review configurations and generate scaffolds over local stdio.',
    sections: [
      { title: 'Install the archive', text: 'Use Node.js 22 or later. Install the GitHub release archive with optional package dependencies enabled.', code: 'npm install ./open-dashboard-kit-0.5.0.tgz' },
      { title: 'Register the server', text: 'Replace the example path with the absolute CLI path. Cursor and VS Code use MCP configuration files. Copy the exact paths and examples from docs/mcp.md in the GitHub repository.', code: 'codex mcp add open-dashboard-kit -- node /absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs mcp\nclaude mcp add --transport stdio open-dashboard-kit -- node /absolute/project/node_modules/open-dashboard-kit/bin/odk.mjs mcp' },
      { title: 'Plan, review and generate', text: 'Call discover_components and get_component_source. Then profile a fictional dataset, use plan_dashboard, call validate_dashboard, and use generate_dashboard_scaffold. Review the returned TSX and JSON before saving.' },
      { title: 'Trust boundary', text: 'The local server reads a fixed catalog. Tool inputs cannot select filesystem paths, remote URLs or commands. Exports can contain rows you supply. Keep credentials out of briefs and datasets.' },
    ],
  },
  planner: {
    title: 'Plan and review dashboards',
    intro: 'Use deterministic recommendations, dataset profiles and configuration review to turn a brief into dashboard JSON or React.',
    sections: [
      { title: 'Write a practical brief', text: 'State the workflow and comparison. Attach sample CSV or JSON, or use a clearly labeled synthetic example. The browser processes data locally.' },
      { title: 'Inspect the recommendations', text: 'Check date order, numeric units, duplicate records, missing values and guessed field mapping. Prioritize accessible text equivalents for charts.' },
      { title: 'Review and export', text: 'Review schema, data mapping, responsive spans and color contrast. Download the JSON to import into the builder or export TSX and compile it against the React package.' },
    ],
  },
  troubleshooting: {
    title: 'Troubleshoot an installation',
    intro: 'Work through runtime, file layout, and framework boundaries before changing the toolkit.',
    sections: [
      { title: 'npm returns 404', text: 'The package is distributed as a GitHub release tarball. Install the local asset or build one from a checkout. Check the current release rather than assuming npm publication.' },
      { title: 'A component looks unstyled', text: 'Import the package stylesheet or odk/styles.css and check the odk class on the body. Apply theme classes at document level. Inspect whether host CSS overrides native button or table styles.' },
      { title: 'A Next.js import rejects a callback', text: 'A Server Component cannot pass ordinary functions across the React client boundary. Build interactive columns and callback handlers inside a client wrapper.' },
      { title: 'The installer refuses an existing file', text: 'Use --dry-run and review the path. Compare the release source and preserve custom changes when merging. The installer rejects modified files, symlinks in destination paths, and unrecognized items.' },
      { title: 'A skill does not load', text: 'Match the folder name to the skill name and include SKILL.md and its references. Check your agent’s project skill directory, launch location, and trust settings.' },
    ],
  },
} satisfies Record<string, Guide>;

export const handbook: Record<string, Guide> = entries;
