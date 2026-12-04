'use client';

import { useState } from 'react';
import { CalendarDays, DollarSign, ShoppingBag, Users, Wallet } from 'lucide-react';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { ChannelChart } from '@/components/charts/channel-chart';
import { OrdersTable } from '@/components/tables/orders-table';
import { Badge, PageHeading, PanelHeader, SegmentedControl } from '@/components/ui/kit';
import { orders, periodOrders, summarize, trend, channelBreakdown, change, endDate } from '@/lib/analytics.mjs';

import { Card } from '@/components/ui/card';
import type { Status } from '@/lib/analytics.mjs';

const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100);

export function AnalyticsDashboard() {
  const [days, setDays] = useState(30);
  const [status, setStatus] = useState<Status | 'All'>('All');
  const current = periodOrders(orders, days);
  const summary = summarize(current);
  const previous = summarize(periodOrders(orders, days, days));
  const outcomes = (['All', 'Paid', 'Pending', 'Refunded'] as const).map(value => ({
    value, label: value + ' · ' + (value === 'All' ? current.length : current.filter(order => order.status === value).length),
  }));
  const start = new Date(Date.parse(endDate + 'T00:00:00Z') - (days - 1) * 86400000).toISOString().slice(0, 10);

  return <>
    <div id="overview"><PageHeading title="Analytics overview" label="Commerce intelligence" description="Track orders, paid revenue, and the channels driving performance."
      action={<div className="period"><label className="date-select"><CalendarDays size={17} aria-hidden="true"/><span className="sr-only">Date range</span>
        <select value={days} onChange={event => { setDays(Number(event.target.value)); setStatus('All'); }}>{[7, 30, 90].map(value => <option key={value} value={value}>Last {value} days</option>)}</select>
      </label><small>{start} — {endDate} · UTC</small></div>}/>
    </div>
    <section className="kpi-grid" aria-label="Key metrics">
      <KpiCard label="Paid revenue" value={money(summary.revenue)} delta={change(summary.revenue, previous.revenue)} icon={DollarSign}/>
      <KpiCard label="Total orders" value={summary.orders.toLocaleString('en-US')} delta={change(summary.orders, previous.orders)} icon={ShoppingBag}/>
      <KpiCard label="Unique customers" value={String(summary.customers)} delta={change(summary.customers, previous.customers)} icon={Users}/>
      <KpiCard label="Avg. paid order" value={money(summary.average)} delta={change(summary.average, previous.average)} icon={Wallet}/>
    </section>
    <section id="performance" className="charts-grid analytics-charts" aria-label="Performance charts">
      <RevenueChart data={trend(current, days)}/><ChannelChart data={channelBreakdown(current)}/>
    </section>
    <Card className="chart-panel outcomes-panel">
      <PanelHeader title="Order outcomes" description="Inspect paid, pending, and refunded orders for this period."/>
      <SegmentedControl label="Order outcomes" value={status} options={outcomes} onChange={value => setStatus(value as Status | 'All')}/>
    </Card>
    <OrdersTable key={days} orders={current} selectedStatus={status} onStatusChange={setStatus}/>
    <footer className="main-footer"><span>Open Dashboard Kit · Analytics template</span><Badge>Synthetic data</Badge></footer>
  </>;
}
