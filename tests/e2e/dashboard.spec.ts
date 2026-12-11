import { test, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const screenshots = 'artifacts/screenshots';

test.beforeAll(async () => { await mkdir(screenshots, { recursive: true }); });

test('desktop dashboard, date filter, search, export and theme persistence', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Analytics overview' })).toBeVisible();
  const range = page.getByLabel('Date range');
  await expect(range).toHaveValue('30');
  await expect(page.locator('.recharts-area-area').first()).toBeVisible();
  await expect(page.locator('.recharts-pie-sector').first()).toBeVisible();
  await page.screenshot({ path: screenshots + '/desktop-light.png', fullPage: true, animations: 'disabled' });
  const count = page.locator('.kpi').filter({ hasText: 'Total orders' }).locator('.metric-value');
  await expect(count).toHaveText('150');
  await range.selectOption('7');
  await expect(count).not.toHaveText('150');
  await page.getByLabel('Search orders').fill('no-such-order-xyz');
  await expect(page.getByText('No matching orders. Try a different search or status.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export CSV' })).toBeDisabled();
  await page.getByLabel('Search orders').fill('');
  await page.getByLabel('Filter status').selectOption('Paid');
  await expect(page.locator('tbody .status').first()).toHaveText('Paid');
  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await pendingDownload).suggestedFilename()).toBe('open-dashboard-orders.csv');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('.recharts-area-area').first()).toBeVisible();
  await page.screenshot({ path: screenshots + '/desktop-dark.png', fullPage: true, animations: 'disabled' });
});

test('mobile layout and keyboard navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open navigation' });
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator('.recharts-area-area').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: screenshots + '/mobile-light.png', fullPage: true, animations: 'disabled' });
});

test('toolkit gallery, six domain dashboards, filters and component examples', async ({page})=>{
  await page.goto('/templates');
  await expect(page.getByRole('heading',{name:'Dashboard templates'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Open template'})).toHaveCount(7);
  for(const [slug,title] of [['logistics','Logistics & freight'],['crm','CRM & sales'],['ecommerce','E-commerce'],['finance','Finance & accounting'],['projects','Project management'],['admin','Admin management']]){
    await page.goto('/templates/'+slug);
    await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
    await expect(page.locator('.kpi')).toHaveCount(4);
    await expect(page.locator('.workspace-bar').first()).toBeVisible();
    await page.getByLabel('Search records').fill('no-matching-record-xyz');
    await expect(page.getByText('No matching records. Clear a filter to continue.')).toBeVisible();
    await expect(page.getByRole('button',{name:'Export CSV'})).toBeDisabled();
    await page.getByLabel('Search records').fill('');
    await expect(page.getByRole('button',{name:'Export CSV'})).toBeEnabled();
  }
  await page.goto('/skills');
  await expect(page.getByRole('heading',{name:'Agent Skills',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'View skill source'})).toHaveCount(14);
  await page.goto('/components');
  await expect(page.getByRole('heading',{name:'Reusable components'})).toBeVisible();
  await expect(page.locator('.showcase-example')).toHaveCount(37);
});

test('workspace shell keyboard navigation, preferences and notifications', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const search = page.getByRole('button', { name: 'Search workspace', exact: true });
  await search.focus();
  await page.keyboard.press('Control+k');
  const searchDialog = page.getByRole('dialog', { name: 'Search workspace' });
  await expect(searchDialog.getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
  await search.click();
  await searchDialog.getByRole('textbox').fill('invoice aging');
  await page.keyboard.press('ArrowDown');
  await expect(searchDialog.getByRole('button', { name: 'Finance' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/templates\/finance$/);
  await expect(page.getByRole('navigation', { name: 'Dashboards', exact: true }).getByRole('link', { name: 'Finance' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Templates');
  const collapse = page.getByRole('button', { name: 'Collapse sidebar' });
  await collapse.click();
  await expect(page.locator('.shell')).toHaveAttribute('data-collapsed', 'true');
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await page.locator('summary[aria-label="Notifications"]').click();
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(page.getByText('All read', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('summary[aria-label="Profile OD"]').click();
  await page.getByRole('radio', { name: 'dark' }).check();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.getByRole('radio', { name: 'light' }).check();
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).toHaveClass(/light/);
});

test('logistics queue, table sort, column visibility and CSV match the selected scope', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/templates/logistics');
  await expect(page.getByRole('heading', { name: 'Exception desk' })).toBeVisible();
  await expect(page).toHaveTitle('Logistics & freight | Open Dashboard Kit');
  await page.screenshot({ path: screenshots + '/logistics-desktop.png', fullPage: true, animations: 'disabled' });
  const search = page.getByRole('textbox', { name: 'Search records' });
  await page.locator('#domain-queue li button').first().click();
  await expect(search).toHaveValue(/SHP-\d+/);
  await expect(search).toBeFocused();
  await expect(page.locator('#records tbody tr')).toHaveCount(1);
  await search.clear();
  await page.getByRole('button', { name: 'View queue' }).click();
  await expect(page.getByRole('button', { name: 'Needs attention' })).toHaveAttribute('aria-pressed', 'true');
  const table = page.getByRole('region', { name: 'Shipment register table' });
  await table.getByRole('button', { name: 'Actual cost' }).click();
  await table.getByRole('button', { name: 'Actual cost' }).click();
  await expect(table.getByRole('columnheader', { name: 'Actual cost' })).toHaveAttribute('aria-sort', 'descending');
  await page.locator('summary[aria-label="Columns"]').click();
  await page.getByRole('checkbox', { name: 'Carrier' }).uncheck();
  await expect(table.getByRole('columnheader', { name: 'Carrier' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('logistics-demo.csv');
  const csv = await readFile((await download.path())!, 'utf8');
  expect(csv.split('\r\n')[0]).not.toContain('Carrier');
  expect(csv).toMatch(/"Shipment".*"Actual cost"/);
  expect(csv.split('\r\n').length).toBeGreaterThan(8);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
  await page.getByLabel('Filter status').selectOption('Exception');
  await expect(page.getByText(/Page 1 of/)).toBeVisible();
  await expect(table.locator('tbody .status').first()).toHaveText('Exception');
});

test('component examples expose real source, confirmation, and keyboard focus', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components');
  const trigger = page.getByRole('textbox', { name: 'Search components' });
  await trigger.fill('ConfirmDialog');
  const example = page.locator('.showcase-example');
  await expect(example).toHaveCount(1);
  await example.getByText('Usage and source', { exact: true }).click();
  await example.getByRole('button', { name: 'Copy source' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('export function ConfirmDialog');
  const name = example.getByRole('textbox', { name: 'Preview name' });
  await name.fill('Edited report');
  const reset = example.getByRole('button', { name: 'Reset preview' });
  await reset.click();
  let dialog = page.getByRole('dialog', { name: 'Reset preview?' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(reset).toBeFocused();
  await expect(name).toHaveValue('Edited report');
  await reset.click();
  dialog = page.getByRole('dialog', { name: 'Reset preview?' });
  await dialog.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByText('Preview reset', { exact: true })).toBeVisible();
  await expect(name).toHaveValue('Sample report');
  await trigger.fill('Button');
  await expect(example.getByRole('heading', { name: 'Button', exact: true })).toBeVisible();
  await page.screenshot({ path: screenshots + '/components-desktop.png', fullPage: false, animations: 'disabled' });
});

test('360px and tablet pages contain wide tables without viewport overflow', async ({ page }) => {
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/templates/logistics', '/components', '/skills']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + ' at ' + width).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/templates/logistics');
  await page.screenshot({ path: screenshots + '/logistics-mobile.png', fullPage: true, animations: 'disabled' });
});

test('documentation, source registry and responsive quick start', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs');
  await expect(page.getByRole('heading', { name: 'Build with Open Dashboard Kit' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Documentation', exact: true }).getByRole('link', { name: 'Build a support queue' }).click();
  await expect(page).toHaveURL(/\/docs\/quickstart$/);
  await expect(page.getByRole('heading', { name: 'Define records and columns' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const response = await request.get('/r/registry.json');
  expect(response.ok()).toBeTruthy();
  expect((await response.json()).items).toHaveLength(15);
  const item = await request.get('/r/odk-logistics.json');
  expect((await item.json()).files.some((file: { target: string; content: string }) =>
    file.target === '~/odk/templates/logistics.tsx' && file.content.includes('slug="logistics"'))).toBeTruthy();
});
