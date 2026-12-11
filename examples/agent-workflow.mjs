import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

export const demoCli = fileURLToPath(new URL('../packages/dashboard-kit/bin/odk.mjs',import.meta.url));
export const briefs = [
  { brief:'Review shipment exceptions and freight cost by carrier', industry:'Logistics', objective:'operations', expected:'status',
    columns:['Day','Carrier','Cost','Status'], rows:[['2026-12-01','Atlas',70,'Delivered'],['2026-12-02','Blue',30,'Exception']] },
  { brief:'Show paid revenue trends by date', industry:'Commerce', objective:'trends', expected:'trend',
    columns:['Date','Channel','Revenue'], rows:[['2026-12-01','Web',18],['2026-12-02','Retail',26]] },
  { brief:'Compare open tickets by team', industry:'Support', objective:'comparison', expected:'bars',
    columns:['Team','Open','Priority'], rows:[['Shipping',8,'High'],['Billing',12,'Low']] },
];

export async function connectAgent(cli = demoCli, mode = {pin:'2026-07-28'}) {
  const client = new Client({name:'odk-workflow-example',version:'1.0.0'},{versionNegotiation:{mode}});
  await client.connect(new StdioClientTransport({command:process.execPath,args:[cli,'mcp'],stderr:'inherit'}),{timeout:10000});
  return client;
}

export async function call(client,name,args = {}) {
  const response = await client.callTool({name,arguments:args},{timeout:10000});
  assert.equal(response.isError ?? false,false,response.content?.[0]?.text);
  return response.structuredContent ?? JSON.parse(response.content[0].text);
}

export async function dashboardWorkflow(client,task) {
  const components = await call(client,'discover_components',{query:'DataTable',limit:1});
  assert.equal(components.components[0].id,'DataTable');
  const {source} = await call(client,'get_component_source',{id:'DataTable'});
  assert.match(source.code,/function DataTable/);
  const dataset = {name:'Synthetic workflow fixture',columns:task.columns,rows:task.rows};
  const {profile} = await call(client,'profile_dataset',{dataset});
  assert.equal(profile.rowCount,task.rows.length);
  const {dashboard,recommendations} = await call(client,'plan_dashboard',{brief:task.brief,industry:task.industry,objective:task.objective,dataset});
  assert.ok(recommendations.some(widget => widget.type === task.expected));
  const review = await call(client,'validate_dashboard',{configuration:dashboard});
  assert.equal(review.valid,true,JSON.stringify(review.findings));
  const scaffold = await call(client,'generate_dashboard_scaffold',{configuration:dashboard});
  assert.equal(scaffold.valid,true);
  return scaffold.files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const destination = process.argv[2];
  const client = await connectAgent();
  try {
    const files = await dashboardWorkflow(client,briefs[0]);
    if (destination) {
      await mkdir(destination,{recursive:true});
      for (const {name,content} of files) await writeFile(join(destination,name),content,{flag:'wx'});
    }
    console.log(JSON.stringify(files.map(({name,content}) => ({name,bytes:Buffer.byteLength(content)})),null,2));
  } finally { await client.close(); }
}
