import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

test('planner profiles local CSV, reviews and exports JSON and React',async ({page}) => {
  await page.setViewportSize({width:390,height:900});
  await page.goto('/planner');
  await page.getByLabel('Dashboard brief').fill('Compare tickets by team');
  await page.getByLabel('Dataset (optional CSV or JSON)').setInputFiles({
    name:'support.csv',mimeType:'text/csv',buffer:Buffer.from('Team,Open,Status\nShipping,18,Open\nBilling,7,Pending'),
  });
  await page.getByRole('button',{name:'Generate plan'}).click();
  await expect(page.getByRole('heading',{name:'Dataset profile'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Profile field table'}).getByText('number',{exact:true})).toBeVisible();
  await expect(page.getByText(/bar chart compares 2 discrete groups/i)).toBeVisible();
  const jsonDownload = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download dashboard JSON'}).click();
  const config = JSON.parse(await readFile((await (await jsonDownload).path())!,'utf8'));
  expect(config.widgets.some((item:{type:string}) => item.type === 'bars')).toBe(true);
  const tsxDownload = page.waitForEvent('download');
  await page.getByRole('button',{name:'Download React TSX'}).click();
  expect(await readFile((await (await tsxDownload).path())!,'utf8')).toContain('export default function GeneratedDashboard');
  await page.getByLabel('Dashboard configuration JSON').setInputFiles({
    name:'future.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...config,version:2})),
  });
  await expect(page.getByText('Invalid configuration',{exact:true})).toBeVisible();
  await page.getByLabel('Dashboard configuration JSON').setInputFiles({
    name:'dashboard.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(config)),
  });
  await expect(page.getByRole('region',{name:'Imported configuration review'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path:'artifacts/screenshots/planner-mobile.png',animations:'disabled'});
});

test('skills content is searchable and agent manifests reflect the distribution',async ({page,request}) => {
  await page.goto('/skills');
  await page.getByLabel('Search skill names, instructions and references').fill('terminal');
  await expect(page.getByRole('status').filter({hasText:'matching skills'})).toBeVisible();
  await page.getByLabel('Search skill names, instructions and references').fill('dashboard-generation');
  await page.getByRole('button',{name:'Read dashboard-generation'}).click();
  await expect(page.getByRole('heading',{name:'dashboard-generation instructions'})).toBeVisible();
  await page.getByText('worked checks',{exact:true}).click();
  await expect(page.getByText(/Scenario[^\n]*carrier operations dashboard/i).first()).toBeVisible();
  const manifest = await (await request.get('/agent/components.json')).json();
  expect(manifest.templates).toHaveLength(7);
  expect(manifest.components.find((item:{id:string}) => item.id === 'DataTable').properties).toEqual(expect.arrayContaining([
    expect.objectContaining({name:'rows',required:true}),
  ]));
  const docs = await (await request.get('/agent/docs.json')).json();
  expect(docs.pages.some((page:{slug:string}) => page.slug === 'mcp')).toBe(true);
  expect(await (await request.get('/llms.txt')).text()).toContain('/agent/skills.json');
});

test('planner meets automated accessibility assertions in a populated view',async ({page}) => {
  await page.goto('/planner');
  await page.getByRole('button',{name:'Generate plan'}).click();
  await expect(page.getByRole('heading',{name:'Plan and recommendations'})).toBeVisible();
  await page.addScriptTag({path:resolve('node_modules/axe-core/axe.min.js')});
  const findings = await page.evaluate(async () => {
    const {axe} = window as unknown as {axe:typeof import('axe-core')};
    const result = await axe.run({ runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']} });
    return result.violations.map(({id,nodes}) => ({id,targets:nodes.map(node => node.target)}));
  });
  expect(findings).toEqual([]);
  await page.screenshot({path:'artifacts/screenshots/planner-desktop.png',animations:'disabled'});
});
