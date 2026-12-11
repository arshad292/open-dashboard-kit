import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import ts from 'typescript';
import postcss from 'postcss';
import { parseDocument } from 'yaml';
import { DEFAULT_APPEARANCE } from '../lib/builder/model.mjs';

const records = {
  Button: ['Trigger primary or secondary actions.', '<Button variant="primary">Save</Button>', 'odk-button'],
  Card: ['Group content as a section using dashboard surface tokens.', '<Card><h2>Overview</h2></Card>', 'odk-card'],
  Badge: ['Label a record with a concise tone.', '<Badge tone="positive">Paid</Badge>'],
  StatusIndicator: ['Display status with visible text and a semantic tone.', '<StatusIndicator label="In transit" tone="accent" />'],
  Avatar: ['Display initials or a named profile image placeholder.', '<Avatar initials="OD" label="Operations desk" />'],
  IconButton: ['Give an icon-only action an accessible name.', '<IconButton label="Close">×</IconButton>'],
  PageHeading: ['Render the page title, description and an optional action.', '<PageHeading title="Orders" description="Daily records" />'],
  PanelHeader: ['Introduce a dashboard panel.', '<PanelHeader title="Orders" />'],
  Breadcrumbs: ['Show the current location and parent links.', '<Breadcrumbs items={[{label:"Home",href:"/"},{label:"Orders"}]} />'],
  Input: ['Render a labeled single-line form control.', '<Input label="Customer" name="customer" />'],
  SearchField: ['Render a labeled search field with icon.', '<SearchField label="Search orders" />'],
  SelectField: ['Render a labeled native select.', '<SelectField label="Region"><option>West</option></SelectField>'],
  Checkbox: ['Render a labeled binary form input.', '<Checkbox label="Only open orders" />'],
  Toggle: ['Render a controlled pressed-button setting.', '<Toggle label="Show details" pressed={enabled} onChange={setEnabled} />'],
  SegmentedControl: ['Select one option from a named group.', '<SegmentedControl label="Region" value={region} options={[{value:"west",label:"West"}]} onChange={setRegion} />'],
  Progress: ['Show a numeric completion value with a named native progress bar.', '<Progress label="Reviewed orders" value={72} />'],
  Divider: ['Separate groups with a horizontal rule.', '<Divider />'],
  EmptyState: ['Explain why a view has no data and offer a recovery action.', '<EmptyState title="No records" />'],
  ErrorState: ['Communicate a failure and optionally retry.', '<ErrorState title="Request failed" description="Check your connection." retry={reload} />'],
  Skeleton: ['Display a placeholder while content loads.', '<Skeleton />'],
  LoadingPanel: ['Present a named loading region for an entire view.', '<LoadingPanel label="Loading orders" />'],
  Spinner: ['Show a named pending indicator.', '<Spinner label="Saving" />'],
  Notice: ['Display in-context status or guidance.', '<Notice title="Example">Uses fictional data.</Notice>'],
  Disclosure: ['Reveal supplementary text with native disclosure behavior.', '<Disclosure label="Details">Includes paid orders only.</Disclosure>'],
  KeyHint: ['Display a keyboard hint.', '<KeyHint>Enter</KeyHint>'],
  DefinitionList: ['Display related labels and values.', '<DefinitionList items={[{label:"Region",value:"West"}]} />'],
  Pagination: ['Control one-based pagination in a parent view.', '<Pagination page={page} pages={3} onChange={setPage} />'],
  Modal: ['Display a controlled dialog with focus management.', '<Modal title="Details" description="Order summary" open={open} onOpenChange={setOpen}>Order 42</Modal>'],
  ConfirmDialog: ['Require explicit confirmation for an action.', '<ConfirmDialog label="Remove" title="Remove order?" description="This removes the selected order." onConfirm={remove} />'],
  ToastProvider: ['Provide scoped toast notification state.', '<ToastProvider>{children}</ToastProvider>'],
  useToast: ['Access the toast API from a descendant of ToastProvider.', 'const toast = useToast();'],
  Popup: ['Show local disclosure actions and close on Escape.', '<Popup label="Options" trigger="Options"><Button>Copy</Button></Popup>'],
  KpiCard: ['Display a metric, icon and period-over-period delta.', '<KpiCard label="Orders" value="32" delta={null} icon={Package} />', 'odk-kpi-card'],
  WorkflowQueue: ['List records that need attention with callback hooks.', '<WorkflowQueue id="queue" title="Exceptions" items={[]} onSelect={select} onViewAll={showAll} />'],
  DataTable: ['Sort, page and export typed records using caller-defined columns.', '<DataTable title="Orders" rows={rows} columns={columns} initialSort={{key:"id",direction:"ascending"}} rowKey={row => row.id} filename="orders.csv" />', 'odk-data-table'],
  BreakdownChart: ['Compare named numeric groups in ranked bars.', '<BreakdownChart title="By region" data={[{name:"West",value:12}]} />', 'odk-breakdown-chart'],
  RevenueChart: ['Plot ordered daily revenue and provide a data table.', '<RevenueChart data={[{date:"2026-01-01",revenue:12,orders:1}]} />', 'odk-revenue-chart'],
  ChannelChart: ['Show channel revenue share with a labeled legend.', '<ChannelChart data={[{name:"Online",value:12}]} />', 'odk-channel-chart'],
  AnalyticsDashboard: ['Demo a commerce analytics workflow with synthetic orders.', '<AnalyticsDashboard />', 'odk-analytics'],
  DomainDashboard: ['Demo one of six synthetic industry dashboards.', '<DomainDashboard domain="logistics" />', 'odk-logistics'],
  DataResource: ['Render data adapter loading, error, empty and retry states.', '<DataResource adapter={adapter}>{rows => <Result rows={rows} />}</DataResource>'],
};

const templateDetails = {
  analytics: ['Commerce analytics','Commerce','/','Sales, revenue, channels and orders'],
  logistics: ['Logistics and freight','Operations','/templates/logistics','Carriers, shipment exceptions and freight spend'],
  crm: ['CRM and sales','Sales','/templates/crm','Pipeline, leads, sales and conversion'],
  ecommerce: ['E-commerce','Commerce','/templates/ecommerce','Inventory, stock and returns'],
  finance: ['Finance and accounting','Finance','/templates/finance','Receivables, payments and invoices'],
  projects: ['Project management','Operations','/templates/projects','Projects, tasks and delivery planning'],
  admin: ['Admin management','Administration','/templates/admin','Access, roles and accounts'],
};

export async function buildAgentCatalog(root, pkg, version, registryItems, closure) {
  const dist = join(pkg,'dist');
  const entries = {index:'open-dashboard-kit',charts:'open-dashboard-kit/charts',templates:'open-dashboard-kit/templates',extensions:'open-dashboard-kit/extensions'};
  const declarations = Object.keys(entries).map(name => join(dist,name + '.d.ts'));
  const program = ts.createProgram(declarations,{module:ts.ModuleKind.NodeNext,moduleResolution:ts.ModuleResolutionKind.NodeNext,skipLibCheck:true});
  const checker = program.getTypeChecker();
  const components = [], sources = {};
  for (const [entry,index] of Object.keys(entries).map((name,i) => [name,i])) {
    const file = program.getSourceFile(declarations[index]);
    for (const symbol of checker.getExportsOfModule(checker.getSymbolAtLocation(file))) {
      const name = symbol.getName();
      if (!Object.hasOwn(records,name)) continue;
      const exported = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const location = exported.valueDeclaration;
      const type = checker.getTypeOfSymbolAtLocation(exported,location);
      const [argument] = type.getCallSignatures()[0].parameters;
      const typeOfProps = argument && checker.getTypeOfSymbolAtLocation(argument,location);
      const properties = (typeOfProps?.getProperties() ?? []).filter(property =>
        property.getDeclarations()?.some(node => !node.getSourceFile().fileName.includes('node_modules'))).map(property => ({
        name: property.getName(), required: !(property.flags & ts.SymbolFlags.Optional),
        type: checker.typeToString(checker.getTypeOfSymbolAtLocation(property,location),location,ts.TypeFormatFlags.NoTruncation),
      }));
      const [description,usage,registered] = records[name];
      const declaration = relative(dist,location.getSourceFile().fileName).split(sep).join('/');
      const sourcePath = declaration.replace(/\.d\.ts$/,'.tsx');
      const registryId = registered ?? (sourcePath === 'components/ui/kit.tsx' ? 'odk-feedback' : null);
      const item = registryItems.find(item => item.name === registryId);
      const path = sourcePath === 'templates.tsx' ? 'packages/dashboard-kit/source/templates.tsx' : sourcePath;
      const code = await readFile(join(root,path),'utf8');
      sources[name] = {path,language:'tsx',code};
      const dependencyFiles = item ? [] : await closure([sourcePath]);
      const dependencySource = (await Promise.all(dependencyFiles.map(file => readFile(join(root,file),'utf8')))).join('\n');
      const external = [...dependencySource.matchAll(/(?:from\s+|import\s+)['"]([^.'"/@][^'"]*|@[^/'"]+\/[^/'"]+)['"]/g)]
        .map(match => match[1]).filter(dep => dep !== 'react' && dep !== 'react-dom');
      components.push({
        id:name, description, entrypoint:entries[entry], properties,
        inheritedProps: ['Button','IconButton','Card','Input','SearchField','SelectField','Checkbox','Skeleton'].includes(name) ? 'Native element props' : null,
        dependencies:[...new Set([...(item?.dependencies ?? []).map(dep => dep.slice(0,dep.lastIndexOf('@'))),...external])].sort(),
        example:"import { " + name + " } from '" + entries[entry] + "';\n\n" + usage,
        sourcePath:path, registryId, compatibility:{react:'^19.0.0',module:'ESM',typescript:true,stylesheet:'open-dashboard-kit/styles.css',clientBoundary:true},
      });
    }
  }
  if (components.length !== Object.keys(records).length) throw new Error('Component catalog and package exports disagree.');
  components.sort((a,b) => a.id.localeCompare(b.id,'en'));
  const templates = Object.entries(templateDetails).map(([id,[title,category,href,description]]) => ({
    id,title,category,description,href,registryId:'odk-' + id,
  }));
  const css = postcss.parse(await readFile(join(root,'app/globals.css'),'utf8'));
  const tokens = {};
  for (const [selector,mode] of [[':root','light'],['.dark','dark']]) {
    const overrides = {};
    const rule = css.nodes.find(node => node.type === 'rule' && node.selector === selector);
    rule.walkDecls(/^--/,decl => { overrides[decl.prop] = decl.value; });
    tokens[mode] = {...tokens.light,...overrides};
  }
  const skills = [];
  const skillRoot = join(root,'skills');
  for (const folder of (await readdir(skillRoot,{withFileTypes:true})).filter(entry => entry.isDirectory()).sort((a,b) => a.name.localeCompare(b.name,'en'))) {
    const directory = join(skillRoot,folder.name);
    const skill = await readFile(join(directory,'SKILL.md'),'utf8');
    const [,header,body] = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/.exec(skill) ?? [];
    const metadata = parseDocument(header).toJS();
    const references = [];
    for (const file of (await readdir(join(directory,'references'),{withFileTypes:true})).filter(entry => entry.isFile() && entry.name.endsWith('.md')).sort((a,b) => a.name.localeCompare(b.name,'en'))) {
      references.push({title:file.name.replace(/\.md$/,'').replaceAll('-',' '),path:'references/' + file.name,text:await readFile(join(directory,'references',file.name),'utf8')});
    }
    skills.push({name:metadata.name,description:metadata.description,compatibility:metadata.compatibility ?? 'Agent Skills-compatible project directory.',instructions:body.trim(),references});
  }
  const handbookSource = await readFile(join(root,'lib/handbook.ts'),'utf8');
  const { outputText } = ts.transpileModule(handbookSource,{compilerOptions:{module:ts.ModuleKind.ESNext}});
  const { handbook } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
  const docs = Object.entries(handbook).map(([slug,guide]) => ({slug,...guide,url:'/docs/' + slug}));
  const catalog = {schemaVersion:1,packageVersion:version,components,templates};
  const values = { 'components.json':catalog,'design-tokens.json':{schemaVersion:1,...tokens,dashboardAppearance:DEFAULT_APPEARANCE},
    'docs.json':{schemaVersion:1,pages:docs},'skills.json':{schemaVersion:1,skills} };
  for (const directory of [join(root,'public/agent'),join(dist,'agent-catalog')]) {
    await mkdir(directory,{recursive:true});
    for (const [name,data] of Object.entries(values)) await writeFile(join(directory,name),JSON.stringify(data,null,2)+'\n');
  }
  await writeFile(join(dist,'agent-catalog','source.json'),JSON.stringify(sources)+'\n');
}
