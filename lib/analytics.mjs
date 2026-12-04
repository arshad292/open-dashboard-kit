// Deterministic synthetic data; monetary amounts stored in integer cents.
export const channels = ['Direct', 'Organic search', 'Referral', 'Social'];
const names = ['Northstar Studio','Orbit Labs','Fern Collective','Atlas Works','Cedar & Co','Pixel Foundry','Field Notes','Lumen Design'];
export const endDate = '2026-11-30';
export const orders = Array.from({length: 180}, (_, day) => {
  const date = new Date(Date.UTC(2026, 10, 30) - (179-day)*86400000).toISOString().slice(0,10);
  return Array.from({length: 3 + day%5}, (_, i) => ({
    id: `OD-${10000+day*10+i}`, date, customer: names[(day+i*3)%names.length],
    channel: channels[(day+i)%4], amount: (4200+(day*293+i*1741)%42000),
    status: (day+i)%13===0?'Refunded':(day+i)%7===0?'Pending':'Paid'
  }));
}).flat();
export function periodOrders(rows, days, offset=0) {
  const end = Date.parse(endDate+'T00:00:00Z')-offset*86400000;
  const start=end-(days-1)*86400000;
  return rows.filter(r=>{const t=Date.parse(r.date+'T00:00:00Z');return t>=start&&t<=end;});
}
export function summarize(rows) {
  const paid=rows.filter(r=>r.status==='Paid');
  const revenue=paid.reduce((sum,r)=>sum+r.amount,0);
  return {revenue, orders:rows.length, customers:new Set(rows.map(r=>r.customer)).size, average:paid.length?Math.round(revenue/paid.length):0};
}
export function trend(rows,days) {
  const buckets=new Map();
  const end=Date.parse(endDate+'T00:00:00Z');
  for(let i=days-1;i>=0;i--){const date=new Date(end-i*86400000).toISOString().slice(0,10);buckets.set(date,{date,revenue:0,orders:0});}
  for(const r of rows){const b=buckets.get(r.date);if(b){b.orders++;if(r.status==='Paid')b.revenue+=r.amount/100;}}
  return [...buckets.values()];
}
export function channelBreakdown(rows) {return channels.map(name=>({name,value:rows.filter(r=>r.channel===name&&r.status==='Paid').reduce((s,r)=>s+r.amount,0)/100}));}
export function filterOrders(rows,query,status,sort='date-desc') {
  const q=query.trim().toLowerCase();
  return rows.filter(r=>(status==='All'||r.status===status)&&[r.id,r.customer,r.channel].some(v=>v.toLowerCase().includes(q))).sort((a,b)=>sort==='amount-desc'?b.amount-a.amount:sort==='amount-asc'?a.amount-b.amount:sort==='date-asc'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
}
export function csvOrders(rows){const escape=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';return ['Order,Date,Customer,Channel,Status,Amount (USD)',...rows.map(r=>[r.id,r.date,r.customer,r.channel,r.status,(r.amount/100).toFixed(2)].map(escape).join(','))].join('\r\n');}
export function change(current,previous){return previous===0?null:((current-previous)/previous)*100;}
