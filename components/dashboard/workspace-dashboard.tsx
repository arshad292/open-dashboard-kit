'use client';

import { useState } from 'react';
import { Activity, CircleGauge, Flag, Layers3 } from 'lucide-react';
import { BreakdownChart } from '@/components/charts/breakdown-chart';
import { Card } from '@/components/ui/card';
import { Badge, PageHeading, SearchField, SegmentedControl, SelectField, StatusIndicator } from '@/components/ui/kit';
import { DataTable } from '@/components/tables/data-table';
import type { TableColumn } from '@/lib/table.mjs';
import { domainViews, statusTone } from '@/lib/domain-views';
import { filterRows, groupTotals, formatValue, workspaces } from '@/lib/workspaces.mjs';
import type { Row } from '@/lib/workspaces.mjs';
import { WorkflowQueue } from './workflow-queue';

const metricIcons = [Layers3, Activity, Flag, CircleGauge];

export function WorkspaceDashboard({ slug }: { slug: string }) {
  const model = workspaces[slug];
  const view = domainViews[slug];
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [scopeKey, setScope] = useState('all');
  const [group, setGroup] = useState('');
  const scope = view.scopes.find(item => item.key === scopeKey) ?? view.scopes[0];
  const sliced = model.rows.filter(row => scope.includes(row) && (!group || row[model.group] === group));
  const rows = filterRows(sliced, query, model.status, status);
  const statuses = [...new Set(model.rows.map(row => String(row[model.status])))].sort();
  const baseForCategories = filterRows(model.rows.filter(scope.includes), query, model.status, status);
  const groups = groupTotals(baseForCategories, model.group, model.measure);
  const analysisRows = slug === 'admin' ? rows.filter(row => row.status === 'Active')
    : slug === 'finance' ? rows.filter(row => Number(row.balance) > 0) : rows;
  const distribution = view.distribution;
  const data = groupTotals(analysisRows.map(row => ({ ...row, count: 1 })), distribution.group, distribution.measure ?? 'count');
  const ordered = distribution.order
    ? distribution.order.map(name => data.find(row => row.name === name) ?? { name, value: 0 })
    : data;
  const focus = view.scopes[1];
  const queueItems = rows.filter(focus.includes).sort((left, right) => {
    if (slug === 'finance') return Number(right.balance) - Number(left.balance);
    if (slug === 'ecommerce') return Number(left.stock) - Number(right.stock);
    if (slug === 'crm') return String(left.followup).localeCompare(String(right.followup));
    if (slug === 'logistics') return String(left.due).localeCompare(String(right.due));
    return 0;
  }).slice(0, 4).map(row => ({
    id: String(row.id),
    title: String(row[view.queue.record]),
    detail: String(row[view.queue.detail] || 'Review follow-up'),
    status: String(row[model.status]),
    tone: statusTone(String(row[model.status])),
  }));
  const columns: TableColumn<Row>[] = model.columns.map(column => ({
    ...column,
    numeric: column.format !== 'text',
    cell: row => column.key === model.status
      ? <StatusIndicator label={String(row[column.key])} tone={statusTone(String(row[column.key]))}/>
      : formatValue(row[column.key], column.format),
    csv: row => column.format === 'money' ? (Number(row[column.key]) / 100).toFixed(2) : row[column.key],
  }));

  function focusRecord(id: string) {
    setQuery(id);
    document.getElementById('records')?.scrollIntoView({ block: 'start' });
    document.getElementById('record-search')?.focus({ preventScroll: true });
  }

  function clear() {
    setQuery('');
    setStatus('All');
    setScope('all');
    setGroup('');
  }

  const ranking = <BreakdownChart title={model.measureLabel} description={'Select a ' + view.groupLabel.toLowerCase() + ' to filter this workspace.'} data={groups}
    format={value => formatValue(value, model.measureFormat)} selected={group} onSelect={name => setGroup(group === name ? '' : name)}/>;
  const summary = <BreakdownChart title={distribution.title} description={distribution.description} data={analysisRows.length ? ordered : []}
    format={value => formatValue(value, distribution.money ? 'money' : 'number')}/>;
  const queue = <WorkflowQueue id="domain-queue" title={view.queue.title} description={view.queue.description} items={queueItems} onSelect={focusRecord}
    onViewAll={() => { setScope(focus.key); setQuery(''); setStatus('All'); setGroup(''); document.getElementById('records')?.scrollIntoView({ block: 'start' }); }}/>;

  return <>
    <PageHeading title={model.title} description={model.description} label={view.label} action={<Badge>Synthetic data</Badge>}/>
    <SegmentedControl label="Workspace scope" value={scopeKey} options={view.scopes.map(item => ({ value: item.key, label: item.label }))}
      onChange={value => { setScope(value); setGroup(''); setStatus('All'); setQuery(''); }}/>
    <section className="kpi-grid" aria-label="Key metrics">{model.metrics(rows).map((metric, index) => {
      const Icon = metricIcons[index];
      return <Card key={metric.label} className="kpi"><div className="kpi-top">{metric.label}<span className="metric-icon"><Icon size={16} aria-hidden="true"/></span></div>
        <p className="metric-value">{metric.value}</p><p className="metric-foot">{metric.detail}</p></Card>;
    })}</section>
    <div className={'domain-grid domain-' + view.layout}>
      {view.layout === 'queue' ? <>{queue}{ranking}{summary}</> : view.layout === 'distribution' ? <>{summary}{ranking}{queue}</> : <>{ranking}{summary}{queue}</>}
    </div>
    <DataTable id="records" title={view.table} description="Filters apply to the metrics, charts and CSV export." rows={rows} columns={columns}
      initialSort={{ key: 'id', direction: 'ascending' }} filterKey={JSON.stringify([status, query, scopeKey, group])}
      rowKey={row => String(row.id)} filename={slug + '-demo.csv'} onClear={clear} emptyMessage="No matching records. Clear a filter to continue."
      tools={<><SearchField id="record-search" label="Search records" value={query} onChange={event => setQuery(event.target.value)}/>
        <SelectField label="Filter status" value={status} onChange={event => setStatus(event.target.value)}><option value="All">All statuses</option>
          {statuses.map(value => <option key={value}>{value}</option>)}</SelectField>
        <SelectField label={'Filter ' + view.groupLabel.toLowerCase()} value={group} onChange={event => setGroup(event.target.value)}>
          <option value="">All {view.groupLabel.toLowerCase()} groups</option>{[...new Set(model.rows.map(row => String(row[model.group])))].sort().map(value => <option key={value}>{value}</option>)}
        </SelectField></>}/>
    <footer className="main-footer"><span>Open Dashboard Kit · {model.title}</span><span>Illustrative records as of 30 Nov 2026</span></footer>
  </>;
}
