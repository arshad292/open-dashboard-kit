import { readFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport, serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import {
  dashboardSource, INDUSTRIES, OBJECTIVES, parseDashboard, parseDataset, planDashboard,
  profileDataset, reviewDashboard, validateDataset,
} from '../dist/agent.js';

const packageRoot = new URL('../',import.meta.url);
const catalogRoot = new URL('dist/agent-catalog/',packageRoot);
const json = async url => JSON.parse(await readFile(url,'utf8'));
const query = z.string().trim().max(120).optional();
const limit = z.number().int().min(1).max(40).default(12);
const itemId = z.string().max(80).regex(/^[a-zA-Z][a-zA-Z0-9-]*$/);
const object = z.record(z.string(),z.unknown());
const document = z.union([z.string().max(2 * 1024 * 1024),object]);
const datasetFields = {
  dataset: z.union([z.string().max(512 * 1024),object]).optional(),
  filename: z.enum(['data.csv','data.json']).optional(),
};
const MAX_FRAME_BYTES = 3 * 1024 * 1024;

function dataFrom({ dataset, filename }) {
  if (dataset === undefined) return undefined;
  return typeof dataset === 'string' ? parseDataset(dataset,filename ?? 'data.json') : validateDataset(dataset);
}

function configFrom(value) {
  return typeof value === 'string' ? parseDashboard(value) : value;
}

function matches(entry, phrase) {
  return !phrase || phrase.toLowerCase().split(/\s+/).every(term => entry.toLowerCase().includes(term));
}

function result(payload) {
  return { content:[{type:'text',text:JSON.stringify(payload)}], structuredContent:payload };
}

export async function startMcp() {
  const [pkg, catalog, tokens, sources] = await Promise.all([
    json(new URL('package.json',packageRoot)), json(new URL('components.json',catalogRoot)),
    json(new URL('design-tokens.json',catalogRoot)), json(new URL('source.json',catalogRoot)),
  ]);
  const byId = new Map(catalog.components.map(component => [component.id,component]));
  const annotations = { readOnlyHint:true, destructiveHint:false, idempotentHint:true, openWorldHint:false };
  return serveStdio(() => {
    const server = new McpServer({ name:'open-dashboard-kit',version:pkg.version });
    function tool(name,description,shape,run) {
      server.registerTool(name,{description,inputSchema:z.strictObject(shape),annotations},async args => {
        try { return result(await run(args)); }
        catch (error) {
          const message = error instanceof Error ? error.message : 'Request failed.';
          return {isError:true,content:[{type:'text',text:message}]};
        }
      });
    }
    tool('discover_components','Find typed public components by name, description or property.',{query,limit},({query:phrase,limit:count}) => ({
      components: catalog.components.filter(component => matches([
        component.id,component.description,...component.properties.map(property => property.name),
      ].join(' '),phrase)).slice(0,count),
    }));
    tool('search_templates','Search seven shipped templates by title, industry or use case.',{query,limit},({query:phrase,limit:count}) => ({
      templates:catalog.templates.filter(template => matches([template.id,template.title,template.category,template.description].join(' '),phrase)).slice(0,count),
    }));
    tool('get_component_source','Return a bundled public component module by exact component ID. Source is text for review.',{id:itemId},({id}) => {
      if (!byId.has(id)) throw new Error('Unknown component ID. Use discover_components.');
      return {component:byId.get(id),source:sources[id]};
    });
    tool('inspect_design_tokens','Read light, dark and builder appearance defaults.',{theme:z.enum(['light','dark','all']).default('all')},({theme}) => (
      theme === 'all' ? tokens : {schemaVersion:tokens.schemaVersion,theme,tokens:tokens[theme],dashboardAppearance:tokens.dashboardAppearance}
    ));
    tool('profile_dataset','Validate and summarize inline CSV, JSON or a normalized dataset. A CSV string requires filename data.csv.',{
      ...datasetFields, dataset:datasetFields.dataset.unwrap(),
    },args => ({profile:profileDataset(dataFrom(args))}));
    tool('plan_dashboard','Turn a natural-language brief into a schema v1 dashboard and explain widget choices. Uses deterministic rules and synthetic demo data when available.',{
      brief:z.string().trim().min(1).max(4000),industry:z.enum(INDUSTRIES).optional(),objective:z.enum(OBJECTIVES).optional(),
      useDemoData:z.boolean().default(true),...datasetFields,
    },({brief,industry,objective,useDemoData,...args}) => {
      const data = dataFrom(args);
      return planDashboard({brief,industry,objective,dataset:data ?? (useDemoData ? undefined : null)});
    });
    tool('validate_dashboard','Validate schema v1, required mappings, widget compatibility, color contrast and layout heuristics.',{configuration:document},({configuration}) => (
      reviewDashboard(configFrom(configuration))
    ));
    tool('generate_dashboard_scaffold','Return React TSX and dashboard JSON as text. Writes no files. Embedded data is copied into the output.',{configuration:document},({configuration}) => {
      const dashboard = configFrom(configuration);
      const review = reviewDashboard(dashboard);
      if (!review.valid) return review;
      return {valid:true,files:[{name:'Dashboard.tsx',content:dashboardSource(dashboard)},{name:'dashboard.json',content:JSON.stringify(dashboard,null,2)+'\n'}],findings:review.findings};
    });
    return server;
  }, {
    transport:new StdioServerTransport(process.stdin,process.stdout,{maxBufferSize:MAX_FRAME_BYTES}),
    maxSubscriptions:4,
    onerror:() => process.stderr.write('Open Dashboard Kit MCP transport error.\n'),
  });
}
