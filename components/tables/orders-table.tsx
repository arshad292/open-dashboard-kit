'use client';

import { useState } from 'react';
import { DataTable } from './data-table';
import { SearchField, SelectField, StatusIndicator } from '@/components/ui/kit';
import { csvOrders, filterOrders } from '@/lib/analytics.mjs';
import type { Order, Status } from '@/lib/analytics.mjs';
import type { TableColumn, TableSort } from '@/lib/table.mjs';

const columns: TableColumn<Order>[] = [
  { key: 'id', label: 'Order', cell: row => <strong className="order-id">{row.id}</strong> },
  { key: 'customer', label: 'Customer' },
  { key: 'date', label: 'Date' },
  { key: 'channel', label: 'Channel' },
  { key: 'status', label: 'Status', cell: row => <StatusIndicator label={row.status} tone={row.status === 'Paid' ? 'positive' : row.status === 'Pending' ? 'warning' : 'critical'}/> },
  { key: 'amount', label: 'Amount', numeric: true, cell: row => (row.amount / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' }), csv: row => (row.amount / 100).toFixed(2) },
];

const presets: { label: string; sort: TableSort<Order> }[] = [
  { label: 'Newest first', sort: { key: 'date', direction: 'descending' } },
  { label: 'Oldest first', sort: { key: 'date', direction: 'ascending' } },
  { label: 'Highest amount', sort: { key: 'amount', direction: 'descending' } },
  { label: 'Lowest amount', sort: { key: 'amount', direction: 'ascending' } },
];

export function OrdersTable({ orders, selectedStatus, onStatusChange }: { orders: Order[]; selectedStatus?: Status | 'All'; onStatusChange?: (value: Status | 'All') => void }) {
  const [query, setQuery] = useState('');
  const [localStatus, setLocalStatus] = useState<Status | 'All'>('All');
  const status = selectedStatus ?? localStatus;
  const setStatus = onStatusChange ?? setLocalStatus;
  const [sort, setSort] = useState(presets[0].sort);
  const preset = presets.findIndex(item => item.sort.key === sort.key && item.sort.direction === sort.direction);
  return <DataTable id="transactions" title="Transactions" description="Explore and export orders for the selected period."
    rows={filterOrders(orders, query, status)} columns={columns} initialSort={presets[0].sort} sort={sort} onSortChange={setSort}
    rowKey={row => row.id} pageSize={7} filterKey={JSON.stringify([query, status])}
    filename="open-dashboard-orders.csv" fullExport={csvOrders}
    emptyMessage="No matching orders. Try a different search or status."
    onClear={() => { setQuery(''); setStatus('All'); }}
    tools={<><SearchField label="Search orders" value={query} onChange={event => setQuery(event.target.value)}/>
      <SelectField label="Filter status" value={status} onChange={event => setStatus(event.target.value as Status | 'All')}>
        <option value="All">All statuses</option>{['Paid', 'Pending', 'Refunded'].map(value => <option key={value}>{value}</option>)}
      </SelectField>
      <SelectField label="Sort orders" value={preset} onChange={event => setSort(presets[Number(event.target.value)].sort)}>
        {preset === -1 && <option value={-1} disabled>Custom sort</option>}
        {presets.map((item, index) => <option key={item.label} value={index}>{item.label}</option>)}
      </SelectField></>}
  />;
}
