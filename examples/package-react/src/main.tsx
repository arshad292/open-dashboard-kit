import { ConnectedDashboard } from './connected';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DataTable, PageHeading, SelectField, StatusIndicator, ToastProvider } from 'open-dashboard-kit';
import type { TableColumn } from 'open-dashboard-kit';
import { BreakdownChart } from 'open-dashboard-kit/charts';
import 'open-dashboard-kit/styles.css';

const tickets = [
  { id: 'SUP-103', owner: 'Billing', topic: 'Clarify credit note', priority: 'High' },
  { id: 'SUP-118', owner: 'Shipping', topic: 'Confirm new delivery date', priority: 'Normal' },
  { id: 'SUP-119', owner: 'Shipping', topic: 'Inspect tracking mismatch', priority: 'High' },
  { id: 'SUP-134', owner: 'Billing', topic: 'Update billing contact', priority: 'Normal' },
  { id: 'SUP-138', owner: 'Product', topic: 'Explain reporting period', priority: 'Normal' },
];
type Ticket = typeof tickets[number];
const columns: TableColumn<Ticket>[] = [
  { key: 'id', label: 'Ticket' }, { key: 'topic', label: 'Issue' }, { key: 'owner', label: 'Team' },
  { key: 'priority', label: 'Priority', cell: row => <StatusIndicator label={row.priority} tone={row.priority === 'High' ? 'warning' : 'neutral'}/> },
];

function App() {
  const [team, setTeam] = useState('');
  const teams = [...new Set(tickets.map(ticket => ticket.owner))];
  const rows = tickets.filter(ticket => !team || ticket.owner === team);
  return <ToastProvider><main className="main-content">
    <PageHeading title="Support operations" description="Review and export fictional support tickets."/>
    <BreakdownChart title="Tickets by team" selected={team} onSelect={value => setTeam(team === value ? '' : value)}
      data={teams.map(name => ({ name, value: tickets.filter(ticket => ticket.owner === name).length }))}/>
    <DataTable title="Ticket queue" columns={columns} rows={rows} rowKey={row => row.id} filterKey={team}
      filename="support-tickets.csv" initialSort={{ key: 'id', direction: 'ascending' }} pageSize={3}
      tools={<SelectField label="Filter team" value={team} onChange={event => setTeam(event.target.value)}>
        <option value="">All teams</option>{teams.map(value => <option key={value}>{value}</option>)}
      </SelectField>}/>
  </main></ToastProvider>;
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
createRoot(root).render(location.search.includes('connected') ? <ConnectedDashboard/> : <App/>);
