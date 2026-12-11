import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_APPEARANCE, MAX_CONFIG_BYTES, MAX_DATA_BYTES, MAX_ROWS, dashboardStyle, formatValue, historyFor, historyReducer, makeWidget, parseDashboard, parseDataset, relocate, replaceDataset, validateDashboard, widgetData } from '../lib/builder/model.mjs';
import { blankDashboard, samples } from '../lib/builder/samples.mjs';
import { AGENTS, chartGeometry, dashboardSource, fileStem, promptFor, recommendedSkills } from '../lib/builder/output.mjs';
import { generateWithProvider } from '../scripts/dashboard-provider.mjs';

test('all sample and empty dashboards validate and round-trip schema v1', () => {
  for (const original of [...Object.values(samples), blankDashboard()]) assert.deepEqual(parseDashboard(JSON.stringify(original)), original);
});

test('configuration rejects malformed, oversized, future and inconsistent documents', () => {
  assert.throws(() => parseDashboard('{broken'), /valid JSON/);
  assert.throws(() => parseDashboard(' '.repeat(MAX_CONFIG_BYTES + 1)), /size limit/);
  assert.throws(() => validateDashboard({ ...blankDashboard(), version: 2 }), /Unsupported/);
  assert.throws(() => validateDashboard({ ...blankDashboard(), appearance: { ...DEFAULT_APPEARANCE, accent: 'url(https://example.org)' } }), /Appearance/);
  const valid = samples.commerce;
  assert.throws(() => validateDashboard({ ...valid, widgets: [valid.widgets[0], valid.widgets[0]] }), /Invalid widget 2/);
  assert.throws(() => validateDashboard({ ...valid, widgets: [{ ...valid.widgets[0], w: 13 }] }), /Invalid widget/);
  assert.throws(() => validateDashboard({ ...valid, widgets: [{ ...valid.widgets[0], valueColumn: 'missing' }] }), /Invalid widget/);
});

test('CSV parses BOM, quoted commas, embedded newlines, escaped quotes and CRLF', () => {
  const file = '\uFEFFLabel,Value\r\n"Line, one","14"\r\n"Two\nlines and ""quotes""",-5\r\n';
  assert.deepEqual(parseDataset(file, 'demo.csv').rows, [['Line, one', '14'], ['Two\nlines and "quotes"', '-5']]);
});

test('CSV rejects inconsistent rows, duplicate headers, malformed quoting and oversized input', () => {
  for (const file of ['a,b\n1', 'a,a\n1,2', 'a,b\n"one,two', 'a,b\n"one"x,2', 'a,b\n1,2,3', 'a,__proto__\n1,x']) {
    assert.throws(() => parseDataset(file, 'invalid.csv'), Error);
  }
  assert.throws(() => parseDataset('a,b\n' + 'z'.repeat(MAX_DATA_BYTES), 'large.csv'), /limit/);
});

test('JSON imports union columns, preserves typed cells and rejects unsafe nested data', () => {
  assert.deepEqual(parseDataset('[{"Team":"Ops","Qty":4},{"Active":true}]', 'fixture.json'), {
    name: 'fixture.json', columns: ['Team','Qty','Active'], rows: [['Ops',4,null],[null,null,true]],
  });
  for (const text of ['[{"p":{"x":1}}]', '[{"__proto__":1}]', '[{"Qty":1e50}]', '["bad"]', '{"columns":["x"],"rows":[["a","b"]]}']) {
    assert.throws(() => parseDataset(text, 'invalid.json'), Error);
  }
});

test('empty datasets and missing numeric values remain explicit', () => {
  const dataset = parseDataset('{"columns":["Team","Value"],"rows":[]}', 'empty.json');
  assert.deepEqual(parseDataset('Team,Value\n', 'empty.csv').rows, []);
  const chart = makeWidget('bars','chart',dataset);
  assert.equal(widgetData(chart,dataset).metric, null);
  assert.deepEqual(widgetData(chart,dataset).points, []);
  assert.equal(formatValue(null,'currency'), 'Unavailable');
});

test('maximum row count accepted, one extra rejected and chart cardinality stays bounded', () => {
  const rows = Array.from({length:MAX_ROWS}, (_, i) => 'Team ' + i + ',' + (i + 1)).join('\n');
  const data = parseDataset('Team,Value\n' + rows, 'large.csv');
  assert.equal(data.rows.length, MAX_ROWS);
  assert.throws(() => parseDataset('Team,Value\n' + rows + '\nAnother,1', 'large.csv'), /2,500/);
  assert.equal(widgetData(makeWidget('bars','large',data),data).points.length, 12);
  assert.equal(widgetData(makeWidget('trend','large',data),data).points.length, 60);
});

test('mapping, grouping, aggregation and negative bars use matching raw data', () => {
  const dataset = parseDataset('Team,Amount\nAlpha,4\nBeta,-2\nAlpha,8\nBeta,invalid', 'test.csv');
  const chart = { ...makeWidget('bars','chart',dataset), aggregate:'average' };
  const result = widgetData(chart,dataset);
  assert.deepEqual(result.points, [{name:'Alpha',value:6},{name:'Beta',value:-2}]);
  const geometry = chartGeometry(result.points, 'bars');
  assert.ok(geometry.marks[0].y < geometry.zero && geometry.marks[1].y > geometry.zero);
  assert.equal(widgetData({ ...chart, aggregate:'count' },dataset).metric,4);
  const replacement = replaceDataset(samples.commerce,dataset);
  assert.equal(replacement.widgets[0].labelColumn,'Team');
  assert.equal(replacement.widgets[0].valueColumn,'Amount');
  assert.doesNotThrow(() => validateDashboard(replacement));
});

test('reorder and bounded undo redo preserve identity on unchanged edits', () => {
  const state = historyFor(samples.commerce);
  const [first, second] = state.current.widgets;
  assert.equal(relocate(state.current.widgets, first.id, second.id), state.current.widgets);
  const update = historyReducer(state, { type:'edit', edit: doc => ({ ...doc, widgets: relocate(doc.widgets, first.id, second.id, true) }) });
  assert.equal(update.current.widgets[1], first);
  const undone = historyReducer(update,{ type:'undo' });
  assert.equal(undone.current.widgets[0], first);
  assert.equal(historyReducer(undone,{ type:'redo' }).current.widgets[1], first);
  assert.deepEqual(historyReducer(undone,{type:'edit',edit: doc => ({ ...doc,title:'New title' })}).future, []);
  let many = state;
  for (let i = 0; i < 45; i++) many = historyReducer(many, {type:'edit',edit: doc => ({ ...doc,title:'Change ' + i })});
  assert.equal(many.past.length,40);
});

test('themes and TSX serialization handle names without producing active markup', () => {
  assert.notEqual(dashboardStyle(DEFAULT_APPEARANCE,true)['--foreground'],dashboardStyle(DEFAULT_APPEARANCE,false)['--foreground']);
  const text = dashboardSource({ ...samples.commerce, title:'</script><div>Example' });
  assert.ok(text.includes('open-dashboard-kit/styles.css'));
  assert.ok(text.includes('GeneratedDashboard'));
  assert.ok(text.includes('\\u003c/script>'));
  assert.ok(!text.includes('</script>'));
  assert.equal(fileStem('/ /'),'dashboard');
});

test('all prompt targets include relevant skill references without embedding raw data', () => {
  for (const agent of AGENTS) {
    const text = promptFor(samples.freight,agent);
    assert.ok(text.includes(agent));
    assert.ok(text.includes('logistics-dashboard'));
    assert.ok(text.includes('dashboard-accessibility'));
    assert.ok(!text.includes('SHP-101'));
  }
  assert.ok(recommendedSkills(samples.commerce).includes('dashboard-generation'));
  assert.ok(recommendedSkills(samples.commerce).includes('data-integration'));
  assert.equal(recommendedSkills(samples.commerce).includes('logistics-dashboard'),false);
  assert.ok(recommendedSkills(samples.freight).includes('logistics-dashboard'));
});

test('optional provider contracts use fixed endpoints and validate model output', async () => {
  const valid = JSON.stringify(blankDashboard());
  for (const provider of ['openai','anthropic']) {
    const env = { OPENAI_API_KEY: 'unit-test-key', ANTHROPIC_API_KEY: 'unit-test-key' };
    const result = await generateWithProvider({ provider, model:'test-model', brief:'Fake support dashboard', env,
      request: async (url, options) => {
        const input = JSON.parse(options.body);
        assert.equal(input.model,'test-model');
        assert.ok(!options.body.includes('unit-test-key'));
        assert.equal(options.redirect,'error');
        if (provider === 'openai') {
          assert.equal(url,'https://api.openai.com/v1/responses');
          assert.equal(options.headers.Authorization,'Bearer unit-test-key');
          return Response.json({output:[{content:[{type:'output_text',text:valid}]}]});
        }
        assert.equal(url,'https://api.anthropic.com/v1/messages');
        assert.equal(options.headers['x-api-key'],'unit-test-key');
        return Response.json({content:[{type:'text',text:valid}]});
      },
    });
    assert.deepEqual(result,blankDashboard());
  }
  await assert.rejects(generateWithProvider({provider:'openai',model:'test',brief:'Demo',env:{}}), /OPENAI_API_KEY/);
  await assert.rejects(generateWithProvider({provider:'openai',model:'test',brief:'Demo',env:{OPENAI_API_KEY:'test'},
    request: async () => Response.json({output:[{content:[{type:'output_text',text:'{"version":2}'}]}]})}), /Unsupported/);
});
