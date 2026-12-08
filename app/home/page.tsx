import Link from 'next/link';
import { ArrowRight, Code2, Layers3, PanelsTopLeft } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress, StatusIndicator } from '@/components/ui/kit';
import '../discovery.css';
export const metadata = { title: 'Build React dashboards', alternates: { canonical:'/home' }, description:'Build, customize, and deploy React dashboards with Open Dashboard Kit.' };
const links = [
  { title:'Dashboard templates', description:'Explore seven workflows and install their source with shadcn.', href:'/templates', Icon:Layers3 },
  { title:'Component playground', description:'Edit real React props and copy the generated implementation.', href:'/playground', Icon:Code2 },
  { title:'Data integrations', description:'Try the extension registry and five data formats with fixtures.', href:'/integrations', Icon:PanelsTopLeft },
];
const structured = {
  '@context':'https://schema.org', '@type':'SoftwareSourceCode', name:'Open Dashboard Kit',
  description:'React dashboard components, templates, and visual builder.', programmingLanguage:['TypeScript','JavaScript'],
  codeRepository:'https://github.com/arshad292/open-dashboard-kit', license:'https://opensource.org/license/mit',
};
export default function Landing() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }}/>
    <section className="discovery-hero">
      <div><p className="eyebrow">Open Dashboard Kit</p><h1>Build dashboards you can make your own.</h1>
        <p>Arrange widgets visually, connect your data, and bring the resulting React code into your project.</p>
        <div className="gallery-card-actions"><Link href="/builder" className="btn btn-primary">Open dashboard builder <ArrowRight size={16} aria-hidden="true"/></Link>
          <Link href="/docs/installation" className="btn btn-outline">Installation guide</Link></div>
      </div>
      <div className="discovery-hero-demo"><Card className="chart-panel"><h2>Freight control tower</h2>
        <StatusIndicator label="Synthetic operations preview" tone="accent"/><strong>Shipment review</strong>
        <Progress label="Reviewed shipments" value={68}/><p>Combine metrics, charts, status, and tables using the same components available in the builder.</p>
      </Card></div>
    </section>
    <div className="template-grid">{links.map(({title,description,href,Icon}) => <Card className="template-card" key={href}>
      <Icon size={23} aria-hidden="true"/><h2>{title}</h2><p>{description}</p><Link href={href} className="btn btn-outline">Explore {title.toLowerCase()}</Link></Card>)}</div>
  </>;
}
