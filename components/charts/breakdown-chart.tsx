import { Card } from '@/components/ui/card';
import { EmptyState, PanelHeader } from '@/components/ui/kit';

export type BreakdownPoint = { name: string; value: number };

export function BreakdownChart({ title, description, data, format = String, onSelect, selected }: {
  title: string; description?: string; data: BreakdownPoint[]; format?: (value: number) => string;
  onSelect?: (name: string) => void; selected?: string;
}) {
  const max = Math.max(1, ...data.map(item => item.value));
  return <Card className="chart-panel breakdown-panel">
    <PanelHeader title={title} description={description}/>
    {data.length ? <ul className="workspace-bars" aria-label={title}>{data.map(({ name, value }) => {
      const content = <><span>{name}</span><span className="workspace-bar-track" aria-hidden="true"><span style={{ width: (value / max * 100) + '%' }}/></span><strong>{format(value)}</strong></>;
      return <li key={name}>{onSelect
        ? <button type="button" className="workspace-bar" aria-pressed={selected === name} onClick={() => onSelect(name)}>{content}</button>
        : <div className="workspace-bar">{content}</div>}</li>;
    })}</ul> : <EmptyState title="No matching records."/>}
  </Card>;
}
