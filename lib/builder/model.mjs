export const VERSION = 1;
export const MAX_ROWS = 2500;
export const MAX_COLUMNS = 20;
export const MAX_WIDGETS = 32;
export const MAX_DATA_BYTES = 512 * 1024;
export const MAX_CONFIG_BYTES = 2 * 1024 * 1024;
const MAX_CELL = 360;
const MAX_NUM = 1e18;
const banned = new Set(['__proto__', 'prototype', 'constructor']);

export const WIDGETS = {
  kpi: { name: 'KPI card', description: 'Total, average or record count', w: 4, h: 2 },
  bars: { name: 'Bar chart', description: 'Compare category totals', w: 6, h: 4 },
  trend: { name: 'Trend chart', description: 'Follow a sorted series', w: 8, h: 4 },
  table: { name: 'Data table', description: 'Sort, page and export records', w: 12, h: 5 },
  activity: { name: 'Activity feed', description: 'List the most recent records', w: 6, h: 4 },
  progress: { name: 'Progress', description: 'Measure progress toward a target', w: 4, h: 2 },
  statistics: { name: 'Statistics', description: 'Minimum, maximum and average', w: 4, h: 2 },
  status: { name: 'Status panel', description: 'Count records by status', w: 4, h: 3 },
};

export const FONTS = {
  system: 'system-ui, sans-serif',
  editorial: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
};

export const DEFAULT_APPEARANCE = {
  theme: 'system', accent: '#6d50d7', surface: '#ffffff',
  font: 'system', spacing: 14, radius: 14, density: 'comfortable',
};

const enumOf = (v, values) => values.includes(v);
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const exactly = (v, keys) => object(v) && Object.keys(v).length === keys.length && keys.every(key => Object.hasOwn(v, key));
const str = (v, max) => typeof v === 'string' && v.length <= max;
const label = (v, max) => str(v, max) && v.trim().length > 0;
const int = (v, low, high) => Number.isInteger(v) && v >= low && v <= high;
const hex = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const keyName = v => label(v, 64) && !banned.has(v) && !/[\u0000-\u001f\u007f]/.test(v);
const scalar = v => v === null || typeof v === 'boolean' || str(v, MAX_CELL) ||
  (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= MAX_NUM);

function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}

function byteLength(text) {
  return new TextEncoder().encode(text).length;
}

export function validateDataset(data) {
  requireThat(exactly(data, ['name', 'columns', 'rows']) && label(data.name, 100), 'Dataset needs a name, columns and rows.');
  requireThat(Array.isArray(data.columns) && data.columns.length > 0 && data.columns.length <= MAX_COLUMNS &&
    data.columns.every(keyName) && new Set(data.columns).size === data.columns.length,
  'Use 1–20 unique, non-empty column names (up to 64 characters).');
  requireThat(Array.isArray(data.rows) && data.rows.length <= MAX_ROWS, 'Datasets can contain up to 2,500 rows.');
  for (const [index, row] of data.rows.entries()) {
    requireThat(Array.isArray(row) && row.length === data.columns.length && row.every(scalar),
      'Invalid values or column count in data row ' + (index + 1) + '.');
  }
  requireThat(byteLength(JSON.stringify(data)) <= MAX_DATA_BYTES, 'Dataset exceeds the 512 KiB limit.');
  return data;
}

export function validateDashboard(doc) {
  const keys = ['version', 'title', 'industry', 'appearance', 'widgets', 'dataset'];
  requireThat(object(doc), 'Dashboard configuration must be a JSON object.');
  requireThat(doc.version === VERSION, 'Unsupported dashboard schema version. This builder reads version 1.');
  requireThat(exactly(doc, keys) && label(doc.title, 100) && label(doc.industry, 50), 'Provide a title, industry and the version 1 configuration fields.');
  const a = doc.appearance;
  requireThat(exactly(a, ['theme','accent','surface','font','spacing','radius','density']) &&
    enumOf(a.theme, ['system','light','dark']) && hex(a.accent) && hex(a.surface) &&
    typeof a.font === 'string' && Object.hasOwn(FONTS, a.font) && int(a.spacing, 6, 30) && int(a.radius, 0, 28) &&
    enumOf(a.density, ['compact','comfortable']), 'Appearance contains an unsupported theme, color, font, spacing or radius.');
  if (doc.dataset !== null) validateDataset(doc.dataset);
  requireThat(Array.isArray(doc.widgets) && doc.widgets.length <= MAX_WIDGETS, 'Use no more than 32 widgets.');
  const ids = new Set();
  for (const [index, item] of doc.widgets.entries()) {
    const valid = exactly(item, ['id','type','title','w','h','labelColumn','valueColumn','format','aggregate','target']) &&
      str(item.id, 64) && /^[a-zA-Z0-9_-]+$/.test(item.id) && !ids.has(item.id) &&
      typeof item.type === 'string' && Object.hasOwn(WIDGETS, item.type) && label(item.title, 100) && int(item.w, 3, 12) && int(item.h, 2, 8) &&
      [item.labelColumn, item.valueColumn].every(col => col === '' || doc.dataset?.columns.includes(col)) &&
      enumOf(item.format, ['number','currency','percent']) && enumOf(item.aggregate, ['sum','average','count']) &&
      typeof item.target === 'number' && Number.isFinite(item.target) && item.target > 0 && item.target <= 1e12;
    requireThat(valid, 'Invalid widget ' + (index + 1) + '. Check its id, type, dimensions, column mapping and settings.');
    ids.add(item.id);
  }
  return doc;
}

function parseJson(text, max, kind) {
  requireThat(typeof text === 'string' && byteLength(text) <= max, kind + ' exceeds the size limit.');
  try { return JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch { throw new Error(kind + ' is not valid JSON.'); }
}

export function parseDashboard(text) {
  return validateDashboard(parseJson(text, MAX_CONFIG_BYTES, 'Configuration'));
}

export function parseCsv(text) {
  requireThat(byteLength(text) <= MAX_DATA_BYTES, 'CSV exceeds the 512 KiB limit.');
  const records = [];
  let row = [];
  let field = '';
  let state = 'start';
  function finishField() {
    requireThat(field.length <= MAX_CELL, 'CSV cells can contain up to 360 characters.');
    row.push(field);
    requireThat(row.length <= MAX_COLUMNS, 'CSV can contain up to 20 columns.');
    field = '';
    state = 'start';
  }
  function finishRow() {
    finishField();
    if (row.length > 1 || row[0] !== '') records.push(row);
    requireThat(records.length <= MAX_ROWS + 1, 'CSV can contain up to 2,500 data rows.');
    row = [];
  }
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (state === 'quoted') {
      if (c === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') state = 'closed';
      else field += c;
    } else if (c === ',') finishField();
    else if (c === '\n' || c === '\r') {
      finishRow();
      if (c === '\r' && input[i + 1] === '\n') i++;
    } else if (c === '"' && state === 'start') state = 'quoted';
    else {
      requireThat(state !== 'closed' && c !== '"', 'CSV contains unexpected characters at a quoted field.');
      field += c;
      state = 'plain';
    }
    requireThat(field.length <= MAX_CELL, 'CSV cells can contain up to 360 characters.');
  }
  requireThat(state !== 'quoted', 'CSV contains an unclosed quoted field.');
  if (field || row.length || state === 'closed') finishRow();
  requireThat(records.length > 0, 'CSV needs a header row.');
  const [header, ...rows] = records;
  return { columns: header.map(name => name.trim()), rows };
}

export function parseDataset(text, fileName) {
  const name = fileName.slice(0, 100) || 'Imported data';
  if (/\.csv$/i.test(fileName)) return validateDataset({ name, ...parseCsv(text) });
  requireThat(/\.json$/i.test(fileName), 'Choose a .csv or .json dataset.');
  const input = parseJson(text, MAX_DATA_BYTES, 'Dataset');
  if (object(input)) {
    requireThat(exactly(input, ['columns', 'rows']), 'JSON must be a list of records or an object with columns and rows.');
    return validateDataset({ name, columns: input.columns, rows: input.rows });
  }
  requireThat(Array.isArray(input) && input.length > 0 && input.length <= MAX_ROWS && input.every(object),
    'JSON needs 1–2,500 record objects, or explicit columns and rows for an empty dataset.');
  const columns = [...new Set(input.flatMap(item => Object.keys(item)))];
  requireThat(columns.length <= MAX_COLUMNS, 'JSON can contain up to 20 columns.');
  return validateDataset({
    name, columns,
    rows: input.map(item => columns.map(col => Object.hasOwn(item, col) ? item[col] : null)),
  });
}

export function numeric(value) {
  if (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_NUM) return value;
  if (typeof value !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= MAX_NUM ? n : null;
}

export function suggestedColumns(dataset) {
  const columns = dataset?.columns ?? [];
  const valueColumn = columns.find((_, index) => dataset.rows.some(row => numeric(row[index]) !== null)) ?? '';
  const labelColumn = columns.find(col => col !== valueColumn) ?? '';
  return { labelColumn, valueColumn };
}

export function makeWidget(type, id, dataset = null) {
  const spec = WIDGETS[type];
  return { id, type, title: spec.name, w: spec.w, h: spec.h, ...suggestedColumns(dataset), format: 'number', aggregate: 'sum', target: 100 };
}

export function replaceDataset(doc, dataset) {
  const fallback = suggestedColumns(dataset);
  return {
    ...doc, dataset,
    widgets: doc.widgets.map(widget => ({
      ...widget,
      labelColumn: dataset?.columns.includes(widget.labelColumn) ? widget.labelColumn : fallback.labelColumn,
      valueColumn: dataset?.columns.includes(widget.valueColumn) ? widget.valueColumn : fallback.valueColumn,
    })),
  };
}

export function relocate(widgets, source, target, after = false) {
  if (source === target || !widgets.some(item => item.id === source) || !widgets.some(item => item.id === target)) return widgets;
  const result = widgets.filter(item => item.id !== source);
  const slot = result.findIndex(item => item.id === target) + (after ? 1 : 0);
  result.splice(slot, 0, widgets.find(item => item.id === source));
  return result.every((item, index) => item === widgets[index]) ? widgets : result;
}

export function historyFor(doc) {
  return { past: [], current: doc, future: [] };
}

export function historyReducer(history, action) {
  if (action.type === 'load') return historyFor(action.doc);
  if (action.type === 'undo') {
    if (!history.past.length) return history;
    return { past: history.past.slice(0, -1), current: history.past.at(-1), future: [history.current, ...history.future] };
  }
  if (action.type === 'redo') {
    if (!history.future.length) return history;
    const [current, ...future] = history.future;
    return { past: [...history.past, history.current], current, future };
  }
  const current = action.edit(history.current);
  if (current === history.current) return history;
  return { past: [...history.past.slice(-39), history.current], current, future: [] };
}

export function dashboardStyle(a, dark) {
  const surface = dark && a.surface.toLowerCase() === '#ffffff' ? '#242033' : a.surface;
  const colors = surface.slice(1).match(/../g).map(value => Number.parseInt(value, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  const foreground = colors[0] * .2126 + colors[1] * .7152 + colors[2] * .0722 > .179 ? '#161426' : '#ffffff';
  return {
    '--primary': a.accent, '--ring': a.accent, '--chart-1': a.accent, '--card': surface,
    '--foreground': foreground, '--card-foreground': foreground, '--muted-foreground': 'color-mix(in srgb, var(--foreground) 73%, var(--card))',
    '--muted': 'color-mix(in srgb, var(--foreground) 8%, var(--card))',
    '--border': 'color-mix(in srgb, var(--foreground) 16%, var(--card))',
    '--radius': a.radius + 'px', '--studio-gap': a.spacing + 'px', '--studio-pad': a.density === 'compact' ? '10px' : '17px',
    fontFamily: FONTS[a.font],
  };
}

export function formatValue(value, format) {
  if (value === null) return 'Unavailable';
  if (format === 'percent') return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(value / 100);
  const options = format === 'currency' ? { style: 'currency', currency: 'USD', maximumFractionDigits: 2 } : { maximumFractionDigits: 2 };
  return new Intl.NumberFormat('en-US', options).format(value);
}

export function widgetData(widget, dataset) {
  const rows = dataset?.rows ?? [];
  const columns = dataset?.columns ?? [];
  const valueIndex = columns.indexOf(widget.valueColumn);
  const labelIndex = columns.indexOf(widget.labelColumn);
  const valueAt = row => numeric(row[valueIndex]);
  const labelAt = (row, i) => String(row[labelIndex] ?? (labelIndex < 0 ? 'Row ' + (i + 1) : 'Uncategorized'));
  const values = rows.map(valueAt).filter(value => value !== null);
  const sum = values.reduce((a, b) => a + b, 0);
  const average = values.length ? sum / values.length : null;
  const metric = widget.aggregate === 'count' ? rows.length : widget.aggregate === 'average' ? average : values.length ? sum : null;
  const groups = new Map();
  if (widget.type === 'bars' || widget.type === 'trend' || widget.type === 'status') {
    for (const [i, row] of rows.entries()) {
      const name = labelAt(row, i);
      const value = widget.type === 'status' || widget.aggregate === 'count' ? 1 : valueAt(row);
      if (value === null) continue;
      const group = groups.get(name) ?? { sum: 0, count: 0 };
      groups.set(name, { sum: group.sum + value, count: group.count + 1 });
    }
  }
  const points = [...groups].map(([name, v]) => ({
    name,
    value: widget.type !== 'status' && widget.aggregate === 'average' ? v.sum / v.count : v.sum,
  })).sort(widget.type === 'trend' ? (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) : (a, b) => b.value - a.value);
  return {
    metric, columns, rows,
    points: points.slice(0, widget.type === 'trend' ? 60 : 12),
    activity: rows.slice(-6).map((row, i) => ({
      label: labelAt(row, rows.length - Math.min(6, rows.length) + i),
      value: valueIndex < 0 ? '' : String(row[valueIndex] ?? ''),
    })).reverse(),
    statistics: [
      { label: 'Minimum', value: values.length ? Math.min(...values) : null },
      { label: 'Maximum', value: values.length ? Math.max(...values) : null },
      { label: 'Average', value: average },
    ],
    progress: metric === null ? null : Math.max(0, Math.min(100, (metric / widget.target) * 100)),
  };
}
