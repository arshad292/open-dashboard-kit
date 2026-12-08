'use client';
import Link from 'next/link';
import { useState } from 'react';
import { SearchField } from './kit';
export function DocumentationSearch({ items }: { items: { slug:string; title:string; keywords:string }[] }) {
  const [query, setQuery] = useState('');
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = items.filter(item => tokens.every(token => (item.title + ' ' + item.keywords).toLowerCase().includes(token)));
  return <>
    <SearchField label="Search documentation" value={query} onChange={event => setQuery(event.target.value)}/>
    {results.map(item => <Link key={item.slug} href={'/docs/' + item.slug}>{item.title}</Link>)}
    {results.length === 0 && <p role="status">No guides match.</p>}
  </>;
}
