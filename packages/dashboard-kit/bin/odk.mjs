#!/usr/bin/env node
import { lstat, mkdir, readFile, readdir, realpath, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const pkg = new URL('../', import.meta.url);
const usage = 'odk mcp | odk list | odk add <item...> | odk skills <name...|all> [--agent claude|portable]\nOptions: --cwd <directory> --dry-run';

async function loadJson(path) {
  return JSON.parse(await readFile(new URL(path, pkg), 'utf8'));
}

async function collectSkill(directory, base = '') {
  const entries = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = base + entry.name;
    if (entry.isDirectory()) entries.push(...await collectSkill(new URL(entry.name + '/', directory), relative + '/'));
    else if (entry.isFile()) entries.push([relative, await readFile(new URL(entry.name, directory), 'utf8')]);
  }
  return entries;
}

async function inspect(path) {
  try { return await lstat(path); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  }
}

async function ensurePath(root, relative) {
  const segments = relative.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..' || !/^[\w.-]+$/.test(segment))) {
    throw new Error('Invalid install path: ' + relative);
  }
  const destination = resolve(root, ...segments);
  if (!destination.startsWith(root.endsWith(sep) ? root : root + sep)) throw new Error('Invalid install destination');
  let path = root;
  for (const [index, segment] of segments.entries()) {
    path = join(path, segment);
    const info = await inspect(path);
    if (info && (info.isSymbolicLink() || (index < segments.length - 1 ? !info.isDirectory() : !info.isFile()))) {
      throw new Error('Install path is not a regular project path: ' + relative);
    }
  }
  return destination;
}

async function run() {
  const { positionals: [command, ...names], values } = parseArgs({
    allowPositionals: true,
    options: { cwd: { type: 'string' }, agent: { type: 'string' }, 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help || !command) return console.log(usage);
  if (command === 'mcp') {
    if (names.length || values.cwd || values.agent || values['dry-run']) throw new Error('Usage: odk mcp');
    try { await (await import('./mcp.mjs')).startMcp(); }
    catch (error) {
      if (error.code === 'ERR_MODULE_NOT_FOUND') throw new Error('Install the package with optional MCP dependencies enabled and build the distribution for a source checkout.');
      throw new Error('MCP could not start. Reinstall the archive or run the distribution build.');
    }
    return;
  }
  if (!['list', 'add', 'skills'].includes(command)) throw new Error(usage);
  if (values.agent && command !== 'skills') throw new Error('--agent is only valid for skills');
  const index = await loadJson('registry/registry.json');
  const skills = (await readdir(new URL('skills/', pkg), { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  if (command === 'list') {
    if (names.length) throw new Error(usage);
    console.log('Registry items:\n' + index.items.map(item => '  ' + item.name + ' — ' + item.title).join('\n'));
    console.log('\nSkills:\n' + skills.map(name => '  ' + name).join('\n'));
    return;
  }
  if (!names.length) throw new Error(usage);
  const root = await realpath(values.cwd ?? process.cwd());
  const files = new Map();
  const deps = new Set();
  function add(path, content) {
    if (files.has(path) && files.get(path) !== content) throw new Error('Install files disagree: ' + path);
    files.set(path, content);
  }
  if (command === 'add') {
    const known = new Set(index.items.map(item => item.name));
    for (const name of new Set(names)) {
      if (!known.has(name)) throw new Error('Unknown registry item: ' + name);
      const item = await loadJson('registry/' + name + '.json');
      for (const file of item.files) {
        if (!file.target.startsWith('~/odk/')) throw new Error('Unknown registry target: ' + file.target);
        add(file.target.slice(2), file.content);
      }
      item.dependencies.forEach(dep => deps.add(dep));
    }
  } else {
    const agent = values.agent ?? 'claude';
    if (!['claude', 'portable'].includes(agent)) throw new Error('Use --agent claude or --agent portable');
    if (names.includes('all') && names.length !== 1) throw new Error('Use all by itself');
    const prefix = agent === 'claude' ? '.claude/skills/' : '.agents/skills/';
    for (const name of new Set(names[0] === 'all' ? skills : names)) {
      if (!skills.includes(name)) throw new Error('Unknown skill: ' + name);
      for (const [path, content] of await collectSkill(new URL('skills/' + name + '/', pkg))) {
        add(prefix + name + '/' + path, content);
      }
    }
  }

  const pending = [];
  for (const [relative, content] of files) {
    const path = await ensurePath(root, relative);
    if (await inspect(path)) {
      if (await readFile(path, 'utf8') !== content) throw new Error('Refusing to overwrite a modified file: ' + relative);
    } else pending.push({ relative, path, content });
  }
  const created = [];
  if (!values['dry-run']) {
    try {
      for (const file of pending) {
        await mkdir(dirname(file.path), { recursive: true });
        await ensurePath(root, file.relative);
        await writeFile(file.path, file.content, { flag: 'wx' });
        created.push(file.path);
      }
    } catch (error) {
      await Promise.allSettled(created.map(path => unlink(path)));
      throw error;
    }
  }
  console.log((values['dry-run'] ? 'Would write ' : 'Wrote ') + pending.length + ' files. ' + (files.size - pending.length) + ' already match.');
  if (deps.size) console.log('Review and install runtime dependencies:\n  npm install ' + [...deps].sort().map(dep => "'" + dep + "'").join(' '));
  if (command === 'add') console.log('Import odk/styles.css and give the document body the odk class.');
}

run().catch(error => {
  console.error('odk: ' + error.message);
  process.exitCode = 1;
});
