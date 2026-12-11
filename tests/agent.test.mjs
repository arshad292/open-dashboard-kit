import test from 'node:test';
import assert from 'node:assert/strict';
import { planDashboard, profileDataset, reviewDashboard } from '../lib/agent/planner.mjs';
import { MAX_ROWS, parseDataset, validateDashboard } from '../lib/builder/model.mjs';
import { dashboardSource } from '../lib/builder/output.mjs';

const dataset = {name:'Freight',columns:['Shipment ID','Day','Carrier','Cost','Status','Complete','Rate'],rows:[
  [101,'2026-12-01','North','19.5','Delivered',true,2],
  [102,'2026-12-02','West',0,'Exception',false,3],
  [103,'2026-12-02','West',null,'Exception',false,''],
  [103,'2026-12-02','West',null,'Exception',false,''],
]};

test('dataset profile handles dates, numeric strings, booleans, identifiers, nulls and duplicates',() => {
  const p = profileDataset(dataset);
  assert.deepEqual(p.fields.map(field => field.type),['categorical','date','categorical','number','categorical','boolean','number']);
  assert.equal(p.duplicates,1);
  assert.equal(p.missing,4);
  assert.equal(p.fields[3].metrics.average,9.75);
  assert.equal(p.fields[0].identifier,true);
  assert.equal(profileDataset({name:'empty',columns:['Date'],rows:[]}).fields[0].type,'empty');
  assert.equal(profileDataset({name:'dates',columns:['Date'],rows:[['2026-02-30']]}).fields[0].type,'categorical');
});

test('profiling validates shape, counts and byte limits before recommendations',() => {
  assert.throws(() => profileDataset({name:'Bad',columns:['constructor'],rows:[[1]]}),/unique/);
  assert.throws(() => profileDataset({name:'Bad',columns:['A'],rows:[[{nested:1}]]}),/Invalid values/);
  const rows = Array.from({length:MAX_ROWS},(_,i) => [i]);
  assert.equal(profileDataset({name:'Max',columns:['A'],rows}).rowCount,MAX_ROWS);
  assert.throws(() => profileDataset({name:'Max',columns:['A'],rows:[...rows,[1]]}),/2,500/);
  assert.throws(() => profileDataset({name:'Max',columns:['A'],rows:rows.map(() => ['🌐'.repeat(180)])}),/512 KiB/);
});

test('deterministic generation chooses objectives and avoids identifier measures',() => {
  const options = { brief:'Review freight cost over time',dataset };
  const plan = planDashboard(options);
  assert.deepEqual(plan,planDashboard(options));
  assert.equal(plan.dashboard.industry,'Logistics');
  assert.equal(plan.recommendations[1].type,'trend');
  assert.equal(plan.recommendations[1].labelColumn,'Day');
  assert.equal(plan.recommendations[0].valueColumn,'Cost');
  assert.equal(plan.provenance,'provided');
  assert.equal(reviewDashboard(plan.dashboard).valid,true);
  assert.ok(validateDashboard(plan.dashboard));
  assert.equal(planDashboard({brief:'Compare delivery carriers'}).provenance,'synthetic');
  assert.equal(planDashboard({brief:'Compare delivery carriers',dataset:null}).provenance,'none');
  assert.throws(() => planDashboard({brief:' '}),/brief/);
});

test('rates use a labeled average, high-cardinality fields avoid grouping, and no dataset is supported',() => {
  const rates = parseDataset('Rate,Reference\n30,A\n50,B','rates.csv');
  assert.equal(planDashboard({brief:'Show trends',dataset:rates}).recommendations[0].aggregate,'average');
  const large = {name:'x',columns:['Reference','Cost'],rows:Array.from({length:13},(_,i) => ['Ref '+i,1])};
  assert.equal(planDashboard({brief:'Compare channels',dataset:large}).recommendations.length,2);
  assert.deepEqual(planDashboard({brief:'Invoice cash flow',dataset:null}).dashboard.widgets.map(widget => widget.type),['kpi','table']);
});

test('configuration review pinpoints incompatible mappings and contrast',() => {
  const {dashboard} = planDashboard({brief:'Monthly cost trends',dataset});
  dashboard.widgets[0].valueColumn = 'Carrier';
  dashboard.widgets[1].labelColumn = '';
  dashboard.widgets[2].w = 3;
  dashboard.appearance.accent = '#ffffff';
  const result = reviewDashboard(dashboard);
  assert.equal(result.valid,false);
  for (const rule of ['unmapped-number','unmapped-label','narrow-chart','chart-contrast']) assert.ok(result.findings.some(finding => finding.rule === rule),rule);
  assert.equal(reviewDashboard({...dashboard,version:2}).findings[0].rule,'schema');
});

test('generated dashboard treats malicious-looking display text as inert data',() => {
  const {dashboard} = planDashboard({brief:'</script> Purchase report',dataset});
  const source = dashboardSource(dashboard);
  assert.ok(source.includes('\\u003c/script>'));
  assert.equal(source.includes('</script>'),false);
  assert.match(source,/export default function GeneratedDashboard/);
});
