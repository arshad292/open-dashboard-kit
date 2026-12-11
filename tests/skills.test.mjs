import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const root = fileURLToPath(new URL('../skills/', import.meta.url));
const mirror = fileURLToPath(new URL('../.claude/skills/', import.meta.url));
const allowed = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const names = ['component-development', 'dashboard-accessibility', 'dashboard-code-review', 'dashboard-design', 'dashboard-generation', 'dashboard-security-review', 'dashboard-testing', 'data-integration', 'data-visualization', 'design-system', 'frontend-performance', 'logistics-dashboard', 'responsive-layout', 'ui-ux-design'];

async function folders(path) {
  return (await readdir(path, { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
}

async function files(path, base = '') {
  const entries = await readdir(path, { withFileTypes: true });
  const all = await Promise.all(entries.map(entry => {
    assert.ok(entry.isDirectory() || entry.isFile(), entry.name + ' must be a regular file or directory');
    return entry.isDirectory() ? files(join(path, entry.name), join(base, entry.name)) : [join(base, entry.name)];
  }));
  return all.flat().sort();
}

const isText = (value, limit) => typeof value === 'string' && value.trim().length > 0 && [...value].length <= limit;

test('the canonical and Claude directories contain all documented skills', async () => {
  assert.deepEqual(await folders(root), names);
  assert.deepEqual(await folders(mirror), names);
});

for (const name of names) test('Agent Skills specification and mirrored references: ' + name, async () => {
  const directory = join(root, name);
  const paths = await files(directory);
  assert.deepEqual(await files(join(mirror, name)), paths);
  assert.ok(paths.includes('SKILL.md'));
  assert.ok(paths.some(path => path.startsWith('references')));
  for (const path of paths) {
    const text = await readFile(join(directory, path), 'utf8');
    assert.equal(await readFile(join(mirror, name, path), 'utf8'), text, path);
    if (path === 'SKILL.md') {
      const block = text.match(/^---\n([\s\S]*?)\n---\n/);
      assert.ok(block, 'YAML frontmatter required');
      const doc = parseDocument(block[1], { uniqueKeys: true });
      assert.deepEqual(doc.errors, []);
      const header = doc.toJS({ maxAliasCount: 0 });
      assert.ok(header && typeof header === 'object' && !Array.isArray(header));
      assert.ok(Object.keys(header).every(key => allowed.has(key)));
      assert.match(header.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(header.name, name);
      assert.ok(isText(header.name, 64));
      assert.ok(isText(header.description, 1024));
      for (const [key, limit] of [['compatibility', 500], ['license', Infinity], ['allowed-tools', Infinity]]) {
        if (header[key] !== undefined) assert.ok(isText(header[key], limit));
      }
      if (header.metadata !== undefined) {
        assert.ok(header.metadata && typeof header.metadata === 'object' && !Array.isArray(header.metadata));
        assert.ok(Object.values(header.metadata).every(value => typeof value === 'string'));
      }
      assert.ok(text.slice(block[0].length).trim());
      assert.ok(text.split('\n').length <= 500, 'Keep the main instructions concise');
      assert.match(text, /references\//);
    }
    if (path.endsWith('.md')) {
      for (const [, href] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(https?:|mailto:|#)/.test(href)) continue;
        const target = relative(directory, resolve(directory, dirname(path), href.split('#')[0]));
        assert.ok(target && !isAbsolute(target) && !target.startsWith('..'), 'Reference must stay inside the skill: ' + href);
        assert.ok(paths.includes(target), 'Missing reference: ' + href);
      }
    }
  }
});
