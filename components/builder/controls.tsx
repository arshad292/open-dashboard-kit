'use client';

import { Activity, BarChart3, CircleGauge, Gauge, LineChart, ListChecks, Table2, Target } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/kit';
import { WIDGETS } from '@/lib/builder/model.mjs';
import type { Appearance, Dashboard, Dataset, Widget, WidgetKind } from '@/lib/builder/model.mjs';

const icons = { kpi: Gauge, bars: BarChart3, trend: LineChart, table: Table2, activity: Activity, progress: Target, statistics: CircleGauge, status: ListChecks };

export function Choice({ label, children, ...props }: ComponentProps<'select'> & { label: string }) {
  return <label className="studio-field"><span>{label}</span><select {...props}>{children}</select></label>;
}

export function EditText({ label, value, onSave }: { label: string; value: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState(value);
  return <label className="studio-field"><span>{label}</span><input type="text" value={draft} maxLength={100}
    onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
    onBlur={() => { const title = draft.trim() || value; setDraft(title); if (title !== value) onSave(title); }}/></label>;
}

export function FilePicker({ label, accept, onFile }: { label: string; accept: string; onFile: (file: File) => void }) {
  return <label className="studio-file"><span>{label}</span><input type="file" accept={accept} onChange={event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onFile(file);
  }}/></label>;
}

export function ToolPanel({ dataset, add, importData, clearData, widgetCount, maxWidgets }: {
  dataset: Dataset | null; add: (type: WidgetKind) => void; importData: (file: File) => void;
  clearData: () => void; widgetCount: number; maxWidgets: number;
}) {
  return <aside className="studio-tools" aria-label="Builder tools">
    <section className="studio-side-panel">
      <h2>Widget library</h2>
      <div className="studio-palette">{(Object.keys(WIDGETS) as WidgetKind[]).map(type => {
        const { name, description } = WIDGETS[type];
        const Icon = icons[type];
        return <button type="button" key={type} disabled={widgetCount >= maxWidgets} onClick={() => add(type)}>
          <span className="studio-palette-icon"><Icon size={17} aria-hidden="true"/></span>
          <span><strong><span className="sr-only">Add </span>{name}</strong><small>{description}</small></span>
        </button>;
      })}</div>
    </section>
    <section className="studio-side-panel">
      <h2>Dataset</h2>
      {dataset ? <><p className="studio-dataset-name">{dataset.name}</p><small>{dataset.rows.length.toLocaleString('en-US')} rows · {dataset.columns.length} columns</small>
        <details className="studio-dataset-details"><summary>Preview rows</summary><div className="table-scroll" role="region" aria-label="Dataset preview" tabIndex={0}>
          <table><thead><tr>{dataset.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{dataset.rows.slice(0, 4).map((row, index) => <tr key={index}>{row.map((value, col) => <td key={col}>{String(value ?? '—')}</td>)}</tr>)}</tbody></table>
        </div>{!dataset.rows.length && <p>No data rows.</p>}</details></> : <p>Use a CSV or JSON file to bind data to widgets.</p>}
      <FilePicker label="Import dataset" accept=".csv,.json,text/csv,application/json" onFile={importData}/>
      {dataset && <Button variant="ghost" onClick={clearData}>Detach dataset</Button>}
    </section>
  </aside>;
}

const sizes = (first: number, last: number) => Array.from({ length: last - first + 1 }, (_, i) => first + i);

function Color({ label, value, onSave }: { label: string; value: string; onSave: (value: string) => void }) {
  return <label className="studio-field studio-color"><span>{label}</span><div><input type="color" value={value}
    onChange={event => onSave(event.target.value)}/><code aria-hidden="true">{value}</code></div></label>;
}

export function Inspector({ mode, setMode, doc, widget, editWidget, editAppearance, move, remove }: {
  mode: string; setMode: (mode: string) => void; doc: Dashboard; widget?: Widget;
  editWidget: (patch: Partial<Widget>) => void; editAppearance: (patch: Partial<Appearance>) => void;
  move: (direction: -1 | 1) => void; remove: () => void;
}) {
  const a = doc.appearance;
  const position = widget ? doc.widgets.indexOf(widget) : -1;
  const columns = doc.dataset?.columns ?? [];
  const option = (value: string | number) => <option key={value} value={value}>{value}</option>;
  let content: ReactNode;
  if (mode === 'appearance') {
    content = <>
      <Choice label="Canvas theme" value={a.theme} onChange={event => editAppearance({ theme: event.target.value as Appearance['theme'] })}>{['system','light','dark'].map(option)}</Choice>
      <Color label="Accent color" value={a.accent} onSave={accent => editAppearance({ accent })}/>
      <Color label="Card surface" value={a.surface} onSave={surface => editAppearance({ surface })}/>
      <Choice label="Typography" value={a.font} onChange={event => editAppearance({ font: event.target.value as Appearance['font'] })}>
        <option value="system">System sans</option><option value="editorial">Editorial serif</option><option value="mono">Monospace</option>
      </Choice>
      <Choice label="Spacing (px)" value={a.spacing} onChange={event => editAppearance({ spacing: Number(event.target.value) })}>{sizes(6, 30).map(option)}</Choice>
      <Choice label="Corner radius (px)" value={a.radius} onChange={event => editAppearance({ radius: Number(event.target.value) })}>{sizes(0, 28).map(option)}</Choice>
      <Choice label="Layout density" value={a.density} onChange={event => editAppearance({ density: event.target.value as Appearance['density'] })}>{['comfortable','compact'].map(option)}</Choice>
    </>;
  } else if (widget) {
    const maps = !['table'].includes(widget.type);
    const values = maps && widget.type !== 'status';
    const aggregation = ['kpi','bars','trend','progress'].includes(widget.type);
    content = <>
      <EditText key={widget.id + widget.title} label="Widget title" value={widget.title} onSave={title => editWidget({ title })}/>
      <div className="studio-field-grid">
        <Choice label="Width (columns)" value={widget.w} onChange={event => editWidget({ w: Number(event.target.value) })}>{sizes(3, 12).map(option)}</Choice>
        <Choice label="Height (units)" value={widget.h} onChange={event => editWidget({ h: Number(event.target.value) })}>{sizes(2, 8).map(option)}</Choice>
      </div>
      {maps && <Choice label={widget.type === 'status' ? 'Status column' : 'Label column'} value={widget.labelColumn}
        onChange={event => editWidget({ labelColumn: event.target.value })}><option value="">Use row labels</option>{columns.map(option)}</Choice>}
      {values && <Choice label="Value column" value={widget.valueColumn} onChange={event => editWidget({ valueColumn: event.target.value })}>
        <option value="">Select a column</option>{columns.map(option)}</Choice>}
      {aggregation && <Choice label="Aggregation" value={widget.aggregate} onChange={event => editWidget({ aggregate: event.target.value as Widget['aggregate'] })}>{['sum','average','count'].map(option)}</Choice>}
      {values && widget.type !== 'activity' && <Choice label="Value format" value={widget.format} onChange={event => editWidget({ format: event.target.value as Widget['format'] })}>{['number','currency','percent'].map(option)}</Choice>}
      {widget.type === 'progress' && <label className="studio-field"><span>Target value</span><input type="number" key={widget.target}
        defaultValue={widget.target} min="0.01" max="1000000000000" step="any" onBlur={event => {
          const n = Number(event.target.value);
          if (Number.isFinite(n) && n > 0 && n <= 1e12) { if (n !== widget.target) editWidget({ target: n }); }
          else event.target.value = String(widget.target);
        }} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}/></label>}
      <div className="studio-inspector-actions"><Button onClick={() => move(-1)} disabled={position <= 0}>Move earlier</Button>
        <Button onClick={() => move(1)} disabled={position >= doc.widgets.length - 1}>Move later</Button></div>
      <Button className="studio-remove" onClick={remove}>Remove widget</Button>
    </>;
  } else {
    content = <p>Select a widget in the canvas or add one from the library.</p>;
  }
  return <aside className="studio-side-panel studio-inspector" aria-label="Inspector">
    <h2>Inspector</h2>
    <SegmentedControl label="Inspector view" value={mode} onChange={setMode} options={[{ value:'widget', label:'Widget' },{ value:'appearance', label:'Appearance' }]}/>
    <div className="studio-inspector-fields">{content}</div>
  </aside>;
}
