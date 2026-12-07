import { test, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const folder = 'artifacts/screenshots';
test.beforeAll(async () => { await mkdir(folder, {recursive:true}); });

test('builder edits, reorders, resizes and tracks undo and redo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/builder');
  await expect(page.getByRole('heading', {name:'Dashboard builder',exact:true})).toBeVisible();
  const tiles = page.locator('[data-widget-id]');
  await expect(tiles).toHaveCount(6);
  await expect(page.locator('.studio-plot')).toHaveCount(2);
  await page.screenshot({ path: folder + '/builder-desktop.png', fullPage: false, animations:'disabled' });

  await page.getByRole('button', {name:'Add Progress',exact:true}).click();
  await expect(tiles).toHaveCount(7);
  const inspector = page.getByRole('complementary',{name:'Inspector'});
  const title = inspector.getByLabel('Widget title');
  await title.fill('Monthly target');
  await title.press('Enter');
  await expect(tiles.last().getByRole('heading',{name:'Monthly target'})).toBeVisible();
  await inspector.getByLabel('Width (columns)').selectOption('8');
  await inspector.getByLabel('Height (units)').selectOption('3');
  await expect(tiles.last()).toHaveAttribute('style', /--span: 8/);
  await expect(tiles.last()).toHaveAttribute('style', /--height: 3/);
  await inspector.getByRole('button',{name:'Move earlier'}).click();
  await expect(tiles.nth(5).getByRole('heading',{name:'Monthly target'})).toBeVisible();

  const source = page.getByRole('button',{name:'Drag Reported revenue',exact:true});
  const destination = page.getByRole('article',{name:'Orders recorded widget',exact:true});
  const box = await destination.boundingBox();
  expect(box).toBeTruthy();
  await source.dragTo(destination,{targetPosition:{x:25,y:Math.floor(box!.height * .72)}});
  await expect(tiles.first()).toHaveAttribute('data-widget-id','sample-2');

  const resize = page.getByRole('button',{name:'Resize Orders recorded',exact:true});
  await resize.scrollIntoViewIfNeeded();
  const knob = await resize.boundingBox();
  expect(knob).toBeTruthy();
  await page.mouse.move(knob!.x + knob!.width/2,knob!.y + knob!.height/2);
  await page.mouse.down();
  await page.mouse.move(knob!.x + knob!.width/2 + 100,knob!.y + knob!.height/2 + 55,{steps:5});
  await page.mouse.up();
  await expect(tiles.first()).toHaveAttribute('style', /--height: 3/);

  await inspector.getByRole('button',{name:'Remove widget'}).click();
  await expect(tiles).toHaveCount(6);
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(tiles).toHaveCount(7);
  await page.getByRole('button',{name:'Redo',exact:true}).click();
  await expect(tiles).toHaveCount(6);
});

test('builder saves, duplicates, resets and round-trips JSON and TypeScript downloads', async ({ page }) => {
  await page.goto('/builder');
  const title = page.getByLabel('Dashboard title');
  await title.fill('Partner cockpit');
  await title.press('Enter');
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await expect(page.getByText('Dashboard saved',{exact:true})).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('odk.studio.draft.v1') ?? '{}').document?.title)).toBe('Partner cockpit');
  await page.reload();
  await expect(page.getByLabel('Dashboard title')).toHaveValue('Partner cockpit');
  await page.getByRole('button',{name:'Duplicate',exact:true}).click();
  await expect(page.getByLabel('Dashboard title')).toHaveValue('Partner cockpit (copy)');
  await page.getByLabel('Open saved dashboard').selectOption({label:'Partner cockpit'});
  const exportButton = page.getByRole('button',{name:'Export',exact:true});
  await exportButton.click();
  const dialog = page.getByRole('dialog',{name:'Export dashboard'});
  const [configFile] = await Promise.all([page.waitForEvent('download'),dialog.getByRole('button',{name:'Download JSON'}).click()]);
  const config = await readFile((await configFile.path())!);
  expect(configFile.suggestedFilename()).toBe('partner-cockpit.json');
  expect(JSON.parse(config.toString()).version).toBe(1);
  const [sourceFile] = await Promise.all([page.waitForEvent('download'),dialog.getByRole('button',{name:'Download TSX'}).click()]);
  const source = await readFile((await sourceFile.path())!,'utf8');
  expect(sourceFile.suggestedFilename()).toBe('partner-cockpit.tsx');
  expect(source).toContain('export default function GeneratedDashboard');
  expect(source).toContain('Partner cockpit');
  await page.keyboard.press('Escape');
  await expect(exportButton).toBeFocused();

  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await page.getByRole('button',{name:'Reset dashboard',exact:true}).click();
  await expect(page.locator('[data-widget-id]')).toHaveCount(0);
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(page.locator('[data-widget-id]')).toHaveCount(6);

  const input = page.getByLabel('Import dashboard');
  await input.setInputFiles({name:'round-trip.json',mimeType:'application/json',buffer:config});
  await expect(page.getByText('Imported dashboard',{exact:true})).toBeVisible();
  await input.setInputFiles({name:'future.json',mimeType:'application/json',buffer:Buffer.from('{"version":42}')});
  await expect(page.locator('.studio').getByRole('alert')).toContainText('Unsupported dashboard schema version');
  await expect(page.getByLabel('Dashboard title')).toHaveValue('Partner cockpit');
});

test('datasets drive chart mapping and handle empty, malformed and maximum-sized imports', async ({ page }) => {
  await page.goto('/builder');
  const input = page.getByLabel('Import dataset');
  await input.setInputFiles({name:'branches.csv',mimeType:'text/csv',buffer:Buffer.from('Branch,Margin,Units\nWest,12,2\nEast,-5,6\nWest,8,3\n')});
  await expect(page.getByText('3 rows · 3 columns')).toBeVisible();
  const chart = page.getByRole('article',{name:'Revenue by channel widget'});
  await chart.getByRole('button',{name:'Edit Revenue by channel'}).click();
  const inspector = page.getByRole('complementary',{name:'Inspector'});
  await inspector.getByLabel('Value column').selectOption('Units');
  await chart.getByText('Chart values',{exact:true}).click();
  await expect(chart.locator('.studio-pairs dd')).toHaveText(['$6.00','$5.00']);

  await input.setInputFiles({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from('Label,Count\n"bad')});
  await expect(page.locator('.studio').getByRole('alert')).toContainText('unclosed quoted field');
  await expect(page.getByText('3 rows · 3 columns')).toBeVisible();
  await input.setInputFiles({name:'empty.json',mimeType:'application/json',buffer:Buffer.from('{"columns":["Branch","Units"],"rows":[]}')});
  await expect(chart.getByText('No chart values')).toBeVisible();
  const rows = Array.from({length:2500},(_,i) => 'Branch ' + i + ',' + (i+1)).join('\n');
  await input.setInputFiles({name:'volume.csv',mimeType:'text/csv',buffer:Buffer.from('Branch,Units\n'+rows)});
  await expect(page.getByText('2,500 rows · 2 columns')).toBeVisible();
  await expect(chart.locator('svg.studio-plot rect')).toHaveCount(12);
  await input.setInputFiles({name:'too-many.csv',mimeType:'text/csv',buffer:Buffer.from('Branch,Units\n'+rows+'\nExtra,1')});
  await expect(page.locator('.studio').getByRole('alert')).toContainText('2,500 data rows');
});

test('style controls, responsive preview and agent prompt work on mobile', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/builder');
  await page.getByLabel('Start with a sample').selectOption('freight');
  await expect(page.getByRole('heading',{name:'Freight control tower'})).toBeVisible();
  await page.getByRole('button',{name:'Tablet preview',exact:true}).click();
  await expect(page.locator('.studio-preview')).toHaveAttribute('data-size','tablet');
  await page.getByRole('button',{name:'Mobile preview',exact:true}).click();
  await expect(page.locator('.studio-preview')).toHaveAttribute('data-size','mobile');
  await page.getByRole('button',{name:'Preview only',exact:true}).click();
  await expect(page.locator('.studio-grip')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator('.studio-preview').scrollIntoViewIfNeeded();
  await page.screenshot({ path: folder + '/builder-mobile.png', fullPage:false, animations:'disabled' });

  const inspector = page.getByRole('complementary',{name:'Inspector'});
  await inspector.getByRole('button',{name:'Appearance',exact:true}).click();
  await inspector.getByLabel('Canvas theme').selectOption('dark');
  await inspector.getByLabel('Typography').selectOption('mono');
  await inspector.getByLabel('Spacing (px)').selectOption('20');
  await inspector.getByLabel('Corner radius (px)').selectOption('18');
  await inspector.getByLabel('Layout density').selectOption('compact');
  await expect(page.locator('.studio-preview')).toHaveAttribute('style', /--studio-gap: 20px/);
  await expect(page.locator('.studio-preview')).toHaveAttribute('style', /--radius: 18px/);

  await page.getByRole('button',{name:'AI prompt',exact:true}).click();
  const dialog = page.getByRole('dialog',{name:'Export dashboard'});
  await dialog.getByLabel('Coding agent').selectOption('Gemini');
  const prompt = dialog.getByLabel('Implementation prompt');
  await expect(prompt).toHaveValue(/Target agent: Gemini/);
  await expect(prompt).toHaveValue(/logistics-dashboard/);
  await expect(prompt).not.toHaveValue(/SHP-101/);
  const [file] = await Promise.all([page.waitForEvent('download'),dialog.getByRole('button',{name:'Download prompt'}).click()]);
  expect(file.suggestedFilename()).toBe('freight-control-tower-prompt.md');
});
