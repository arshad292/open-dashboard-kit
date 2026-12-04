import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Showcase } from '@/components/ui/showcase';
import { PageHeading } from '@/components/ui/kit';
import { catalog } from '@/lib/component-catalog';

export const metadata = { title: 'Components' };
export const dynamic = 'force-static';

export default async function Components() {
  const paths = [...new Set(catalog.map(entry => entry[2]))];
  const files = await Promise.all(paths.map(async path => [path, await readFile(join(process.cwd(), 'components', path.slice('components/'.length)), 'utf8')] as const));
  return <>
    <PageHeading title="Reusable components" label="Component library" description="Try live React examples and copy the usage or complete MIT-licensed source."/>
    <Showcase sources={Object.fromEntries(files)}/>
  </>;
}
