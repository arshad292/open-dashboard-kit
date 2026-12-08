import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';

test('landing, metadata, gallery installation and embedded dashboard', async ({ page, request }) => {
  await page.goto('/home');
  await expect(page.getByRole('heading',{level:1})).toContainText('Build dashboards');
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /opengraph-image/);
  expect((await request.get('/opengraph-image')).headers()['content-type']).toContain('image/png');
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/docs/integrations');
  expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml');
  await page.goto('/templates');
  await page.getByLabel('Template category').selectOption('Operations');
  await page.getByLabel('Search templates').fill('freight');
  await expect(page.getByRole('link',{name:'Open template'})).toHaveCount(1);
  await page.getByRole('button',{name:'Preview Logistics & freight'}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(/odk-logistics\.json/)).toBeVisible();
  await dialog.getByRole('button',{name:'Load live preview'}).click();
  await expect(dialog.frameLocator('iframe').getByRole('heading',{name:'Exception desk'})).toBeVisible();
});

test('playground produces copyable implementation and the documentation is searchable', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/playground');
  await page.getByLabel('Playground component').selectOption('Progress');
  await page.getByLabel('Label',{exact:true}).fill('Checked records');
  await page.getByLabel('Value',{exact:true}).fill('75');
  await expect(page.getByRole('progressbar',{name:'Checked records'})).toHaveAttribute('value','75');
  await page.getByRole('button',{name:'Copy code'}).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('value={75}');
  await page.goto('/docs');
  const nav = page.getByRole('navigation',{name:'Documentation'});
  await nav.getByLabel('Search documentation').fill('PostgREST');
  await nav.getByRole('link',{name:'Data adapters and extensions'}).click();
  await expect(page).toHaveURL(/\/docs\/integrations$/);
});

test('all hosted adapters load real fixture HTTP and recover from errors', async ({ page }) => {
  await page.goto('/integrations');
  const selection = page.getByLabel('Integration data source');
  for (const kind of ['static','rest','drf','fastapi','supabase']) {
    await selection.selectOption(kind);
    await expect(page.getByRole('heading',{name:'Open tickets by team'})).toBeVisible();
  }
  await selection.selectOption('empty');
  await expect(page.getByText('No records returned')).toBeVisible();
  await selection.selectOption('retry');
  await expect(page.getByText('Could not load the dataset')).toBeVisible();
  await page.getByRole('button',{name:'Try again'}).click();
  await expect(page.getByRole('heading',{name:'Open tickets by team'})).toBeVisible();
});

test('playground visual state changes and resets at desktop and mobile widths', async ({ page }) => {
  await mkdir('artifacts/screenshots',{recursive:true});
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:900});
    await page.goto('/playground');
    const output = page.locator('.discovery-live-inner');
    const before = await output.screenshot({animations:'disabled'});
    await page.getByLabel('Variant').selectOption('ghost');
    expect((await output.screenshot({animations:'disabled'})).equals(before)).toBe(false);
    await page.getByLabel('Variant').selectOption('primary');
    expect((await output.screenshot({animations:'disabled'})).equals(before)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({path:'artifacts/screenshots/playground-' + width + '.png',animations:'disabled'});
  }
});

test('axe WCAG 2.2 AA checks on site entry points', async ({ page }, info) => {
  test.setTimeout(120000);
  const report: Record<string, { id:string; targets:string[][] }[]> = {};
  for (const path of ['/', '/home', '/builder', '/components', '/templates', '/templates/logistics', '/templates/crm', '/templates/ecommerce', '/templates/finance', '/templates/projects', '/templates/admin', '/skills', '/docs', '/playground', '/integrations']) {
    await page.goto(path);
    if (path === '/integrations') await expect(page.getByRole('heading',{name:'Open tickets by team'})).toBeVisible();
    await page.addScriptTag({path:resolve('node_modules/axe-core/axe.min.js')});
    const result = await page.evaluate(async () => {
      const { axe } = window as unknown as { axe: typeof import('axe-core') };
      const results = await axe.run({ runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']} });
      return results.violations.map(({id,nodes}) => ({id, targets:nodes.map(node => node.target.map(String))}));
    });
    report[path] = result;
  }
  await info.attach('axe-audit',{body:JSON.stringify(report,null,2),contentType:'application/json'});
  expect(Object.fromEntries(Object.entries(report).filter(([, findings]) => findings.length))).toEqual({});
});
