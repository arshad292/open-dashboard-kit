import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HandbookCode } from '@/components/ui/handbook-code';
import { PageHeading } from '@/components/ui/kit';
import { handbook } from '@/lib/handbook';

type Props = { params: Promise<{ slug: string }> };

async function pageGuide(params: Props['params']) {
  const { slug } = await params;
  if (!Object.hasOwn(handbook, slug)) notFound();
  return handbook[slug];
}

export function generateStaticParams() { return Object.keys(handbook).map(slug => ({ slug })); }
export async function generateMetadata({ params }: Props) { const guide = await pageGuide(params); return { title: guide.title, description: guide.intro }; }

export default async function Guide({ params }: Props) {
  const guide = await pageGuide(params);
  return <>
    <PageHeading title={guide.title} description={guide.intro} label="Documentation"/>
    {guide.sections.map(section => <section className="handbook-section" key={section.title}>
      <h2>{section.title}</h2><p>{section.text}</p>{section.code && <HandbookCode code={section.code}/>}
    </section>)}
    <Link href="/docs" className="component-link">Back to documentation</Link>
  </>;
}
