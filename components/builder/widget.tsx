'use client';

import dynamic from 'next/dynamic';
import { memo, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { DefinitionList, EmptyState, PanelHeader, Progress, Skeleton, StatusIndicator } from '@/components/ui/kit';
import { DataTable } from '@/components/tables/data-table';
import { formatValue, widgetData } from '@/lib/builder/model.mjs';
import type { Dataset, Widget } from '@/lib/builder/model.mjs';
import { tableRecords } from '@/lib/builder/output.mjs';

const Plot = dynamic(() => import('./plot'), { loading: () => <Skeleton className="studio-chart-loading"/> });

export const DashboardWidget = memo(function DashboardWidget({ widget, dataset }: { widget: Widget; dataset: Dataset | null }) {
  const data = useMemo(() => widgetData(widget, dataset), [widget, dataset]);
  const tableRows = useMemo(() => widget.type === 'table' ? tableRecords(data) : [], [widget.type, data]);
  const format = (value: number | null) => formatValue(value, widget.format);
  if (widget.type === 'table' && data.columns.length) {
    const columns = data.columns.map((label, index) => ({ key: 'c' + index, label }));
    return <DataTable title={widget.title} columns={columns} rows={tableRows} initialSort={{ key: columns[0].key, direction: 'ascending' }}
      pageSize={6} filename="dashboard-data.csv" rowKey={row => String(row.rowId)}/>;
  }

  return <Card className="chart-panel studio-widget-body">
    <PanelHeader title={widget.title}/>
    {widget.type === 'table' && <EmptyState title="No dataset" description="Import data to populate this table."/>}
    {widget.type === 'kpi' && <p className="metric-value">{format(data.metric)}</p>}
    {widget.type === 'progress' && (data.progress === null ? <EmptyState title="No numeric values"/>
      : <div className="studio-progress"><Progress label={Math.round(data.progress) + '% of target'} value={data.progress}/>
        <small>{format(data.metric)} / {format(widget.target)}</small></div>)}
    {widget.type === 'statistics' && <DefinitionList items={data.statistics.map(({ label, value }) => ({ label, value: format(value) }))}/>}
    {widget.type === 'activity' && (data.activity.length ? <dl className="studio-pairs">
      {data.activity.map(({ label, value }, index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <EmptyState title="No activity yet"/>)}
    {widget.type === 'status' && (data.points.length ? <ul className="studio-status-list">{data.points.map(point => <li key={point.name}>
      <StatusIndicator label={point.name} tone={/^(paid|closed|delivered|done|active)$/i.test(point.name) ? 'positive' : /refund|blocked|exception/i.test(point.name) ? 'critical' : 'neutral'}/>
      <strong>{point.value}</strong></li>)}</ul> : <EmptyState title="No statuses yet"/>)}
    {(widget.type === 'bars' || widget.type === 'trend') && <Plot points={data.points} type={widget.type} format={widget.format}/>}
  </Card>;
});
