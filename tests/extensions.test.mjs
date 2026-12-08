import test from 'node:test';
import assert from 'node:assert/strict';
import { createDashboardRegistry } from '../lib/extensions/registry.mjs';
import { createJsonAdapter, normalizeData, MAX_RESPONSE_BYTES } from '../lib/extensions/adapters.mjs';

const row = { team: 'Operations', tickets: 8 };
test('all five adapter shapes normalize consistently, including empty lists', () => {
  const input = { rest:[row], drf:{results:[row]}, fastapi:{items:[row]}, supabase:[row], static:[row] };
  for (const [kind, value] of Object.entries(input)) assert.deepEqual(normalizeData(value,kind), [row]);
  assert.deepEqual(normalizeData({results:[]},'drf'),[]);
  for (const broken of [[{nested:{}}], JSON.parse('[{"__proto__":"blocked"}]'), [Object.create(null)], Array(2501).fill(row)]) {
    assert.throws(() => normalizeData(broken,'rest'),Error);
  }
});
test('registry supports each category and rejects invalid plugins atomically', async () => {
  const create = () => ({ id:'demo.view', title:'View', render:() => null });
  const registry = createDashboardRegistry([{
    id:'demo.plugin', apiVersion:1, widgets:[create()], charts:[create()], templates:[create()],
    adapters:[{id:'demo.data',title:'Data',load:async () => [row]}],
    themes:[{id:'demo.colors',title:'Colors',tokens:{'--primary':'#123456'}}],
  }]);
  assert.equal(registry.get('widgets','demo.view').render(),null);
  assert.equal(registry.list('charts').length,1);
  assert.equal(registry.list('templates').length,1);
  assert.deepEqual(await registry.get('adapters','demo.data').load(),[row]);
  assert.ok(Object.isFrozen(registry.get('themes','demo.colors').tokens));
  assert.throws(() => registry.register({id:'demo.next',apiVersion:1,widgets:[{...create(),id:'demo.valid'}], themes:[{id:'demo.colors',title:'Duplicate'}]}), /duplicate/);
  assert.equal(registry.get('widgets','demo.valid'),undefined);
  assert.throws(() => registry.register({id:'demo.next',apiVersion:2}),/version/);
});
test('JSON fetching enforces status, type, byte limits, request policy and abort', async () => {
  const build = response => createJsonAdapter({kind:'rest',url:'/tickets.json',fetcher:async (url, options) => {
    assert.equal(url,'/tickets.json'); assert.equal(options.credentials,'omit'); assert.equal(options.redirect,'error'); return response;
  }});
  assert.deepEqual(await build(Response.json([row])).load(),[row]);
  await assert.rejects(build(new Response('error',{status:503})).load(), /503/);
  await assert.rejects(build(new Response('<html>')).load(), /JSON/);
  await assert.rejects(build(new Response(' '.repeat(MAX_RESPONSE_BYTES+1),{headers:{'content-type':'application/json'}})).load(), /limit/);
  assert.throws(() => createJsonAdapter({kind:'rest',url:'https://user:password@example.com/a'}),/credentials/);
  const controller = new AbortController();
  controller.abort();
  const adapter = createJsonAdapter({kind:'rest',url:'/tickets.json',fetcher: async (_, options) => { options.signal.throwIfAborted(); }});
  await assert.rejects(adapter.load({signal:controller.signal}), {name:'AbortError'});
});
