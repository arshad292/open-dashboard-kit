'use client';

import { useState } from 'react';
import { ArrowUpRight, DollarSign, RefreshCw } from 'lucide-react';
import { BreakdownChart } from '@/components/charts/breakdown-chart';
import { ChannelChart } from '@/components/charts/channel-chart';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { WorkflowQueue } from '@/components/dashboard/workflow-queue';
import { DataTable } from '@/components/tables/data-table';
import { OrdersTable } from '@/components/tables/orders-table';
import { orders } from '@/lib/analytics.mjs';
import { catalog } from '@/lib/component-catalog';
import type { ComponentName } from '@/lib/component-catalog';
import { Button } from './button';
import { Card } from './card';
import { ComponentSource } from './component-source';
import {
  Avatar, Badge, Breadcrumbs, Checkbox, ConfirmDialog, DefinitionList, Disclosure, Divider, EmptyState,
  ErrorState, IconButton, Input, KeyHint, LoadingPanel, Modal, Notice, Pagination, PanelHeader, Popup,
  Progress, SearchField, SegmentedControl, SelectField, Skeleton, Spinner, StatusIndicator, Toggle, useToast,
} from './kit';

const options = [{ value: 'all', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'paid', label: 'Paid' }];

function ConfirmationPreview() {
  const [name, setName] = useState('Sample report');
  const notify = useToast();
  return <>
    <Input label="Preview name" value={name} onChange={event => setName(event.target.value)}/>
    <ConfirmDialog label="Reset preview" title="Reset preview?" description="The preview name returns to its sample value." confirmLabel="Reset"
      onConfirm={() => { setName('Sample report'); notify('Preview reset'); }}/>
  </>;
}

function Preview({ name }: { name: ComponentName }) {
  const [active, setActive] = useState(false);
  const [value, setValue] = useState('all');
  const [page, setPage] = useState(0);
  const notify = useToast();
  switch (name) {
    case 'Button': return <Button variant="primary" onClick={() => notify('Example saved')}>Save changes</Button>;
    case 'IconButton': return <IconButton label="Refresh preview" onClick={() => notify('Preview refreshed')}><RefreshCw size={17}/></IconButton>;
    case 'Input': return <Input label="Workspace name" placeholder="Operations"/>;
    case 'SearchField': return <SearchField label="Search customers"/>;
    case 'SelectField': return <SelectField label="Region"><option>All regions</option><option>Gulf</option><option>Europe</option></SelectField>;
    case 'Checkbox': return <Checkbox label="Show totals" defaultChecked/>;
    case 'Toggle': return <Toggle label="Compact view" pressed={active} onChange={setActive}/>;
    case 'SegmentedControl': return <SegmentedControl label="Invoice views" value={value} options={options} onChange={setValue}/>;
    case 'Pagination': return <Pagination page={page} pages={4} onChange={setPage}/>;
    case 'Popup': return <Popup label="View options" trigger="Options"><Checkbox label="Show totals"/></Popup>;
    case 'Card': return <Card className="chart-panel"><h2>Summary</h2><p>Account activity</p></Card>;
    case 'PanelHeader': return <PanelHeader title="Transactions" description="Current period" action={<Badge>30 days</Badge>}/>;
    case 'Breadcrumbs': return <Breadcrumbs items={[{ label: 'Workspace', href: '/' }, { label: 'Templates', href: '/templates' }, { label: 'Example' }]}/>;
    case 'Divider': return <>Revenue<Divider/>Expenses</>;
    case 'Disclosure': return <Disclosure label="How it is calculated">Paid total divided by paid orders.</Disclosure>;
    case 'DefinitionList': return <DefinitionList items={[{ label: 'Currency', value: 'USD' }, { label: 'Timezone', value: 'UTC' }]}/>;
    case 'KeyHint': return <span><KeyHint>Enter</KeyHint> to open</span>;
    case 'Avatar': return <Avatar initials="OD" label="Open Dashboard"/>;
    case 'Badge': return <Badge tone="accent">Synthetic data</Badge>;
    case 'StatusIndicator': return <StatusIndicator label="Paid" tone="positive"/>;
    case 'Notice': return <Notice title="Sample data">Select a reporting period.</Notice>;
    case 'EmptyState': return active
      ? <><StatusIndicator label="Sample records available" tone="positive"/><Button onClick={() => setActive(false)}>Apply sample filter</Button></>
      : <EmptyState title="No results" action={<Button onClick={() => setActive(true)}>Clear filters</Button>}/>;
    case 'ErrorState': return active ? <StatusIndicator label="Report recovered" tone="positive"/> : <ErrorState title="Could not load" description="The sample report can be retried." retry={() => setActive(true)}/>;
    case 'Skeleton': return <Skeleton className="skeleton-short"/>;
    case 'LoadingPanel': return <LoadingPanel label="Loading transactions"/>;
    case 'Spinner': return <Spinner label="Loading report"/>;
    case 'Progress': return <Progress label="Invoices reconciled" value={68}/>;
    case 'Modal': return <Modal title="Record details" description="Preview a synthetic shipment." open={active} onOpenChange={setActive} trigger={<Button>Open details</Button>}>
      <DefinitionList items={[{ label: 'Shipment', value: 'SHP-018' }, { label: 'Status', value: 'In transit' }]}/>
    </Modal>;
    case 'ConfirmDialog': return <ConfirmationPreview/>;
    case 'ToastProvider': return <Button onClick={() => notify('Report saved')}>Show notification</Button>;
    case 'KpiCard': return <KpiCard label="Paid revenue" value="$17,236" delta={12} icon={DollarSign}/>;
    case 'RevenueChart': return <RevenueChart data={[{ date: '2026-11-28', revenue: 100, orders: 2 }, { date: '2026-11-29', revenue: 84, orders: 3 }, { date: '2026-11-30', revenue: 188, orders: 4 }]}/>;
    case 'ChannelChart': return <ChannelChart data={[{ name: 'Direct', value: 100 }, { name: 'Referral', value: 62 }]}/>;
    case 'BreakdownChart': return <BreakdownChart title="Shipments by carrier" data={[{ name: 'Blue Ocean', value: 22 }, { name: 'Atlas Freight', value: 16 }]} selected={value} onSelect={name => setValue(value === name ? '' : name)}/>;
    case 'WorkflowQueue': return <WorkflowQueue title="Exceptions" description="Needs review" items={[{ id: 'SHP-018', title: 'Jebel Ali → Nhava Sheva', detail: 'Customs review', status: 'Exception', tone: 'critical' }]} onSelect={id => notify(id + ' selected')}/>;
    case 'DataTable': return <DataTable title="Shipments" rows={[{ id: 'SHP-018', mode: 'Ocean' }, { id: 'SHP-022', mode: 'Road' }]} columns={[{ key: 'id', label: 'Shipment' }, { key: 'mode', label: 'Mode' }]} initialSort={{ key: 'id', direction: 'ascending' }} rowKey={row => row.id} filename="sample-shipments.csv"/>;
    case 'OrdersTable': return <OrdersTable orders={orders.slice(0, 9)}/>;
  }
}

export function Showcase({ sources }: { sources: Record<string, string> }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const categories = ['All', ...new Set(catalog.map(entry => entry[1]))];
  const items = catalog.filter(([name, group, , description]) => (category === 'All' || group === category) &&
    (name + ' ' + description).toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <div className="showcase-tools"><SearchField label="Search components" value={query} onChange={event => setQuery(event.target.value)}/>
      <SelectField label="Component category" value={category} onChange={event => setCategory(event.target.value)}>
        {categories.map(group => <option key={group}>{group}</option>)}
      </SelectField><span role="status" className="showcase-count">{items.length} components</span>
    </div>
    {items.length ? <div className="showcase-grid">{items.map(([name, group, path, description, usage]) => <Card className="showcase-example" key={name}>
      <PanelHeader title={name} action={<Badge>{group}</Badge>}/><p>{description}</p>
      <div className="live-preview" role="group" aria-label={name + ' live preview'}><Preview name={name}/></div>
      <ComponentSource code={usage} source={sources[path]} path={path}/>
      <a className="component-link" href={'https://github.com/arshad292/open-dashboard-kit/blob/master/' + path}>View complete source <ArrowUpRight size={13} aria-hidden="true"/></a>
    </Card>)}</div> : <EmptyState title="No matching components" action={<Button onClick={() => { setCategory('All'); setQuery(''); }}>Clear filters</Button>}/>}
  </>;
}
