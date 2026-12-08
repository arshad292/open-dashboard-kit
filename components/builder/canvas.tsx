'use client';

import { GripVertical, Maximize2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRef, useState } from 'react';
import type { CSSProperties, DragEvent, PointerEvent } from 'react';
import { EmptyState, IconButton } from '@/components/ui/kit';
import { dashboardStyle, WIDGETS } from '@/lib/builder/model.mjs';
import type { Dashboard, Widget } from '@/lib/builder/model.mjs';
import { DashboardWidget } from './widget';

export type PreviewSize = 'desktop' | 'tablet' | 'mobile';
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function Canvas({ doc, selected, size, preview, onSelect, onMove, onResize }: {
  doc: Dashboard; selected: string | null; size: PreviewSize; preview: boolean; onSelect: (id: string) => void;
  onMove: (source: string, target: string, after: boolean) => void; onResize: (id: string, w: number, h: number) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<string | null>(null);
  const activeResize = useRef<{ id: string; x: number; y: number; w: number; h: number; step: number } | null>(null);
  const [drop, setDrop] = useState<{ id: string; after: boolean } | null>(null);
  const [resizing, setResize] = useState<{ id: string; w: number; h: number } | null>(null);
  const { resolvedTheme } = useTheme();
  const dark = doc.appearance.theme === 'dark' || (doc.appearance.theme === 'system' && resolvedTheme === 'dark');

  function start(event: DragEvent<HTMLButtonElement>, item: Widget) {
    drag.current = item.id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', item.id);
  }

  function dragOver(event: DragEvent<HTMLElement>, id: string) {
    if (!drag.current || drag.current === id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const box = event.currentTarget.getBoundingClientRect();
    const after = event.clientY >= box.top + box.height / 2;
    setDrop(previous => previous?.id === id && previous.after === after ? previous : { id, after });
  }

  function finishDrop(event: DragEvent<HTMLElement>, id: string) {
    if (!drag.current || drag.current === id) return;
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    onMove(drag.current, id, event.clientY >= box.top + box.height / 2);
    drag.current = null;
    setDrop(null);
  }

  function startResize(event: PointerEvent<HTMLButtonElement>, item: Widget) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    activeResize.current = { id: item.id, x: event.clientX, y: event.clientY, w: item.w, h: item.h, step: Math.max(16, (grid.current?.clientWidth ?? 600) / 12) };
    onSelect(item.id);
    setResize({ id: item.id, w: item.w, h: item.h });
  }

  function dimensions(event: PointerEvent<HTMLButtonElement>) {
    const start = activeResize.current;
    if (!start) return null;
    return { id: start.id, w: clamp(start.w + Math.round((event.clientX - start.x) / start.step), 3, 12),
      h: clamp(start.h + Math.round((event.clientY - start.y) / 48), 2, 8) };
  }

  return <section aria-label="Dashboard canvas" className="studio-stage">
    <div className="studio-stage-label"><span>{preview ? 'Preview' : 'Canvas'}</span><span>{doc.widgets.length} widgets</span></div>
    <section className="studio-preview" data-size={size} style={dashboardStyle(doc.appearance, dark) as CSSProperties}>
      <header className="studio-preview-header"><p>{doc.industry}</p><h2>{doc.title}</h2></header>
      <div className="studio-preview-grid" ref={grid}>
        {doc.widgets.map(item => {
          const dims = resizing?.id === item.id ? resizing : item;
          const showDrop = drop?.id === item.id ? (drop.after ? 'after' : 'before') : undefined;
          return <article
            className="studio-tile" key={item.id} data-widget-id={item.id} data-drag-over={showDrop}
            data-selected={!preview && selected === item.id} aria-label={item.title + ' widget'}
            style={{ '--span': dims.w, '--tablet-span': Math.max(6, dims.w), '--height': dims.h } as CSSProperties}
            onDragOver={event => dragOver(event, item.id)} onDrop={event => finishDrop(event, item.id)}
          >
            {!preview && <div className="studio-tile-tools">
              <button type="button" draggable className="studio-grip" aria-label={'Drag ' + item.title}
                onDragStart={event => start(event, item)} onDragEnd={() => { drag.current = null; setDrop(null); }}>
                <GripVertical size={17} aria-hidden="true"/>
              </button>
              <button className="studio-widget-select" type="button" aria-pressed={selected === item.id}
                aria-label={'Edit ' + item.title + ' · ' + WIDGETS[item.type].name} onClick={() => onSelect(item.id)}>{WIDGETS[item.type].name}</button>
            </div>}
            <DashboardWidget widget={item} dataset={doc.dataset}/>
            {!preview && <IconButton label={'Resize ' + item.title} variant="ghost" className="studio-resize"
              onClick={() => onSelect(item.id)} onPointerDown={event => startResize(event, item)}
              onPointerMove={event => { const next = dimensions(event); if (next) setResize(next); }}
              onPointerUp={event => {
                const next = dimensions(event);
                activeResize.current = null;
                setResize(null);
                if (next && (item.w !== next.w || item.h !== next.h)) onResize(next.id, next.w, next.h);
              }}
              onPointerCancel={() => { activeResize.current = null; setResize(null); }}>
              <Maximize2 size={15} aria-hidden="true"/>
            </IconButton>}
          </article>;
        })}
        {!doc.widgets.length && <div className="studio-canvas-empty"><EmptyState title="Your canvas is empty" description="Add a widget from the library or start with a sample."/></div>}
      </div>
    </section>
  </section>;
}
