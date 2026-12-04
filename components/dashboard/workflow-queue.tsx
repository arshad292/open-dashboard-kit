import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState, PanelHeader, StatusIndicator } from '@/components/ui/kit';
import type { Tone } from '@/components/ui/kit';

export function WorkflowQueue({ id, title, description, items, onSelect, onViewAll }: {
  id?: string; title: string; description: string; items: { id: string; title: string; detail: string; status: string; tone: Tone }[];
  onSelect: (id: string) => void; onViewAll?: () => void;
}) {
  return <Card className="chart-panel workflow-queue" id={id}>
    <PanelHeader title={title} description={description} action={onViewAll && <Button variant="ghost" onClick={onViewAll}>View queue <ArrowRight size={15} aria-hidden="true"/></Button>}/>
    {items.length ? <ul>{items.map(item => <li key={item.id}><button type="button" onClick={() => onSelect(item.id)}>
      <span><strong>{item.title}</strong><small>{item.id} · {item.detail}</small></span><StatusIndicator label={item.status} tone={item.tone}/>
      <ArrowRight size={15} aria-hidden="true"/>
    </button></li>)}</ul> : <EmptyState title="No items need attention in this view."/>}
  </Card>;
}
