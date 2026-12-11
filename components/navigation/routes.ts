import { BrainCircuit, Boxes, ChartNoAxesCombined, CircleDollarSign, ClipboardList, BookOpen, Code2, FlaskConical, House, Plug, PanelsTopLeft, Layers3, ShieldCheck, ShoppingBag, Truck, UsersRound, WandSparkles } from 'lucide-react';

export const dashboardRoutes = [
  { href: '/', label: 'Analytics', icon: ChartNoAxesCombined, keywords: 'commerce reports revenue orders performance' },
  { href: '/templates/logistics', label: 'Logistics', icon: Truck, keywords: 'freight carrier shipment delivery exception' },
  { href: '/templates/crm', label: 'CRM & sales', icon: UsersRound, keywords: 'pipeline stage opportunity deal conversion' },
  { href: '/templates/ecommerce', label: 'E-commerce', icon: ShoppingBag, keywords: 'inventory sku product returns stock' },
  { href: '/templates/finance', label: 'Finance', icon: CircleDollarSign, keywords: 'invoice aging accounts receivable payments' },
  { href: '/templates/projects', label: 'Projects', icon: ClipboardList, keywords: 'backlog team project tasks blockers delivery' },
  { href: '/templates/admin', label: 'Admin', icon: ShieldCheck, keywords: 'access account role members mfa security' },
];

export const toolkitRoutes = [
  { href: '/home', label: 'Start here', icon: House, keywords: 'landing overview open dashboard kit' },
  { href: '/playground', label: 'Playground', icon: FlaskConical, keywords: 'component props preview code copy' },
  { href: '/integrations', label: 'Integrations', icon: Plug, keywords: 'api adapter data Django FastAPI Supabase extension' },
  { href: '/planner', label: 'Dashboard planner', icon: BrainCircuit, keywords: 'agent MCP dashboard generation data profile recommendations review' },
  { href: '/builder', label: 'Dashboard builder', icon: PanelsTopLeft, keywords: 'design dashboard drag widgets csv json source code prompt' },
  { href: '/templates', label: 'Templates', icon: Layers3, keywords: 'gallery seven domain examples dashboard' },
  { href: '/docs', label: 'Documentation', icon: BookOpen, keywords: 'install quick start package npm registry skills customization troubleshooting' },
  { href: '/components', label: 'Components', icon: Code2, keywords: 'showcase design system code reusable source library' },
  { href: '/skills', label: 'Agent Skills', icon: WandSparkles, keywords: 'claude instructions accessibility agent review' },
];

export const analyticsSections = [
  { href: '/#performance', label: 'Performance charts', icon: ChartNoAxesCombined, keywords: 'analytics charts channel revenue' },
  { href: '/#transactions', label: 'Transactions', icon: Boxes, keywords: 'analytics orders table csv filter' },
];

export const routes = [...dashboardRoutes, ...toolkitRoutes, ...analyticsSections];
