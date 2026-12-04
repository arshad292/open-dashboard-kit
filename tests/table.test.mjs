import test from 'node:test';
import assert from 'node:assert/strict';
import { sortRows, tableCsv } from '../lib/table.mjs';
import { workspaces } from '../lib/workspaces.mjs';

test('column sorting handles numbers, text, ties and missing values without mutating input', () => {
  const rows = [{ id: 'R-10', cost: 9 }, { id: 'R-2', cost: 12 }, { id: 'R-3', cost: null }, { id: 'R-4', cost: 9 }];
  assert.deepEqual(sortRows(rows, { key: 'id', direction: 'ascending' }).map(row => row.id), ['R-2', 'R-3', 'R-4', 'R-10']);
  assert.deepEqual(sortRows(rows, { key: 'cost', direction: 'descending' }).map(row => row.id), ['R-2', 'R-10', 'R-4', 'R-3']);
  assert.equal(rows[0].id, 'R-10');
});

test('CSV keeps selected column order, escapes quotes and neutralizes prefixed formulas', () => {
  const rows = [{ name: ' \t=HYPERLINK("x")', cost: 125, privateDetail: 'excluded' }];
  assert.equal(tableCsv(rows, [
    { key: 'cost', label: 'USD', csv: row => (row.cost / 100).toFixed(2) },
    { key: 'name', label: 'Name' },
  ]), '"USD","Name"\r\n"1.25","\' \t=HYPERLINK(""x"")"');
});

test('domain records reconcile paid balances and preserve full ISO shipment dates', () => {
  for (const row of workspaces.logistics.rows) {
    assert.match(row.due, /^2026-\d{2}-\d{2}$/);
    assert.equal(Boolean(row.delivered), row.status === 'Delivered');
    if (row.delivered) assert.ok(row.delivered <= '2026-11-30');
  }
  for (const row of workspaces.finance.rows) {
    assert.ok(row.balance >= 0 && row.balance <= row.amount);
    assert.equal(row.status === 'Paid', row.balance === 0);
    assert.equal(row.status === 'Overdue', row.due < '2026-11-30' && row.balance > 0);
  }
});
