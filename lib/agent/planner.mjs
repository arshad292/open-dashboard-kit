import { DEFAULT_APPEARANCE, WIDGETS, dashboardStyle, makeWidget, numeric, validateDashboard, validateDataset } from '../builder/model.mjs';
import { samples } from '../builder/samples.mjs';

export const INDUSTRIES = ['Commerce', 'Logistics', 'Support', 'Finance', 'Projects', 'Sales', 'General'];
export const OBJECTIVES = ['overview', 'trends', 'comparison', 'operations'];
const industryTerms = {
  Commerce: /\b(commerce|ecommerce|orders?|store|inventory|sales revenue)\b/i,
  Logistics: /\b(logistics|freight|shipments?|carrier|warehouse|delivery)\b/i,
  Support: /\b(support|tickets?|service desk|help desk)\b/i,
  Finance: /\b(finance|financial|cash flow|invoices?|receivables)\b/i,
  Projects: /\b(projects?|sprint|milestones?|tasks?)\b/i,
  Sales: /\b(sales|pipeline|crm|leads?|deals?)\b/i,
};
const domainFields = {
  Commerce: /\b(revenue|sales|order|price|quantity|stock)\b/i,
  Logistics: /\b(cost|duration|weight|distance|shipment|delay)\b/i,
  Support: /\b(tickets?|open|resolution|wait|duration|backlog)\b/i,
  Finance: /\b(amount|balance|revenue|cost|invoice|expense)\b/i,
  Projects: /\b(hours|effort|duration|remaining|progress|points)\b/i,
  Sales: /\b(value|revenue|pipeline|deal|amount|probability)\b/i,
};
const idField = /(?:^|[\s_-])(id|uuid|sku|zip|postal|phone|account number|code)(?:$|[\s_-])/i;
const rateField = /(?:\b(rate|ratio|percent|percentage|probability|margin|utilization)\b|%)/i;
const moneyField = /\b(revenue|sales|price|cost|spend|amount|balance|expense|profit)\b/i;
const humanize = field => field.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
const blank = value => value === null || (typeof value === 'string' && !value.trim());
const hasDay = /^\d{4}-\d{2}-\d{2}(?:$|T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$)/;

function isoDate(value) {
  if (typeof value !== 'string' || !hasDay.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === value.slice(0,10);
}

export function profileDataset(dataset) {
  const { rows, columns } = validateDataset(dataset);
  const rowCount = rows.length;
  const duplicates = rowCount - new Set(rows.map(row => JSON.stringify(row))).size;
  const fields = columns.map((name,index) => {
    const values = rows.map(row => row[index]).filter(value => !blank(value));
    const distinct = new Set(values).size;
    const numbers = values.map(numeric).filter(value => value !== null);
    const identifier = idField.test(humanize(name)) || values.some(value => typeof value === 'string' && /^0\d+$/.test(value.trim()));
    let type = 'mixed';
    if (!values.length) type = 'empty';
    else if (values.every(isoDate)) type = 'date';
    else if (values.every(value => typeof value === 'boolean')) type = 'boolean';
    else if (numbers.length === values.length && !identifier) type = 'number';
    else if (!numbers.length || identifier) type = 'categorical';
    const metrics = type === 'number' ? {
      min: Math.min(...numbers), max: Math.max(...numbers),
      average: numbers.reduce((sum,value) => sum + value,0) / numbers.length,
    } : null;
    return { name, type, distinct, missing: rowCount - values.length, identifier, metrics };
  });
  return { rowCount, columnCount: columns.length, duplicates, missing: fields.reduce((sum,field) => sum + field.missing,0), fields };
}

function inferIndustry(brief) {
  return INDUSTRIES.find(industry => industryTerms[industry]?.test(brief)) ?? 'General';
}

function inferObjective(brief) {
  if (/\b(trends?|over time|weekly|monthly|daily|history|growth)\b/i.test(brief)) return 'trends';
  if (/\b(compare|comparison|ranking|breakdown|versus)\b/i.test(brief)) return 'comparison';
  if (/\b(operations|exceptions?|status|monitor|queue|sla)\b/i.test(brief)) return 'operations';
  return 'overview';
}

export function recommendWidgets(profile, { industry = 'General', objective = 'overview' } = {}) {
  const fields = profile?.fields ?? [];
  const domain = Object.hasOwn(domainFields,industry) ? domainFields[industry] : undefined;
  const measures = fields.filter(field => field.type === 'number').sort((a,b) =>
    Number(domain?.test(humanize(b.name)) ?? false) - Number(domain?.test(humanize(a.name)) ?? false) ||
    a.missing - b.missing);
  const value = measures[0]?.name ?? '';
  const date = fields.find(field => field.type === 'date' && field.distinct > 1);
  const category = fields.find(field => ['categorical','boolean'].includes(field.type) && !field.identifier && field.distinct >= 2 && field.distinct <= 12);
  const status = fields.find(field => ['categorical','boolean'].includes(field.type) && field.distinct >= 2 && field.distinct <= 12 &&
    /\b(status|stage|state|outcome|priority|resolved)\b/i.test(humanize(field.name)));
  const rate = rateField.test(humanize(value));
  const format = !rate && moneyField.test(humanize(value)) ? 'currency' : 'number';
  const aggregate = value ? (rate ? 'average' : 'sum') : 'count';
  const phrase = value ? (rate ? 'Average ' : 'Total ') + humanize(value) : 'Record count';
  const valueReason = value ? (rate ? 'An unweighted mean is exploratory. Verify denominator and units.' : 'Uses a numeric field. Confirm units and that the values can be summed.') : 'Counts the available records without guessing a numeric measure.';
  const item = (type,title,reason,labelColumn='',valueColumn='',metric='count',display='number') =>
    ({ type,title,reason,labelColumn,valueColumn,aggregate:metric,format:display });
  const kpi = item('kpi',phrase,valueReason,'',value,aggregate,format);
  const trend = date && item('trend', phrase + ' over time',
    'The date field orders periods chronologically. Repeated labels are grouped.',date.name,value,aggregate,format);
  const bars = category && item('bars', phrase + ' by ' + humanize(category.name),
    'A bar chart compares ' + category.distinct + ' discrete groups on one numeric scale.',category.name,value,aggregate,format);
  const states = status && item('status','Records by ' + humanize(status.name),
    'A status panel makes operational counts readable without relying on color.',status.name);
  const analytics = objective === 'trends' ? [trend,bars,states] : objective === 'operations' ? [states,bars,trend] : [bars,trend,states];
  return [kpi,...analytics.filter(Boolean).slice(0,2),item('table','Underlying records','Inspect the records behind each summary.')];
}

export function planDashboard({ brief, industry, objective, dataset } = {}) {
  if (typeof brief !== 'string' || !brief.trim() || brief.length > 4000) throw new Error('Provide a brief of 1–4,000 characters.');
  if (industry && !INDUSTRIES.includes(industry)) throw new Error('Unknown industry.');
  if (objective && !OBJECTIVES.includes(objective)) throw new Error('Unknown objective.');
  const domain = industry ?? inferIndustry(brief);
  const goal = objective ?? inferObjective(brief);
  const demo = domain === 'Commerce' ? samples.commerce : domain === 'Logistics' ? samples.freight :
    domain === 'Support' || domain === 'General' ? samples.support : null;
  const data = dataset === undefined ? structuredClone(demo?.dataset ?? null) : dataset;
  const profile = data ? profileDataset(data) : null;
  const recommendations = recommendWidgets(profile,{industry:domain,objective:goal});
  const title = brief.trim().replace(/\s+/g,' ').slice(0,100);
  const widgets = recommendations.map(({ type,title,labelColumn,valueColumn,aggregate,format },index) => ({
    ...makeWidget(type,'odk-' + (index + 1)),
    title:title.slice(0,100),labelColumn,valueColumn,aggregate,format,
    w: type === 'kpi' && recommendations.length === 2 ? 12 : type === 'trend' || type === 'bars' ? 6 : WIDGETS[type].w,
  }));
  if (widgets.length === 3) widgets[1].w = 8;
  if (widgets.length === 4) {
    widgets[0].w = 12;
    widgets[1].w = widgets[2].w = 6;
  }
  const dashboard = validateDashboard({version:1,title,industry:domain,appearance:{...DEFAULT_APPEARANCE},widgets,dataset:data});
  return { dashboard, profile, recommendations, objective:goal, provenance:dataset === undefined && data ? 'synthetic' : data ? 'provided' : 'none' };
}

function luminance(color) {
  const [r,g,b] = color.slice(1).match(/../g).map(pair => parseInt(pair,16) / 255)
    .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return .2126*r + .7152*g + .0722*b;
}

function contrast(a,b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x,y) + .05) / (Math.min(x,y) + .05);
}

export function reviewDashboard(input) {
  const findings = [];
  const add = (severity,rule,message,widgetId) => findings.push({severity,rule,message,...(widgetId ? {widgetId} : {})});
  let doc;
  try { doc = validateDashboard(input); }
  catch (error) { add('error','schema',error.message); return {valid:false,findings}; }
  const profile = doc.dataset ? profileDataset(doc.dataset) : null;
  const fields = new Map(profile?.fields.map(field => [field.name,field]));
  if (!doc.widgets.length) add('warning','empty-layout','Add a summary and a detail view before sharing.');
  if (!profile?.rowCount) add('warning','empty-data','Attach rows to validate charts and metrics against real field shapes.');
  if (doc.widgets.length && doc.widgets[0].type !== 'kpi') add('suggestion','hierarchy','For overview dashboards, consider a leading KPI or short summary.');
  if (doc.widgets.length > 12) add('suggestion','density','Consider moving secondary details out of the initial workspace.');
  if (profile?.duplicates) add('warning','duplicates','Exact duplicate rows can change totals. Confirm whether those rows are valid.');
  const names = new Set();
  for (const item of doc.widgets) {
    const title = item.title.trim().toLowerCase();
    const field = fields.get(item.valueColumn), label = fields.get(item.labelColumn);
    if (names.has(title)) add('warning','duplicate-title','Give widgets distinct titles to improve orientation.',item.id);
    names.add(title);
    if (item.title.length > 64) add('suggestion','readability','Shorten this widget title for narrow viewports.',item.id);
    if (item.type === 'table' && item.w < 6) add('warning','narrow-table','Give the table more width on desktop and test keyboard scrolling.',item.id);
    if (['bars','trend'].includes(item.type) && item.w < 5) add('warning','narrow-chart','Allocate at least five grid columns for readable chart labels.',item.id);
    if (!profile?.rowCount) continue;
    if (['bars','trend','status'].includes(item.type) && !label) add('error','unmapped-label','Map a label field for this visualization.',item.id);
    if ((['kpi','progress','bars','trend'].includes(item.type) && item.aggregate !== 'count' || item.type === 'statistics') && field?.type !== 'number')
      add('error','unmapped-number','Map a numeric field and check for mixed or missing values.',item.id);
    if (item.type === 'trend' && label && label.type !== 'date') add('warning','trend-order','Use an ISO date field or confirm that the renderer’s label order represents the series.',item.id);
    if (item.type === 'trend' && label?.distinct > 60) add('warning','chart-limit','The renderer shows at most 60 trend points. Aggregate longer series by period.',item.id);
    if (['bars','status'].includes(item.type) && label?.distinct > 12) add('warning','cardinality','The renderer limits grouped values to 12. Consider bucketing or a table.',item.id);
    if (item.aggregate === 'sum' && field && rateField.test(humanize(field.name))) add('warning','non-additive','Confirm aggregation for this rate-like field. Summing rates is rarely meaningful.',item.id);
    if (item.aggregate === 'count' && item.format !== 'number') add('warning','count-format','Format record counts as numbers.',item.id);
  }
  const modes = doc.appearance.theme === 'system' ? ['light','dark'] : [doc.appearance.theme];
  for (const mode of modes) {
    const palette = dashboardStyle(doc.appearance,mode === 'dark');
    if (contrast(palette['--foreground'],palette['--card']) < 4.5) add('warning','text-contrast','Text against the card surface falls below 4.5:1 in ' + mode + ' mode.');
    if (contrast(doc.appearance.accent,palette['--card']) < 3) add('warning','chart-contrast','Accent against the card surface falls below 3:1 in ' + mode + ' mode.');
  }
  return { valid: !findings.some(finding => finding.severity === 'error'), findings };
}
