'use client';
import {useState} from 'react';
import Link from 'next/link';
import {ArrowLeft,Download,Search} from 'lucide-react';
import {Card} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Header} from '@/components/navigation/header';
import {workspaces,filterRows,groupTotals,formatValue,exportRows} from '@/lib/workspaces.mjs';
const size=8;
export function WorkspaceDashboard({slug}:{slug:string}){
 const model=workspaces[slug];
 const [query,setQuery]=useState('');
 const [status,setStatus]=useState('All');
 const [page,setPage]=useState(0);
 const [ascending,setAscending]=useState(true);
 const [sort,setSort]=useState('id');
 const [menu,setMenu]=useState(false);
 const filtered=filterRows(model.rows,query,model.status,status);
 const rows=[...filtered].sort((a,b)=>{const x=a[sort],y=b[sort];return (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y)))*(ascending?1:-1)});
 const groups=groupTotals(filtered,model.group,model.measure);
 const max=Math.max(1,...groups.map(g=>g.value));
 const pages=Math.max(1,Math.ceil(rows.length/size));
 const p=Math.min(page,pages-1);
 const statuses=[...new Set(model.rows.map(r=>String(r[model.status])))].sort();
 function download(){const url=URL.createObjectURL(new Blob([exportRows(rows,model.columns)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=slug+'-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <><Header onMenu={()=>setMenu(v=>!v)} section={model.title}/>{menu&&<nav className="toolkit-mobile-nav" aria-label="Toolkit navigation"><Link href="/templates">Templates</Link><Link href="/skills">Agent Skills</Link><Link href="/">Analytics</Link></nav>}<main className="main-content"><div className="toolkit-links"><Link href="/templates"><ArrowLeft size={16}/> All templates</Link><Link href="/skills">Agent Skills</Link></div><div className="intro"><div><p className="eyebrow">WORKSPACE / SYNTHETIC DEMO</p><h1>{model.title}</h1><p>{model.description}</p></div></div><div className="kpi-grid">{model.metrics(filtered).map(m=><Card key={m.label} className="kpi"><div className="kpi-top">{m.label}</div><p className="metric-value">{m.value}</p><p className="metric-foot">{m.detail}</p></Card>)}</div><Card className="chart-panel"><div className="panel-head"><div><h2>{model.measureLabel}</h2><p>Selected records only · values shown alongside each bar</p></div></div><div className="workspace-bars">{groups.map(g=><div key={g.name} className="workspace-bar"><span>{g.name}</span><div className="workspace-bar-track" aria-hidden="true"><div style={{width:(g.value/max*100)+'%'}}/></div><strong>{formatValue(g.value,model.measureFormat)}</strong></div>)}{!groups.length&&<p>No matching records.</p>}</div></Card><Card className="orders-panel"><div className="panel-head"><div><h2>Records</h2><p>Filters update the table, metrics, chart and export together.</p></div><Button disabled={!rows.length} onClick={download}><Download size={16}/> Export CSV</Button></div><div className="table-tools"><label className="search"><Search size={17} aria-hidden/><span className="sr-only">Search records</span><input value={query} placeholder="Search records…" onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label><label className="select-wrap"><span className="sr-only">Filter status</span><select value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}><option value="All">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label></div><div className="table-scroll" tabIndex={0} role="region" aria-label="Records table"><table><thead><tr>{model.columns.map(c=><th key={c.key} scope="col" aria-sort={sort===c.key?(ascending?'ascending':'descending'):'none'}><button type="button" className="sort-heading" onClick={()=>{setAscending(sort===c.key?!ascending:true);setSort(c.key);setPage(0);}}>{c.label}{sort===c.key?(ascending?' ↑':' ↓'):''}</button></th>)}</tr></thead><tbody>{rows.slice(p*size,(p+1)*size).map(row=><tr key={row.id}>{model.columns.map(c=><td key={c.key}>{formatValue(row[c.key],c.format)}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={model.columns.length} className="empty">No matching records. Clear a filter to continue.</td></tr>}</tbody></table></div><div className="table-footer"><span aria-live="polite">{rows.length} records</span><div><Button disabled={p===0} onClick={()=>setPage(p-1)}>Previous</Button><span>Page {p+1} of {pages}</span><Button disabled={p===pages-1} onClick={()=>setPage(p+1)}>Next</Button></div></div></Card><footer className="main-footer">Synthetic demo only. No live data, account mutation or production integration.</footer></main></>;
}
