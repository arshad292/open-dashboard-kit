import Link from 'next/link';
import { IntegrationDemo } from '@/components/extensions/integration-demo';
import { PageHeading } from '@/components/ui/kit';
import '../discovery.css';
export const metadata = { title: 'Data integrations', description: 'Try Open Dashboard Kit data adapters and a registered React dashboard extension.' };
export default function Page() {
  return <><PageHeading title="Connect your dashboard" label="Data integrations" description="Try five data contracts and inspect a working extension with a widget, chart, theme, adapter, and template."/>
    <IntegrationDemo/><Link className="component-link" href="/docs/integrations">Read the integration guide</Link></>;
}
