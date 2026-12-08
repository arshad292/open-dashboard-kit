'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './button';
import { Card } from './card';
import { HandbookCode } from './handbook-code';
import { EmptyState, Modal, SearchField, SelectField } from './kit';

export type GalleryEntry = { href: string; title: string; category: string; description: string; registry: string; icon: ReactNode };
export function TemplateGallery({ entries }: { entries: GalleryEntry[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [preview, setPreview] = useState<GalleryEntry>();
  const [showFrame, setShowFrame] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const categories = ['All categories', ...new Set(entries.map(entry => entry.category))];
  const results = entries.filter(entry => (category === 'All categories' || entry.category === category) &&
    (entry.title + ' ' + entry.description + ' ' + entry.category).toLowerCase().includes(query.trim().toLowerCase()));
  function close() {
    setPreview(undefined);
    setShowFrame(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }

  return <>
    <div className="gallery-controls">
      <SearchField label="Search templates" value={query} onChange={event => setQuery(event.target.value)}/>
      <SelectField label="Template category" value={category} onChange={event => setCategory(event.target.value)}>
        {categories.map(name => <option key={name}>{name}</option>)}
      </SelectField>
    </div>
    {results.length ? <div className="template-grid">{results.map((entry,index) => <Card className="template-card" key={entry.href}>
      <div className="template-icon" data-tone={index % 4}>{entry.icon}</div><span className="gallery-category">{entry.category}</span>
      <h2>{entry.title}</h2><p>{entry.description}</p><div className="gallery-card-actions">
        <Link className="btn btn-outline" href={entry.href}>Open template <ArrowUpRight size={15} aria-hidden="true"/></Link>
        <Button aria-label={'Preview ' + entry.title} onClick={event => { trigger.current = event.currentTarget; setPreview(entry); }}>Preview</Button>
      </div>
    </Card>)}</div> : <EmptyState title="No templates match" action={<Button onClick={() => { setCategory('All categories'); setQuery(''); }}>Clear filters</Button>}/>}
    <Modal open={Boolean(preview)} onOpenChange={open => { if (!open) close(); }} title={preview?.title ?? 'Template preview'} description={preview?.description ?? 'Preview and install a dashboard template.'}>
      {preview && <div className="discovery-fields">
        {showFrame ? <iframe className="gallery-embed" src={preview.href} title={preview.title + ' live dashboard'}/>
          : <Button variant="primary" onClick={() => setShowFrame(true)}>Load live preview</Button>}
        <h3>Install with shadcn</h3>
        <HandbookCode code={'npx shadcn@4.24.1 add https://open-dashboard-kit.vercel.app/r/' + preview.registry + '.json'}/>
      </div>}
    </Modal>
  </>;
}
