# Integrate a data source or extension

Use [the live integration demo](https://open-dashboard-kit.vercel.app/integrations) to switch between five synthetic HTTP responses and exercise empty, loading, and retry states. Hosted examples serve local fixtures. The independent React starter can also read the example servers or a public Supabase Data API.

| Adapter kind | Expected response |
| --- | --- |
| static | Array of flat objects |
| rest | Array of flat objects |
| drf | Django REST Framework pagination envelope with a results array |
| fastapi | Object with an items array |
| supabase | PostgREST row array |

Cells accept strings, finite numbers, booleans and null. Nested values require explicit mapping in an application adapter. The built-in adapter limits response bytes, row count, and request duration. It rejects redirects, unsafe URL schemes, and embedded credentials. The caller chooses the endpoint and headers. Built-in adapters read one response at a time. Implement additional paging in your application and apply source authorization before sending any rows to a browser.

```tsx
import { createDashboardRegistry, createJsonAdapter, DataResource } from 'open-dashboard-kit/extensions';
import type { DashboardPlugin } from 'open-dashboard-kit/extensions';
import { Badge } from 'open-dashboard-kit';

const plugin = {
  id: 'acme.support',
  apiVersion: 1,
  widgets: [{ id: 'acme.ticket-count', title: 'Ticket count', render: ({ rows }) =>
    <Badge tone="accent">{rows.length} visible records</Badge> }],
  adapters: [{ id: 'acme.tickets', title: 'Ticket API', ...createJsonAdapter({
    kind: 'drf', url: '/api/tickets/',
  }) }],
} satisfies DashboardPlugin;

const registry = createDashboardRegistry([plugin]);
const adapter = registry.get('adapters', 'acme.tickets')!;
const TicketCount = registry.get('widgets', 'acme.ticket-count')!.render;

export function SupportDesk() {
  return <DataResource adapter={adapter}>{rows => <TicketCount rows={rows}/>}</DataResource>;
}
```

| Entry | Required fields beyond id and title |
| --- | --- |
| widgets, charts, templates | `render` React component taking rows and optional scalar options |
| themes | `tokens` object mapping CSS custom properties to values |
| adapters | `load` accepting an optional AbortSignal and returning rows |

Use two lowercase, dot-separated ID segments such as acme.ticket-count. Use registry.get to select an entry and registry.list to display registered entries. Duplicate IDs in an entry category and incompatible API versions fail atomically. Only register code you trust. A host app chooses how to apply theme tokens and render extension views. The visual builder uses the built-in serializable v1 widgets, so application plugins are composed by host code.

## Run the actual starter APIs

1. Generate and pack the toolkit using the root README. Install the resulting archive in [the independent Vite starter](../examples/package-react/).
2. Start an example service using the instructions in [examples/data-sources](../examples/data-sources/). Start Vite and open the connected dashboard with the `?connected` query string.
3. Configure the public demo endpoint through Vite's documented environment variables in the starter. For private APIs, serve a same-origin application backend route and keep secrets in server-only code. For Supabase, use a publishable key and Row Level Security, never a service-role key in browser code. Review the sample SQL before running it in a development project.
4. If the browser reports a network or CORS failure, match the origin explicitly. If records remain empty, inspect authorization, tenant scope and Supabase RLS before loosening a policy. Confirm that the response envelope matches the selected adapter.
