import test from 'node:test';
import assert from 'node:assert/strict';
import {workspaces,filterRows,groupTotals,exportRows} from '../lib/workspaces.mjs';
test('six distinct additional templates',()=>assert.equal(Object.keys(workspaces).length,6));
for(const [name,w] of Object.entries(workspaces)){
 test(name+' data, filters, metrics, grouping and export',()=>{assert.ok(w.rows.length>20);assert.equal(new Set(w.rows.map(r=>r.id)).size,w.rows.length);const status=w.rows[0][w.status];const rows=filterRows(w.rows,'',w.status,status);assert.ok(rows.length&&rows.every(r=>r[w.status]===status));assert.equal(filterRows(w.rows,'impossible value',w.status,'All').length,0);assert.equal(w.metrics(rows).length,4);assert.ok(w.metrics([]).every(m=>!m.value.includes('NaN')));assert.equal(groupTotals(rows,w.group,w.measure).reduce((a,r)=>a+r.value,0),rows.reduce((a,r)=>a+Number(r[w.measure]),0));assert.equal(exportRows(rows,w.columns).split('\r\n').length,rows.length+1);});
}
test('logistics on-time denominator excludes undelivered',()=>{const w=workspaces.logistics;const r=[{status:'Delivered',delivered:'2026-11-10',due:'2026-11-11',cost:10},{status:'Delivered',delivered:'2026-11-12',due:'2026-11-11',cost:10},{status:'In transit',due:'2026-11-11',cost:10}];assert.equal(w.metrics(r)[2].value,'50.0%');});
test('CSV protects spreadsheet formula fields',()=>assert.ok(exportRows([{name:'=1+1'}],[{key:'name',label:'Name'}]).includes("'=1+1")));
