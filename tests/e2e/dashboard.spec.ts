import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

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
  await expect(page.getByRole('heading',{name:'Eight Agent Skills'})).toBeVisible();
  await expect(page.getByRole('link',{name:'View skill source'})).toHaveCount(8);
  await page.goto('/components');
  await expect(page.getByRole('heading',{name:'Reusable components'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Copy usage'})).toHaveCount(6);
});
