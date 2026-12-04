import { escapeCsv } from './table.mjs';

import { account, invoice, opportunity, product, shipment, task } from './domain-fixtures.mjs';

// Synthetic examples, not real customer, freight or financial records.
const sum=(rows,key)=>rows.reduce((total,row)=>total+Number(row[key]??0),0);
const count=(rows,key,value)=>rows.filter(row=>row[key]===value).length;
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n/100);
const percent=(a,b)=>b?((a/b)*100).toFixed(1)+'%':'N/A';
const col=(key,label,format='text')=>({key,label,format});
const build=(prefix,entries)=>entries.map((entry,i)=>({id:prefix+'-'+String(i+1).padStart(3,'0'),...entry}));
export const workspaces={
  logistics:{
    title:'Logistics & freight',description:'Monitor carrier performance, shipment exceptions and actual freight spend.',group:'carrier',status:'status',measure:'cost',measureLabel:'Freight spend by carrier',measureFormat:'money',
    columns:[col('id','Shipment'),col('route','Route'),col('carrier','Carrier'),col('mode','Mode'),col('due','Promised'),col('delivered','Delivered'),col('status','Status'),col('exception','Exception reason'),col('cost','Actual cost','money')],
    rows:build('SHP', Array.from({length: 48}, (_, index) => shipment(index))),
    metrics:rows=>{const delivered=rows.filter(r=>r.status==='Delivered'&&r.delivered&&r.due);return [{label:'Shipments',value:String(rows.length),detail:'All selected shipments'},{label:'Open exceptions',value:String(count(rows,'status','Exception')),detail:'Requires operational review'},{label:'On-time deliveries',value:percent(delivered.filter(r=>r.delivered<=r.due).length,delivered.length),detail:'Delivered with promised dates'},{label:'Actual freight spend',value:usd(sum(rows,'cost')),detail:'USD, all selected shipments'}];}
  },
  crm:{
    title:'CRM & sales',description:'Review opportunities, weighted pipeline and closed-deal conversion.',group:'owner',status:'stage',measure:'value',measureLabel:'Opportunity value by owner',measureFormat:'money',
    columns:[col('id','Deal'),col('account','Account'),col('owner','Owner'),col('stage','Stage'),col('followup','Follow-up'),col('probability','Probability','percent'),col('value','Deal value','money')],
    rows:build('DEAL', Array.from({length: 36}, (_, index) => opportunity(index))),
    metrics:rows=>{const open=rows.filter(r=>!['Won','Lost'].includes(r.stage));const won=rows.filter(r=>r.stage==='Won');return [{label:'Open opportunities',value:String(open.length),detail:'Excludes closed deals'},{label:'Weighted pipeline',value:usd(open.reduce((s,r)=>s+Math.round(r.value*r.probability/100),0)),detail:'Value × probability'},{label:'Won value',value:usd(sum(won,'value')),detail:'Closed won only'},{label:'Closed win rate',value:percent(won.length,won.length+count(rows,'stage','Lost')),detail:'Won ÷ all closed'}];}
  },
  ecommerce:{
    title:'E-commerce',description:'Compare product performance, inventory risk and return rates.',group:'category',status:'status',measure:'revenue',measureLabel:'Product revenue by category',measureFormat:'money',
    columns:[col('id','SKU'),col('product','Product'),col('category','Category'),col('sold','Units sold','number'),col('returned','Returns','number'),col('stock','On hand','number'),col('status','Stock status'),col('revenue','Revenue','money')],
    rows:build('SKU', Array.from({length: 32}, (_, index) => product(index))),
    metrics:rows=>[{label:'Net product revenue',value:usd(sum(rows,'revenue')),detail:'After synthetic returns'},{label:'Units sold',value:String(sum(rows,'sold')),detail:'Before returns'},{label:'Return rate',value:percent(sum(rows,'returned'),sum(rows,'sold')),detail:'Returned units ÷ sold units'},{label:'Low or out of stock',value:String(rows.filter(r=>r.stock<24).length),detail:'SKUs with fewer than 24 units'}]
  },
  finance:{
    title:'Finance & accounting',description:'Explore invoices, outstanding balances and overdue receivables.',group:'department',status:'status',measure:'balance',measureLabel:'Outstanding balance by department',measureFormat:'money',
    columns:[col('id','Invoice'),col('customer','Customer'),col('department','Department'),col('due','Due date'),col('aging','Aging'),col('status','Status'),col('amount','Invoice total','money'),col('balance','Outstanding','money')],
    rows:build('INV', Array.from({length: 40}, (_, index) => invoice(index))),
    metrics:rows=>[{label:'Invoiced total',value:usd(sum(rows,'amount')),detail:'USD, all selected invoices'},{label:'Collected',value:usd(sum(rows,'amount')-sum(rows,'balance')),detail:'Invoice total less balance'},{label:'Outstanding',value:usd(sum(rows,'balance')),detail:'Unpaid balances'},{label:'Overdue balance',value:usd(sum(rows.filter(r=>r.status==='Overdue'),'balance')),detail:'As of 2026-11-30'}]
  },
  projects:{
    title:'Project management',description:'Track task delivery, blockers and estimated effort by team.',group:'team',status:'status',measure:'hours',measureLabel:'Estimated hours by team',measureFormat:'number',
    columns:[col('id','Task'),col('task','Task name'),col('team','Team'),col('owner','Owner'),col('priority','Priority'),col('status','Status'),col('blocker','Blocker'),col('hours','Est. hours','number')],
    rows:build('TASK', Array.from({length: 36}, (_, index) => task(index))),
    metrics:rows=>[{label:'Total tasks',value:String(rows.length),detail:'Selected scope'},{label:'Completed',value:percent(count(rows,'status','Done'),rows.length),detail:'Done ÷ all tasks'},{label:'Blocked tasks',value:String(count(rows,'status','Blocked')),detail:'Needs escalation'},{label:'Remaining effort',value:String(sum(rows.filter(r=>r.status!=='Done'),'hours'))+' h',detail:'Estimated hours on unfinished tasks'}]
  },
  admin:{
    title:'Admin management',description:'Review synthetic account access, roles and account lifecycle status.',group:'role',status:'status',measure:'seats',measureLabel:'Account count by role',measureFormat:'number',
    columns:[col('id','Account'),col('name','Name'),col('role','Role'),col('department','Department'),col('status','Status'),col('mfa','MFA')],
    rows:build('USR', Array.from({length: 40}, (_, index) => account(index))),
    metrics:rows=>{const active=rows.filter(r=>r.status==='Active');return [{label:'Accounts',value:String(rows.length),detail:'Selected account records'},{label:'Active',value:String(active.length),detail:'Active accounts only'},{label:'Pending invitations',value:String(count(rows,'status','Invited')),detail:'Not yet activated'},{label:'Active MFA coverage',value:percent(count(active,'mfa','Enabled'),active.length),detail:'Active users with MFA'}];}
  }
};
export function filterRows(rows,query,statusKey,status){const q=query.trim().toLowerCase();return rows.filter(r=>(status==='All'||r[statusKey]===status)&&Object.values(r).some(v=>String(v).toLowerCase().includes(q)));}
export function groupTotals(rows,group,measure){const groups=new Map();for(const row of rows){const key=String(row[group]);groups.set(key,(groups.get(key)??0)+Number(row[measure]??0));}return [...groups].map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name));}
export function formatValue(value,format='text'){if(format==='money')return usd(Number(value));if(format==='percent')return String(value)+'%';return value===''||value==null?'—':String(value);}
export function exportRows(rows,columns){return [columns.map(c=>escapeCsv(c.label)).join(','),...rows.map(row=>columns.map(c=>escapeCsv(c.format==='money'?(Number(row[c.key])/100).toFixed(2):row[c.key])).join(','))].join('\r\n');}
