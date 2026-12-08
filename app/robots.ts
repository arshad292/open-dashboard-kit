import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent:'*', allow:'/' }, sitemap:'https://open-dashboard-kit.vercel.app/sitemap.xml' };
}
