import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { buildAgentCatalog } from './agent-catalog.mjs';
import { components, entrypoints } from './distribution-manifest.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = join(root, 'packages/dashboard-kit');
const manifest = JSON.parse(await readFile(join(pkg, 'package.json'), 'utf8'));
const site = 'https://open-dashboard-kit.vercel.app';
const schema = 'https://ui.shadcn.com/schema/';
const cache = new Map();

async function write(base, file, content) {
  const path = join(base, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

async function source(file) {
  if (cache.has(file)) return cache.get(file);
  const original = await readFile(join(root, file), 'utf8');
  const imports = new Map();
  const content = original.replace(/^import Link from 'next\/link';\n/m, '')
    .replaceAll('<Link href={href}>{label}</Link>', '<a href={href}>{label}</a>')
    .replace(/(from\s+)(['"])(@\/[^'"]+|\.{1,2}\/[^'"]+)\2/g, (_, from, quote, name) => {
      const path = name.startsWith('@/') ? name.slice(2) : posix.normalize(posix.join(posix.dirname(file), name));
      const target = extname(path) ? path : path + (path === 'lib/utils' || path === 'lib/domain-views' ? '.ts' : '.tsx');
      const relative = posix.relative(posix.dirname(file), target);
      const specifier = (relative.startsWith('.') ? relative : './' + relative).replace(/\.tsx?$/, '.js');
      imports.set(specifier, target);
      return from + quote + specifier + quote;
    });
  const entry = { content, imports };
  cache.set(file, entry);
  return entry;
}

async function closure(roots) {
  const files = new Set();
  async function visit(path) {
    if (files.has(path)) return;
    files.add(path);
    for (const target of (await source(path)).imports.values()) await visit(target);
    if (['lib/table.mjs', 'lib/analytics.mjs', 'lib/workspaces.mjs', 'lib/extensions/adapters.mjs', 'lib/extensions/registry.mjs', 'lib/agent/planner.mjs', 'lib/builder/model.mjs', 'lib/builder/output.mjs', 'lib/builder/samples.mjs'].includes(path)) await visit(path.replace(/\.mjs$/, '.d.mts'));
  }
  for (const item of roots) await visit(item);
  return [...files].sort();
}

function standaloneStyles(input) {
  const css = postcss.parse(input);
  css.walkAtRules(rule => {
    if (['import', 'custom-variant', 'theme'].includes(rule.name)) rule.remove();
  });
  css.walkRules(rule => {
    if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
    rule.selectors = postcss.list.comma(rule.selector).map(selector => {
      if (selector === ':root') return '.odk';
      if (selector === '.dark') return ':is(.dark .odk, .odk.dark)';
      if (selector === 'body') return '.odk';
      return '.odk ' + selector;
    });
  });
  return '/* Open Dashboard Kit — MIT */\n' + css.toString() + '\n' +
    '.odk *, .odk *::before, .odk *::after { box-sizing: border-box; }\n' +
    '.odk :where(button, input, select, fieldset) { border: 0; color: inherit; }\n' +
    '.odk :where(button, input, select) { background: transparent; }\n' +
    '.odk .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }\n';
}

const sources = join(pkg, 'source');
const registry = join(pkg, 'registry');
const publicRegistry = join(root, 'public/r');
for (const path of [sources, registry, publicRegistry, join(pkg, 'dist'), join(pkg, 'skills')]) {
  await rm(path, { recursive: true, force: true });
}
const styles = standaloneStyles(await readFile(join(root, 'app/globals.css'), 'utf8'));
const allRoots = [...Object.values(components).flatMap(([, , roots]) => roots), 'lib/extensions/adapters.mjs', 'lib/extensions/registry.mjs', 'components/extensions/data-resource.tsx', 'lib/agent/planner.mjs', 'lib/builder/output.mjs'];
const files = await closure(allRoots);
for (const file of files) await write(sources, file, (await source(file)).content);
for (const [name, lines] of Object.entries(entrypoints)) {
  await write(sources, name + '.tsx', (name === 'agent' ? '' : "'use client';\n") + lines.join('\n') + '\n');
}
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(pkg, 'tsconfig.json')], { stdio: 'inherit' });
for (const file of files.filter(file => file.endsWith('.mjs') || file.endsWith('.d.mts'))) {
  await write(join(pkg, 'dist'), file, (await source(file)).content);
}
await write(join(pkg, 'dist'), 'styles.css', styles);
await cp(join(root, 'skills'), join(pkg, 'skills'), { recursive: true });
await cp(join(root, 'LICENSE'), join(pkg, 'LICENSE'));

const listed = [];
for (const [name, [title, type, roots]] of Object.entries(components)) {
  const paths = await closure(roots);
  const itemFiles = [];
  const deps = new Set();
  for (const path of paths) {
    const { content, imports } = await source(path);
    for (const dep of Object.keys(manifest.dependencies)) if (content.includes("'" + dep + "'")) deps.add(dep);
    const registrySource = content.replace(/(from\s+['"])([^'"]+)\.js(['"])/g, (match, from, specifier, quote) =>
      imports.has(specifier + '.js') ? from + specifier + quote : match);
    itemFiles.push({ path, type: 'registry:file', target: '~/odk/' + path, content: registrySource });
  }
  if (type === 'registry:block') {
    const relative = roots[0] === 'templates/analytics/analytics-dashboard.tsx'
      ? '../templates/analytics/analytics-dashboard' : '../components/dashboard/workspace-dashboard';
    const component = relative.includes('analytics') ? 'AnalyticsDashboard' : 'WorkspaceDashboard';
    const props = component === 'AnalyticsDashboard' ? '' : ' slug="' + name.slice(4) + '"';
    const path = 'templates/' + name.slice(4) + '.tsx';
    itemFiles.push({ path, type: 'registry:file', target: '~/odk/' + path, content: "'use client';\n\nimport { " + component + " } from '" + relative + "';\n\nexport default function Template() { return <" + component + props + "/>; }\n" });
  }
  itemFiles.push({ path: 'styles.css', type: 'registry:file', target: '~/odk/styles.css', content: styles });
  const dependencies = [...deps].sort().map(dep => dep + '@' + manifest.dependencies[dep]);
  const definition = { name, type: 'registry:item', title, description: title + ' source and required local files for Open Dashboard Kit.', dependencies };
  const item = { $schema: schema + 'registry-item.json', ...definition, files: itemFiles };
  await write(registry, name + '.json', JSON.stringify(item, null, 2) + '\n');
  await write(publicRegistry, name + '.json', JSON.stringify(item, null, 2) + '\n');
  listed.push({ ...definition, files: itemFiles.map(({ path, type, target }) => ({ path, type, target })) });
}
const registryIndex = { $schema: schema + 'registry.json', name: 'open-dashboard-kit', homepage: site, items: listed };
for (const directory of [registry, publicRegistry]) await write(directory, 'registry.json', JSON.stringify(registryIndex, null, 2) + '\n');
await buildAgentCatalog(root, pkg, manifest.version, listed, closure);
console.log('Built Open Dashboard Kit ESM, declarations and ' + listed.length + ' registry items.');
