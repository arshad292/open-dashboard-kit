'use client';

import { ChevronRight, Code2, Copy, Download, Monitor, Redo2, Save, Smartphone, Tablet, Undo2, WandSparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useReducer, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog, IconButton, Modal, PageHeading, SegmentedControl, useToast } from '@/components/ui/kit';
import { MAX_CONFIG_BYTES, MAX_DATA_BYTES, MAX_WIDGETS, historyFor, historyReducer, makeWidget, parseDashboard, parseDataset, relocate, replaceDataset, validateDashboard } from '@/lib/builder/model.mjs';
import type { Dashboard, Widget, WidgetKind } from '@/lib/builder/model.mjs';
import { AGENTS, dashboardSource, fileStem, promptFor, recommendedSkills } from '@/lib/builder/output.mjs';
import type { Agent } from '@/lib/builder/output.mjs';
import { blankDashboard, samples } from '@/lib/builder/samples.mjs';
import { Canvas } from './canvas';
import type { PreviewSize } from './canvas';
import { Choice, EditText, FilePicker, Inspector, ToolPanel } from './controls';

const DRAFT_KEY = 'odk.studio.draft.v1';
const SAVED_KEY = 'odk.studio.saved.v1';
const MAX_SAVED = 10;
const MAX_SAVED_BYTES = 3 * 1024 * 1024;
type SavedDashboard = { id: string; document: Dashboard };

function messageOf(error: unknown) { return error instanceof Error ? error.message : 'The operation failed.'; }

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readSaved(raw: string | null): SavedDashboard[] {
  if (!raw) return [];
  if (new TextEncoder().encode(raw).length > MAX_SAVED_BYTES) throw new Error('Saved dashboards exceed the browser storage limit.');
  const values: unknown = JSON.parse(raw);
  if (!Array.isArray(values) || values.length > MAX_SAVED) throw new Error('The saved dashboard list is invalid.');
  const ids = new Set<string>();
  return values.map(entry => {
    if (typeof entry?.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(entry.id) || ids.has(entry.id)) throw new Error('Invalid saved dashboard identifier.');
    ids.add(entry.id);
    return { id: entry.id, document: validateDashboard(entry.document) };
  });
}

export function BuilderStudio() {
  const [history, dispatch] = useReducer(historyReducer, samples.commerce, historyFor);
  const [savedList, setSavedList] = useState<SavedDashboard[]>([]);
  const [activeSave, setActiveSave] = useState('');
  const [selected, setSelected] = useState<string | null>('sample-1');
  const [inspector, setInspector] = useState('widget');
  const [size, setSize] = useState<PreviewSize>('desktop');
  const [preview, setPreview] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const exportTrigger = useRef<HTMLElement | null>(null);
  const importRevision = useRef(0);
  const [outputTab, setOutputTab] = useState('files');
  const [agent, setAgent] = useState<Agent>('Claude Code');
  const [problem, setProblem] = useState('');
  const [ready, setReady] = useState(false);
  const notify = useToast();
  const doc = history.current;
  const selectedWidget = doc.widgets.find(item => item.id === selected);
  const edit = (change: (value: Dashboard) => Dashboard) => dispatch({ type: 'edit', edit: change });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        const list = readSaved(localStorage.getItem(SAVED_KEY));
        setSavedList(list);
        if (raw) {
          const file = JSON.parse(raw);
          const restored = validateDashboard(file.document);
          dispatch({ type: 'load', doc: restored });
          setSelected(restored.widgets[0]?.id ?? null);
          if (typeof file.id === 'string' && list.some(item => item.id === file.id)) setActiveSave(file.id);
        }
      } catch (error) {
        setProblem('The previous browser draft could not be restored. ' + messageOf(error));
      }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: activeSave, document: doc })); }
      catch { setProblem('Browser storage is unavailable or full. Download your configuration to save a copy.'); }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeSave, doc, ready]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'z') return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable], [role=dialog]')) return;
      event.preventDefault();
      dispatch({ type: event.shiftKey ? 'redo' : 'undo' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function select(id: string) {
    setSelected(id);
    setInspector('widget');
  }

  function add(type: WidgetKind) {
    const id = crypto.randomUUID();
    if (doc.widgets.length >= MAX_WIDGETS) return;
    edit(current => current.widgets.length >= MAX_WIDGETS ? current : { ...current, widgets: [...current.widgets, makeWidget(type, id, current.dataset)] });
    setPreview(false);
    select(id);
  }

  function updateWidget(id: string, patch: Partial<Widget>) {
    edit(current => {
      const item = current.widgets.find(widget => widget.id === id);
      if (!item || Object.entries(patch).every(([key, value]) => item[key as keyof Widget] === value)) return current;
      return { ...current, widgets: current.widgets.map(widget => widget.id === id ? { ...widget, ...patch } : widget) };
    });
  }

  function move(source: string, target: string, after: boolean) {
    edit(current => {
      const widgets = relocate(current.widgets, source, target, after);
      return widgets === current.widgets ? current : { ...current, widgets };
    });
    select(source);
  }

  function open(document: Dashboard, id = '') {
    importRevision.current++;
    dispatch({ type: 'load', doc: document });
    setActiveSave(id);
    setSelected(document.widgets[0]?.id ?? null);
    setPreview(false);
    setProblem('');
  }

  function store(document: Dashboard, id: string, message: string) {
    try {
      validateDashboard(document);
      const next = [{ id, document }, ...savedList.filter(item => item.id !== id)];
      if (next.length > MAX_SAVED) throw new Error('Ten saved dashboards are allowed. Delete a saved copy to make room.');
      const text = JSON.stringify(next);
      if (new TextEncoder().encode(text).length > MAX_SAVED_BYTES) throw new Error('Saved copies exceed the 3 MiB browser limit.');
      localStorage.setItem(SAVED_KEY, text);
      setSavedList(next);
      setActiveSave(id);
      setProblem('');
      notify(message);
      return true;
    } catch (error) {
      setProblem('Could not save. ' + messageOf(error));
      return false;
    }
  }

  function duplicate() {
    const id = crypto.randomUUID();
    const copy = { ...doc, title: doc.title.slice(0, 93).trimEnd() + ' (copy)' };
    if (store(copy, id, 'Saved a duplicate')) open(copy, id);
  }

  function deleteSaved() {
    if (!activeSave) return;
    try {
      const next = savedList.filter(item => item.id !== activeSave);
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      setSavedList(next);
      setActiveSave('');
      notify('Removed the saved copy. The current draft remains open.');
    } catch (error) { setProblem(messageOf(error)); }
  }

  async function importFile(file: File, kind: 'configuration' | 'dataset') {
    const revision = ++importRevision.current;
    try {
      const limit = kind === 'configuration' ? MAX_CONFIG_BYTES : MAX_DATA_BYTES;
      if (file.size > limit) throw new Error('File exceeds the ' + Math.round(limit / 1024) + ' KiB limit.');
      const text = await file.text();
      if (importRevision.current !== revision) return;
      if (kind === 'configuration') {
        const imported = parseDashboard(text);
        edit(() => imported);
        setSelected(imported.widgets[0]?.id ?? null);
        setActiveSave('');
      } else {
        const dataset = parseDataset(text, file.name);
        edit(current => replaceDataset(current, dataset));
      }
      setProblem('');
      notify(kind === 'configuration' ? 'Imported dashboard' : 'Imported dataset');
    } catch (error) { if (importRevision.current === revision) setProblem(messageOf(error)); }
  }

  function showExport(tab: string, trigger: HTMLElement) {
    exportTrigger.current = trigger;
    setOutputTab(tab);
    setExportOpen(true);
  }

  function changeExport(open: boolean) {
    setExportOpen(open);
    if (!open) window.requestAnimationFrame(() => exportTrigger.current?.focus());
  }

  const prompt = exportOpen && outputTab === 'agent' ? promptFor(doc, agent) : '';
  const slug = fileStem(doc.title);

  return <div className="studio">
    <div className="studio-heading">
      <PageHeading title="Dashboard builder" label="Open Dashboard Kit" description="Arrange live widgets, map your data, and export a dashboard you can keep editing."/>
      <Link href="/docs/builder" className="studio-guide">Builder guide <ChevronRight size={15} aria-hidden="true"/></Link>
    </div>
    <section className="studio-toolbar" aria-label="Dashboard actions">
      <div className="studio-toolbar-top">
        <EditText key={doc.title} label="Dashboard title" value={doc.title} onSave={title => edit(current => ({ ...current, title }))}/>
        <div className="studio-actions">
          <IconButton label="Undo" onClick={() => dispatch({ type: 'undo' })} disabled={!history.past.length}><Undo2 size={17}/></IconButton>
          <IconButton label="Redo" onClick={() => dispatch({ type: 'redo' })} disabled={!history.future.length}><Redo2 size={17}/></IconButton>
          <Button onClick={() => store(doc, activeSave || crypto.randomUUID(), 'Dashboard saved')}><Save size={15} aria-hidden="true"/> Save</Button>
          <Button variant="primary" onClick={event => showExport('files', event.currentTarget)}><Download size={16} aria-hidden="true"/> Export</Button>
          <Button onClick={event => showExport('agent', event.currentTarget)}><WandSparkles size={15} aria-hidden="true"/> AI prompt</Button>
        </div>
      </div>
      <div className="studio-toolbar-bottom">
        <Choice label="Start with a sample" value="" onChange={event => {
          const value = event.target.value;
          if (Object.hasOwn(samples, value)) open(samples[value as keyof typeof samples]);
        }}><option value="">Choose a sample</option><option value="commerce">Commerce operations</option><option value="freight">Freight control tower</option><option value="support">Support workload</option></Choice>
        <Choice label="Open saved dashboard" value={activeSave} onChange={event => {
          const entry = savedList.find(item => item.id === event.target.value);
          if (entry) open(entry.document, entry.id);
        }}><option value="">{savedList.length ? 'Choose a saved copy' : 'No saved dashboards'}</option>
          {savedList.map(item => <option key={item.id} value={item.id}>{item.document.title}</option>)}</Choice>
        <div className="studio-actions">
          <Button onClick={() => open(blankDashboard())}>New</Button>
          <Button onClick={duplicate}>Duplicate</Button>
          <ConfirmDialog label="Reset" title="Reset this dashboard?" description="Clear widgets and data, keeping the dashboard title and appearance. You can undo this change."
            confirmLabel="Reset dashboard" onConfirm={() => { importRevision.current++; edit(current => ({ ...current, widgets: [], dataset: null })); setSelected(null); }}/>
          {activeSave && <ConfirmDialog label="Delete saved copy" title="Delete this saved copy?" description="The current draft can still be exported or saved again."
            confirmLabel="Delete copy" onConfirm={deleteSaved}/>}
          <FilePicker label="Import dashboard" accept=".json,application/json" onFile={file => void importFile(file, 'configuration')}/>
        </div>
      </div>
    </section>
    {problem && <div className="studio-error" role="alert"><span>{problem}</span><Button variant="ghost" onClick={() => setProblem('')}>Dismiss</Button></div>}
    <div className="studio-workspace">
      <ToolPanel dataset={doc.dataset} add={add} importData={file => void importFile(file, 'dataset')}
        clearData={() => edit(current => replaceDataset(current, null))} widgetCount={doc.widgets.length} maxWidgets={MAX_WIDGETS}/>
      <div className="studio-center">
        <div className="studio-viewbar"><div className="studio-devices" role="group" aria-label="Responsive preview">
          {([{ key: 'desktop', label: 'Desktop', icon: Monitor }, { key: 'tablet', label: 'Tablet', icon: Tablet }, { key: 'mobile', label: 'Mobile', icon: Smartphone }] as const).map(({ key, label, icon: Icon }) =>
            <IconButton key={key} variant="ghost" label={label + ' preview'} aria-pressed={size === key} onClick={() => setSize(key)}><Icon size={17}/></IconButton>)}
        </div>
          <Button aria-pressed={preview} onClick={() => setPreview(value => !value)}>{preview ? 'Back to editing' : 'Preview only'}</Button></div>
        <Canvas doc={doc} selected={selected} size={size} preview={preview} onSelect={select} onMove={move} onResize={(id,w,h) => updateWidget(id, { w,h })}/>
      </div>
      <Inspector mode={inspector} setMode={setInspector} doc={doc} widget={selectedWidget}
        editWidget={patch => { if (selectedWidget) updateWidget(selectedWidget.id, patch); }}
        editAppearance={patch => edit(current => Object.entries(patch).every(([key, value]) => current.appearance[key as keyof Dashboard['appearance']] === value)
          ? current : { ...current, appearance: { ...current.appearance, ...patch } })}
        move={direction => {
          if (!selectedWidget) return;
          const target = doc.widgets[doc.widgets.indexOf(selectedWidget) + direction];
          if (target) move(selectedWidget.id, target.id, direction > 0);
        }}
        remove={() => {
          if (!selectedWidget) return;
          edit(current => ({ ...current, widgets: current.widgets.filter(item => item.id !== selectedWidget.id) }));
          setSelected(null);
        }}/>
    </div>

    <Modal title="Export dashboard" description="Download configuration or React source, or generate an implementation brief for your coding agent."
      open={exportOpen} onOpenChange={changeExport}>
      {exportOpen && <div className="studio-export">
        <SegmentedControl label="Export type" value={outputTab} onChange={setOutputTab} options={[{value:'files',label:'Files'},{value:'agent',label:'Agent prompt'}]}/>
        {outputTab === 'files' ? <>
          <p>The JSON includes the attached dataset. TypeScript includes displayed values and any rows shown in exported tables.</p>
          <div className="studio-actions">
            <Button onClick={() => download(slug + '.json', JSON.stringify(validateDashboard(doc), null, 2) + '\n', 'application/json')}>
              <Download size={16} aria-hidden="true"/> Download JSON</Button>
            <Button onClick={() => download(slug + '.tsx', dashboardSource(doc), 'text/plain')}>
              <Code2 size={16} aria-hidden="true"/> Download TSX</Button>
          </div>
        </> : <>
          <Choice label="Coding agent" value={agent} onChange={event => setAgent(event.target.value as Agent)}>{AGENTS.map(name => <option key={name}>{name}</option>)}</Choice>
          <p>{recommendedSkills(doc).length} Agent Skills linked. The prompt includes column names and widget settings and omits raw rows.</p>
          <label className="studio-field"><span>Implementation prompt</span><textarea readOnly value={prompt} rows={10}/></label>
          <div className="studio-actions">
            <Button onClick={() => void navigator.clipboard.writeText(prompt).then(() => notify('Prompt copied'), () => notify('Select the prompt text to copy it.'))}>
              <Copy size={15} aria-hidden="true"/> Copy prompt</Button>
            <Button onClick={() => download(slug + '-prompt.md', prompt + '\n', 'text/markdown')}>Download prompt</Button>
          </div>
        </>}
      </div>}
    </Modal>
  </div>;
}
