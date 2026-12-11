import type { MetadataRoute } from 'next';
import { handbook } from '@/lib/handbook';
import { dashboardRoutes } from '@/components/navigation/routes';
const origin = 'https://open-dashboard-kit.vercel.app';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...dashboardRoutes.map(route => route.href), '/home', '/planner', '/builder', '/templates', '/components', '/playground', '/integrations', '/skills', '/docs',
    ...Object.keys(handbook).map(slug => '/docs/' + slug)];
  return paths.map(path => ({ url: origin + path }));
}
