import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/kit';
import { handbook } from '@/lib/handbook';

export default function Documentation() {
  return <>
    <PageHeading title="Build with Open Dashboard Kit" label="Documentation" description="Install the React library, bring individual components into your project, and teach your coding agent your dashboard workflow."/>
    <div className="handbook-grid">{Object.entries(handbook).map(([slug, guide]) => <Card className="template-card" key={slug}>
      <h2><Link href={'/docs/' + slug}>{guide.title} <ArrowUpRight size={15} aria-hidden="true"/></Link></h2>
      <p>{guide.intro}</p>
    </Card>)}</div>
  </>;
}
