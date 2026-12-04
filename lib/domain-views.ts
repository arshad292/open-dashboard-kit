import type { Tone } from '@/components/ui/kit';
import type { Row } from './workspaces.mjs';

export type Scope = { key: string; label: string; includes: (row: Row) => boolean };
type Distribution = { title: string; description: string; group: string; measure?: string; money?: boolean; order?: string[] };
export type DomainView = {
  label: string;
  table: string;
  groupLabel: string;
  queue: { title: string; description: string; record: string; detail: string };
  distribution: Distribution;
  scopes: Scope[];
  layout: 'queue' | 'distribution' | 'comparison';
};

export const sampleDate = '2026-11-30';
const below = (key: string, value: number) => (row: Row) => Number(row[key]) < value;
const is = (key: string, value: string) => (row: Row) => row[key] === value;
const every: Scope = { key: 'all', label: 'All records', includes: () => true };

export const domainViews: Record<string, DomainView> = {
  logistics: {
    label: 'Shipment operations', table: 'Shipment register', groupLabel: 'Carrier', layout: 'queue',
    queue: { title: 'Exception desk', description: 'Investigate disrupted lanes and shipments past their promised date.', record: 'route', detail: 'exception' },
    distribution: { title: 'Shipment status', description: 'Delivered, in-transit and exception shipments.', group: 'status' },
    scopes: [every, { key: 'exception', label: 'Needs attention', includes: row => row.status === 'Exception' || (row.status === 'In transit' && String(row.due) < sampleDate) }, { key: 'delivered', label: 'Delivered', includes: is('status', 'Delivered') }],
  },
  crm: {
    label: 'Revenue operations', table: 'Opportunity pipeline', groupLabel: 'Owner', layout: 'distribution',
    queue: { title: 'Upcoming follow-ups', description: 'Open opportunities on the follow-up watchlist.', record: 'account', detail: 'followup' },
    distribution: { title: 'Pipeline by stage', description: 'Open, won and lost deal counts in lifecycle order.', group: 'stage', order: ['Qualification', 'Proposal', 'Negotiation', 'Won', 'Lost'] },
    scopes: [every, { key: 'open', label: 'Open deals', includes: row => row.stage !== 'Won' && row.stage !== 'Lost' }, { key: 'closed', label: 'Closed deals', includes: row => row.stage === 'Won' || row.stage === 'Lost' }],
  },
  ecommerce: {
    label: 'Merchandising', table: 'Product catalog', groupLabel: 'Category', layout: 'comparison',
    queue: { title: 'Replenishment list', description: 'Prioritize items below the 24-unit stock threshold.', record: 'product', detail: 'reorder' },
    distribution: { title: 'Units sold by category', description: 'Ordered units before returns.', group: 'category', measure: 'sold' },
    scopes: [every, { key: 'stock', label: 'Replenish', includes: below('stock', 24) }, { key: 'returns', label: 'Has returns', includes: row => Number(row.returned) > 0 }],
  },
  finance: {
    label: 'Accounts receivable', table: 'Invoice ledger', groupLabel: 'Department', layout: 'distribution',
    queue: { title: 'Collections priorities', description: 'Overdue invoices with unpaid balances.', record: 'customer', detail: 'aging' },
    distribution: { title: 'Receivables aging', description: 'Outstanding USD grouped by days past the due date.', group: 'aging', measure: 'balance', money: true, order: ['Current', '1–30 days', '31–60 days', '61+ days'] },
    scopes: [every, { key: 'overdue', label: 'Overdue', includes: is('status', 'Overdue') }, { key: 'balance', label: 'Has balance', includes: row => Number(row.balance) > 0 }],
  },
  projects: {
    label: 'Delivery planning', table: 'Task register', groupLabel: 'Team', layout: 'queue',
    queue: { title: 'Blocked work', description: 'Unblock delivery by checking task owners and dependencies.', record: 'task', detail: 'blocker' },
    distribution: { title: 'Work by stage', description: 'Task counts in workflow order.', group: 'status', order: ['To do', 'In progress', 'Blocked', 'Done'] },
    scopes: [every, { key: 'blocked', label: 'Blocked', includes: is('status', 'Blocked') }, { key: 'active', label: 'Unfinished', includes: row => row.status !== 'Done' }],
  },
  admin: {
    label: 'Identity and access', table: 'Account directory', groupLabel: 'Role', layout: 'comparison',
    queue: { title: 'Access review', description: 'Active accounts without MFA and outstanding invitations.', record: 'name', detail: 'department' },
    distribution: { title: 'Active MFA coverage', description: 'Active accounts grouped by enrollment status.', group: 'mfa' },
    scopes: [every, { key: 'security', label: 'Review access', includes: row => row.status === 'Invited' || (row.status === 'Active' && row.mfa === 'Not enabled') }, { key: 'suspended', label: 'Suspended', includes: is('status', 'Suspended') }],
  },
};

export function statusTone(value: string): Tone {
  if (['Paid', 'Delivered', 'Won', 'Done', 'In stock', 'Active', 'Enabled'].includes(value)) return 'positive';
  if (['Blocked', 'Exception', 'Overdue', 'Out of stock', 'Lost', 'Suspended', 'Not enabled'].includes(value)) return 'critical';
  if (['Pending', 'Low stock', 'Part paid', 'Invited', 'In transit', 'Negotiation', 'In progress'].includes(value)) return 'warning';
  return 'neutral';
}
