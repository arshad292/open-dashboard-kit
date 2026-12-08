'use client';
import { useState } from 'react';
import { ArrowUpRight, DollarSign } from 'lucide-react';
import { BreakdownChart } from '@/components/charts/breakdown-chart';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { Button } from './button';
import { Card } from './card';
import { HandbookCode } from './handbook-code';
import { Input, Notice, Progress, SelectField, StatusIndicator, useToast } from './kit';
import type { Tone } from './kit';

const types = ['Button', 'StatusIndicator', 'Progress', 'KpiCard', 'BreakdownChart', 'Notice'] as const;
type Demo = (typeof types)[number];
const initial: Record<Demo, string> = {Button:'Save view',StatusIndicator:'In progress',Progress:'Records reviewed',KpiCard:'Paid revenue',BreakdownChart:'Tickets by team',Notice:'Synthetic data'};
const quoted = (value: string) => '{' + JSON.stringify(value) + '}';

export function Playground() {
  const [demo, setDemo] = useState<Demo>('Button');
  const [label, setLabel] = useState(initial.Button);
  const [number, setNumber] = useState(64);
  const [tone, setTone] = useState<Tone>('accent');
  const [variant, setVariant] = useState<'primary'|'outline'|'ghost'>('primary');
  const notify = useToast();
  const data = [{name:'Operations',value:number},{name:'Support',value:35},{name:'Sales',value:20}];
  const numberInput = ['Progress','KpiCard','BreakdownChart'].includes(demo);
  const toneInput = ['StatusIndicator','Notice'].includes(demo);
  const cssImport = "import 'open-dashboard-kit/styles.css';\n";
  const handlers = {
    Button: [<Button key="button" variant={variant} onClick={() => notify(label + ' activated')}>{label}</Button>, '<Button variant="' + variant + '">' + quoted(label) + '</Button>'],
    StatusIndicator: [<StatusIndicator key="status" label={label} tone={tone}/>, '<StatusIndicator label=' + quoted(label) + ' tone="' + tone + '" />'],
    Progress: [<Progress key="progress" label={label} value={number}/>, '<Progress label=' + quoted(label) + ' value={' + number + '} />'],
    KpiCard: [<KpiCard key="kpi" label={label} value={'$' + number} delta={4.5} icon={DollarSign}/>, '<KpiCard label=' + quoted(label) + ' value=' + quoted('$' + number) + ' delta={4.5} icon={DollarSign} />'],
    BreakdownChart: [<BreakdownChart key="chart" title={label} data={data}/>, '<BreakdownChart title=' + quoted(label) + ' data={' + JSON.stringify(data) + '} />'],
    Notice: [<Notice key="notice" title={label} tone={tone}>Use fictional records while developing.</Notice>, '<Notice title=' + quoted(label) + ' tone="' + tone + '">Use fictional records while developing.</Notice>'],
  };
  const [preview, jsx] = handlers[demo];
  const code = cssImport + 'import { ' + demo + " } from 'open-dashboard-kit" + (demo === 'BreakdownChart' ? '/charts' : '') + "';\n" +
    (demo === 'KpiCard' ? "import { DollarSign } from 'lucide-react';\n" : '') +
    '\nexport default function Example() {\n  return <div className="odk">' + jsx + '</div>;\n}';
  return <>
    <div className="discovery-playground">
      <Card className="chart-panel">
        <h2>Component properties</h2><div className="discovery-fields">
        <SelectField label="Playground component" value={demo} onChange={event => { const next = event.target.value as Demo; setDemo(next); setLabel(initial[next]); }}>
          {types.map(type => <option key={type}>{type}</option>)}</SelectField>
        <Input label="Label" value={label} maxLength={80} onChange={event => setLabel(event.target.value)}/>
        {numberInput && <Input type="number" label="Value" min={0} max={100} value={number} onChange={event => setNumber(Math.min(100,Math.max(0,Number(event.target.value) || 0)))}/>}
        {toneInput && <SelectField label="Tone" value={tone} onChange={event => setTone(event.target.value as Tone)}>
          {['neutral','positive','warning','critical','accent'].map(item => <option key={item}>{item}</option>)}</SelectField>}
        {demo === 'Button' && <SelectField label="Variant" value={variant} onChange={event => setVariant(event.target.value as typeof variant)}>
          {['primary','outline','ghost'].map(item => <option key={item}>{item}</option>)}</SelectField>}
        </div>
      </Card>
      <Card className="chart-panel discovery-live"><h2>Live preview</h2><div className="discovery-live-inner">{preview}</div></Card>
    </div>
    <Card className="chart-panel"><h2>React implementation</h2><HandbookCode code={code}/></Card>
    <a className="component-link" href="/components">Browse all 37 source examples <ArrowUpRight size={14} aria-hidden="true"/></a>
  </>;
}
