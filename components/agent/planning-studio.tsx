'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { Canvas } from '@/components/builder/canvas';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState, ErrorState, SelectField } from '@/components/ui/kit';
import { INDUSTRIES, OBJECTIVES, planDashboard, reviewDashboard } from '@/lib/agent/planner.mjs';
import type { Finding, Industry, Objective, Plan } from '@/lib/agent/planner.mjs';
import { MAX_CONFIG_BYTES, MAX_DATA_BYTES, parseDashboard, parseDataset } from '@/lib/builder/model.mjs';
import type { Dataset } from '@/lib/builder/model.mjs';

const noop = () => {};

function save(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content],{type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}

function Review({ findings }: { findings: Finding[] }) {
  return findings.length ? <ul className="agent-findings">{findings.map((finding,i) =>
    <li key={finding.rule + i}><strong>{finding.severity} · {finding.rule}</strong>
      <p>{finding.message}{finding.widgetId && ' (' + finding.widgetId + ')'}</p></li>)}</ul>
    : <p>No findings from the configuration rules. Test the rendered dashboard as well.</p>;
}

export function PlanningStudio() {
  const [brief,setBrief] = useState('Track shipment exceptions and freight cost by carrier');
  const [industry,setIndustry] = useState<Industry | ''>('');
  const [objective,setObjective] = useState<Objective | ''>('');
  const [dataset,setDataset] = useState<Dataset>();
  const [plan,setPlan] = useState<Plan>();
  const [review,setReview] = useState<{title:string;findings:Finding[]}>();
  const [error,setError] = useState('');
  const [reviewError,setReviewError] = useState('');
  const [loading,setLoading] = useState(false);

  async function loadData(file?: File) {
    if (!file) return;
    setError('');
    setDataset(undefined);
    setLoading(true);
    try {
      if (file.size > MAX_DATA_BYTES) throw new Error('Dataset exceeds the 512 KiB limit.');
      setDataset(parseDataset(await file.text(),file.name));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Dataset could not be read.');
    } finally { setLoading(false); }
  }

  function generate(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      setPlan(planDashboard({brief,industry:industry || undefined,objective:objective || undefined,dataset}));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Dashboard could not be planned.');
    }
  }

  async function inspect(file?: File) {
    if (!file) return;
    setReview(undefined);
    setReviewError('');
    try {
      if (file.size > MAX_CONFIG_BYTES) throw new Error('Configuration exceeds the 2 MiB limit.');
      const doc = parseDashboard(await file.text());
      setReview({title:doc.title,findings:reviewDashboard(doc).findings});
    } catch (cause) {
      setReviewError(cause instanceof Error ? cause.message : 'Configuration could not be read.');
    }
  }

  return <div className="agent-layout">
    <Card className="chart-panel agent-form">
      <h2>Plan a dashboard</h2>
      <form className="agent-fields" onSubmit={generate}>
        <label className="field">
          <span>Dashboard brief</span>
          <textarea rows={3} value={brief} onChange={event => setBrief(event.target.value)} maxLength={4000} required/>
        </label>
        <div className="agent-options">
          <SelectField label="Industry" value={industry} onChange={event => setIndustry(event.target.value as Industry | '')}>
            <option value="">Infer from brief</option>{INDUSTRIES.map(value => <option key={value}>{value}</option>)}
          </SelectField>
          <SelectField label="Objective" value={objective} onChange={event => setObjective(event.target.value as Objective | '')}>
            <option value="">Infer from brief</option>{OBJECTIVES.map(value => <option key={value}>{value}</option>)}
          </SelectField>
        </div>
        <label className="field"><span>Dataset (optional CSV or JSON)</span><input type="file" accept=".csv,.json" onChange={event => void loadData(event.target.files?.[0])} disabled={loading}/></label>
        {dataset && <div className="agent-actions"><p>{dataset.name} · {dataset.rows.length} rows</p><Button onClick={() => setDataset(undefined)}>Detach dataset</Button></div>}
        <p>Planning runs in your browser. Exports can include the data you add.</p>
        {error && <ErrorState title="Unable to plan dashboard" description={error}/>}
        <div className="agent-actions"><Button type="submit" variant="primary" disabled={loading || !brief.trim()}>Generate plan</Button>
          <Link href="/docs/mcp" className="component-link">Use the same tools through MCP</Link></div>
      </form>
    </Card>
    <Card className="chart-panel agent-form">
      <h2>Review an existing dashboard</h2>
      <label className="field"><span>Dashboard configuration JSON</span><input type="file" accept=".json" onChange={event => void inspect(event.target.files?.[0])}/></label>
      {reviewError && <ErrorState title="Invalid configuration" description={reviewError}/>}
      {review && <section aria-label="Imported configuration review"><h3>{review.title}</h3><Review findings={review.findings}/></section>}
    </Card>
    {plan ? <section className="agent-results">
      <Card className="chart-panel agent-form">
        <h2>Plan and recommendations</h2>
        <p role="status">{plan.provenance === 'synthetic' ? 'Synthetic demo data' : plan.provenance === 'provided' ? 'Your dataset' : 'No dataset'} · {plan.dashboard.industry} · {plan.objective}</p>
        <ol className="agent-findings">{plan.recommendations.map(item => <li key={item.type}><strong>{item.title}</strong><p>{item.reason}</p></li>)}</ol>
        <div className="agent-actions">
          <Button variant="primary" onClick={() => save('dashboard.json',JSON.stringify(plan.dashboard,null,2)+'\n','application/json')}>Download dashboard JSON</Button>
          <Button onClick={async () => {
            const { dashboardSource } = await import('@/lib/builder/output.mjs');
            save('Dashboard.tsx',dashboardSource(plan.dashboard),'text/plain');
          }}>Download React TSX</Button>
          <Link href="/builder" className="component-link">Import JSON into the builder</Link>
        </div>
      </Card>
      {plan.profile && <Card className="chart-panel agent-form">
        <h2>Dataset profile</h2>
        <p>{plan.profile.rowCount} rows · {plan.profile.missing} missing values · {plan.profile.duplicates} exact duplicate rows</p>
        <div className="table-scroll" role="region" aria-label="Profile field table" tabIndex={0}>
          <table><thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Missing</th><th scope="col">Distinct</th></tr></thead>
            <tbody>{plan.profile.fields.map(field => <tr key={field.name}><th scope="row">{field.name}</th><td>{field.type}</td><td>{field.missing}</td><td>{field.distinct}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>}
      <Card className="chart-panel"><h2>Configuration review</h2><Review findings={reviewDashboard(plan.dashboard).findings}/></Card>
      <Canvas doc={plan.dashboard} selected={null} size="desktop" preview onSelect={noop} onMove={noop} onResize={noop}/>
    </section> : <EmptyState title="Your plan will appear here" description="Generate a plan to see the field profile, widget recommendations and dashboard preview."/>}
  </div>;
}
