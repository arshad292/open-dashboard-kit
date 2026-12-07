'use client';

import { Disclosure, EmptyState } from '@/components/ui/kit';
import { chartGeometry } from '@/lib/builder/output.mjs';
import { formatValue } from '@/lib/builder/model.mjs';
import type { Widget, WidgetData } from '@/lib/builder/model.mjs';

export default function BuilderPlot({ points, type, format }: { points: WidgetData['points']; type: 'bars' | 'trend'; format: Widget['format'] }) {
  if (!points.length) return <EmptyState title="No chart values" description="Map a numeric column or count records."/>;

  const { zero, marks, path } = chartGeometry(points, type);
  const first = points[0];
  const last = points.at(-1) ?? first;
  return <>
    <svg className="studio-plot" viewBox="0 0 300 120" aria-hidden="true">
      <line x1="8" x2="292" y1={zero} y2={zero} stroke="var(--border)"/>
      {type === 'bars' ? marks.map(mark => <rect key={mark.name} x={mark.x - mark.width / 2} y={Math.min(mark.y, zero)} width={mark.width}
        height={Math.abs(mark.y - zero)} rx="2" fill="currentColor"><title>{mark.name + ': ' + formatValue(mark.value, format)}</title></rect>)
        : <><path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>{marks.map(mark => <circle key={mark.name}
          cx={mark.x} cy={mark.y} r="3" fill="currentColor"><title>{mark.name + ': ' + formatValue(mark.value, format)}</title></circle>)}</>}
    </svg>
    <div className="studio-axis" aria-hidden="true"><span>{first.name}</span>{last !== first && <span>{last.name}</span>}</div>
    <Disclosure label="Chart values"><dl className="studio-pairs">{points.map(point => <div key={point.name}><dt>{point.name}</dt><dd>{formatValue(point.value, format)}</dd></div>)}</dl></Disclosure>
  </>;
}
