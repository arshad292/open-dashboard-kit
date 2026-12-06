import Link from 'next/link';
import type { ReactNode } from 'react';
import { handbook } from '@/lib/handbook';

export const metadata = { title: 'Documentation' };

export default function HandbookLayout({ children }: { children: ReactNode }) {
  return <div className="handbook-layout">
    <nav aria-label="Documentation" className="handbook-nav">
      <Link href="/docs">Documentation</Link>
      {Object.entries(handbook).map(([slug, guide]) => <Link key={slug} href={'/docs/' + slug}>{guide.title}</Link>)}
      <a href="https://open-dashboard-kit.vercel.app/r/registry.json">Registry index</a>
      <a href="https://github.com/arshad292/open-dashboard-kit/tree/master/examples">Example applications</a>
    </nav>
    <article className="handbook-article">{children}</article>
  </div>;
}
