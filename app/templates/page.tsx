import { PageHeading } from '@/components/ui/kit';
import { TemplateGallery } from '@/components/ui/template-gallery';
import { dashboardRoutes } from '@/components/navigation/routes';
import { workspaces } from '@/lib/workspaces.mjs';
import '../discovery.css';

export const metadata = { title: 'Templates', description: 'Browse, preview and install seven React dashboard templates.' };
const categories = ['Commerce','Operations','Commerce','Commerce','Finance','Operations','Operations'];

export default function Templates() {
  return <>
    <PageHeading title="Dashboard templates" label="Toolkit" description="Find a dashboard by industry, preview it live, and install its source."/>
    <TemplateGallery entries={dashboardRoutes.map(({ href, label, icon: Icon }, index) => {
      const slug = href.split('/').at(-1) || 'analytics';
      const model = workspaces[slug];
      return { href, title: model?.title ?? label, description: model?.description ?? 'Revenue trends, channel mix, period comparison, and transaction exploration.', category:categories[index], registry:'odk-' + slug, icon:<Icon size={25} aria-hidden="true"/> };
    })}/>
  </>;
}
