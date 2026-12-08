'use client';

import { ArrowRight, Bell, Menu, Moon, Search, Sun } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, Breadcrumbs, EmptyState, IconButton, KeyHint, Modal, Popup, SearchField } from '@/components/ui/kit';
import { dashboardRoutes, routes, toolkitRoutes } from './routes';

const subscribe = () => () => {};
const demoNotices = [
  { title: 'Freight exceptions to review', detail: 'Open the exception queue in Logistics.', href: '/templates/logistics#domain-queue' },
  { title: 'Check overdue invoices', detail: 'Review the receivables queue in Finance.', href: '/templates/finance#domain-queue' },
  { title: 'Explore the component library', detail: 'Browse documentation and try the live previews.', href: '/components' },
];

export function Header({ onMenu }: { onMenu: () => void }) {
  const { resolvedTheme, theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = mounted && resolvedTheme === 'dark';
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [unread, setUnread] = useState(true);
  const searchInput = useRef<HTMLInputElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const openSearch = useCallback(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery('');
    setSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    const previous = previousFocus.current;
    requestAnimationFrame(() => previous?.focus());
  }, []);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch();
      }
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [searchOpen, openSearch, closeSearch]);

  const queryTerms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = routes.filter(route => queryTerms.every(term => (route.label + ' ' + route.keywords).toLowerCase().includes(term)));
  const dashboard = dashboardRoutes.find(route => route.href === pathname);
  const toolkit = toolkitRoutes.find(route => route.href === pathname || pathname.startsWith(route.href + '/'));
  const crumbs = pathname === '/'
    ? [{ label: 'Workspace' }, { label: 'Analytics' }]
    : [{ label: 'Workspace', href: '/' }, ...(dashboard ? [{ label: 'Templates', href: '/templates' }] : []), { label: dashboard?.label ?? toolkit?.label ?? 'Page' }];

  function goTo(href: string) {
    closeSearch();
    router.push(href);
  }

  return <header className="topbar">
    <div className="topbar-left"><IconButton id="mobile-nav-trigger" label="Open navigation" className="mobile-menu" variant="ghost" onClick={onMenu}><Menu size={21}/></IconButton><Breadcrumbs items={crumbs}/></div>
    <div className="topbar-right">
      <Button variant="ghost" className="global-search" aria-keyshortcuts="Control+K Meta+K" onClick={openSearch}><Search size={17} aria-hidden="true"/><span className="global-search-label">Search workspace</span><span className="global-search-shortcut" aria-hidden="true"><KeyHint>Ctrl K</KeyHint></span></Button>
      <IconButton label={dark ? 'Switch to light theme' : 'Switch to dark theme'} variant="ghost" onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</IconButton>
      <Popup label="Notifications" className="header-popup" trigger={<span className="bell-icon"><Bell size={18} aria-hidden="true"/>{unread && <i aria-hidden="true"/>}</span>}>
        <div className="popup-heading"><strong>Notifications</strong><small>{unread ? '3 demo notices' : 'All read'}</small></div>
        {demoNotices.map(notice => <Link className="notification-link" key={notice.href} href={notice.href} onClick={event => { setUnread(false); event.currentTarget.closest('details')?.removeAttribute('open'); }}>
          <strong>{notice.title}</strong><small>{notice.detail}</small></Link>)}
        {unread && <Button onClick={() => setUnread(false)}>Mark all as read</Button>}
      </Popup>
      <Popup label="Profile OD" className="header-popup profile-popup" trigger={<Avatar initials="OD"/>}>
        <div className="popup-heading"><strong>Demo profile</strong><small>Local workspace preferences</small></div>
        <fieldset className="theme-options"><legend>Appearance</legend>{['system', 'light', 'dark'].map(option => <label key={option}><input type="radio" name="preferred-theme" checked={mounted && theme === option} onChange={() => setTheme(option)}/>{option}</label>)}</fieldset>
        <Link className="notification-link" href="/templates" onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}>Browse templates <ArrowRight size={14} aria-hidden="true"/></Link>
      </Popup>
    </div>
    <Modal title="Search workspace" description="Find dashboards, toolkit pages and analytics sections." open={searchOpen} initialFocus={searchInput} onOpenChange={open => open ? openSearch() : closeSearch()}>
      <form className="command-form" onSubmit={event => { event.preventDefault(); if (matches[0]) goTo(matches[0].href); }}>
        <SearchField ref={searchInput} label="Search dashboards and toolkit" autoComplete="off" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            event.currentTarget.form?.querySelector<HTMLButtonElement>('.command-result')?.focus();
          }
        }}/>
        <div className="command-results" onKeyDown={event => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next = event.key === 'ArrowDown' ? Math.min(index + 1, buttons.length - 1) : index - 1;
          event.preventDefault();
          if (next < 0) event.currentTarget.closest('form')?.querySelector('input')?.focus();
          else buttons[next]?.focus();
        }}>
          {matches.map(({ href, label, icon: Icon }) => <button type="button" className="command-result" key={href} onClick={() => goTo(href)}><Icon size={17} aria-hidden="true"/>{label}<ArrowRight size={15} aria-hidden="true"/></button>)}
          {!matches.length && <EmptyState title="No matching destinations" description="Try a dashboard name or workflow."/>}
        </div>
        <div className="command-hints"><span><KeyHint>↑</KeyHint> <KeyHint>↓</KeyHint> Navigate</span><span><KeyHint>Enter</KeyHint> Open</span><span><KeyHint>Esc</KeyHint> Close</span></div>
      </form>
    </Modal>
  </header>;
}
