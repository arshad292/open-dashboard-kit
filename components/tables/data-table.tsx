'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox, EmptyState, Pagination, PanelHeader, Popup, useToast } from '@/components/ui/kit';
import { downloadCsv, sortRows, tableCsv } from '@/lib/table.mjs';
import type { TableColumn, TableSort } from '@/lib/table.mjs';

export type TableProps<Row> = {
  id?: string;
  title: string;
  description?: string;
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  initialSort: TableSort<Row>;
  sort?: TableSort<Row>;
  onSortChange?: (sort: TableSort<Row>) => void;
  filterKey?: string;
  tools?: ReactNode;
  emptyMessage?: string;
  onClear?: () => void;
  rowKey: (row: Row) => string;
  pageSize?: number;
  filename: string;
  fullExport?: (rows: Row[]) => string;
};

export function DataTable<Row>({ id, title, description, rows, columns, initialSort, sort, onSortChange, filterKey, tools, emptyMessage = 'No matching records.', onClear, rowKey, pageSize = 8, filename, fullExport }: TableProps<Row>) {
  const [localSort, setLocalSort] = useState(initialSort);
  const [position, setPosition] = useState({ filterKey, page: 0, sortKey: '' });
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const notify = useToast();
  const currentSort = sort ?? localSort;
  const sortKey = currentSort.key + currentSort.direction;
  const sorted = sortRows(rows, currentSort);
  const visible = columns.filter(column => !hidden.has(column.key));
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = position.filterKey === filterKey && position.sortKey === sortKey ? Math.min(position.page, pages - 1) : 0;
  if (position.filterKey !== filterKey || position.sortKey !== sortKey) {
    setPosition({ filterKey, sortKey, page: 0 });
  }
  const start = page * pageSize;
  function changeSort(key: TableSort<Row>['key']) {
    const next: TableSort<Row> = { key, direction: currentSort.key === key && currentSort.direction === 'ascending' ? 'descending' : 'ascending' };
    if (onSortChange) onSortChange(next);
    else setLocalSort(next);
  }

  function exportCsv() {
    const csv = fullExport && visible.length === columns.length ? fullExport(sorted) : tableCsv(sorted, visible);
    downloadCsv(csv, filename);
    notify('CSV downloaded');
  }

  return <Card className="orders-panel" id={id}>
    <PanelHeader title={title} description={description} action={<Button onClick={exportCsv} disabled={!rows.length}><Download size={16} aria-hidden="true"/> Export CSV</Button>}/>
    <div className="table-tools">{tools}<Popup label="Columns" trigger={<><Columns3 size={16} aria-hidden="true"/> Columns</>}>
      <strong>Visible columns</strong>{columns.map(column => <Checkbox key={column.key} label={column.label} checked={!hidden.has(column.key)} disabled={visible.length === 1 && !hidden.has(column.key)} onChange={event => {
        const next = new Set(hidden);
        if (event.target.checked) next.delete(column.key);
        else next.add(column.key);
        setHidden(next);
      }}/>)}
    </Popup></div>
    {rows.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label={title + ' table'}>
      <table><thead><tr>{visible.map(column => {
        const direction = currentSort.key === column.key ? currentSort.direction : undefined;
        const Icon = direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown;
        return <th key={column.key} scope="col" aria-sort={direction} className={column.numeric ? 'numeric' : undefined}><button className="sort-heading" type="button" onClick={() => changeSort(column.key)}>{column.label}<Icon size={13} aria-hidden="true"/></button></th>;
      })}</tr></thead><tbody>{sorted.slice(start, start + pageSize).map(row => <tr key={rowKey(row)}>
        {visible.map(column => <td key={column.key} className={column.numeric ? 'numeric' : undefined}>{column.cell?.(row) ?? String(row[column.key] ?? '—')}</td>)}
      </tr>)}</tbody></table>
    </div> : <EmptyState title={emptyMessage} action={onClear && <Button onClick={onClear}>Clear filters</Button>}/>}
    <div className="table-footer"><span aria-live="polite">{rows.length ? start + 1 : 0}–{Math.min(start + pageSize, rows.length)} of {rows.length} records</span>
      <Pagination page={page} pages={pages} onChange={next => setPosition({ filterKey, page: next, sortKey })}/></div>
  </Card>;
}
