export function sortRows(rows, sort) {
  return [...rows].sort((left, right) => {
    const a = left[sort.key];
    const b = right[sort.key];
    if (a == null || a === '') return b == null || b === '' ? 0 : 1;
    if (b == null || b === '') return -1;
    const order = typeof a === 'number' && typeof b === 'number'
      ? a - b
      : String(a).localeCompare(String(b), 'en', { numeric: true });
    return sort.direction === 'ascending' ? order : -order;
  });
}

export function escapeCsv(value) {
  const text = String(value ?? '');
  const safe = typeof value !== 'number' && /^\s*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function tableCsv(rows, columns) {
  return [columns.map(column => escapeCsv(column.label)).join(','), ...rows.map(row =>
    columns.map(column => escapeCsv(column.csv ? column.csv(row) : row[column.key])).join(',')
  )].join('\r\n');
}

export function downloadCsv(csv, filename) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
