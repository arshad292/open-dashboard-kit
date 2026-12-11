import test from 'node:test';
import assert from 'node:assert/strict';
import { briefs, call, connectAgent, dashboardWorkflow } from '../../examples/agent-workflow.mjs';

test('official 2026-07-28 SDK completes all three MCP workflows',async () => {
  const client = await connectAgent();
  try {
    const {tools} = await client.listTools();
    assert.equal(tools.length,8);
    assert.ok(tools.every(tool => tool.annotations.readOnlyHint && !tool.annotations.openWorldHint));
    const tokens = await call(client,'inspect_design_tokens',{theme:'dark'});
    assert.match(tokens.tokens['--background'],/^#/);
    assert.equal((await call(client,'search_templates',{query:'carrier'})).templates[0].id,'logistics');
    for (const fixture of briefs) {
      const files = await dashboardWorkflow(client,fixture);
      assert.deepEqual(files.map(file => file.name),['Dashboard.tsx','dashboard.json']);
      assert.equal(JSON.parse(files[1].content).version,1);
    }
  } finally { await client.close(); }
});

test('legacy stdio negotiation interoperates with inline CSV and structured review',async () => {
  const client = await connectAgent(undefined,'legacy');
  try {
    assert.equal((await client.listTools()).tools.length,8);
    const input = {dataset:'Team,Open\nShipping,13\nBilling,7',filename:'data.csv'};
    const {profile} = await call(client,'profile_dataset',input);
    assert.equal(profile.fields[1].metrics.average,10);
    const {dashboard} = await call(client,'plan_dashboard',{...input,brief:'Support queues'});
    dashboard.widgets[0].valueColumn = 'Team';
    const result = await call(client,'generate_dashboard_scaffold',{configuration:JSON.stringify(dashboard)});
    assert.equal(result.valid,false);
    assert.equal(Object.hasOwn(result,'files'),false);
  } finally { await client.close(); }
});

test('MCP rejects unknown catalog resources and disallowed input keys without side effects',async () => {
  const client = await connectAgent();
  try {
    const missing = await client.callTool({name:'get_component_source',arguments:{id:'UnknownComponent'}});
    assert.equal(missing.isError,true);
    const unsafe = await client.callTool({name:'profile_dataset',arguments:{dataset:'[]',filename:'/project/private.json'}}).catch(error => error);
    assert.ok(unsafe.isError || unsafe instanceof Error);
    const extra = await client.callTool({name:'inspect_design_tokens',arguments:{theme:'dark',path:'/project/private.json'}}).catch(error => error);
    assert.ok(extra.isError || extra instanceof Error);
  } finally { await client.close(); }
});
