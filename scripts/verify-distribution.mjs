import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';
import { call, connectAgent } from '../examples/agent-workflow.mjs';
import { samples } from '../lib/builder/samples.mjs';

const exec = promisify(execFile);
const root = resolve(import.meta.dirname, '..');
const temp = await mkdtemp(join(tmpdir(), 'odk-integration-'));
const registry = join(root, 'packages/dashboard-kit/registry');
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

async function command(bin, args, cwd, expectedFailure = false) {
  let result;
  const noProxy = [process.env.NO_PROXY ?? process.env.no_proxy, '127.0.0.1', 'localhost'].filter(Boolean).join(',');
  const env = { ...process.env, NO_PROXY: noProxy, no_proxy: noProxy };
  try { result = await exec(bin, args, { cwd, env, maxBuffer: 4 * 1024 * 1024, timeout: 240000 }); }
  catch (error) {
    if (expectedFailure && typeof error.code === 'number') return error;
    throw new Error(bin + ' ' + args.join(' ') + ' failed\n' + error.stdout + '\n' + error.stderr, { cause: error });
  }
  assert.equal(expectedFailure, false, 'Expected rejection: ' + args.join(' '));
  return result;
}

function isReady(url) {
  return new Promise(resolve => {
    const request = get(url, response => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    request.on('error', () => resolve(false));
    request.setTimeout(1000, () => request.destroy());
  });
}

async function browserCheck(cwd, cli, args, url, verify) {
  const app = spawn(process.execPath, [join(cwd, cli), ...args], { cwd, stdio: 'ignore' });
  try {
    for (let retry = 0; ; retry++) {
      if (await isReady(url)) break;
      if (app.exitCode !== null || retry === 80) throw new Error('Example failed to serve ' + url);
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    const browser = await chromium.launch({ ...(executablePath ? { executablePath } : {}) });
    try {
      const page = await browser.newPage({ viewport: { width: 900, height: 760 } });
      await page.goto(url);
      await verify(page);
    } finally { await browser.close(); }
  } finally { app.kill(); }
}

async function testPackage(archive) {
  const cwd = join(temp, 'package-react');
  await cp(join(root, 'examples/package-react'), cwd, { recursive: true });
  await command('npm', ['install', '--no-audit', '--no-fund', archive], cwd);
  await command(process.execPath, ['--input-type=module', '-e',
    "import { planDashboard, reviewDashboard } from 'open-dashboard-kit/agent'; if (!reviewDashboard(planDashboard({brief:'Freight operations'}).dashboard).valid) process.exit(1);"], cwd);
  const binary = join(cwd, 'node_modules/open-dashboard-kit/bin/odk.mjs');
  const cli = (args, expectedFailure) => command(process.execPath, [binary, ...args], cwd, expectedFailure);
  assert.match((await cli(['list'])).stdout, /odk-logistics/);
  assert.match((await cli(['add', 'odk-button', '--dry-run'])).stdout, /Would write/);
  await assert.rejects(lstat(join(cwd, 'odk')));
  await cli(['add', 'odk-button', 'odk-data-table']);
  assert.match((await cli(['add', 'odk-button'])).stdout, /Wrote 0 files/);
  const button = join(cwd, 'odk/components/ui/button.tsx');
  await writeFile(button, '// Locally customized\n');
  await cli(['add', 'odk-button'], true);
  assert.equal(await readFile(button, 'utf8'), '// Locally customized\n');
  await cli(['add', '../escape'], true);
  await cli(['skills', 'dashboard-design']);
  assert.ok((await readdir(join(cwd, '.claude/skills/dashboard-design/references'))).length >= 2);
  const portable = join(cwd, '.agents');
  if (process.platform !== 'win32') {
    await symlink(join(cwd, '.claude'), portable);
    await cli(['skills', 'all', '--agent', 'portable'], true);
    await rm(portable);
  }
  await cli(['skills', 'all', '--agent', 'portable']);
  assert.equal((await readdir(join(portable, 'skills'))).length, 14);
  const appSource = join(cwd, 'src/main.tsx');
  const client = await connectAgent(binary);
  try {
    const { files, valid } = await call(client,'generate_dashboard_scaffold',{configuration:samples.commerce});
    assert.equal(valid,true);
    await writeFile(join(cwd, 'src/GeneratedDashboard.tsx'), files[0].content);
  } finally { await client.close(); }
  const source = await readFile(appSource, 'utf8');
  await writeFile(appSource, "import GeneratedDashboard from './GeneratedDashboard';\n" +
    source.replace('createRoot(root).render(', "createRoot(root).render(location.search.includes('generated') ? <GeneratedDashboard/> : "));
  await command('npm', ['run', 'build'], cwd);
  await browserCheck(cwd, 'node_modules/vite/bin/vite.js', ['preview', '--host', '127.0.0.1', '--port', '41281', '--strictPort'], 'http://127.0.0.1:41281', async page => {
    await page.getByRole('heading', { name: 'Support operations' }).waitFor();
    await page.getByLabel('Filter team').selectOption('Shipping');
    assert.equal(await page.locator('tbody tr').count(), 2);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    assert.equal((await download).suggestedFilename(), 'support-tickets.csv');
    await page.goto('http://127.0.0.1:41281/?connected');
    await page.getByRole('heading', { name: 'Connected tickets' }).waitFor();
    assert.ok(await page.getByText('30', { exact: true }).isVisible());
    await page.goto('http://127.0.0.1:41281/?generated');
    await page.getByRole('heading', { name: 'Commerce operations' }).waitFor();
    const chart = page.getByRole('heading', { name: 'Daily revenue' });
    await chart.waitFor();
    await page.getByText('Chart values', { exact: true }).first().click();
    assert.ok(await page.getByText('2026-11-22', { exact: true }).first().isVisible());
    assert.ok(await page.getByRole('heading', { name: 'Order summary' }).isVisible());
  });
  console.log('PASS packaged React/Vite build, generated dashboard, filter and CSV; installer dry-run, repeat, conflicts, symlinks and both skill destinations.');
}

async function testRegistry() {
  const cwd = join(temp, 'registry-next');
  await cp(join(root, 'examples/registry-next'), cwd, { recursive: true });
  await command('npm', ['install', '--no-audit', '--no-fund'], cwd);
  await command('npm', ['exec', '--yes', '--package=shadcn@4.24.1', '--', 'shadcn', 'add',
    join(registry, 'odk-button.json'), join(registry, 'odk-logistics.json'), '--yes', '--overwrite'], cwd);
  assert.match(await readFile(join(cwd, 'odk/templates/logistics.tsx'), 'utf8'), /slug="logistics"/);
  await command('npm', ['run', 'build'], cwd);
  await browserCheck(cwd, 'node_modules/next/dist/bin/next', ['start', '--hostname', '127.0.0.1', '--port', '41282'], 'http://127.0.0.1:41282', async page => {
    await page.getByRole('heading', { name: 'Exception desk' }).waitFor();
    await page.getByRole('button', { name: 'View queue' }).click();
    assert.equal(await page.getByRole('button', { name: 'Needs attention' }).getAttribute('aria-pressed'), 'true');
  });
  console.log('PASS shadcn added a component and the freight template; independent Next.js build and queue smoke test.');
}

try {
  const packed = await command('npm', ['pack', './packages/dashboard-kit', '--json', '--pack-destination', temp], root);
  const [{ filename, files, size }] = JSON.parse(packed.stdout);
  const paths = new Set(files.map(file => file.path));
  for (const required of ['dist/index.js', 'dist/index.d.ts', 'dist/charts.js', 'dist/templates.d.ts', 'dist/extensions.d.ts', 'dist/agent.d.ts', 'dist/agent-catalog/components.json', 'bin/mcp.mjs', 'bin/odk.mjs', 'LICENSE', 'skills/dashboard-design/SKILL.md']) {
    assert.ok(paths.has(required), required);
  }
  assert.ok(!files.some(file => file.path.startsWith('source/') || file.path.startsWith('node_modules/')));
  assert.ok(size <= 300000, 'Package must stay under 300 KB compressed');
  console.log('Packed ' + filename + ' (' + size + ' bytes compressed).');
  const results = await Promise.allSettled([testPackage(join(temp, filename)), testRegistry()]);
  const failures = results.filter(result => result.status === 'rejected');
  if (failures.length) throw new AggregateError(failures.map(failure => failure.reason), 'Distribution verification failed');
  if (process.env.ODK_PACKAGE_OUT) {
    const destination = resolve(root, process.env.ODK_PACKAGE_OUT);
    await mkdir(destination, { recursive: true });
    await cp(join(temp, filename), join(destination, filename));
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
