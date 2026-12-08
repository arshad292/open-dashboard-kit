'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Github, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { Badge, IconButton } from '@/components/ui/kit';
import { analyticsSections, dashboardRoutes, toolkitRoutes } from './routes';

const subscribeHash = (callback: () => void) => {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
};

function SidebarContent({ onNavigate, collapsed = false }: { onNavigate?: () => void; collapsed?: boolean }) {
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => '');
  const links = (items: typeof dashboardRoutes) => items.map(({ href, label, icon: Icon }) => {
    const current = href.includes('#') ? pathname + hash === href : pathname === href || (href === '/docs' && pathname.startsWith('/docs/'));
    return <Link className="nav-link" title={collapsed ? label : undefined} href={href} key={href} aria-label={label} aria-current={current ? (href.includes('#') ? 'location' : 'page') : undefined} onClick={onNavigate}>
      <Icon size={18} strokeWidth={1.8} aria-hidden="true"/><span className="nav-text">{label}</span>
    </Link>;
  });
  return <>
    <Link className="brand" href="/" onClick={onNavigate} aria-label="Open Dashboard Kit"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span className="brand-copy">Open Dashboard{' '}<small>Kit</small></span></Link>
    <div className="sidebar-workspace"><span className="workspace-sigil">OD</span><div><strong>Demo workspace</strong><small>Open-source toolkit</small></div></div>
    <nav aria-label="Dashboards" className="side-group"><p className="nav-label">Dashboards</p>{links(dashboardRoutes)}</nav>
    <nav aria-label="Toolkit pages" className="side-group"><p className="nav-label">Toolkit</p>{links(toolkitRoutes)}</nav>
    {pathname === '/' && <nav aria-label="Dashboard sections" className="side-group"><p className="nav-label">On this page</p>{links(analyticsSections)}</nav>}
    <div className="sidebar-footer"><a className="nav-link" href="https://github.com/arshad292/open-dashboard-kit" aria-label="Source on GitHub" title={collapsed ? 'Source on GitHub' : undefined}><Github size={17} aria-hidden="true"/><span className="nav-text">Source on GitHub</span></a><span className="sidebar-license"><Badge>MIT licensed</Badge></span></div>
  </>;
}

export function Sidebar({ collapsed, toggle }: { collapsed: boolean; toggle: () => void }) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  return <aside id="desktop-sidebar" className="sidebar desktop-sidebar">
    <SidebarContent collapsed={collapsed}/>
    <IconButton className="collapse-sidebar" label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} variant="ghost" aria-expanded={!collapsed} aria-controls="desktop-sidebar" onClick={toggle}><Icon size={18}/></IconButton>
  </aside>;
}

export function MobileNav({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="dialog-overlay"/>
    <Dialog.Content className="mobile-drawer" onCloseAutoFocus={event => {
      event.preventDefault();
      document.getElementById('mobile-nav-trigger')?.focus();
    }}><Dialog.Title className="sr-only">Navigation</Dialog.Title><Dialog.Description className="sr-only">Open a dashboard or toolkit page.</Dialog.Description>
      <Dialog.Close asChild><IconButton label="Close navigation" className="drawer-close" variant="ghost"><X size={20}/></IconButton></Dialog.Close>
      <SidebarContent onNavigate={() => onOpenChange(false)}/>
    </Dialog.Content>
  </Dialog.Portal></Dialog.Root>;
}
