import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { PageHeading } from '@/components/ui/kit';
import { dashboardRoutes } from '@/components/navigation/routes';
import { workspaces } from '@/lib/workspaces.mjs';

export const metadata = { title: 'Templates' };

export default function Templates() {
  return <>
    <PageHeading title="Dashboard templates" label="Toolkit" description="Explore seven working dashboards with synthetic data and reusable workflows."/>
    <div className="template-grid">{dashboardRoutes.map(({ href, label, icon: Icon }, index) => {
      const model = workspaces[href.split('/').at(-1) ?? ''];
      return <Card className="template-card" key={href}><div className="template-icon" data-tone={index % 4}><Icon size={25}/></div>
        <h2>{model?.title ?? label}</h2><p>{model?.description ?? 'Revenue trends, channel mix, period comparison, and transaction exploration.'}</p>
        <Link className="btn btn-outline" href={href}>Open template <ArrowUpRight size={15} aria-hidden="true"/></Link></Card>;
    })}</div>
  </>;
}
