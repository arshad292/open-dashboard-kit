import { notFound } from 'next/navigation';
import { workspaces } from '@/lib/workspaces.mjs';
import { WorkspaceDashboard } from '@/components/dashboard/workspace-dashboard';

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(workspaces).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  if (!Object.hasOwn(workspaces, slug)) notFound();
  const { title, description } = workspaces[slug];
  return { title, description };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  if (!Object.hasOwn(workspaces, slug)) notFound();
  return <WorkspaceDashboard slug={slug}/>;
}
