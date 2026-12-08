import { Playground } from '@/components/ui/playground';
import { PageHeading } from '@/components/ui/kit';
import '../discovery.css';
export const metadata = { title: 'Component playground', description: 'Edit React component props in a live preview and copy the resulting TypeScript.' };
export default function Page() {
  return <><PageHeading title="Component playground" label="Design system" description="Tune props, preview real components, and copy a typed implementation."/><Playground/></>;
}
