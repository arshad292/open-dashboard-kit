import { createDashboardRegistry, createJsonAdapter, DataResource } from 'open-dashboard-kit/extensions';
import type { AdapterKind, ExtensionViewProps } from 'open-dashboard-kit/extensions';
import { PanelHeader, Card } from 'open-dashboard-kit';

const environment = (import.meta as ImportMeta & {env?: Record<string, string | undefined>}).env ?? {};
const kind = (environment.VITE_ODK_KIND ?? 'static') as AdapterKind;
const endpoint = environment.VITE_ODK_ENDPOINT ?? '/demo-tickets.json';
const key = environment.VITE_ODK_SUPABASE_PUBLISHABLE_KEY;
const adapter = createJsonAdapter({ kind, url:endpoint, headers: key?.startsWith('sb_publishable_') ? {apikey:key} : undefined });

function TicketCount({ rows }: ExtensionViewProps) {
  return <Card className="chart-panel"><PanelHeader title="Connected tickets"/>
    <p className="metric-value">{rows.reduce((total,row) => total + Number(row.open ?? 0),0)}</p></Card>;
}
const registry = createDashboardRegistry([{id:'starter.support',apiVersion:1,
  widgets:[{id:'starter.count',title:'Ticket count',render:TicketCount}],
  adapters:[{id:'starter.source',title:'Ticket source',...adapter}],
}]);

export function ConnectedDashboard() {
  const Widget = registry.get('widgets','starter.count')!.render;
  const source = registry.get('adapters','starter.source')!;
  return <main className="main-content"><h1>Connected support starter</h1><DataResource adapter={source}>{rows => <Widget rows={rows}/>}</DataResource></main>;
}
