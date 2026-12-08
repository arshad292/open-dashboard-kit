'use client';
import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Card } from '@/components/ui/card';
import { PanelHeader, SelectField, StatusIndicator } from '@/components/ui/kit';
import { BreakdownChart } from '@/components/charts/breakdown-chart';
import { DataResource } from './data-resource';
import { createDashboardRegistry } from '@/lib/extensions/registry.mjs';
import type { ExtensionViewProps } from '@/lib/extensions/registry.mjs';
import { createJsonAdapter } from '@/lib/extensions/adapters.mjs';
import type { AdapterKind } from '@/lib/extensions/adapters.mjs';

const sources = [
  ['static', 'Static JSON'], ['rest', 'REST array'], ['drf', 'Django REST Framework'],
  ['fastapi', 'FastAPI'], ['supabase', 'Supabase PostgREST'], ['empty', 'Empty dataset'], ['retry', 'Recover after one failure'],
] as const;

function TotalOpen({ rows }: ExtensionViewProps) {
  const count = rows.reduce((total, row) => total + Number(row.open ?? 0), 0);
  return <Card className="chart-panel"><PanelHeader title="Open tickets"/><p className="metric-value">{count}</p><StatusIndicator label="Synthetic fixture" tone="accent"/></Card>;
}
function QueueChart({ rows }: ExtensionViewProps) {
  return <BreakdownChart title="Open tickets by team" data={rows.map(row => ({ name: String(row.team), value: Number(row.open) }))}/>;
}
function SupportTemplate({ rows }: ExtensionViewProps) {
  const Widget = registry.get('widgets', 'support.total')!.render;
  const Chart = registry.get('charts', 'support.queue')!.render;
  const theme = registry.get('themes', 'support.teal')!;
  return <div className="discovery-preview-grid" style={theme.tokens as CSSProperties}><Widget rows={rows}/><Chart rows={rows}/></div>;
}
const registry = createDashboardRegistry([{
  id: 'demo.support', apiVersion: 1,
  widgets: [{ id:'support.total', title:'Open tickets', render:TotalOpen }],
  charts: [{ id:'support.queue', title:'Tickets by team', render:QueueChart }],
  templates: [{ id:'support.dashboard', title:'Support dashboard', render:SupportTemplate }],
  themes: [{ id:'support.teal', title:'Teal chart accent', tokens:{'--chart-1':'#17766e'} }],
  adapters: [{ id:'support.demo', title:'Static support data', ...createJsonAdapter({kind:'static',url:'/integration-data/static.json'}) }],
}]);

function createRetryDemo() {
  let failurePending = true;
  return createJsonAdapter({ kind:'static', url:'/integration-data/static.json', fetcher: async (url, options) => {
    if (options?.signal?.aborted) throw options.signal.reason;
    await new Promise(resolve => setTimeout(resolve, 100));
    if (options?.signal?.aborted) throw options.signal.reason;
    if (failurePending) { failurePending = false; return new Response(null, { status:503 }); }
    return fetch(url, options);
  }});
}

export function IntegrationDemo() {
  const [selection, setSelection] = useState('static');
  const adapter = useMemo(() => {
    if (selection === 'static') return registry.get('adapters', 'support.demo')!;
    if (selection === 'retry') return createRetryDemo();
    return createJsonAdapter({ kind: selection === 'empty' ? 'static' : selection as AdapterKind, url: '/integration-data/' + selection + '.json' });
  }, [selection]);
  const Template = registry.get('templates','support.dashboard')!.render;
  return <>
    <div className="showcase-tools"><SelectField label="Integration data source" value={selection} onChange={event => setSelection(event.target.value)}>
      {sources.map(([id,label]) => <option key={id} value={id}>{label}</option>)}
    </SelectField></div>
    <DataResource adapter={adapter}>{rows => <Template rows={rows}/>}</DataResource>
  </>;
}
